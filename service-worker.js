// Increment for each published shell. Installation is atomic, so a failed
// download leaves the previous worker and its complete cache available.
const prefix = 'guitar-fretboard-' + self.registration.scope + '-';
const version = prefix + '0.9.0-beta.4';
const files = [
  './', 'index.html', 'manifest.json', 'assets/icon-192.png', 'assets/icon-512.png',
  'css/app.css', 'js/app.js', 'js/offline.js',
  'js/core/chords.js', 'js/core/fretboard.js', 'js/core/patterns.js',
  'js/core/scales.js', 'js/core/transposition.js', 'js/core/triads.js',
  'js/data/chord-library.js', 'js/rendering/geometry.js', 'js/rendering/layer-compositor.js',
  'js/rendering/pattern-boundaries.js', 'js/rendering/svg-renderer.js',
  'js/state/app-state.js', 'js/state/chords.js', 'js/state/layers.js',
  'js/state/pattern-state.js', 'js/state/preferences.js',
  'js/ui/appearance.js', 'js/ui/chord-panel.js', 'js/ui/layer-controls.js', 'js/ui/pattern-controls.js',
  'js/ui/wake-lock.js'
].map(file => new URL(file, self.registration.scope).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(files)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== version).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data !== 'check-cache') return;
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    const stored = new Set((await cache.keys()).map(request => request.url));
    event.ports[0].postMessage(files.every(file => stored.has(file)));
  })());
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  url.search = '';
  if (event.request.method !== 'GET' || !files.includes(url.href)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(event.request);
      if (response.ok) return response;
    } catch { /* The installed shell is available without a network. */ }
    return (await (await caches.open(version)).match(url.href)) || Response.error();
  })());
});
