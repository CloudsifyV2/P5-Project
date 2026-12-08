mod content;
mod routes;

use std::{net::SocketAddr, path::PathBuf};

use axum::{Router, routing::get};
use tower_http::services::ServeDir;

#[tokio::main]
async fn main() {
    // Static files (CSS, JS, images) live in ../frontend, next to this crate.
    let static_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../frontend");

    let app = Router::new()
        .route("/", get(routes::home))
        .route("/search", get(routes::search))
        .fallback_service(ServeDir::new(static_dir));

    let port: u16 = std::env::var("PORT")
        .ok()
        .and_then(|p| p.parse().ok())
        .unwrap_or(3000);
    let addr = SocketAddr::from(([127, 0, 0, 1], port));

    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .unwrap_or_else(|e| panic!("could not bind to {addr}: {e}"));
    println!("Minecraft Wiki running at http://{addr}");
    axum::serve(listener, app).await.expect("server error");
}
