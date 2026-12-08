// Log in / Sign up page behaviours. Talking to the server is done by htmx
// attributes in the templates; this file only handles things in the browser.

// ---- Show / hide password ----
document.addEventListener('click', (e) => {
  const button = e.target.closest('[data-toggle-password]');
  if (!button) return;
  const input = button.parentElement.querySelector('input');
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  button.setAttribute('aria-pressed', String(show));
  button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  input.focus({ preventScroll: true });
});

// ---- Password strength meter (sign up) ----
const STRENGTH_LABELS = ['At least 8 characters.', 'Too short', 'Fair', 'Good', 'Strong'];

function passwordScore(password) {
  if (!password) return 0;
  if (password.length < 8) return 1;
  let score = 2;
  if (password.length >= 12) score++;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(password)).length;
  if (kinds >= 3) score++;
  if (password.length < 10 && kinds < 2) score--;
  return Math.max(1, Math.min(4, score));
}

document.addEventListener('input', (e) => {
  const input = e.target;
  if (!input.matches('[data-strength]')) return;
  const field = input.closest('.field');
  const score = passwordScore(input.value);
  field.querySelector('.strength').dataset.score = String(score);
  const label = field.querySelector('[data-strength-label]');
  if (label) label.textContent = STRENGTH_LABELS[score];
});

// ---- After htmx swaps in a response ----
document.addEventListener('htmx:afterSwap', () => {
  // Logged in / signed up: let the tick animation play, then go to the wiki.
  const success = document.querySelector('[data-redirect]');
  if (success) {
    setTimeout(() => window.location.assign(success.dataset.redirect), 1800);
    return;
  }

  // Errors: put the cursor where the problem is.
  const form = document.querySelector('.auth-form.is-invalid');
  if (!form) return;
  const target =
    form.querySelector('.field--error .field__input') ||
    form.querySelector('input[type="password"]');
  if (target) target.focus({ preventScroll: true });
});

// Swapping between Log in and Sign up: focus the first field once it is in.
document.addEventListener('htmx:afterSettle', (e) => {
  if (e.detail.elt && e.detail.elt.id === 'auth-card') {
    const first = document.querySelector('#auth-card .field__input');
    if (first && !first.value) first.focus({ preventScroll: true });
  }
});

// First visit: focus the first empty field.
const firstField = document.querySelector('.auth-form .field__input');
if (firstField && !firstField.value) firstField.focus({ preventScroll: true });
