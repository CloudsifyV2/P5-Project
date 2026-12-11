mod auth;
mod content;
mod db;
mod routes;

use std::{net::SocketAddr, path::PathBuf};

use axum::{
    Router,
    routing::{get, post},
};
use tower_http::services::ServeDir;

/// Shared by every request handler.
#[derive(Clone)]
pub struct AppState {
    pub db: db::Db,
    /// Mark cookies `Secure` (HTTPS only). Off for local development.
    pub secure_cookies: bool,
}

#[tokio::main]
async fn main() {
    // ---- Database ----
    let mongo_uri =
        std::env::var("MONGODB_URI").unwrap_or_else(|_| "mongodb://localhost:27017".into());
    let db_name = std::env::var("MONGODB_DB").unwrap_or_else(|_| "minecraft_wiki".into());
    let db = db::connect(&mongo_uri, &db_name).await.unwrap_or_else(|e| {
        panic!("could not connect to MongoDB at {mongo_uri}. Is it running?\n{e}")
    });

    let state = AppState {
        db,
        secure_cookies: std::env::var("COOKIE_SECURE").is_ok_and(|v| v == "1" || v == "true"),
    };

    // ---- Routes ----
    // Static files (CSS, JS, images) live in ../frontend, next to this crate.
    let static_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../frontend");

    let app = Router::new()
        .route("/", get(routes::home))
        .route("/search", get(routes::search))
        .route("/categories/{slug}", get(routes::category))
        .route("/login", get(auth::login_page).post(auth::login))
        .route("/signup", get(auth::signup_page).post(auth::signup))
        .route("/signup/username", get(auth::username_hint))
        .route("/logout", post(auth::logout))
        .fallback_service(ServeDir::new(static_dir))
        .with_state(state);

    let port: u16 = std::env::var("PORT")
        .ok()
        .and_then(|p| p.parse().ok())
        .unwrap_or(3000);
    let addr = SocketAddr::from(([127, 0, 0, 1], port));

    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .unwrap_or_else(|e| panic!("could not bind to {addr}: {e}"));
    println!("Minecraft Wiki running at http://{addr} (database: {db_name})");
    axum::serve(listener, app).await.expect("server error");
}
