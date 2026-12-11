use askama::Template;
use axum::{
    extract::{Path, Query},
    http::StatusCode,
    response::{Html, IntoResponse, Response},
};
use serde::Deserialize;

use crate::{
    auth::{CurrentUser, MaybeUser},
    content::{
        self, BlockItem, Category, CategoryPage, Guide, NavSection, QuickLink, SearchEntry,
        Spotlight,
    },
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

// ---------- Category pages ----------

#[derive(Deserialize)]
pub struct CategoryParams {
    /// Which filter tab is selected. Unknown or missing values mean "all".
    #[serde(default)]
    filter: String,
}

#[derive(Template)]
#[template(path = "category.html")]
struct CategoryTemplate {
    user: Option<CurrentUser>,
    /// Sidebar link to highlight.
    active: &'static str,
    nav: &'static [NavSection],
    page: &'static CategoryPage,
    active_filter: &'static str,
    featured: Vec<&'static BlockItem>,
}

/// `/categories/{slug}?filter=natural` and friends.
pub async fn category(
    MaybeUser(user): MaybeUser,
    Path(slug): Path<String>,
    Query(params): Query<CategoryParams>,
) -> Response {
    let Some(page) = content::category_page(&slug) else {
        return (StatusCode::NOT_FOUND, "Category not found").into_response();
    };

    let active_filter = select_filter(page, &params.filter);

    render(CategoryTemplate {
        user,
        active: page.name,
        nav: content::NAV,
        page,
        active_filter,
        featured: featured_for(page, active_filter),
    })
}

/// Only accepts a filter the page actually offers, so the result is always
/// one of the static keys. Anything else means "all".
fn select_filter(page: &'static CategoryPage, requested: &str) -> &'static str {
    page.tabs
        .iter()
        .map(|tab| tab.key)
        .find(|key| *key == requested)
        .unwrap_or("all")
}

fn featured_for(page: &'static CategoryPage, active_filter: &str) -> Vec<&'static BlockItem> {
    page.featured
        .iter()
        .filter(|block| active_filter == "all" || block.group == active_filter)
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn render_category(slug: &str, filter: &str) -> String {
        let page = content::category_page(slug).expect("page exists");
        let active_filter = select_filter(page, filter);
        CategoryTemplate {
            user: None,
            active: page.name,
            nav: content::NAV,
            page,
            active_filter,
            featured: featured_for(page, active_filter),
        }
        .render()
        .expect("template renders")
    }

    #[test]
    fn all_filter_shows_every_featured_block() {
        let html = render_category("blocks", "");
        for name in ["Stone", "Oak Planks", "Cobblestone", "Dirt", "Sand", "Glass"] {
            assert!(html.contains(name), "missing {name}");
        }
        assert!(html.contains("All Blocks (452)"));
        assert!(html.contains("Browse by Subcategory"));
        assert!(html.contains("Total Items"));
    }

    #[test]
    fn known_filter_limits_featured_blocks() {
        let html = render_category("blocks", "natural");
        assert!(html.contains("Dirt") && html.contains("Sand"));
        assert!(!html.contains("Oak Planks"));
        assert!(html.contains(r#"class="filter-tab is-active""#));
    }

    #[test]
    fn unknown_filter_falls_back_to_all() {
        let html = render_category("blocks", "bogus");
        assert!(html.contains("Oak Planks"));
    }
}
