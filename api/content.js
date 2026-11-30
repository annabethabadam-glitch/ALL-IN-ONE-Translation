const { json } = require('../lib/http');
const { readContent } = require('../lib/content');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  try {
    const { content } = await readContent();
    return json(res, 200, content);
  } catch (error) {
    return json(res, 503, { error: 'Content is temporarily unavailable' });
  }
};
