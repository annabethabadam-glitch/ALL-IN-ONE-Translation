const sections = {
  services: { description: 'Manage the services visitors can explore.', fields: ['title', 'description'] },
  portfolio: { description: 'Show work only when you have permission. Label illustrative examples clearly.', fields: ['category', 'title', 'description', 'label'] },
  languagePairs: { title: 'Language pairs', description: 'Example routes only, not guaranteed availability. Nigerian languages are excluded: check both languages before publishing.', fields: ['source', 'target', 'context'] },
  fields: { description: 'Describe the subject areas you welcome.', fields: ['title', 'description'] },
  projects: { description: 'Add real projects or clearly labeled example briefs.', fields: ['title', 'description', 'label'] },
  reviews: { description: 'Publish only real reviews approved by the person quoted.', fields: ['name', 'role', 'quote'] },
  about: { description: 'Introduce your approach and story.', fields: ['heading', 'body'] }
};
const DRAFT_KEY = 'aio-admin-content-draft-v1';
const setupPanel = document.querySelector('#setup-panel');
const loginPanel = document.querySelector('#login-panel');
const editorPanel = document.querySelector('#editor-panel');
const loginStatus = document.querySelector('#login-status');
const saveStatus = document.querySelector('#save-status');
const workspace = document.querySelector('#editor-items');
const draftBanner = document.querySelector('#draft-banner');
let content;
let currentSection = 'services';
let draftTimer;
let dirty = false;
let pendingDraft = null;

async function request(url, options = {}) {
  const response = await fetch(url, { credentials: 'same-origin', cache: 'no-store', ...options });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || `Request failed (${response.status})`);
  return body;
}

function storedDraft(latest) {
  try {
    const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY));
    if (draft && ['services','portfolio','fields','projects','reviews'].every(key => Array.isArray(draft.content?.[key])) && draft.content.about && typeof draft.content.about.heading === 'string') {
      // A draft from before this section existed must not erase newer published pairs.
      if (draft.content.languagePairs === undefined) return { ...draft.content, languagePairs: latest.languagePairs || [] };
      if (Array.isArray(draft.content.languagePairs)) return draft.content;
    }
  } catch (error) { /* Browser storage may be disabled. */ }
  return null;
}

function clearDraft() {
  clearTimeout(draftTimer);
  try { sessionStorage.removeItem(DRAFT_KEY); } catch (error) { /* Storage is optional. */ }
}

function requireDraftDecision(pending) {
  draftBanner.hidden = !pending;
  document.querySelector('.editor-layout').inert = pending;
  document.querySelector('#save-content').disabled = pending;
}

function saveDraft() {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ content, savedAt: Date.now() }));
    saveStatus.textContent = 'Draft saved in this tab. Publish changes when you are ready.';
  } catch (error) { saveStatus.textContent = 'Unsaved changes. Browser draft storage is unavailable; publish to keep them.'; }
}

function markDirty() {
  dirty = true;
  pendingDraft = null;
  requireDraftDecision(false);
  saveStatus.textContent = 'Saving draft in this tab…';
  clearTimeout(draftTimer);
  draftTimer = setTimeout(saveDraft, 450);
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
  control.addEventListener('input', () => { onInput(control.value); markDirty(); });
  wrap.append(caption, control);
  return wrap;
}

function itemName(item) {
  return item.source && item.target ? `${item.source} → ${item.target}` : item.title || item.name || item.source || item.target || 'New item';
}

