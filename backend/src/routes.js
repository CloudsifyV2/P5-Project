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

function article(req, res) {
  res.render('article.html', {
    user: req.user,
    active: 'Blocks',
    nav: content.NAV,
  });
}


async function search(req, res) {
  const query = (req.query.q || '').trim();
  if (!query) return res.send('');

  const rx = new RegExp(escapeRegex(query), 'i');
  const results = await req.state.db.articles
    .find({ $or: [{ title: rx }, { summary: rx }] })
    .limit(6)
    .toArray();

  res.render('partials/search_results.html', { query, results });
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { home, search, article };
