const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { validateContent, readContent, writeContent } = require('../lib/content');
const { configured, verifyEmail, verifyPassword, authorized, sameOrigin } = require('../lib/http');
const login = require('../api/admin/login');
const adminContent = require('../api/admin/content');
const adminStatus = require('../api/admin/status');

const fixture = JSON.parse(fs.readFileSync('content/site.json', 'utf8'));
function response() {
  const headers = {};
  return { headers, setHeader(k, v) { headers[k] = v; }, end(text) { this.body = JSON.parse(text); } };
}

test('bundled content has the expected editable sections', () => {
  const clean = validateContent(fixture);
  assert.equal(clean.services.length, 4);
  assert.equal(clean.reviews.length, 0);
  assert.equal(clean.portfolio.length, 6);
  assert.equal(clean.languagePairs.length, 6);
  assert.ok(clean.portfolio.every(item => item.label === 'Illustrative example'));
  assert.throws(() => validateContent({ ...fixture, services: [{ id: 'x', title: '', description: 'bad' }] }), /Invalid title/);
  assert.throws(() => validateContent({ ...fixture, fields: [fixture.fields[0], fixture.fields[0]] }), /duplicate ID/);
});

test('older content remains readable and pair validation enforces the language restriction', () => {
  const { languagePairs, ...oldContent } = fixture;
  assert.deepEqual(validateContent(oldContent).languagePairs, []);
  assert.throws(() => validateContent({ ...fixture, languagePairs: null }), /Invalid languagePairs list/);
  assert.throws(() => validateContent({ ...fixture, languagePairs: [languagePairs[0], languagePairs[0]] }), /duplicate ID/);
  assert.throws(() => validateContent({ ...fixture, languagePairs: [{ ...languagePairs[0], source: '' }] }), /Invalid source/);
  assert.throws(() => validateContent({ ...fixture, languagePairs: [{ ...languagePairs[0], target: 'Yorùbá' }] }), /Nigerian languages are excluded/);
  assert.throws(() => validateContent({ ...fixture, languagePairs: [{ ...languagePairs[0], source: 'Igbo' }] }), /Nigerian languages are excluded/);
  assert.throws(() => validateContent({ ...fixture, languagePairs: [{ ...languagePairs[0], target: 'English' }] }), /two different languages/);
  const longList = Array.from({ length: 61 }, (_, i) => ({ ...languagePairs[0], id: `route-${i}` }));
  assert.throws(() => validateContent({ ...fixture, languagePairs: longList }), /Invalid languagePairs list/);
});

test('admin requires credentials and rejects unauthenticated writes', async () => {
  const original = { ...process.env };
  delete process.env.ADMIN_EMAIL;
  delete process.env.ADMIN_PASSWORD_HASH;
  delete process.env.SESSION_SECRET;
  delete process.env.GITHUB_CONTENT_TOKEN;
  const req = { method: 'PUT', headers: { host: 'localhost:8000', origin: 'http://localhost:8000' } };
  const res = response();
  await adminContent(req, res);
  assert.equal(res.statusCode, 503);
  Object.assign(process.env, original);
});

test('password verification and signed cookie enforce access', async () => {
  const password = 'a-long-private-password';
  const salt = crypto.randomBytes(16);
  process.env.ADMIN_EMAIL = 'owner@example.test';
  process.env.ADMIN_PASSWORD_HASH = `${salt.toString('hex')}$${crypto.scryptSync(password, salt, 64).toString('hex')}`;
  process.env.SESSION_SECRET = 'a-unique-session-secret-longer-than-32-characters';
  process.env.GITHUB_CONTENT_TOKEN = 'test-only-placeholder';
  assert.equal(verifyEmail(' OWNER@EXAMPLE.TEST '), true);
  assert.equal(verifyEmail('other@example.test'), false);
  assert.equal(verifyPassword(password), true);
  assert.equal(verifyPassword('wrong-password'), false);
  const req = { method: 'POST', headers: { host: 'localhost:8000', origin: 'http://localhost:8000', 'content-type': 'application/json' }, body: { email: 'Owner@Example.Test', password }, socket: { remoteAddress: 'test-ip' } };
  for (const body of [{ email: 'other@example.test', password }, { email: 'owner@example.test', password: 'wrong-password' }, { password }]) {
    const denied = response();
    await login({ ...req, body }, denied);
    assert.equal(denied.statusCode, 401);
    assert.deepEqual(denied.body, { error: 'Invalid email or password' });
    assert.equal(denied.headers['Set-Cookie'], undefined);
  }
  const res = response();
  await login(req, res);
  assert.equal(res.statusCode, 200);
  const cookie = res.headers['Set-Cookie'].split(';')[0];
  assert.equal(authorized({ headers: { cookie } }), true);
  assert.equal(authorized({ headers: { cookie: `${cookie}altered` } }), false);
  assert.equal(sameOrigin({ headers: { origin: 'https://another-site.test', host: 'localhost:8000' } }), false);
  delete process.env.ADMIN_EMAIL;
  delete process.env.ADMIN_PASSWORD_HASH;
  delete process.env.SESSION_SECRET;
  delete process.env.GITHUB_CONTENT_TOKEN;
});

