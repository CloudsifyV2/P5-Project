//! Accounts: sign up, log in, log out, and finding who is logged in.
//!
//! Forms work with or without JavaScript. With htmx, errors come back as just
//! the re-rendered form, and success comes back as an animated "welcome"
//! panel that then sends the browser on to the wiki. Without htmx the same
//! handlers return full pages and normal redirects.

use std::{
    convert::Infallible,
    sync::OnceLock,
    time::{Duration, SystemTime},
};

use argon2::{
    Argon2,
    password_hash::{PasswordHasher, PasswordVerifier, phc::PasswordHash},
};
use askama::Template;
use axum::{
    Form,
    extract::{FromRequestParts, Query, State},
    http::{HeaderMap, StatusCode, request::Parts},
    response::{Html, IntoResponse, Redirect, Response},
};
use axum_extra::extract::cookie::{Cookie, CookieJar, SameSite};
use mongodb::bson::{DateTime, doc, oid::ObjectId};
use serde::Deserialize;
use sha2::{Digest, Sha256};

use crate::{
    AppState,
    db::{self, Session, User},
    routes::render,
};

const SESSION_COOKIE: &str = "wiki_session";
/// "Remember me" (and new accounts): stay logged in for 30 days.
const REMEMBER_FOR: Duration = Duration::from_secs(30 * 24 * 60 * 60);
/// Otherwise the cookie ends with the browser session, and the server forgets
/// it after a day at most.
const SESSION_FOR: Duration = Duration::from_secs(24 * 60 * 60);

// =====================================================================
// Who is logged in
// =====================================================================

#[derive(Clone, Debug)]
pub struct CurrentUser {
    #[allow(dead_code)] // for pages that act on the user's own data
    pub id: ObjectId,
    pub username: String,
}

impl CurrentUser {
    /// First letter of the username, for the avatar circle.
    pub fn initial(&self) -> String {
        self.username
            .chars()
            .next()
            .map(|c| c.to_uppercase().collect())
            .unwrap_or_default()
    }
}

/// Extractor: `MaybeUser(Some(user))` when the request has a valid session.
pub struct MaybeUser(pub Option<CurrentUser>);

impl FromRequestParts<AppState> for MaybeUser {
    type Rejection = Infallible;

    async fn from_request_parts(parts: &mut Parts, state: &AppState) -> Result<Self, Infallible> {
        let jar = CookieJar::from_headers(&parts.headers);
        let Some(cookie) = jar.get(SESSION_COOKIE) else {
            return Ok(MaybeUser(None));
        };
        Ok(MaybeUser(lookup_session(state, cookie.value()).await))
    }
}

async fn lookup_session(state: &AppState, token: &str) -> Option<CurrentUser> {
    let filter = doc! { "_id": hash_token(token), "expires_at": { "$gt": DateTime::now() } };
    let session = match state.db.sessions.find_one(filter).await {
        Ok(s) => s?,
        Err(e) => {
            eprintln!("session lookup failed: {e}");
            return None;
        }
    };
    let user = match state.db.users.find_one(doc! { "_id": session.user_id }).await {
        Ok(u) => u?,
        Err(e) => {
            eprintln!("user lookup failed: {e}");
            return None;
        }
    };
    Some(CurrentUser { id: session.user_id, username: user.username })
}

// =====================================================================
// Passwords and sessions
// =====================================================================

fn hash_password(password: &str) -> Option<String> {
    match Argon2::default().hash_password(password.as_bytes()) {
        Ok(hash) => Some(hash.to_string()),
        Err(e) => {
            eprintln!("password hashing failed: {e}");
            None
        }
    }
}

fn verify_password(password: &str, stored: &str) -> bool {
    match PasswordHash::new(stored) {
        Ok(hash) => Argon2::default().verify_password(password.as_bytes(), &hash).is_ok(),
        Err(_) => false,
    }
}

/// A real hash to check against when the account doesn't exist, so a wrong
/// username takes as long as a wrong password and doesn't reveal which it was.
fn dummy_hash() -> &'static str {
    static HASH: OnceLock<String> = OnceLock::new();
    HASH.get_or_init(|| hash_password("not-a-real-password").unwrap_or_default())
}

fn new_token() -> String {
    let mut bytes = [0u8; 32];
    rand::fill(&mut bytes);
    hex::encode(bytes)
}

