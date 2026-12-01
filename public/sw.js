const cacheName = 'clinicflow-shell-v6';
const shell = ['/', '/public/app.js', '/public/pwa.js', '/public/manifest.webmanifest',
  '/public/icons/icon-192.png', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/maskable.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(shell.map((url) => new Request(url, { cache: 'reload' })))));
});
self.addEventListener('message', (event) => {
  if (event.data === 'activate-update') event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys
    .filter((key) => key.startsWith('clinicflow-shell-') && key !== cacheName)
    .map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const navigation = request.mode === 'navigate' && (url.pathname === '/' || url.pathname === '/index.html');
  if (!navigation && !shell.includes(url.pathname)) return;
  // The offline fallback is the public shell. API requests always go directly to the network.
  event.respondWith(fetch(request).catch(async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(navigation ? '/' : url.pathname) || Response.error();
  }));
});
