const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const code = fs.readFileSync(require('node:path').join(__dirname, '..', 'script.js'), 'utf8');

function site(fields, valid = true) {
  const handlers = {};
  const clipboard = [];
  const form = {
    reportValidity: () => valid,
    addEventListener: (type, handler) => { handlers[`form:${type}`] = handler; }
  };
  const nodes = {
    '.menu-toggle': { setAttribute() {}, getAttribute: () => 'false', addEventListener() {} },
    '.mobile-nav': { hidden: true, querySelectorAll: () => [] },
    '#year': { textContent: '' },
    '#inquiry-form': form,
    '#form-status': { textContent: '' },
    '#copy-brief': { addEventListener: (type, handler) => { handlers[`copy:${type}`] = handler; } }
  };
  const window = { isSecureContext: true, location: { href: '' } };
  const document = { querySelector: selector => nodes[selector], addEventListener() {} };
  const navigator = { clipboard: { writeText: async text => { clipboard.push(text); } } };
  const FormData = class { get(key) { return fields[key] || ''; } };
  vm.runInNewContext(code, { document, window, navigator, FormData, Date });
  return { handlers, clipboard, nodes, window };
}

const brief = {
  name: 'A Visitor', email: 'visitor@example.org', source: 'English', target: 'French',
  service: 'Localization', field: 'Technology', wordCount: '1200', deadline: '2027-01-10',
  details: 'A website for a new market.'
};

test('submit opens a prefilled email draft, without sending automatically', () => {
  const { handlers, window, nodes } = site(brief);
  handlers['form:submit']({ preventDefault() {} });
  const url = new URL(window.location.href);
  assert.equal(url.protocol, 'mailto:');
  assert.equal(url.pathname, 'annabethabadam@gmail.com');
  assert.equal(url.searchParams.get('subject'), 'Translation inquiry: English to French');
  const body = url.searchParams.get('body');
  assert.match(body, /Service: Localization/);
  assert.match(body, /Approximate word count: 1200 words/);
  assert.match(body, /Ideal deadline: 2027-01-10/);
  assert.match(body, /Project details:\nA website for a new market\./);
  assert.match(nodes['#form-status'].textContent, /review and send/);
});

test('copy option provides a usable webmail fallback', async () => {
  const { handlers, clipboard, window, nodes } = site(brief);
  await handlers['copy:click']();
  assert.equal(window.location.href, '');
  assert.match(clipboard[0], /Translation inquiry: English to French/);
  assert.match(clipboard[0], /Email: visitor@example\.org/);
  assert.match(nodes['#form-status'].textContent, /Brief copied/);
});

test('optional details are clearly marked, and invalid forms do not act', async () => {
  const { handlers, window, clipboard } = site({ ...brief, field: '', wordCount: '', deadline: '' });
  handlers['form:submit']({ preventDefault() {} });
  const body = new URL(window.location.href).searchParams.get('body');
  assert.match(body, /Field: Not specified/);
  assert.match(body, /Approximate word count: Not specified/);
  assert.match(body, /Ideal deadline: Not specified/);

  const invalid = site(brief, false);
  invalid.handlers['form:submit']({ preventDefault() {} });
  await invalid.handlers['copy:click']();
  assert.equal(invalid.window.location.href, '');
  assert.equal(invalid.clipboard.length, 0);
  assert.equal(clipboard.length, 0);
});
