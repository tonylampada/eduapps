// The build injects version and paths. Namespace by scope for multiple sites on one origin.
const scope = self.registration.scope;
const prefix = 'quintal:' + scope + ':';
const name = prefix + version;
const files = new Set(paths.map((path) => new URL(path, scope).href));

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(name);
      // Refresh non-fingerprinted HTML and audio even if the HTTP cache still has them.
      await cache.addAll([...files].map((url) => new Request(url, { cache: 'reload' })));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== name) await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  url.search = '';
  const key = url.href === scope ? scope + 'index.html' : url.href;
  if (!files.has(key)) return;
  event.respondWith(
    caches
      .open(name)
      .then((cache) => cache.match(key))
      .then((hit) => hit || fetch(request)),
  );
});
