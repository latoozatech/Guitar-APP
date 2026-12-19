import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createAppServer } from '../server.js';

test('v0.6 deployment: resolve HTML, ES modules, manifest, icons and worker at both mounts', async t => {
  const server = createAppServer().listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const redirect = await fetch(origin + '/Guitar-APP?demo=1', { redirect: 'manual' });
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get('location'), '/Guitar-APP/?demo=1');
  assert.equal((await fetch(origin + '/guitar-app/')).status, 404);

  for (const path of ['/', '/Guitar-APP/']) {
    const base = origin + path;
    const visited = new Set();
    async function resource(url, type) {
      assert.ok(url.startsWith(base), url);
      const response = await fetch(url);
      assert.equal(response.status, 200, url);
      assert.equal(response.headers.get('content-type').split(';')[0], type, url);
      return response;
    }
    async function checkModule(url) {
      if (visited.has(url)) return;
      visited.add(url);
      const source = await (await resource(url, 'text/javascript')).text();
      for (const [, specifier] of source.matchAll(/(?:from\s+|import\s*)['"]([^'"]+)['"]/g)) {
        assert.match(specifier, /^\.{1,2}\//);
        await checkModule(new URL(specifier, url).href);
      }
    }
    const html = await (await resource(base, 'text/html')).text();
    assert.equal(await (await resource(base + 'index.html', 'text/html')).text(), html);
    for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      assert.ok(!ref.startsWith('/'), ref);
      const url = new URL(ref, base).href;
      if (ref.endsWith('.js')) await checkModule(url);
      else if (ref.endsWith('.css')) await resource(url, 'text/css');
      else if (ref.endsWith('.png')) await resource(url, 'image/png');
      else {
        const manifest = await (await resource(url, 'application/manifest+json')).json();
        assert.equal(new URL(manifest.start_url, url).href, base);
        for (const icon of manifest.icons) await resource(new URL(icon.src, url).href, 'image/png');
      }
    }
    for (const file of ['js/app.js', 'js/offline.js', 'js/core/fretboard.js', 'js/rendering/svg-renderer.js']) {
      assert.ok(visited.has(base + file), file);
    }
    await resource(base + 'service-worker.js', 'text/javascript');
  }
});
