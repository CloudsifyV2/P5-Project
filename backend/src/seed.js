// Seed the `articles` collection with the starter wiki pages.
//
//   node src/seed.js            (or: npm run seed)
//
// Reads the same MONGODB_URI / MONGODB_DB env vars as the server. Replaces the
// contents of the collection so it is safe to re-run.

const db = require('./database/db');
const { ARTICLES } = require('./articles.data');

async function main() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
  const dbName = process.env.MONGODB_DB || 'minecraft_wiki';

  const database = await db.connect(uri, dbName);
  await database.articles.deleteMany({});
  await database.articles.insertMany(ARTICLES);
  console.log(`Seeded ${ARTICLES.length} articles into "${dbName}".`);
  await database.client.close();
}

main().catch((e) => {
  console.error(`seed failed: ${e}`);
  process.exit(1);
});
