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

// ---------- Live search (htmx) ----------

// Returns an HTML fragment that htmx swaps in under the search box.
function search(req, res) {
  const query = (req.query.q || '').trim();
  if (!query) return res.send('');

  const needle = query.toLowerCase();
  const results = content.SEARCH_INDEX
    .filter((e) => e.title.toLowerCase().includes(needle) || e.summary.toLowerCase().includes(needle))
    .slice(0, 6);

  res.render('partials/search_results.html', { query, results });
}

module.exports = { home, search };
