// Press "/" anywhere to jump to the search box (as the keyboard hint in the design shows).
const searchInput = document.getElementById('search-input');

document.addEventListener('keydown', (e) => {
  const tag = document.activeElement && document.activeElement.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement.isContentEditable;

  if (e.key === '/' && !typing) {
    e.preventDefault();
    searchInput.focus();
  }
  if (e.key === 'Escape') {
    if (document.activeElement === searchInput) searchInput.blur();
    closeMenu();
  }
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