fn hash_token(token: &str) -> String {
    hex::encode(Sha256::digest(token.as_bytes()))
}

/// Stores a new session and returns the cookie that identifies it.
async fn start_session(
    state: &AppState,
    user_id: ObjectId,
    remember: bool,
) -> mongodb::error::Result<Cookie<'static>> {
    let token = new_token();
    let lifetime = if remember { REMEMBER_FOR } else { SESSION_FOR };
    let expires_at = DateTime::from_system_time(SystemTime::now() + lifetime);

    state
        .db
        .sessions
        .insert_one(Session { token_hash: hash_token(&token), user_id, expires_at })
        .await?;

    let mut cookie = Cookie::build((SESSION_COOKIE, token))
        .path("/")
        .http_only(true)
        .same_site(SameSite::Lax)
        .secure(state.secure_cookies);
    if remember {
        cookie = cookie.max_age(time::Duration::seconds(lifetime.as_secs() as i64));
    }
    Ok(cookie.build())
}

// =====================================================================
// Helpers
// =====================================================================

fn is_htmx(headers: &HeaderMap) -> bool {
    headers.get("HX-Request").is_some_and(|v| v == "true")
}

/// Only follow `next` to a page on this site, never to another website.
fn safe_next(next: Option<&str>) -> String {
    match next {
        Some(p) if p.starts_with('/') && !p.starts_with("//") && !p.contains('\\') => p.to_string(),
        _ => "/".to_string(),
    }
}

/// Query string that carries `next` across the Log in / Sign up switch.
fn next_qs(next: &str) -> String {
    if next == "/" {
        return String::new();
    }
    let mut out = String::from("?next=");
    for b in next.bytes() {
        if b.is_ascii_alphanumeric() || b"-._~/".contains(&b) {
            out.push(b as char);
        } else {
            out.push_str(&format!("%{b:02X}"));
        }
    }
    out
}

fn server_error(err: impl std::fmt::Display) -> Response {
    eprintln!("auth error: {err}");
    (StatusCode::INTERNAL_SERVER_ERROR, "Something went wrong. Please try again.").into_response()
}

/// After logging in or signing up: htmx gets the animated welcome panel
/// (which redirects itself), a plain form post gets a redirect.
fn finish(htmx: bool, jar: CookieJar, success: AuthSuccess) -> Response {
    if htmx {
        let headers = [("HX-Retarget", "#auth-card"), ("HX-Reswap", "innerHTML")];
        (jar, headers, render(success)).into_response()
    } else {
        let to = success.next.clone();
        (jar, Redirect::to(&to)).into_response()
    }
}

#[derive(Deserialize)]
pub struct NextQuery {
    next: Option<String>,
}

// =====================================================================
// Templates
// =====================================================================

#[derive(Default)]
pub struct LoginForm {
    pub identifier: String,
    pub remember: bool,
    pub error: Option<&'static str>,
}

#[derive(Default)]
pub struct SignupErrors {
    pub username: Option<String>,
    pub email: Option<String>,
    pub password: Option<String>,
}

impl SignupErrors {
    fn any(&self) -> bool {
        self.username.is_some() || self.email.is_some() || self.password.is_some()
    }
}

#[derive(Default)]
pub struct SignupForm {
    pub username: String,
    pub email: String,
    pub errors: SignupErrors,
    /// A problem not tied to one field.
    pub error: Option<&'static str>,
}

impl SignupForm {
    pub fn invalid(&self) -> bool {
        self.errors.any() || self.error.is_some()
    }
}

#[derive(Template)]
#[template(path = "login.html")]
struct LoginPage {
    mode: &'static str,
    /// `?next=...` to keep on the Log in / Sign up links, or empty.
    qs: String,
    form: LoginForm,
    next: String,
}

#[derive(Template)]
#[template(path = "partials/login_form.html")]
struct LoginFormPartial {
    form: LoginForm,
    next: String,
}

#[derive(Template)]
#[template(path = "signup.html")]
struct SignupPage {
    mode: &'static str,
    qs: String,
    form: SignupForm,
    next: String,
}

#[derive(Template)]
#[template(path = "partials/signup_form.html")]
struct SignupFormPartial {
    form: SignupForm,
    next: String,
}

#[derive(Template)]
#[template(path = "partials/auth_success.html")]
struct AuthSuccess {
    heading: String,
    message: &'static str,
    next: String,
}

