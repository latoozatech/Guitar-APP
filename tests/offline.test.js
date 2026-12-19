import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const read = path => readFile(new URL('../' + path, import.meta.url));
const pages = 'https://latoozatech.github.io/Guitar-APP/';
async function worker(scope, fail = false) {
  const handlers = {}, stored = new Map(), deleted = [];
  let claimed = false;
  const cache = {
    async addAll(files) {
      if (fail) throw Error('Failed install');
      for (const url of files) {
        assert.ok(url.startsWith(scope), url);
        stored.set(url, await read(url.slice(scope.length) || 'index.html'));
      }
    },
    keys: () => [...stored.keys()].map(url => ({ url })),
    match: url => stored.get(url)
  };
  const caches = {
    open: () => Promise.resolve(cache),
    keys: () => ['unrelated', 'guitar-fretboard-' + new URL('../other/', scope) + '-old',
      'guitar-fretboard-' + scope + '-old'],
    delete: name => deleted.push(name)
  };
  const self = { registration: { scope }, clients: { claim: () => { claimed = true; } },
    addEventListener: (name, fn) => { handlers[name] = fn; } };
  runInNewContext(String(await read('service-worker.js')), { self, caches, URL, Response,
    fetch: async () => { throw Error('Offline'); } });
  function send(name, props = {}) {
    let result;
    const capture = promise => { result = promise; };
    handlers[name]({ ...props, waitUntil: capture, respondWith: capture });
    return result;
  }
  return { send, stored, deleted, claimed: () => claimed };
}

for (const scope of ['http://127.0.0.1:8000/', pages]) {
  test('v0.6 AT-24: complete offline shell at ' + scope, () => checkShell(scope));
}

async function checkShell(scope) {
  const { send, stored, deleted, claimed } = await worker(scope);
  await send('install');
  await send('activate');
  assert.ok(claimed());
  assert.deepEqual(deleted, ['guitar-fretboard-' + scope + '-old']);
  const modules = await readdir(new URL('../js/', import.meta.url), { recursive: true });
  for (const file of modules.filter(f => f.endsWith('.js'))) {
    assert.ok(stored.has(scope + 'js/' + file.replaceAll('\\', '/')), file);
  }
  for (const file of ['', 'index.html', 'manifest.json', 'css/app.css']) assert.ok(stored.has(scope + file));
  const manifest = JSON.parse(stored.get(scope + 'manifest.json'));
  for (const key of ['scope', 'id', 'start_url']) {
    assert.equal(new URL(manifest[key], scope + 'manifest.json').href, scope);
  }
  assert.equal(manifest.display, 'standalone');
  assert.deepEqual(manifest.icons.map(icon => icon.sizes).sort(), ['192x192', '512x512']);
  for (const icon of manifest.icons) {
    const bytes = stored.get(scope + icon.src);
    assert.equal(bytes.readUInt32BE(0), 0x89504e47);
    assert.equal(icon.sizes, bytes.readUInt32BE(16) + 'x' + bytes.readUInt32BE(20));
  }
  for (const [url, body] of stored) {
    assert.equal(await send('fetch', { request: { method: 'GET', url } }), body);
    assert.equal(await send('fetch', { request: { method: 'GET', url: url + '?v=1' } }), body);
  }
  assert.equal(send('fetch', { request: { method: 'POST', url: scope } }), undefined);
  assert.equal(send('fetch', { request: { method: 'GET', url: new URL('../other/', scope).href } }), undefined);
  assert.equal(send('fetch', { request: { method: 'GET', url: scope + 'unrelated' } }), undefined);
  let ready;
  const check = () => send('message', { data: 'check-cache', ports: [{ postMessage: flag => { ready = flag; } }] });
  await check();
  assert.equal(ready, true);
  stored.delete(scope + 'js/app.js');
  await check();
  assert.equal(ready, false);
}

test('AT-38: failed download rejects installation without cleaning the old cache', async () => {
  const { send, deleted, claimed } = await worker(pages, true);
  await assert.rejects(send('install'), /Failed install/);
  assert.deepEqual(deleted, []);
  assert.equal(claimed(), false);
});
