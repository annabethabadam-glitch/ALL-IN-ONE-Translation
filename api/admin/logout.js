const { json, sameOrigin, clearSession } = require('../../lib/http');

module.exports = function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!sameOrigin(req)) return json(res, 403, { error: 'Origin not allowed' });
  clearSession(res);
  return json(res, 200, { ok: true });
};
