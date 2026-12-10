// MongoDB connection, collections and indexes.
//
// Two collections:
//   users    — a wiki account. `_id` is an ObjectId. `username` is kept as
//              typed for display, `username_lower` as a lower-cased copy so
//              "Steve" and "steve" can't both exist. `email` is lower-cased.
//              `password_hash` is an Argon2id PHC string; the password itself
//              is never stored.
//   sessions — a logged-in session. `_id` is a SHA-256 hash of the cookie
//              token, so a leaked database can't be used to log in as anyone.
//              MongoDB deletes the document once `expires_at` passes (TTL
//              index below).

const { MongoClient } = require('mongodb');

/**
 * Connects, checks the server is reachable and makes sure indexes exist.
 * @returns {Promise<{client: import('mongodb').MongoClient, users: import('mongodb').Collection, sessions: import('mongodb').Collection}>}
 */
async function connect(uri, dbName) {
  const client = new MongoClient(uri, {
    appName: 'minecraft-wiki',
    // Fail fast with a clear message if MongoDB isn't running.
    serverSelectionTimeoutMS: 5000,
  });

  await client.connect();
  const database = client.db(dbName);
  await database.command({ ping: 1 });

  const users = database.collection('users');
  const sessions = database.collection('sessions');

  await users.createIndex({ username_lower: 1 }, { unique: true });
  await users.createIndex({ email: 1 }, { unique: true });
  // TTL index: MongoDB removes sessions once `expires_at` is in the past.
  await sessions.createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 });
  await sessions.createIndex({ user_id: 1 });

  return { client, users, sessions };
}

/** True if a write failed because a unique index already has that value. */
function isDuplicateKey(err) {
  return Boolean(err) && err.code === 11000;
}

module.exports = { connect, isDuplicateKey };
