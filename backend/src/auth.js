// Accounts: sign up, log in, log out, and finding who is logged in.
//
// Forms work with or without JavaScript. With htmx, errors come back as just
// the re-rendered form, and success comes back as an animated "welcome" panel
// that then sends the browser on to the wiki. Without htmx the same handlers
// return full pages and normal redirects.

const crypto = require('crypto');
const argon2 = require('@node-rs/argon2');

const { isDuplicateKey } = require('./database/db.js');

const SESSION_COOKIE = 'wiki_session';
// "Remember me" (and new accounts): stay logged in for 30 days.
const REMEMBER_FOR = 30 * 24 * 60 * 60; // seconds
// Otherwise the cookie ends with the browser session, and the server forgets
// it after a day at most.
const SESSION_FOR = 24 * 60 * 60; // seconds

// =====================================================================
// Who is logged in
// =====================================================================

/** First letter of the username, for the avatar circle. */
function initialOf(username) {
  return username ? [...username][0].toUpperCase() : '';
}

/** Builds the object templates use for the logged-in user. */
function currentUser(id, username) {
  return { id, username, initial: initialOf(username) };
}

async function lookupSession(state, token) {
  try {
    const session = await state.db.sessions.findOne({
      _id: hashToken(token),
      expires_at: { $gt: new Date() },
    });
    if (!session) return null;

    const user = await state.db.users.findOne({ _id: session.user_id });
    if (!user) return null;

    return currentUser(session.user_id, user.username);
  } catch (e) {
    console.error(`session lookup failed: ${e}`);
    return null;
  }
}

/**
 * Express middleware: sets `req.user` to the logged-in user, or `null`.
 * Never fails the request.
 */
async function attachUser(req, _res, next) {
  const token = req.cookies[SESSION_COOKIE];
  req.user = token ? await lookupSession(req.state, token) : null;
  next();
}

// =====================================================================
// Passwords and sessions
// =====================================================================

function hashPassword(password) {
  // Argon2id by default, returns a PHC string.
  return argon2.hash(password);
}

async function verifyPassword(password, stored) {
  try {
    return await argon2.verify(stored, password);
  } catch {
    return false;
  }
}

// A real hash to check against when the account doesn't exist, so a wrong
// username takes as long as a wrong password and doesn't reveal which it was.
let _dummyHash;
async function dummyHash() {
  if (!_dummyHash) _dummyHash = await hashPassword('not-a-real-password');
  return _dummyHash;
}

