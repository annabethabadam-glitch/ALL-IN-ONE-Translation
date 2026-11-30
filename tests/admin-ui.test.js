const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');
const { verifyPassword } = require('../lib/http');

const code = fs.readFileSync('admin.js', 'utf8');
function admin() {
  const elements = new Map();
  const timers = [];
  const storage = new Map();
  const element = selector => {
    if (!elements.has(selector)) elements.set(selector, {
      hidden: true, value: '', textContent: '', disabled: false, dataset: {}, style: { setProperty() {} },
      handlers: {}, addEventListener(type, handler) { this.handlers[type] = handler; },
      querySelector() { return { disabled: false }; },
      setAttribute() {}, append() {}, replaceChildren() {}
    });
    return elements.get(selector);
  };
  const document = { querySelector: element, querySelectorAll: () => [], createElement: () => ({}) };
  const sessionStorage = {
    getItem(key) { return storage.get(key) ?? null; },
    setItem(key, value) { storage.set(key, value); },
    removeItem(key) { storage.delete(key); }
  };
  const context = vm.createContext({
    document, sessionStorage, crypto: crypto.webcrypto, TextEncoder, window: { confirm: () => true },
    fetch: async () => ({ ok: true, json: async () => ({ ready: false }) }),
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
  process.env.ADMIN_PASSWORD_HASH = hash;
  process.env.SESSION_SECRET = secret;
  process.env.GITHUB_CONTENT_TOKEN = 'test-only-placeholder';
  try { assert.equal(verifyPassword('a-private-test-password'), true); }
  finally {
    delete process.env.ADMIN_PASSWORD_HASH;
    delete process.env.SESSION_SECRET;
    delete process.env.GITHUB_CONTENT_TOKEN;
  }
});

test('unconfigured admin displays setup instead of a misleading login form', async () => {
  const { element } = admin();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(element('#setup-panel').hidden, false);
  assert.equal(element('#login-panel').hidden, true);
  assert.equal(element('#editor-panel').hidden, true);
});
