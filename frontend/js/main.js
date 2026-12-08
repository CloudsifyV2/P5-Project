// Small page behaviours. Server calls (like live search) are handled by htmx
// attributes in the templates, not here.

const searchInput = document.getElementById('search-input');
const searchResults = document.getElementById('search-results');
const searchForm = searchInput.form;

function clearResults() {
  searchResults.innerHTML = '';
}

// Press "/" anywhere to jump to the search box (as the keyboard hint shows).
document.addEventListener('keydown', (e) => {
  const el = document.activeElement;
  const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);

  if (e.key === '/' && !typing) {
    e.preventDefault();
    searchInput.focus();
  }
  if (e.key === 'Escape') {
    clearResults();
    if (userMenu) userMenu.open = false;
    if (el === searchInput) searchInput.blur();
    closeMenu();
  }
});

// htmx sends Enter to /search itself, so stop the browser leaving the page.
searchForm.addEventListener('submit', (e) => e.preventDefault());

// Clicking anywhere else closes the search results and the account menu.
const userMenu = document.querySelector('.user-menu');
document.addEventListener('click', (e) => {
  if (!searchForm.contains(e.target)) clearResults();
  if (userMenu && !userMenu.contains(e.target)) userMenu.open = false;
});

// Mobile menu: the sidebar slides in on narrow screens.
const sidebar = document.getElementById('sidebar');
const toggle = document.querySelector('.menu-toggle');
const scrim = document.querySelector('.scrim');

function openMenu() {
  sidebar.classList.add('is-open');
  scrim.hidden = false;
  toggle.setAttribute('aria-expanded', 'true');
}

function closeMenu() {
  sidebar.classList.remove('is-open');
  scrim.hidden = true;
  toggle.setAttribute('aria-expanded', 'false');
}

toggle.addEventListener('click', () => {
  sidebar.classList.contains('is-open') ? closeMenu() : openMenu();
});
scrim.addEventListener('click', closeMenu);