function newToken() {
  return crypto.randomBytes(32).toString('hex');
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/** Stores a new session and sets the cookie that identifies it. */
async function startSession(state, res, userId, remember) {
  const token = newToken();
  const lifetime = remember ? REMEMBER_FOR : SESSION_FOR; // seconds
  const expiresAt = new Date(Date.now() + lifetime * 1000);

  await state.db.sessions.insertOne({
    _id: hashToken(token),
    user_id: userId,
    expires_at: expiresAt,
  });

  const options = {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: state.secureCookies,
  };
  // "Remember me" persists the cookie; otherwise it ends with the browser.
  if (remember) options.maxAge = lifetime * 1000;

  res.cookie(SESSION_COOKIE, token, options);
}

// =====================================================================
// Helpers
// =====================================================================

function isHtmx(req) {
  return req.get('HX-Request') === 'true';
}

/** Only follow `next` to a page on this site, never to another website. */
function safeNext(next) {
  if (typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') && !next.includes('\\')) {
    return next;
  }
  return '/';
}

/** Query string that carries `next` across the Log in / Sign up switch. */
function nextQs(next) {
  if (next === '/') return '';
  let out = '?next=';
  for (const byte of Buffer.from(next, 'utf8')) {
    const ch = String.fromCharCode(byte);
    if (/[A-Za-z0-9]/.test(ch) || '-._~/'.includes(ch)) {
      out += ch;
    } else {
      out += '%' + byte.toString(16).toUpperCase().padStart(2, '0');
    }
  }
  return out;
}

function serverError(res, err) {
  console.error(`auth error: ${err}`);
  res.status(500).send('Something went wrong. Please try again.');
}

/**
 * After logging in or signing up: htmx gets the animated welcome panel (which
 * redirects itself), a plain form post gets a redirect.
 */
function finish(req, res, htmx, success) {
  if (htmx) {
    res.set('HX-Retarget', '#auth-card');
    res.set('HX-Reswap', 'innerHTML');
    res.render('partials/auth_success.html', success);
  } else {
    res.redirect(success.next);
  }
}

// =====================================================================
// Validation
// =====================================================================

function checkUsername(name) {
  const len = [...name].length;
  if (len < 3) return 'Use at least 3 characters.';
  if (len > 20) return 'Use 20 characters or fewer.';
  if (!/^[A-Za-z0-9_]+$/.test(name)) return 'Use only letters, numbers and underscores.';
  return null;
}

function checkEmail(email) {
  let ok = email.length <= 254 && !/\s/.test(email);
  if (ok) {
    const at = email.indexOf('@');
    if (at < 0) {
      ok = false;
    } else {
      const local = email.slice(0, at);
      const domain = email.slice(at + 1);
      ok = local.length > 0
        && !domain.includes('@')
        && domain.includes('.')
        && !domain.startsWith('.')
        && !domain.endsWith('.');
    }
  }
  return ok ? null : 'Enter a valid email address.';
}

function checkPassword(password) {
  const len = [...password].length;
  if (len < 8) return 'Use at least 8 characters.';
  if (len > 128) return 'Use 128 characters or fewer.';
  return null;
}

async function usernameTaken(state, name) {
  const found = await state.db.users.findOne({ username_lower: name.toLowerCase() });
  return Boolean(found);
}

// =====================================================================
// Log in
// =====================================================================

function loginPage(req, res) {
  const next = safeNext(req.query.next);
  if (req.user) return res.redirect(next);
  res.render('login.html', {
    mode: 'login',
    qs: nextQs(next),
    form: { identifier: '', remember: false, error: null },
    next,
  });
}

async function login(req, res) {
  const state = req.state;
  const htmx = isHtmx(req);
  const next = safeNext(req.body.next);
  const identifier = (req.body.identifier || '').trim();
  const password = req.body.password || '';
  const remember = req.body.remember != null;

  const fail = (error) => {
    const form = { identifier, remember, error };
    if (htmx) {
      res.render('partials/login_form.html', { form, next });
    } else {
      res.render('login.html', { mode: 'login', qs: nextQs(next), form, next });
    }
  };

  if (!identifier || !password) {
    return fail('Enter your email or username, and your password.');
  }

  const key = identifier.toLowerCase();
  let user;
  try {
    user = await state.db.users.findOne({ $or: [{ email: key }, { username_lower: key }] });
  } catch (e) {
    return serverError(res, e);
  }

  // Always run the (slow) password check, even when there is no such user.
  const stored = user ? user.password_hash : await dummyHash();
  const passwordOk = await verifyPassword(password, stored);

  if (!user || !passwordOk) {
    return fail("That email, username or password isn't right.");
  }

  try {
    await startSession(state, res, user._id, remember);
  } catch (e) {
    return serverError(res, e);
  }

  finish(req, res, htmx, {
    heading: `Welcome back, ${user.username}!`,
    message: 'Taking you back to the wiki…',
    next,
  });
}

// =====================================================================
// Sign up
// =====================================================================

function signupPage(req, res) {
  const next = safeNext(req.query.next);
  if (req.user) return res.redirect(next);
  res.render('signup.html', {
    mode: 'signup',
    qs: nextQs(next),
    form: emptySignupForm(),
    next,
  });
}

function emptySignupForm() {
  return { username: '', email: '', errors: {}, error: null, invalid: false };
}

async function signup(req, res) {
  const state = req.state;
  const htmx = isHtmx(req);
  const next = safeNext(req.body.next);
  const username = (req.body.username || '').trim();
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';

  const form = {
    username,
    email,
    errors: {
      username: checkUsername(username),
      email: checkEmail(email),
      password: checkPassword(password),
    },
    error: null,
    invalid: false,
  };

  try {
    if (!form.errors.username && (await usernameTaken(state, username))) {
      form.errors.username = 'That username is already taken.';
    }
    if (!form.errors.email) {
      const existing = await state.db.users.findOne({ email });
      if (existing) {
        form.errors.email = 'An account already uses this email. Try logging in.';
      }
    }
  } catch (e) {
    return serverError(res, e);
  }

  const anyError = () =>
    Boolean(form.errors.username || form.errors.email || form.errors.password || form.error);

  const fail = () => {
    form.invalid = anyError();
    if (htmx) {
      res.render('partials/signup_form.html', { form, next });
    } else {
      res.render('signup.html', { mode: 'signup', qs: nextQs(next), form, next });
    }
  };

  if (anyError()) return fail();

  let passwordHash;
  try {
    passwordHash = await hashPassword(password);
  } catch (e) {
    return serverError(res, 'could not hash password');
  }

  let userId;
  try {
    const result = await state.db.users.insertOne({
      username_lower: username.toLowerCase(),
      username,
      email,
      password_hash: passwordHash,
      created_at: new Date(),
    });
    userId = result.insertedId;
  } catch (e) {
    // Someone else took the name or email in the last moment.
    if (isDuplicateKey(e)) {
      form.error = 'That username or email was just taken. Please try another.';
      return fail();
    }
    return serverError(res, e);
  }

  try {
    await startSession(state, res, userId, true);
  } catch (e) {
    return serverError(res, e);
  }

  finish(req, res, htmx, {
    heading: `Welcome to the wiki, ${username}!`,
    message: 'Your account is ready. Taking you in…',
    next,
  });
}

/** Live hint under the username field while the user types (htmx). */
async function usernameHint(req, res) {
  const name = (req.query.username || '').trim();
  if (!name) return res.send('');

  const error = checkUsername(name);
  let hint;
  if (error) {
    hint = { ok: false, message: error };
  } else {
    try {
      hint = (await usernameTaken(req.state, name))
        ? { ok: false, message: 'That username is already taken.' }
        : { ok: true, message: 'Nice, that name is free.' };
    } catch (e) {
      return serverError(res, e);
    }
  }
  res.render('partials/username_hint.html', hint);
}

// =====================================================================
// Log out
// =====================================================================

async function logout(req, res) {
  const token = req.cookies[SESSION_COOKIE];
  if (token) {
    try {
      await req.state.db.sessions.deleteOne({ _id: hashToken(token) });
    } catch (e) {
      console.error(`logout failed to delete session: ${e}`);
    }
  }
  res.clearCookie(SESSION_COOKIE, { path: '/' });
  res.redirect('/');
}

module.exports = {
  attachUser,
  loginPage,
  login,
  signupPage,
  signup,
  usernameHint,
  logout,
};
