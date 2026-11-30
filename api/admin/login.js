const { json, sameOrigin, readJSON, configured, verifyEmail, verifyPassword, makeSession } = require('../../lib/http');
const attempts = new Map();

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!sameOrigin(req)) return json(res, 403, { error: 'Origin not allowed' });
  if (!configured()) return json(res, 503, { error: 'Admin publishing is not configured' });
  const key = req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress || 'unknown';
  const record = attempts.get(key) || { count: 0, until: Date.now() + 15 * 60 * 1000 };
  if (record.until < Date.now()) { record.count = 0; record.until = Date.now() + 15 * 60 * 1000; }
  if (record.count >= 5) return json(res, 429, { error: 'Too many attempts. Try again later.' });
  try {
    const { email, password } = await readJSON(req);
    // Check both fields on every attempt; do not reveal which one was wrong.
    const emailMatches = verifyEmail(email);
    const passwordMatches = verifyPassword(password);
    if (!emailMatches || !passwordMatches) {
      record.count++;
      attempts.set(key, record);
      return json(res, 401, { error: 'Invalid email or password' });
    }
    attempts.delete(key);
    makeSession(res, req);
    return json(res, 200, { ok: true });
  } catch (error) { return json(res, 400, { error: 'Invalid request' }); }
};
