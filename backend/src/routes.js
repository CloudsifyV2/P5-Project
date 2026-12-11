// Home page and live search.

const content = require('./content');
const { selectFilter, featuredFor } = require('./categories');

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
  let doc = await req.state.db.articles.findOne({ slug });

  // Fallback for any article stored without a `slug`: match a slugified title.
  // Only the slug-less documents are scanned, so the indexed lookup above stays
  // the fast path.
  if (!doc && slug) {
    const legacy = await req.state.db.articles
      .find({ slug: { $exists: false } })
      .limit(500)
      .toArray();
    doc = legacy.find((d) => slugify(d.title) === slug) || null;
  }

  if (!doc) {
    return res.status(404).render('article.html', {
      user: req.user,
      active: '',
      nav: content.NAV,
      not_found: true,
      slug,
    });
  }

  // Browse-style categories (e.g. Blocks) have their own layout.
  if (doc.layout === 'browse') {
    return renderBrowse(req, res, doc);
  }

  res.render('article.html', {
    user: req.user,
    active: doc.active || '',
    nav: content.NAV,
    article: doc,
  });
}

// Browse layout: filter tabs, featured items and the About panel.
// `?filter=` picks a tab; unknown values fall back to "all".
function renderBrowse(req, res, category) {
  const activeFilter = selectFilter(category, req.query.filter);
  res.render('category.html', {
    user: req.user,
    active: category.active || '',
    nav: content.NAV,
    category,
    active_filter: activeFilter,
    featured: featuredFor(category, activeFilter),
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
// Falls back to a slug derived from the title so a document stored without a
// `slug` never produces a ".../undefined" link.
function hrefFor(doc) {
  const base = (doc.kind || '').toLowerCase() === 'category' ? '/category' : '/article';
  const slug = doc.slug || slugify(doc.title);
  return slug ? `${base}/${slug}` : '#';
}

// Turns a title into a URL-safe slug: "Grass Block" -> "grass-block".
function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Capitalise the first letter, leaving the rest as stored ("item" -> "Item").
function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

module.exports = { home, search, article };