#[derive(Template)]
#[template(path = "partials/username_hint.html")]
struct UsernameHint {
    ok: bool,
    message: String,
}

// =====================================================================
// Log in
// =====================================================================

pub async fn login_page(MaybeUser(user): MaybeUser, Query(q): Query<NextQuery>) -> Response {
    let next = safe_next(q.next.as_deref());
    if user.is_some() {
        return Redirect::to(&next).into_response();
    }
    render(LoginPage { mode: "login", qs: next_qs(&next), form: LoginForm::default(), next })
}

#[derive(Deserialize)]
pub struct LoginInput {
    #[serde(default)]
    identifier: String,
    #[serde(default)]
    password: String,
    remember: Option<String>,
    next: Option<String>,
}

pub async fn login(
    State(state): State<AppState>,
    headers: HeaderMap,
    jar: CookieJar,
    Form(input): Form<LoginInput>,
) -> Response {
    let htmx = is_htmx(&headers);
    let next = safe_next(input.next.as_deref());
    let identifier = input.identifier.trim().to_string();
    let remember = input.remember.is_some();

    let fail = |error: &'static str| {
        let form = LoginForm { identifier: identifier.clone(), remember, error: Some(error) };
        if htmx {
            render(LoginFormPartial { form, next: next.clone() })
        } else {
            render(LoginPage { mode: "login", qs: next_qs(&next), form, next: next.clone() })
        }
    };

    if identifier.is_empty() || input.password.is_empty() {
        return fail("Enter your email or username, and your password.");
    }

    let key = identifier.to_lowercase();
    let filter = doc! { "$or": [ { "email": &key }, { "username_lower": &key } ] };
    let user = match state.db.users.find_one(filter).await {
        Ok(u) => u,
        Err(e) => return server_error(e),
    };

    // Always run the (slow) password check, even when there is no such user.
    let stored = user.as_ref().map_or(dummy_hash().to_string(), |u| u.password_hash.clone());
    let password = input.password;
    let password_ok = tokio::task::spawn_blocking(move || verify_password(&password, &stored))
        .await
        .unwrap_or(false);

    let Some(user) = user.filter(|_| password_ok) else {
        return fail("That email, username or password isn't right.");
    };
    let Some(user_id) = user.id else {
        return server_error("user document has no _id");
    };

    let cookie = match start_session(&state, user_id, remember).await {
        Ok(c) => c,
        Err(e) => return server_error(e),
    };
    finish(
        htmx,
        jar.add(cookie),
        AuthSuccess {
            heading: format!("Welcome back, {}!", user.username),
            message: "Taking you back to the wiki…",
            next,
        },
    )
}

// =====================================================================
// Sign up
// =====================================================================

pub async fn signup_page(MaybeUser(user): MaybeUser, Query(q): Query<NextQuery>) -> Response {
    let next = safe_next(q.next.as_deref());
    if user.is_some() {
        return Redirect::to(&next).into_response();
    }
    render(SignupPage { mode: "signup", qs: next_qs(&next), form: SignupForm::default(), next })
}

fn check_username(name: &str) -> Result<(), String> {
    let len = name.chars().count();
    if len < 3 {
        return Err("Use at least 3 characters.".into());
    }
    if len > 20 {
        return Err("Use 20 characters or fewer.".into());
    }
    if !name.chars().all(|c| c.is_ascii_alphanumeric() || c == '_') {
        return Err("Use only letters, numbers and underscores.".into());
    }
    Ok(())
}

fn check_email(email: &str) -> Result<(), String> {
    let valid = email.len() <= 254
        && !email.contains(char::is_whitespace)
        && email.split_once('@').is_some_and(|(local, domain)| {
            !local.is_empty()
                && !domain.contains('@')
                && domain.contains('.')
                && !domain.starts_with('.')
                && !domain.ends_with('.')
        });
    if valid { Ok(()) } else { Err("Enter a valid email address.".into()) }
}

fn check_password(password: &str) -> Result<(), String> {
    let len = password.chars().count();
    if len < 8 {
        return Err("Use at least 8 characters.".into());
    }
    if len > 128 {
        return Err("Use 128 characters or fewer.".into());
    }
    Ok(())
}

