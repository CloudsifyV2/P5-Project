// Home page and live search.

const content = require('./content');

// ---------- Home page ----------

function home(req, res) {
  res.render('home.html', {
    // Logged-in user, shown in the top bar (or null).
    user: req.user,
    // Sidebar link to highlight.
    active: 'Overview',
    nav: content.NAV,
    categories: content.CATEGORIES,
    guides: content.GUIDES,
    spotlight: content.SPOTLIGHT,
    quick_links: content.QUICK_LINKS,
  });
}

// ---------- Article page ----------

// Loads one wiki page by its slug from the database. 404s (with the chrome
// still in place) when there is no such article.
async function article(req, res) {
  const slug = (req.params.slug || '').trim().toLowerCase();
  const doc = await req.state.db.articles.findOne({ slug });

  if (!doc) {
    return res.status(404).render('article.html', {
      user: req.user,
      active: '',
      nav: content.NAV,
      not_found: true,
      slug,
    });
  }

  res.render('article.html', {
    user: req.user,
    active: doc.active || '',
    nav: content.NAV,
    article: doc,
  });
}

// ---------- Live search (htmx) ----------

// Returns an HTML fragment that htmx swaps in under the search box. Each hit
// links to its article page.
async function search(req, res) {
  const query = (req.query.q || '').trim();
  if (!query) return res.send('');

  const rx = new RegExp(escapeRegex(query), 'i');
  const docs = await req.state.db.articles
    .find({ $or: [{ title: rx }, { summary: rx }] })
    .limit(6)
    .toArray();

  const results = docs.map((d) => ({
    title: d.title,
    // `kind` is stored lower-case; capitalise it for the tag in the results.
    kind: capitalize(d.kind),
    summary: d.summary,
    href: hrefFor(d),
  }));

  res.render('partials/search_results.html', { query, results });
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Categories live at /category/<slug>; everything else (items) at /article/<slug>.
function hrefFor(doc) {
  const base = (doc.kind || '').toLowerCase() === 'category' ? '/category' : '/article';
  return `${base}/${doc.slug}`;
}

// Capitalise the first letter, leaving the rest as stored ("item" -> "Item").
function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

module.exports = { home, search, article };