test('GitHub-backed publishing validates content and commits to main', async () => {
  const previousFetch = global.fetch;
  const previousToken = process.env.GITHUB_CONTENT_TOKEN;
  process.env.GITHUB_CONTENT_TOKEN = 'test-only-placeholder';
  const requests = [];
  global.fetch = async (url, options) => {
    requests.push({ url, options });
    if (options.method === 'PUT') return { ok: true, json: async () => ({}) };
    return { ok: true, json: async () => ({ sha: 'existing-sha', content: Buffer.from(JSON.stringify(fixture)).toString('base64') }) };
  };
  try {
    const { content } = await readContent();
    content.services[0].title = 'Updated service';
    await writeContent(content);
    assert.equal(requests.length, 3);
    const saved = JSON.parse(requests[2].options.body);
    assert.equal(saved.sha, 'existing-sha');
    assert.equal(saved.branch, 'main');
    const published = JSON.parse(Buffer.from(saved.content, 'base64').toString());
    assert.equal(published.services[0].title, 'Updated service');
    assert.deepEqual(published.languagePairs, fixture.languagePairs);
    assert.throws(() => validateContent({ ...fixture, reviews: [{ id: 'r1', name: 'Person', role: '', quote: 'Words' }] }), /Invalid role/);
  } finally {
    global.fetch = previousFetch;
    if (previousToken === undefined) delete process.env.GITHUB_CONTENT_TOKEN;
    else process.env.GITHUB_CONTENT_TOKEN = previousToken;
  }
});

test('setup status reports readiness without exposing secrets', async () => {
  const previous = {
    email: process.env.ADMIN_EMAIL,
    hash: process.env.ADMIN_PASSWORD_HASH,
    secret: process.env.SESSION_SECRET,
    token: process.env.GITHUB_CONTENT_TOKEN
  };
  try {
    delete process.env.ADMIN_EMAIL;
    delete process.env.ADMIN_PASSWORD_HASH;
    delete process.env.SESSION_SECRET;
    delete process.env.GITHUB_CONTENT_TOKEN;
    const result = response();
    adminStatus({ method: 'GET' }, result);
    assert.deepEqual(result.body, { ready: false });
    assert.equal(result.statusCode, 200);
    assert.equal(JSON.stringify(result.body).includes('password'), false);
  } finally {
    for (const [key, value] of Object.entries({ ADMIN_EMAIL: previous.email, ADMIN_PASSWORD_HASH: previous.hash, SESSION_SECRET: previous.secret, GITHUB_CONTENT_TOKEN: previous.token })) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
});

test('browser-generated PBKDF2 hash verifies with server-side authentication', async () => {
  const password = 'a-test-only-admin-password';
  const salt = crypto.randomBytes(16);
  const key = await crypto.webcrypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.webcrypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 300000 }, key, 512);
  process.env.ADMIN_EMAIL = 'owner@example.test';
  process.env.ADMIN_PASSWORD_HASH = `pbkdf2$300000$${salt.toString('hex')}$${Buffer.from(bits).toString('hex')}`;
  process.env.SESSION_SECRET = 'a-long-test-only-session-secret-123456789';
  process.env.GITHUB_CONTENT_TOKEN = 'test-only-placeholder';
  try {
    assert.equal(verifyPassword(password), true);
    assert.equal(verifyPassword('incorrect'), false);
    delete process.env.ADMIN_EMAIL;
    assert.equal(configured(), false);
    process.env.ADMIN_EMAIL = 'owner@example.test';
    const result = response();
    adminStatus({ method: 'GET' }, result);
    assert.deepEqual(result.body, { ready: true });
  } finally {
    delete process.env.ADMIN_EMAIL;
    delete process.env.ADMIN_PASSWORD_HASH;
    delete process.env.SESSION_SECRET;
    delete process.env.GITHUB_CONTENT_TOKEN;
  }
});
