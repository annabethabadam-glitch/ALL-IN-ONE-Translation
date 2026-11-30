// Dependency-free local preview for static pages and Vercel-compatible API handlers.
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const routes = {
  '/api/content': require('./api/content'),
  '/api/admin/login': require('./api/admin/login'),
  '/api/admin/status': require('./api/admin/status'),
  '/api/admin/content': require('./api/admin/content'),
  '/api/admin/logout': require('./api/admin/logout')
};
const staticFiles = new Set(['index.html','portfolio.html','fields.html','projects.html','about.html','admin.html','styles.css','pages.css','admin.css','theme.css','script.js','site.js','admin.js','theme.js','favicon.svg','content/site.json']);
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json' };

http.createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  if (routes[pathname]) return routes[pathname](req, res);
  let file = pathname === '/' ? 'index.html' : pathname.slice(1);
  if (!path.extname(file) && staticFiles.has(`${file}.html`)) file += '.html';
  if (!staticFiles.has(file) || req.method !== 'GET') { res.writeHead(404); return res.end('Not found'); }
  try {
    const data = await fs.readFile(path.join(__dirname, file));
    res.writeHead(200, { 'Content-Type': `${types[path.extname(file)]}; charset=utf-8`, 'X-Content-Type-Options': 'nosniff' });
    res.end(data);
  } catch (error) { res.writeHead(404); res.end('Not found'); }
}).listen(Number(process.env.PORT) || 8000, '0.0.0.0', () => console.log(`Website preview ready on port ${process.env.PORT || 8000}`));
