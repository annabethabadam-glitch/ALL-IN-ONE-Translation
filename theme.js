// Apply the theme before the page paints, then add one accessible toggle to each page header.
(() => {
  const key = 'aio-theme';
  const media = window.matchMedia?.('(prefers-color-scheme: dark)');
  let saved;
  try { saved = window.localStorage.getItem(key); } catch { saved = null; }
  let theme = saved === 'dark' || saved === 'light' ? saved : media?.matches ? 'dark' : 'light';

  function apply(next) {
    theme = next;
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = next === 'dark' ? '#151427' : '#f6f7fb';
    const button = document.querySelector('.theme-toggle');
    if (button) {
      const dark = next === 'dark';
      button.setAttribute('aria-pressed', String(dark));
      button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
      button.firstElementChild.textContent = dark ? '☀' : '☾';
    }
  }

  apply(theme);
  if (media?.addEventListener) media.addEventListener('change', event => {
    let preference;
    try { preference = window.localStorage.getItem(key); } catch { preference = null; }
    if (preference !== 'dark' && preference !== 'light') apply(event.matches ? 'dark' : 'light');
  });

  document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.site-header, .admin-header');
    if (!header) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    const icon = document.createElement('span');
    icon.setAttribute('aria-hidden', 'true');
    button.append(icon);
    const before = header.querySelector('.header-cta, .admin-back, .menu-toggle');
    header.insertBefore(button, before || null);
    button.addEventListener('click', () => {
      const next = theme === 'dark' ? 'light' : 'dark';
      try { window.localStorage.setItem(key, next); } catch { /* Theme still works for this page. */ }
      apply(next);
    });
    apply(theme);
  });
})();
