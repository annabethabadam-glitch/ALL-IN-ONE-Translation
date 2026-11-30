const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const code = fs.readFileSync(path.join(__dirname, '..', 'theme.js'), 'utf8');

function loadTheme({ saved = null, systemDark = false, storageFails = false } = {}) {
  const values = new Map(saved ? [['aio-theme', saved]] : []);
  const meta = { content: '#f6f7fb' };
  const root = { dataset: {}, style: {} };
  let toggle;
  let onReady;
  const header = { querySelector: () => ({}), insertBefore(button) { toggle = button; } };
  const document = {
    documentElement: root,
    querySelector(selector) {
      if (selector.startsWith('meta[')) return meta;
      if (selector === '.theme-toggle') return toggle;
      if (selector === '.site-header, .admin-header') return header;
      return null;
    },
    createElement() {
      return {
        attributes: {},
        setAttribute(key, value) { this.attributes[key] = value; },
        append(child) { this.firstElementChild = child; },
        addEventListener(type, callback) { if (type === 'click') this.click = callback; }
      };
    },
    addEventListener(type, callback) { if (type === 'DOMContentLoaded') onReady = callback; }
  };
  const window = {
    matchMedia: () => ({ matches: systemDark, addEventListener() {} }),
    localStorage: {
      getItem(key) { if (storageFails) throw new Error('blocked'); return values.get(key) ?? null; },
      setItem(key, value) { if (storageFails) throw new Error('blocked'); values.set(key, value); }
    }
  };
  vm.runInNewContext(code, { document, window });
  onReady();
  return { root, meta, toggle, values };
}

test('system preference initializes dark mode and toggle persists light mode', () => {
  const page = loadTheme({ systemDark: true });
  assert.equal(page.root.dataset.theme, 'dark');
  assert.equal(page.meta.content, '#151427');
  assert.equal(page.toggle.attributes['aria-label'], 'Switch to light mode');
  assert.equal(page.toggle.attributes['aria-pressed'], 'true');
  page.toggle.click();
  assert.equal(page.root.dataset.theme, 'light');
  assert.equal(page.values.get('aio-theme'), 'light');
  assert.equal(page.toggle.attributes['aria-label'], 'Switch to dark mode');
  assert.equal(loadTheme({ saved: page.values.get('aio-theme'), systemDark: true }).root.dataset.theme, 'light');
});

test('toggle still works when browser storage is unavailable', () => {
  const page = loadTheme({ storageFails: true });
  assert.equal(page.root.dataset.theme, 'light');
  page.toggle.click();
  assert.equal(page.root.dataset.theme, 'dark');
});

test('every public page and admin load the shared theme assets', () => {
  for (const page of ['index.html','portfolio.html','fields.html','projects.html','about.html','admin.html']) {
    const html = fs.readFileSync(path.join(__dirname, '..', page), 'utf8');
    assert.match(html, /theme\.js/);
    assert.match(html, /theme\.css/);
  }
});