async fn username_taken(state: &AppState, name: &str) -> mongodb::error::Result<bool> {
    let found = state.db.users.find_one(doc! { "username_lower": name.to_lowercase() }).await?;
    Ok(found.is_some())
}

#[derive(Deserialize)]
pub struct SignupInput {
    #[serde(default)]
    username: String,
    #[serde(default)]
    email: String,
    #[serde(default)]
    password: String,
    next: Option<String>,
}

pub async fn signup(
    State(state): State<AppState>,
    headers: HeaderMap,
    jar: CookieJar,
    Form(input): Form<SignupInput>,
) -> Response {
    let htmx = is_htmx(&headers);
    let next = safe_next(input.next.as_deref());
    let username = input.username.trim().to_string();
    let email = input.email.trim().to_lowercase();

    let mut form = SignupForm { username: username.clone(), email: email.clone(), ..Default::default() };
    form.errors.username = check_username(&username).err();
    form.errors.email = check_email(&email).err();
    form.errors.password = check_password(&input.password).err();

    if form.errors.username.is_none() {
        match username_taken(&state, &username).await {
            Ok(true) => form.errors.username = Some("That username is already taken.".into()),
            Ok(false) => {}
            Err(e) => return server_error(e),
        }
    }
    if form.errors.email.is_none() {
        match state.db.users.find_one(doc! { "email": &email }).await {
            Ok(Some(_)) => {
                form.errors.email = Some("An account already uses this email. Try logging in.".into())
            }
            Ok(None) => {}
            Err(e) => return server_error(e),
        }
    }

    let fail = |form: SignupForm| {
        if htmx {
            render(SignupFormPartial { form, next: next.clone() })
        } else {
            render(SignupPage { mode: "signup", qs: next_qs(&next), form, next: next.clone() })
        }
    };
    if form.invalid() {
        return fail(form);
    }

    let password = input.password;
    let Some(password_hash) = tokio::task::spawn_blocking(move || hash_password(&password))
        .await
        .ok()
        .flatten()
    else {
        return server_error("could not hash password");
    };

    let user = User {
        id: None,
        username_lower: username.to_lowercase(),
        username: username.clone(),
        email,
        password_hash,
        created_at: DateTime::now(),
    };
    let user_id = match state.db.users.insert_one(&user).await {
        Ok(res) => match res.inserted_id.as_object_id() {
            Some(id) => id,
            None => return server_error("inserted user has no ObjectId"),
        },
        // Someone else took the name or email in the last moment.
        Err(e) if db::is_duplicate_key(&e) => {
            form.error = Some("That username or email was just taken. Please try another.");
            return fail(form);
        }
        Err(e) => return server_error(e),
    };

    let cookie = match start_session(&state, user_id, true).await {
        Ok(c) => c,
        Err(e) => return server_error(e),
    };
    finish(
        htmx,
        jar.add(cookie),
        AuthSuccess {
            heading: format!("Welcome to the wiki, {username}!"),
            message: "Your account is ready. Taking you in…",
            next,
        },
    )
}

#[derive(Deserialize)]
pub struct UsernameQuery {
    #[serde(default)]
    username: String,
}

/// Live hint under the username field while the user types (htmx).
pub async fn username_hint(
    State(state): State<AppState>,
    Query(q): Query<UsernameQuery>,
) -> Response {
    let name = q.username.trim();
    if name.is_empty() {
        return Html(String::new()).into_response();
    }
    let hint = match check_username(name) {
        Err(message) => UsernameHint { ok: false, message },
        Ok(()) => match username_taken(&state, name).await {
            Ok(true) => UsernameHint { ok: false, message: "That username is already taken.".into() },
            Ok(false) => UsernameHint { ok: true, message: "Nice, that name is free.".into() },
            Err(e) => return server_error(e),
        },
    };
    render(hint)
}

// =====================================================================
// Log out
// =====================================================================

pub async fn logout(State(state): State<AppState>, jar: CookieJar) -> Response {
    if let Some(cookie) = jar.get(SESSION_COOKIE) {
        let filter = doc! { "_id": hash_token(cookie.value()) };
        if let Err(e) = state.db.sessions.delete_one(filter).await {
            eprintln!("logout failed to delete session: {e}");
        }
    }
    let jar = jar.remove(Cookie::build(SESSION_COOKIE).path("/"));
    (jar, Redirect::to("/")).into_response()
}
