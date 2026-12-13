const root = self.registration.scope;
const prefix = 'toyride:' + root + ':';
const cacheName = prefix + 'aebe4b91743ee48d0801';
const urls = ["icon-167.png", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "manifest.webmanifest", "pages.js", "sw.js", "v1/index.html", "v2/index.html", "vendor/LICENSE", "vendor/three.module.js"].map(path => new URL(path, root).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(urls.map(url => new Request(url, {cache:'reload'})))
  ));
});
self.addEventListener('message', event => {
  if (event.data === 'activate') event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  if (url.pathname.endsWith('/')) url.pathname += 'index.html';
  if (!urls.includes(url.href)) return;
  event.respondWith(caches.open(cacheName).then(cache => cache.match(url.href))
    .then(hit => hit || fetch(event.request)));
});
