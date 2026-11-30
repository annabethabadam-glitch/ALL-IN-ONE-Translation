const { json, sameOrigin, readJSON, authorized, configured } = require('../../lib/http');
const { readContent, writeContent } = require('../../lib/content');

module.exports = async function handler(req, res) {
  if (!['GET', 'PUT'].includes(req.method)) return json(res, 405, { error: 'Method not allowed' });
  if (!configured()) return json(res, 503, { error: 'Admin publishing is not configured' });
  if (!authorized(req)) return json(res, 401, { error: 'Sign in to continue' });
  if (req.method === 'PUT' && !sameOrigin(req)) return json(res, 403, { error: 'Origin not allowed' });
  try {
    if (req.method === 'GET') {
      const { content } = await readContent();
      return json(res, 200, content);
    }
    const content = await readJSON(req);
    await writeContent(content);
    return json(res, 200, { ok: true });
  } catch (error) {
    if (error.message.startsWith('Invalid')) return json(res, 400, { error: error.message });
    return json(res, 503, { error: 'Publishing failed. Check repository permissions and try again.' });
  }
};
