// Public content is fetched from the backend when available, with the bundled JSON as a static fallback.
function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function appendCard(parent, card) { parent.appendChild(card); }

function renderServices(items) {
  const root = document.querySelector('#services-list');
  if (!root) return;
  items.forEach((item, index) => {
    const card = node('article', 'service-card glass-card');
    card.append(node('div', 'service-icon icon-lilac', '✳'), node('div', 'card-index', `${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`), node('h3', '', item.title), node('p', '', item.description));
    const link = node('a', '', 'Prepare a brief ↗');
    link.href = '#brief';
    card.append(link);
    appendCard(root, card);
  });
}

function renderPortfolio(items) {
  const root = document.querySelector('#portfolio-list');
  if (!root) return;
  const colors = ['visual-product', 'visual-document', 'visual-story'];
  items.forEach((item, index) => {
    const card = node('article', 'work-card');
    const art = node('div', `work-visual portfolio-art ${colors[index % colors.length]}`);
    art.setAttribute('aria-hidden', 'true');
    art.append(node('span', 'portfolio-art-symbol', ['✳', '◎', '✦'][index % 3]));
    const text = node('div', 'work-card-text');
    text.append(node('span', '', item.category), node('h3', '', item.title), node('p', '', item.description), node('small', 'content-label', item.label));
    card.append(art, text);
    appendCard(root, card);
  });
}

function renderLanguagePairs(items) {
  const root = document.querySelector('#language-pairs-list');
  if (!root) return;
  if (!items.length) { root.append(node('p', 'empty-state', 'Example language routes will appear here soon.')); return; }
  items.forEach((item, index) => {
    const card = node('article', 'pair-card glass-card');
    const route = node('h3', 'pair-route');
    route.append(node('span', 'pair-language', item.source), node('span', 'pair-arrow', '→'), node('span', 'pair-language', item.target));
    card.append(node('span', 'pair-index', `${String(index + 1).padStart(2, '0')} / EXAMPLE ROUTE`), route, node('p', '', item.context), node('span', 'pair-spark', '✳'));
    root.append(card);
  });
}

function renderFields(items) {
  const root = document.querySelector('#fields-list');
  if (!root) return;
  items.forEach((item, index) => {
    const card = node('article', 'field-card glass-card');
    card.append(node('div', 'field-card-top', `${String(index + 1).padStart(2, '0')}  /  ✳`), node('h3', '', item.title), node('p', '', item.description));
    appendCard(root, card);
  });
}

function renderProjects(items) {
  const root = document.querySelector('#projects-list');
  if (!root) return;
  if (!items.length) { root.append(node('p', 'empty-state', 'Project stories will appear here when they are ready to share.')); return; }
  items.forEach((item, index) => {
    const card = node('article', 'project-card glass-card');
    card.append(node('span', 'project-index', `${String(index + 1).padStart(2, '0')} / PROJECT`), node('h3', '', item.title), node('p', '', item.description), node('span', 'content-label', item.label));
    appendCard(root, card);
  });
}

function renderReviews(items) {
  const root = document.querySelector('#reviews-list');
  if (!root) return;
  if (!items.length) { root.append(node('p', 'empty-state', 'No reviews published yet. Only real, permissioned client feedback will appear here.')); return; }
  items.forEach(item => {
    const card = node('blockquote', 'review-card glass-card');
    card.append(node('span', 'review-mark', '“'), node('p', '', item.quote), node('footer', '', `${item.name}${item.role ? ` · ${item.role}` : ''}`));
    appendCard(root, card);
  });
}

async function loadContent() {
  for (const url of ['api/content', 'content/site.json']) {
    try {
      const response = await fetch(url, { cache: 'no-store' });
      if (!response.ok) continue;
      const content = await response.json();
      renderServices(content.services || []);
      renderPortfolio(content.portfolio || []);
      renderLanguagePairs(content.languagePairs || []);
      renderFields(content.fields || []);
      renderProjects(content.projects || []);
      renderReviews(content.reviews || []);
      const heading = document.querySelector('#about-heading');
      const body = document.querySelector('#about-body');
      if (heading) heading.textContent = content.about?.heading || '';
      if (body) body.textContent = content.about?.body || '';
      return;
    } catch (error) { /* Try the bundled static copy. */ }
  }
  const target = document.querySelector('[aria-live="polite"]');
  if (target) target.textContent = 'Content is temporarily unavailable. Please try again later.';
}

loadContent();
