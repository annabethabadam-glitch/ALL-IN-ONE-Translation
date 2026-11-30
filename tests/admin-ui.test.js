const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');
const { verifyPassword } = require('../lib/http');

const code = fs.readFileSync('admin.js', 'utf8');
function admin(fetchImpl = async () => ({ ok: true, json: async () => ({ ready: false }) })) {
  const elements = new Map();
  const timers = [];
  const storage = new Map();
  const element = selector => {
    if (!elements.has(selector)) elements.set(selector, {
      hidden: true, value: '', textContent: '', disabled: false, dataset: {}, style: { setProperty() {} }, children: [],
      handlers: {}, addEventListener(type, handler) { this.handlers[type] = handler; },
      querySelector() { return { disabled: false }; },
      setAttribute(key, value) { this[key] = value; },
      append(...children) { this.children.push(...children); },
      replaceChildren() { this.children = []; }
    });
    return elements.get(selector);
  };
  let created = 0;
  const document = { querySelector: element, querySelectorAll: () => [], createElement: tag => {
    const node = element(`created-${++created}`);
    node.tagName = tag.toUpperCase();
    return node;
  } };
  const sessionStorage = {
    getItem(key) { return storage.get(key) ?? null; },
    setItem(key, value) { storage.set(key, value); },
    removeItem(key) { storage.delete(key); }
  };
  const context = vm.createContext({
    document, sessionStorage, crypto: crypto.webcrypto, TextEncoder, window: { confirm: () => true },
    fetch: fetchImpl,
    setTimeout: callback => { timers.push(callback); return timers.length; }, clearTimeout() {}, Date
  });
  vm.runInContext(code, context);
  return { element, storage, timers, context };
}

test('admin autosaves content as a draft in tab storage, not a publish request', () => {
  const { element, storage, timers, context } = admin();
  context.fixture = { services: [], portfolio: [], fields: [], projects: [], reviews: [], about: { heading: 'About', body: 'Text' } };
  vm.runInContext('content = fixture; markDirty();', context);
  assert.match(element('#save-status').textContent, /Saving draft/);
  timers[0]();
  const saved = JSON.parse(storage.get('aio-admin-content-draft-v1'));
  assert.equal(saved.content.about.heading, 'About');
  assert.match(element('#save-status').textContent, /Draft saved/);
  assert.equal(storage.has('admin-password'), false);
  vm.runInContext('clearDraft()', context);
  assert.equal(storage.size, 0);
});

test('old drafts preserve newer published language pairs on restore', () => {
  const { storage, context } = admin();
  const latest = JSON.parse(fs.readFileSync('content/site.json', 'utf8'));
  const { languagePairs, ...oldDraft } = latest;
  oldDraft.about.heading = 'Unpublished heading';
  storage.set('aio-admin-content-draft-v1', JSON.stringify({ content: oldDraft }));
  context.latest = latest;
  assert.equal(vm.runInContext('storedDraft(latest).about.heading', context), 'Unpublished heading');
  assert.equal(vm.runInContext('storedDraft(latest).languagePairs.length', context), languagePairs.length);
  storage.set('aio-admin-content-draft-v1', JSON.stringify({ content: { ...oldDraft, languagePairs: [] } }));
  assert.equal(vm.runInContext('storedDraft(latest).languagePairs.length', context), 0);
});

test('language pair editing is discoverable in the dashboard', () => {
  const html = fs.readFileSync('admin.html', 'utf8');
  assert.match(html, /data-section="languagePairs">Language pairs/);
  assert.match(code, /Nigerian languages are excluded/);
  assert.match(code, /fields: \['source', 'target', 'context'\]/);
});

test('language-pair fields can be edited and autosaved as a draft', () => {
  const { element, timers, context } = admin();
  context.fixture = JSON.parse(fs.readFileSync('content/site.json', 'utf8'));
  vm.runInContext("content = fixture; currentSection = 'languagePairs'; renderEditor();", context);
  assert.equal(element('#section-heading').textContent, 'Language pairs');
  const cards = element('#editor-items').children;
  assert.equal(cards.length, 6);
  const firstCard = cards[0];
  assert.match(firstCard.children[0].children[0].textContent, /English → French/);
  const sourceControl = firstCard.children[1].children[1];
  sourceControl.value = 'Italian';
  sourceControl.handlers.input();
  assert.equal(context.fixture.languagePairs[0].source, 'Italian');
  assert.match(firstCard.children[0].children[0].textContent, /Italian → French/);
  timers[0]();
  assert.match(element('#save-status').textContent, /Draft saved/);
});

test('private browser generator creates a hash the server can verify', async () => {
  const { element } = admin();
  element('#setup-password').value = 'a-private-test-password';
  element('#setup-confirm').value = 'a-private-test-password';
  const submit = element('#setup-generator').handlers.submit;
  await submit({ preventDefault() {}, currentTarget: { querySelector: () => ({ disabled: false }) } });
  const hash = element('#generated-hash').value;
  const secret = element('#generated-secret').value;
  assert.match(hash, /^pbkdf2\$600000\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
  assert.match(secret, /^[0-9a-f]{64}$/);
  assert.equal(element('#setup-password').value, '');
  assert.equal(element('#setup-confirm').value, '');
  assert.equal(element('#setup-values').hidden, false);
  process.env.ADMIN_EMAIL = 'owner@example.test';
  process.env.ADMIN_PASSWORD_HASH = hash;
  process.env.SESSION_SECRET = secret;
  process.env.GITHUB_CONTENT_TOKEN = 'test-only-placeholder';
  try { assert.equal(verifyPassword('a-private-test-password'), true); }
  finally {
    delete process.env.ADMIN_EMAIL;
    delete process.env.ADMIN_PASSWORD_HASH;
    delete process.env.SESSION_SECRET;
    delete process.env.GITHUB_CONTENT_TOKEN;
  }
});

test('sign-in submits both fields without saving either in tab storage', async () => {
  const requests = [];
  const fixture = JSON.parse(fs.readFileSync('content/site.json', 'utf8'));
  const { element, storage } = admin(async (url, options) => {
    requests.push({ url, options });
    return { ok: true, json: async () => url === 'api/admin/content' ? fixture : { ready: false, ok: true } };
  });
  element('#admin-email').value = 'owner@example.test';
  element('#admin-password').value = 'a-private-test-password';
  await element('#login-form').handlers.submit({ preventDefault() {}, currentTarget: { querySelector: () => ({ disabled: false }) } });
  const loginRequest = requests.find(request => request.url === 'api/admin/login');
  assert.deepEqual(JSON.parse(loginRequest.options.body), { email: 'owner@example.test', password: 'a-private-test-password' });
  assert.equal(element('#admin-email').value, '');
  assert.equal(element('#admin-password').value, '');
  assert.equal(storage.size, 0);
});

test('unconfigured admin displays setup instead of a misleading login form', async () => {
  const { element } = admin();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(element('#setup-panel').hidden, false);
  assert.equal(element('#login-panel').hidden, true);
  assert.equal(element('#editor-panel').hidden, true);
});
