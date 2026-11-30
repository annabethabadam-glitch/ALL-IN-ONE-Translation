const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const content = JSON.parse(fs.readFileSync('content/site.json', 'utf8'));

test('portfolio renders six illustrative cases and six sample routes using text nodes', async () => {
  const elements = new Map();
  function createElement(tag) {
    return {
      tag, children: [], attributes: {}, textContent: '',
      append(...children) { this.children.push(...children); },
      appendChild(child) { this.children.push(child); },
      setAttribute(key, value) { this.attributes[key] = value; }
    };
  }
  const document = {
    createElement,
    querySelector(selector) {
      if (!elements.has(selector)) elements.set(selector, createElement('div'));
      return elements.get(selector);
    }
  };
  const fixture = structuredClone(content);
  fixture.languagePairs[0].context = '<script>bad markup</script>';
  vm.runInNewContext(fs.readFileSync('site.js', 'utf8'), {
    document, fetch: async () => ({ ok: true, json: async () => fixture })
  });
  await new Promise(resolve => setImmediate(resolve));
  const cards = elements.get('#portfolio-list').children;
  const pairs = elements.get('#language-pairs-list').children;
  assert.equal(cards.length, 6);
  assert.equal(pairs.length, 6);
  assert.equal(cards[3].children[1].children[3].textContent, 'Illustrative example');
  assert.equal(pairs[0].children[1].children[0].textContent, 'English');
  assert.equal(pairs[0].children[1].children[2].textContent, 'French');
  assert.equal(pairs[0].children[2].textContent, '<script>bad markup</script>');
  assert.equal(pairs[0].children[2].innerHTML, undefined);
  const html = fs.readFileSync('portfolio.html', 'utf8');
  assert.match(html, /id="language-pairs-list"/);
  assert.match(html, /not a list of guaranteed availability/);
  assert.match(html, /Nigerian languages are not offered/);
});
