const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = process.env.BROWSER_GLASS_ROOT || path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'vertex.js'), 'utf8');

function fixture() {
  const observers = new Map();
  const document = tree();
  function tree(children = []) {
    return {
      children, adoptedStyleSheets: [], customElements: null,
      querySelectorAll() {
        return this.children.flatMap(child => [child, ...child.querySelectorAll('*')]);
      },
    };
  }
  function host(name, children = []) {
    const element = Object.assign(tree(), {
      nodeType: 1, localName: name, getRootNode: () => document,
    });
    element.shadowRoot = Object.assign(tree(children), { host: element });
    return element;
  }
  const context = {
    document, customElements: null,
    CSSStyleSheet: class { replaceSync(css) { this.css = css; } },
    MutationObserver: class {
      constructor(callback) { this.callback = callback; }
      observe(target) { observers.set(target, this.callback); }
    },
  };
  function insert(parent, element) {
    parent.children.push(element);
    observers.get(parent)([{ addedNodes: [element] }]);
  }
  return { document, context, host, insert, observers };
}

test('Vertex styles nested shadow surfaces without changing menus or polling', () => {
  const f = fixture();
  const nav = f.host('ucs-nav-panel');
  const menu = f.host('ucs-settings-menu');
  const app = f.host('ucs-standalone-app', [nav, menu]);
  f.document.children.push(app);
  // Some scoped components do not have a global custom-element registry.
  app.children.push({ nodeType: 1, localName: 'ucs-lazy-element',
    shadowRoot: null, getRootNode: () => f.document, querySelectorAll: () => [] });
  vm.runInNewContext(source, f.context);
  assert.match(nav.shadowRoot.adoptedStyleSheets[0].css, /background: transparent/);
  assert.equal(menu.shadowRoot.adoptedStyleSheets.length, 0);
  assert.ok(f.observers.has(app.shadowRoot));
  f.observers.get(f.document)([{ addedNodes: [app] }]);
  assert.equal(nav.shadowRoot.adoptedStyleSheets.length, 1);
});

test('Vertex styles components inserted by navigation and shares their stylesheet', () => {
  const f = fixture();
  const app = f.host('ucs-standalone-app');
  f.document.children.push(app);
  vm.runInNewContext(source, f.context);
  const first = f.host('ucs-search-bar');
  const second = f.host('ucs-search-bar');
  f.insert(app.shadowRoot, first);
  f.insert(app.shadowRoot, second);
  assert.match(first.shadowRoot.adoptedStyleSheets[0].css, /--cgh-vertex-card/);
  assert.equal(first.shadowRoot.adoptedStyleSheets[0], second.shadowRoot.adoptedStyleSheets[0]);
});

test('Vertex waits for custom elements that upgrade after insertion', async () => {
  const f = fixture();
  let upgrade;
  const element = f.host('ucs-nav-panel');
  const shadow = element.shadowRoot;
  element.shadowRoot = null;
  element.getRootNode = () => ({ customElements: {
    whenDefined: () => new Promise(resolve => { upgrade = resolve; }),
  } });
  f.document.children.push(element);
  vm.runInNewContext(source, f.context);
  element.shadowRoot = shadow;
  upgrade();
  await Promise.resolve();
  assert.match(shadow.adoptedStyleSheets[0].css, /background: transparent/);
});
