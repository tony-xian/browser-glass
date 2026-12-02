const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'newtab.js'), 'utf8');
const lessons = Array.from({ length: 4 }, (_, i) => ({ title: `Lesson ${i}`, body: 'Principle', book: 'Book' }));
async function page({ data = lessons, missing = false } = {}) {
  const elements = Object.fromEntries(
    ['claim', 'body', 'book', 'author', 'lesson', 'empty-state']
      .map(id => [id, { hidden: id === 'lesson' }]),
  );
  vm.runInNewContext(source, {
    document: { getElementById: id => elements[id] },
    Date: class extends Date {
      constructor() { super(2026, 11, 2, 12); }
    },
    fetch: async () => ({ ok: !missing, json: async () => data }),
    chrome: { runtime: { getURL: file => file } },
  });
  await new Promise(resolve => setImmediate(resolve));
  return elements;
}

test('daily lessons are stable across tabs', async () => {
  const a = await page();
  const b = await page();
  assert.match(a.claim.textContent, /^Lesson /);
  assert.equal(a.claim.textContent, b.claim.textContent);
  assert.equal(a.lesson.hidden, false);
  assert.equal(a['empty-state'].hidden, true);
});

test('missing or invalid lessons keep the setup hint', async () => {
  for (const options of [{ missing: true }, { data: [] }, { data: [null, { title: 'bad' }] }]) {
    const elements = await page(options);
    assert.equal(elements.lesson.hidden, true);
    assert.equal(elements['empty-state'].hidden, false);
  }
});

test('new tab uses the shared wallpaper runtime and has all local assets', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json')));
  const html = fs.readFileSync(path.join(root, manifest.chrome_url_overrides.newtab), 'utf8');
  assert.match(html, /src="wallpaper.js"/);
  assert.match(html, /href="wallpaper-sites.css"/);
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) assert.ok(fs.existsSync(path.join(root, match[1])));
  assert.deepEqual(manifest.permissions, ['declarativeNetRequestWithHostAccess']);
});
