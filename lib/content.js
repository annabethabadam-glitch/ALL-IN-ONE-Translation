const fs = require('node:fs/promises');
const path = require('node:path');

const REPO = 'annabethabadam-glitch/ALL-IN-ONE-Translation';
const BRANCH = 'main';
const FILE = 'content/site.json';
const API_URL = `https://api.github.com/repos/${REPO}/contents/${FILE}`;
const MAX_ITEMS = 60;
const fields = {
  services: { title: 120, description: 800 },
  portfolio: { category: 100, title: 140, description: 1000, label: 80 },
  fields: { title: 120, description: 800 },
  projects: { title: 140, description: 1200, label: 80 },
  reviews: { name: 120, role: 120, quote: 1600 }
};

function validateContent(content) {
  if (!content || typeof content !== 'object' || Array.isArray(content)) throw new Error('Invalid content object');
  const clean = {};
  for (const [section, shape] of Object.entries(fields)) {
    if (!Array.isArray(content[section]) || content[section].length > MAX_ITEMS) throw new Error(`Invalid ${section} list`);
    const ids = new Set();
    clean[section] = content[section].map(item => {
      if (!item || typeof item !== 'object' || !/^[a-z0-9-]{1,64}$/.test(item.id) || ids.has(item.id)) throw new Error(`Invalid or duplicate ID in ${section}`);
      ids.add(item.id);
      const result = { id: item.id };
      for (const [key, max] of Object.entries(shape)) {
        if (typeof item[key] !== 'string' || item[key].trim().length < 1 || item[key].length > max) throw new Error(`Invalid ${key} in ${section}`);
        result[key] = item[key].trim();
      }
      return result;
    });
  }
  if (!content.about || typeof content.about.heading !== 'string' || typeof content.about.body !== 'string' || !content.about.heading.trim() || !content.about.body.trim() || content.about.heading.length > 180 || content.about.body.length > 3000) throw new Error('Invalid about content');
  clean.about = { heading: content.about.heading.trim(), body: content.about.body.trim() };
  return clean;
}

function githubHeaders() {
  return { Accept: 'application/vnd.github+json', Authorization: `Bearer ${process.env.GITHUB_CONTENT_TOKEN}`, 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'all-in-one-translation-admin' };
}

async function readContent() {
  if (!process.env.GITHUB_CONTENT_TOKEN) {
    const bundled = JSON.parse(await fs.readFile(path.join(process.cwd(), FILE), 'utf8'));
    return { content: validateContent(bundled), sha: null };
  }
  const response = await fetch(`${API_URL}?ref=${BRANCH}`, { headers: githubHeaders(), cache: 'no-store' });
  if (!response.ok) throw new Error(`Content lookup failed (${response.status})`);
  const file = await response.json();
  const content = JSON.parse(Buffer.from(file.content.replace(/\n/g, ''), 'base64').toString('utf8'));
  return { content: validateContent(content), sha: file.sha };
}

async function writeContent(content) {
  if (!process.env.GITHUB_CONTENT_TOKEN) throw new Error('Content publishing is not configured');
  const clean = validateContent(content);
  const { sha } = await readContent();
  const response = await fetch(API_URL, {
    method: 'PUT', headers: { ...githubHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Update website content from admin editor', content: Buffer.from(JSON.stringify(clean, null, 2) + '\n').toString('base64'), sha, branch: BRANCH })
  });
  if (!response.ok) throw new Error(`Content update failed (${response.status})`);
  return clean;
}

module.exports = { validateContent, readContent, writeContent };
