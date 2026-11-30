const crypto = require('node:crypto');
const COOKIE = 'aio_admin';
const SESSION_SECONDS = 12 * 60 * 60;

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // Non-browser clients still need the signed session cookie.
  try { return new URL(origin).host === req.headers.host; } catch { return false; }
}

async function readJSON(req) {
  if (!req.headers['content-type']?.startsWith('application/json')) throw new Error('Expected JSON');
  if (req.body && typeof req.body === 'object') return req.body; // Vercel parses JSON bodies.
  let text = '';
  for await (const chunk of req) {
    text += chunk;
    if (text.length > 100000) throw new Error('Request too large');
  }
  return JSON.parse(text);
}

function validPasswordHash(hash) {
  if (typeof hash !== 'string') return false;
  if (/^[a-f0-9]{32}\$[a-f0-9]{128}$/.test(hash)) return true; // Existing scrypt setup.
  const parts = hash.split('$');
  return parts.length === 4 && parts[0] === 'pbkdf2' && Number.isInteger(Number(parts[1])) && Number(parts[1]) >= 300000 && Number(parts[1]) <= 1000000 && /^[a-f0-9]{32}$/.test(parts[2]) && /^[a-f0-9]{128}$/.test(parts[3]);
}

function configured() {
  const email = process.env.ADMIN_EMAIL;
  return !!(typeof email === 'string' && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
    validPasswordHash(process.env.ADMIN_PASSWORD_HASH) && process.env.SESSION_SECRET &&
    process.env.SESSION_SECRET.length >= 32 && process.env.GITHUB_CONTENT_TOKEN);
}

function verifyEmail(email) {
  if (!configured() || typeof email !== 'string' || email.length > 254) return false;
  const normalize = value => value.trim().toLowerCase();
  const supplied = crypto.createHash('sha256').update(normalize(email)).digest();
  const expected = crypto.createHash('sha256').update(normalize(process.env.ADMIN_EMAIL)).digest();
  return crypto.timingSafeEqual(supplied, expected);
}

function verifyPassword(password) {
  if (!configured() || typeof password !== 'string' || password.length > 256) return false;
  const parts = process.env.ADMIN_PASSWORD_HASH.split('$');
  const modern = parts[0] === 'pbkdf2';
  const salt = Buffer.from(modern ? parts[2] : parts[0], 'hex');
  const expected = Buffer.from(modern ? parts[3] : parts[1], 'hex');
  const actual = modern ? crypto.pbkdf2Sync(password, salt, Number(parts[1]), 64, 'sha256') : crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(actual, expected);
}

function signature(payload) {
  return crypto.createHmac('sha256', process.env.SESSION_SECRET).update(payload).digest('base64url');
}

function makeSession(res, req) {
  const payload = `${Date.now() + SESSION_SECONDS * 1000}.${crypto.randomBytes(12).toString('hex')}`;
  const token = `${payload}.${signature(payload)}`;
  const secure = req.headers['x-forwarded-proto'] === 'https' || (req.headers.host && !req.headers.host.startsWith('localhost') && !req.headers.host.startsWith('127.0.0.1'));
  res.setHeader('Set-Cookie', `${COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=${SESSION_SECONDS}${secure ? '; Secure' : ''}`);
}

function clearSession(res) { res.setHeader('Set-Cookie', `${COOKIE}=; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=0`); }

function authorized(req) {
  if (!configured()) return false;
  const token = (req.headers.cookie || '').split(';').map(s => s.trim()).find(s => s.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3 || !/^\d+$/.test(parts[0]) || Number(parts[0]) < Date.now()) return false;
  const payload = `${parts[0]}.${parts[1]}`;
  const supplied = Buffer.from(parts[2]);
  const expected = Buffer.from(signature(payload));
  return supplied.length === expected.length && crypto.timingSafeEqual(supplied, expected);
}

module.exports = { json, sameOrigin, readJSON, configured, verifyEmail, verifyPassword, makeSession, clearSession, authorized };
