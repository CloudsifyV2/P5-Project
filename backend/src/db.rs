//! MongoDB connection, document types and indexes.

use std::time::Duration;

use mongodb::{
    Client, Collection, IndexModel,
    bson::{DateTime, doc, oid::ObjectId},
    options::{ClientOptions, IndexOptions},
};
use serde::{Deserialize, Serialize};

/// A wiki account, stored in the `users` collection.
#[derive(Debug, Serialize, Deserialize)]
pub struct User {
    #[serde(rename = "_id", skip_serializing_if = "Option::is_none")]
    pub id: Option<ObjectId>,
    /// As the user typed it, for display.
    pub username: String,
    /// Lower-cased copy, so "Steve" and "steve" can't both exist.
    pub username_lower: String,
    /// Always stored lower-case.
    pub email: String,
    /// Argon2id PHC string. The password itself is never stored.
    pub password_hash: String,
    pub created_at: DateTime,
}

/// A logged-in session, stored in the `sessions` collection.
///
/// `_id` is a SHA-256 hash of the cookie token, so a leaked database can't be
/// used to log in as anyone. MongoDB deletes the document once `expires_at`
/// passes (TTL index below).
#[derive(Debug, Serialize, Deserialize)]
pub struct Session {
    #[serde(rename = "_id")]
    pub token_hash: String,
    pub user_id: ObjectId,
    pub expires_at: DateTime,
}

#[derive(Clone)]
pub struct Db {
    pub users: Collection<User>,
    pub sessions: Collection<Session>,
}

/// Connects, checks the server is reachable and makes sure indexes exist.
pub async fn connect(uri: &str, db_name: &str) -> mongodb::error::Result<Db> {
    let mut options = ClientOptions::parse(uri).await?;
    options.app_name = Some("minecraft-wiki".into());
    // Fail fast with a clear message if MongoDB isn't running.
    options.server_selection_timeout = Some(Duration::from_secs(5));

    let client = Client::with_options(options)?;
    let database = client.database(db_name);
    database.run_command(doc! { "ping": 1 }).await?;

    let db = Db {
        users: database.collection("users"),
        sessions: database.collection("sessions"),
    };

    let unique = || IndexOptions::builder().unique(true).build();
    db.users
        .create_index(IndexModel::builder().keys(doc! { "username_lower": 1 }).options(unique()).build())
        .await?;
    db.users
        .create_index(IndexModel::builder().keys(doc! { "email": 1 }).options(unique()).build())
        .await?;
    db.sessions
        .create_index(
            IndexModel::builder()
                .keys(doc! { "expires_at": 1 })
                .options(IndexOptions::builder().expire_after(Duration::ZERO).build())
                .build(),
        )
        .await?;
    db.sessions
        .create_index(IndexModel::builder().keys(doc! { "user_id": 1 }).build())
        .await?;

    Ok(db)
}

/// True if a write failed because a unique index already has that value.
pub fn is_duplicate_key(err: &mongodb::error::Error) -> bool {
    use mongodb::error::{ErrorKind, WriteFailure};
    matches!(
        err.kind.as_ref(),
        ErrorKind::Write(WriteFailure::WriteError(e)) if e.code == 11000
    )
}
