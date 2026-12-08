use askama::Template;
use axum::{
    extract::Query,
    http::StatusCode,
    response::{Html, IntoResponse, Response},
};
use serde::Deserialize;

use crate::{
    auth::{CurrentUser, MaybeUser},
    content::{self, Category, Guide, NavSection, QuickLink, SearchEntry, Spotlight},
};

/// Renders any Askama template into an HTML response.
pub fn render<T: Template>(template: T) -> Response {
    match template.render() {
        Ok(html) => Html(html).into_response(),
        Err(err) => {
            eprintln!("template error: {err}");
            (StatusCode::INTERNAL_SERVER_ERROR, "Something went wrong").into_response()
        }
    }
}

// ---------- Home page ----------

#[derive(Template)]
#[template(path = "home.html")]
struct HomeTemplate {
    /// Logged-in user, shown in the top bar.
    user: Option<CurrentUser>,
    /// Sidebar link to highlight.
    active: &'static str,
    nav: &'static [NavSection],
    categories: &'static [Category],
    guides: &'static [Guide],
    spotlight: &'static Spotlight,
    quick_links: &'static [QuickLink],
}

pub async fn home(MaybeUser(user): MaybeUser) -> Response {
    render(HomeTemplate {
        user,
        active: "Overview",
        nav: content::NAV,
        categories: content::CATEGORIES,
        guides: content::GUIDES,
        spotlight: &content::SPOTLIGHT,
        quick_links: content::QUICK_LINKS,
    })
}

// ---------- Live search (htmx) ----------

#[derive(Deserialize)]
pub struct SearchParams {
    #[serde(default)]
    q: String,
}

#[derive(Template)]
#[template(path = "partials/search_results.html")]
struct SearchResultsTemplate {
    query: String,
    results: Vec<&'static SearchEntry>,
}

/// Returns an HTML fragment that htmx swaps in under the search box.
pub async fn search(Query(params): Query<SearchParams>) -> Response {
    let query = params.q.trim().to_string();
    if query.is_empty() {
        return Html(String::new()).into_response();
    }

    let needle = query.to_lowercase();
    let results = content::SEARCH_INDEX
        .iter()
        .filter(|e| {
            e.title.to_lowercase().contains(&needle) || e.summary.to_lowercase().contains(&needle)
        })
        .take(6)
        .collect();

    render(SearchResultsTemplate { query, results })
}
