/* AstroLab SW - manual, no build step. */
const CACHE = 'astrolab-__BUILD__';
const CACHE_PREFIX = 'astrolab-';
const SHELL = self.__ASTROLAB_SHELL__ || ['/', '/index.html', '/manifest.webmanifest', '/offline.html'];

const isHtml = (r) => ((r.headers.get('content-type') || '').includes('text/html'));

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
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
      const hit = await c.match(request, { ignoreVary: true });
      const net = fetch(request).then((r) => { if (r.ok) c.put(request, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  // Navigace: network-first -> cache -> SPA shell -> offline
  if (request.mode === 'navigate') {
    e.respondWith(fetch(request).then((r) => {
      if (r.ok) caches.open(CACHE).then((c) => c.put(request, r.clone()));
      return r;
    }).catch(async () => (await caches.match(request, { ignoreVary: true })) || (await caches.match('/index.html', { ignoreVary: true })) || (await caches.match('/offline.html', { ignoreVary: true }))));
    return;
  }
  // Ostatní: cache-first -> network
  e.respondWith(caches.match(request, { ignoreVary: true }).then((hit) => hit || fetch(request).then((r) => {
    if (isHtml(r) && request.destination !== 'document') {
      return new Response('', { status: 503, statusText: 'Not found' });
    }
    if (r.ok && url.origin === self.location.origin) {
      const copy = r.clone();
      caches.open(CACHE).then((c) => c.put(request, copy));
    }
    return r;
  }).catch(() => new Response('', { status: 503, statusText: 'Offline' }))));
});
