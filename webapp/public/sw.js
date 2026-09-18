/* AstroLab SW — manual, no build step. */
const CACHE = 'astrolab-v1';
const SHELL = self.__ASTROLAB_SHELL__ || ['/', '/index.html', '/manifest.webmanifest', '/offline.html'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Same-origin API vždy ze sítě (žádné cacheování sezení/verzí).
  if (url.origin === self.location.origin && url.pathname.startsWith('/api/')) return;
  // Runtime cache pro Google Fonts (stale-while-revalidate)
  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
    e.respondWith(caches.open(CACHE).then(async (c) => {
      const hit = await c.match(request);
      const net = fetch(request).then((r) => { if (r.ok) c.put(request, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  // Navigace: network-first -> cache -> offline fallback
  if (request.mode === 'navigate') {
    e.respondWith(fetch(request).then((r) => {
      const copy = r.clone();
      caches.open(CACHE).then((c) => c.put(request, copy));
      return r;
    }).catch(async () => (await caches.match(request)) || (await caches.match('/offline.html')) || (await caches.match('/index.html'))));
    return;
  }
  // Ostatní: cache-first -> network
  e.respondWith(caches.match(request).then((hit) => hit || fetch(request).then((r) => {
    if (r.ok && url.origin === self.location.origin) {
      const copy = r.clone();
      caches.open(CACHE).then((c) => c.put(request, copy));
    }
    return r;
  }).catch(() => caches.match('/offline.html'))));
});
