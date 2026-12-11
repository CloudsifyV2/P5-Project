// Minecraft Wiki — server entry point.
//
// Wires up MongoDB, Nunjucks templates, the request handlers and the static
// files in ../frontend, then starts listening.

const path = require('path');
const express = require('express');
const nunjucks = require('nunjucks');
const cookieParser = require('cookie-parser');

const db = require('./database/db');
const routes = require('./routes');
const auth = require('./auth');

async function main() {
  // ---- Database ----
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
  const dbName = process.env.MONGODB_DB || 'minecraft_wiki';

  let database;
  try {
    database = await db.connect(mongoUri, dbName);
  } catch (e) {
    console.error(`could not connect to MongoDB at ${mongoUri}. Is it running?\n${e}`);
    process.exit(1);
  }

  // Shared by every request handler (reachable as `req.state`).
  const state = {
    db: database,
    // Mark cookies `Secure` (HTTPS only). Off for local development.
    secureCookies: ['1', 'true'].includes(process.env.COOKIE_SECURE),
  };

  const app = express();

  // ---- Templates ----
  nunjucks.configure(path.join(__dirname, '..', 'templates'), {
    autoescape: true,
    express: app,
    noCache: process.env.NODE_ENV !== 'production',
  });

  // ---- Middleware ----
  app.use(cookieParser());
  app.use(express.urlencoded({ extended: false }));
  app.use((req, _res, next) => {
    req.state = state;
    next();
  });
  // Every request knows who (if anyone) is logged in.
  app.use(auth.attachUser);

  // ---- Routes ----
  app.get('/', routes.home);
  app.get('/search', routes.search);
  app.get('/login', auth.loginPage);
  app.post('/login', auth.login);
  app.get('/signup', auth.signupPage);
  app.post('/signup', auth.signup);
  app.get('/signup/username', auth.usernameHint);
  app.post('/logout', auth.logout);
  app.get('/article/:slug', routes.article);
  app.get('/category/:slug', routes.article);


  // Static files (CSS, JS, images) live in ../frontend, next to this crate.
  const staticDir = path.join(__dirname, '..', '..', 'frontend');
  app.use(express.static(staticDir));

  // Any template rendering error ends up here.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    console.error(`template error: ${err}`);
    res.status(500).send('Something went wrong');
  });

  // ---- Listen ----
  const port = parseInt(process.env.PORT, 10) || 3000;
  const host = '127.0.0.1';
  app.listen(port, host, () => {
    console.log(`Server running at http://${host}:${port} (database: ${dbName})`);
  });
}

main().catch((e) => {
  console.error(`server error: ${e}`);
  process.exit(1);
});