function renderEditor() {
  const config = sections[currentSection];
  document.querySelector('#section-heading').textContent = config.title || (currentSection === 'about' ? 'About' : currentSection[0].toUpperCase() + currentSection.slice(1));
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
    card.style.setProperty('--card-index', Math.min(index, 8));
    const top = document.createElement('div');
    top.className = 'editor-item-top';
    const title = document.createElement('strong');
    title.textContent = `${String(index + 1).padStart(2, '0')} / ${itemName(item)}`;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${itemName(item)}`);
    remove.addEventListener('click', () => { items.splice(index, 1); markDirty(); renderEditor(); });
    top.append(title, remove);
    card.append(top);
    config.fields.forEach(key => card.append(field(key, item[key], value => {
      item[key] = value;
      if (['title', 'name', 'source', 'target'].includes(key)) {
        title.textContent = `${String(index + 1).padStart(2, '0')} / ${itemName(item)}`;
        remove.setAttribute('aria-label', `Remove ${itemName(item)}`);
      }
    })));
    workspace.append(card);
  });
}

async function loadEditor() {
  const latest = await request('api/admin/content');
  content = latest;
  setupPanel.hidden = true;
  loginPanel.hidden = true;
  editorPanel.hidden = false;
  dirty = false;
  renderEditor();
  const draft = storedDraft(latest);
  if (draft && JSON.stringify(draft) !== JSON.stringify(latest)) {
    pendingDraft = draft;
    requireDraftDecision(true);
    saveStatus.textContent = 'An unpublished draft from this tab is ready to restore.';
  } else {
    pendingDraft = null;
    requireDraftDecision(false);
    if (draft) clearDraft();
  }
}

async function checkSetup() {
  const status = await request('api/admin/status');
  if (!status.ready) {
    editorPanel.hidden = true;
    loginPanel.hidden = true;
    setupPanel.hidden = false;
    return;
  }
  setupPanel.hidden = true;
  document.querySelector('#generated-hash').value = '';
  document.querySelector('#generated-secret').value = '';
  loginPanel.hidden = false;
  await loadEditor().catch(() => {}); // A signed-in visitor resumes directly in the editor.
}

document.querySelector('#setup-recheck').addEventListener('click', async () => {
  const status = document.querySelector('#setup-status');
  status.textContent = 'Checking setup…';
  try { await checkSetup(); status.textContent = setupPanel.hidden ? '' : 'Still waiting for server-side setup and a redeploy.'; }
  catch (error) { status.textContent = 'Could not check the server. Please try again.'; }
});

// The password never leaves this browser. Only its salted hash and a random signing secret are shown.
document.querySelector('#setup-generator').addEventListener('submit', async event => {
  event.preventDefault();
  const password = document.querySelector('#setup-password');
  const confirmation = document.querySelector('#setup-confirm');
  const status = document.querySelector('#setup-status');
  if (password.value.length < 12) { status.textContent = 'Use a password of at least 12 characters.'; return; }
  if (password.value !== confirmation.value) { status.textContent = 'Passwords do not match.'; return; }
  if (!crypto.subtle || !crypto.getRandomValues) { status.textContent = 'Use a secure browser connection to generate setup values.'; return; }
  const button = event.currentTarget.querySelector('button[type="submit"]');
  button.disabled = true;
  status.textContent = 'Generating values on this device…';
  try {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.value), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, key, 512);
    const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    document.querySelector('#generated-hash').value = `pbkdf2$600000$${hex(salt)}$${hex(new Uint8Array(bits))}`;
    document.querySelector('#generated-secret').value = hex(crypto.getRandomValues(new Uint8Array(32)));
    password.value = '';
    confirmation.value = '';
    document.querySelector('#setup-values').hidden = false;
    status.textContent = 'Values generated locally. Set all four settings in Vercel, then redeploy.';
  } catch (error) { status.textContent = 'Could not generate setup values in this browser.'; }
  button.disabled = false;
});
document.querySelectorAll('[data-copy-target]').forEach(button => button.addEventListener('click', async () => {
  const output = document.querySelector(`#${button.dataset.copyTarget}`);
  try {
    await navigator.clipboard.writeText(output.value);
    document.querySelector('#setup-status').textContent = 'Copied. Paste this value into the matching Vercel environment variable.';
  } catch (error) {
    output.select();
    document.querySelector('#setup-status').textContent = 'Clipboard access was blocked. Select and copy the value manually.';
  }
}));

const emailInput = document.querySelector('#admin-email');
const passwordInput = document.querySelector('#admin-password');
const passwordToggle = document.querySelector('#toggle-password');
passwordToggle.addEventListener('click', () => {
  const visible = passwordInput.type === 'password';
  passwordInput.type = visible ? 'text' : 'password';
  passwordToggle.textContent = visible ? 'Hide' : 'Show';
  passwordToggle.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
  passwordToggle.setAttribute('aria-pressed', String(visible));
});
passwordInput.addEventListener('keyup', event => { document.querySelector('#caps-warning').hidden = !event.getModifierState?.('CapsLock'); });
passwordInput.addEventListener('blur', () => { document.querySelector('#caps-warning').hidden = true; });

document.querySelector('#login-form').addEventListener('submit', async event => {
  event.preventDefault();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const button = event.currentTarget.querySelector('button[type="submit"]');
  button.disabled = true;
  loginStatus.textContent = 'Signing in…';
  try {
    await request('api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
    await loadEditor();
    emailInput.value = '';
    loginStatus.textContent = '';
  } catch (error) { loginStatus.textContent = error.message; }
  passwordInput.value = '';
  button.disabled = false;
});

document.querySelectorAll('.editor-tabs button').forEach(button => button.addEventListener('click', () => { currentSection = button.dataset.section; renderEditor(); }));
document.querySelector('#add-item').addEventListener('click', () => {
  const id = `item-${crypto.randomUUID()}`;
  const item = { id };
  sections[currentSection].fields.forEach(key => { item[key] = ''; });
  content[currentSection].push(item);
  markDirty();
  renderEditor();
  workspace.lastElementChild?.querySelector('input,textarea')?.focus();
});

document.querySelector('#restore-draft').addEventListener('click', () => {
  if (!pendingDraft) return;
  content = pendingDraft;
  pendingDraft = null;
  requireDraftDecision(false);
  renderEditor();
  markDirty();
});
document.querySelector('#discard-draft').addEventListener('click', () => {
  pendingDraft = null;
  requireDraftDecision(false);
  clearDraft();
  saveStatus.textContent = 'Draft discarded. You are viewing the latest published content.';
});

document.querySelector('#save-content').addEventListener('click', async event => {
  const button = event.currentTarget;
  if (!dirty) { saveStatus.textContent = 'No new changes to publish.'; return; }
  button.disabled = true;
  clearTimeout(draftTimer);
  saveStatus.textContent = 'Publishing changes…';
  try {
    await request('api/admin/content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(content) });
    dirty = false;
    clearDraft();
    saveStatus.textContent = 'Published successfully. Refresh the public pages to see your changes.';
  } catch (error) { saveDraft(); saveStatus.textContent = `Publishing failed: ${error.message}. Your draft is still in this tab.`; }
  button.disabled = false;
});

document.querySelector('#logout').addEventListener('click', async () => {
  if ((dirty || pendingDraft) && !window.confirm('Discard the unpublished draft and sign out?')) return;
  await request('api/admin/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(() => {});
  clearDraft();
  content = null;
  dirty = false;
  editorPanel.hidden = true;
  loginPanel.hidden = false;
});

checkSetup().catch(() => {
  setupPanel.hidden = false;
  document.querySelector('#setup-status').textContent = 'Could not connect to the server. Please try again.';
});
