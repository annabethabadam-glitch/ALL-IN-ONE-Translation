const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { validateContent, readContent, writeContent } = require('../lib/content');
const { verifyPassword, authorized, sameOrigin } = require('../lib/http');
const login = require('../api/admin/login');
const adminContent = require('../api/admin/content');

const fixture = JSON.parse(fs.readFileSync('content/site.json', 'utf8'));
function response() {
  const headers = {};
  return { headers, setHeader(k, v) { headers[k] = v; }, end(text) { this.body = JSON.parse(text); } };
}

test('bundled content has the expected editable sections', () => {
  const clean = validateContent(fixture);
  assert.equal(clean.services.length, 4);
  assert.equal(clean.reviews.length, 0);
  assert.throws(() => validateContent({ ...fixture, services: [{ id: 'x', title: '', description: 'bad' }] }), /Invalid title/);
  assert.throws(() => validateContent({ ...fixture, fields: [fixture.fields[0], fixture.fields[0]] }), /duplicate ID/);
});

test('admin requires credentials and rejects unauthenticated writes', async () => {
  const original = { ...process.env };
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
  process.env.ADMIN_PASSWORD_HASH = `${salt.toString('hex')}$${crypto.scryptSync(password, salt, 64).toString('hex')}`;
  process.env.SESSION_SECRET = 'a-unique-session-secret-longer-than-32-characters';
  process.env.GITHUB_CONTENT_TOKEN = 'test-only-placeholder';
  assert.equal(verifyPassword(password), true);
  assert.equal(verifyPassword('wrong-password'), false);
  const req = { method: 'POST', headers: { host: 'localhost:8000', origin: 'http://localhost:8000', 'content-type': 'application/json' }, body: { password }, socket: { remoteAddress: 'test-ip' } };
  const res = response();
  await login(req, res);
  assert.equal(res.statusCode, 200);
  const cookie = res.headers['Set-Cookie'].split(';')[0];
  assert.equal(authorized({ headers: { cookie } }), true);
  assert.equal(authorized({ headers: { cookie: `${cookie}altered` } }), false);
  assert.equal(sameOrigin({ headers: { origin: 'https://another-site.test', host: 'localhost:8000' } }), false);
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
    assert.equal(JSON.parse(Buffer.from(saved.content, 'base64').toString()).services[0].title, 'Updated service');
    assert.throws(() => validateContent({ ...fixture, reviews: [{ id: 'r1', name: 'Person', role: '', quote: 'Words' }] }), /Invalid role/);
  } finally {
    global.fetch = previousFetch;
    if (previousToken === undefined) delete process.env.GITHUB_CONTENT_TOKEN;
    else process.env.GITHUB_CONTENT_TOKEN = previousToken;
  }
});
