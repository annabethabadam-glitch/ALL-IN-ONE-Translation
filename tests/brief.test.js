const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const code = fs.readFileSync(require('node:path').join(__dirname, '..', 'script.js'), 'utf8');

function site(fields, { valid = true, clipboardFails = false } = {}) {
  const handlers = {};
  const clipboard = [];
  const form = {
    reportValidity: () => valid,
    addEventListener: (type, handler) => { handlers[type] = handler; }
  };
  const nodes = {
    '.menu-toggle': { setAttribute() {}, getAttribute: () => 'false', addEventListener() {} },
    '.mobile-nav': { hidden: true, querySelectorAll: () => [] },
    '#year': { textContent: '' },
    '#inquiry-form': form,
    '#form-status': { textContent: '' },
    '#brief-preview': { hidden: true },
    '#brief-output': { value: '' }
  };
  const window = { isSecureContext: true, location: { href: '' } };
  const document = { querySelector: selector => nodes[selector], addEventListener() {} };
  const navigator = { clipboard: { writeText: async text => {
    if (clipboardFails) throw new Error('Permission denied');
    clipboard.push(text);
  } } };
  const FormData = class { get(key) { return fields[key] || ''; } };
  vm.runInNewContext(code, { document, window, navigator, FormData, Date });
  return { handlers, clipboard, nodes, window };
}

const brief = {
  source: 'English', target: 'French', service: 'Localization', field: 'Technology',
  wordCount: '1200', deadline: '2027-01-10', details: 'A website for a new market.'
};

test('submit prepares and copies a brief without opening a link or sending data', async () => {
  const { handlers, clipboard, nodes, window } = site(brief);
  await handlers.submit({ preventDefault() {} });
  assert.equal(window.location.href, '');
  assert.equal(nodes['#brief-preview'].hidden, false);
  assert.equal(clipboard[0], nodes['#brief-output'].value);
  assert.match(clipboard[0], /From language: English\nTo language: French/);
  assert.match(clipboard[0], /Service: Localization/);
  assert.match(clipboard[0], /Approximate word count: 1200 words/);
  assert.match(clipboard[0], /Ideal deadline: 2027-01-10/);
  assert.match(clipboard[0], /Project details:\nA website for a new market\./);
  assert.match(nodes['#form-status'].textContent, /ready and copied/);
});

test('optional details are marked, and invalid input creates no brief', async () => {
  const { handlers, nodes } = site({ ...brief, field: '', wordCount: '', deadline: '' });
  await handlers.submit({ preventDefault() {} });
  assert.match(nodes['#brief-output'].value, /Field: Not specified/);
  assert.match(nodes['#brief-output'].value, /Approximate word count: Not specified/);
  assert.match(nodes['#brief-output'].value, /Ideal deadline: Not specified/);

  const invalid = site(brief, { valid: false });
  await invalid.handlers.submit({ preventDefault() {} });
  assert.equal(invalid.nodes['#brief-preview'].hidden, true);
  assert.equal(invalid.clipboard.length, 0);
});

test('brief remains selectable if clipboard permission is denied', async () => {
  const { handlers, nodes, clipboard } = site(brief, { clipboardFails: true });
  await handlers.submit({ preventDefault() {} });
  assert.equal(nodes['#brief-preview'].hidden, false);
  assert.match(nodes['#brief-output'].value, /Translation project brief/);
  assert.match(nodes['#form-status'].textContent, /Select and copy/);
  assert.equal(clipboard.length, 0);
});
