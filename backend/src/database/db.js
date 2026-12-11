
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
  const articles = database.collection('articles');

  await users.createIndex({ username_lower: 1 }, { unique: true });
  await users.createIndex({ email: 1 }, { unique: true });

  await sessions.createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 });
  await sessions.createIndex({ user_id: 1 });
  // One page per slug (used by /article/:slug); title helps the search scan.
  await articles.createIndex({ slug: 1 }, { unique: true });
  await articles.createIndex({ title: 1 });

  return { client, users, sessions, articles };
}

/** True if a write failed because a unique index already has that value. */
function isDuplicateKey(err) {
  return Boolean(err) && err.code === 11000;
}

module.exports = { connect, isDuplicateKey };
