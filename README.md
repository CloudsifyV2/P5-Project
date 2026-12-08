# P5 Project: Minecraft Wiki

A community wiki home page, built from the Figma design "Minecraft Wiki — Home".

## Project layout

```
P5-Project/
├── frontend/          Static site (plain HTML, CSS and JS; no build step)
│   ├── index.html
│   ├── css/style.css
│   ├── js/main.js
│   └── assets/        Images and icons exported from Figma
└── backend/           Rust server (empty starter project for now)
    ├── Cargo.toml
    └── src/main.rs
```

## Viewing the site

Open `frontend/index.html` in a browser. Nothing needs to be built.

## Backend plan

The Rust server will serve the `frontend/` folder as static files and add API
routes for features such as search, accounts and article pages. With
[axum](https://github.com/tokio-rs/axum) and `tower-http`, serving the frontend
takes one line, for example `ServeDir::new("../frontend")`.

Run the backend from the `backend/` folder:

```
cargo run
```
