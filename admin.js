const sections = {
  services: { description: 'Manage the services visitors can explore.', fields: ['title', 'description'] },
  portfolio: { description: 'Show work only when you have permission. Label illustrative examples clearly.', fields: ['category', 'title', 'description', 'label'] },
  fields: { description: 'Describe the subject areas you welcome.', fields: ['title', 'description'] },
  projects: { description: 'Add real projects or clearly labeled example briefs.', fields: ['title', 'description', 'label'] },
  reviews: { description: 'Publish only real reviews approved by the person quoted.', fields: ['name', 'role', 'quote'] },
  about: { description: 'Introduce your approach and story.', fields: ['heading', 'body'] }
};

const loginPanel = document.querySelector('#login-panel');
const editorPanel = document.querySelector('#editor-panel');
const loginStatus = document.querySelector('#login-status');
const saveStatus = document.querySelector('#save-status');
const workspace = document.querySelector('#editor-items');
let content;
let currentSection = 'services';

async function request(url, options = {}) {
  const response = await fetch(url, { credentials: 'same-origin', cache: 'no-store', ...options });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || `Request failed (${response.status})`);
  return body;
}

function field(label, value, onInput) {
  const wrap = document.createElement('label');
  wrap.className = 'editor-field';
  const caption = document.createElement('span');
  caption.textContent = label.replace(/([A-Z])/g, ' $1').replace(/^./, ch => ch.toUpperCase());
  const control = label === 'description' || label === 'quote' || label === 'body' ? document.createElement('textarea') : document.createElement('input');
  if (control.tagName === 'TEXTAREA') control.rows = label === 'body' ? 6 : 3;
  control.value = value;
  control.required = true;
  control.addEventListener('input', () => onInput(control.value));
  wrap.append(caption, control);
  return wrap;
}

function renderEditor() {
  const config = sections[currentSection];
  document.querySelector('#section-heading').textContent = currentSection === 'about' ? 'About' : currentSection[0].toUpperCase() + currentSection.slice(1);
  document.querySelector('#section-description').textContent = config.description;
  document.querySelector('#add-item').hidden = currentSection === 'about';
  document.querySelectorAll('.editor-tabs button').forEach(button => {
    const active = button.dataset.section === currentSection;
    button.classList.toggle('active', active);
    button.setAttribute('aria-current', active ? 'true' : 'false');
  });
  workspace.replaceChildren();
  if (currentSection === 'about') {
    config.fields.forEach(key => workspace.append(field(key, content.about[key], value => { content.about[key] = value; })));
    return;
  }
  const items = content[currentSection];
  if (!items.length) {
    const empty = document.createElement('p');
    empty.className = 'editor-empty';
    empty.textContent = currentSection === 'reviews' ? 'No reviews yet. Add only genuine feedback shared with permission.' : 'No items yet. Use Add item to get started.';
    workspace.append(empty);
  }
  items.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'editor-item';
    const top = document.createElement('div');
    top.className = 'editor-item-top';
    const title = document.createElement('strong');
    title.textContent = `${String(index + 1).padStart(2, '0')} / ${item.title || item.name || 'New item'}`;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${item.title || item.name || 'new item'}`);
    remove.addEventListener('click', () => { items.splice(index, 1); renderEditor(); });
    top.append(title, remove);
    card.append(top);
    config.fields.forEach(key => card.append(field(key, item[key], value => { item[key] = value; if (key === 'title' || key === 'name') title.textContent = `${String(index + 1).padStart(2, '0')} / ${value || 'New item'}`; })));
    workspace.append(card);
  });
}

async function loadEditor() {
  content = await request('api/admin/content');
  loginPanel.hidden = true;
  editorPanel.hidden = false;
  renderEditor();
}

document.querySelector('#login-form').addEventListener('submit', async event => {
  event.preventDefault();
  const password = document.querySelector('#admin-password').value;
  loginStatus.textContent = 'Signing in…';
  try {
    await request('api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
    document.querySelector('#admin-password').value = '';
    await loadEditor();
    loginStatus.textContent = '';
  } catch (error) { loginStatus.textContent = error.message; }
});

document.querySelectorAll('.editor-tabs button').forEach(button => button.addEventListener('click', () => { currentSection = button.dataset.section; renderEditor(); }));
document.querySelector('#add-item').addEventListener('click', () => {
  const id = `item-${crypto.randomUUID()}`;
  const item = { id };
  sections[currentSection].fields.forEach(key => { item[key] = ''; });
  content[currentSection].push(item);
  renderEditor();
  workspace.lastElementChild?.querySelector('input,textarea')?.focus();
});

document.querySelector('#save-content').addEventListener('click', async event => {
  const button = event.currentTarget;
  button.disabled = true;
  saveStatus.textContent = 'Publishing…';
  try {
    await request('api/admin/content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(content) });
    saveStatus.textContent = 'Published to the content repository. Refresh the public pages to see your changes.';
  } catch (error) { saveStatus.textContent = error.message; }
  button.disabled = false;
});

document.querySelector('#logout').addEventListener('click', async () => {
  await request('api/admin/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(() => {});
  content = null;
  editorPanel.hidden = true;
  loginPanel.hidden = false;
});

loadEditor().catch(() => {}); // Unauthenticated visitors see the sign-in panel.
