/* Sandbox Spa service worker — caches the app shell for offline / installed use */
const CACHE = 'sandbox-spa-pages-v1';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    const root = new URL('./', self.registration.scope).href;
    try { await c.add(root); } catch (_) {}
    try { await c.add(new URL('./index.html', self.registration.scope).href); } catch (_) {}
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const cached = await caches.match(e.request, { ignoreSearch: true });
    const network = fetch(e.request).then(async res => {
      if (res && res.ok && new URL(e.request.url).origin === location.origin) {
        const c = await caches.open(CACHE);
        c.put(e.request, res.clone());
      }
      return res;
    }).catch(() => cached);
    return cached || network;
  })());
});
