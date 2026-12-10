/* AstroLab SW - manual, no build step. */
const CACHE = 'astrolab-__BUILD__';
const CACHE_PREFIX = 'astrolab-';
const SHELL = self.__ASTROLAB_SHELL__ || ['/', '/index.html', '/manifest.webmanifest', '/offline.html'];

const isHtml = (r) => ((r.headers.get('content-type') || '').includes('text/html'));
const RUNTIME_MAX = 120;
const CACHEABLE = new Set(['script', 'style', 'image', 'font', 'manifest']);
const SHELL_PATHS = new Set(SHELL.map((u) => new URL(u, self.location.origin).pathname));
const putBounded = (c, request, response) => c.put(request, response)
  .then(() => c.keys())
  .then((keys) => {
    const runtime = keys.filter((k) => !SHELL_PATHS.has(new URL(k.url).pathname));
    return Promise.all(runtime.slice(0, Math.max(0, runtime.length - RUNTIME_MAX)).map((k) => c.delete(k)));
  })
  .catch(() => {});

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    const results = await Promise.all(SHELL.map((url) => c.add(url).then(() => true).catch(() => false)));
    const failed = SHELL.filter((url, i) => !results[i]);
    if (failed.length) console.warn('SW precache: ' + failed.length + '/' + SHELL.length + ' selhalo', failed);
    if (failed.includes('/index.html')) throw new Error('SW precache: shell index.html selhal');
  }));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    self.clients.claim()
      .then(() => caches.keys())
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE).map((k) => caches.delete(k).catch(() => false))))
  );
});

self.addEventListener('message', (e) => {
  if (e.source && e.source.type === 'window' && e.data && typeof e.data === 'object' && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // API vždy ze sítě (žádné cacheování sezení/verzí), i procentně enkodované nebo velikostně odlišné varianty.
  let apiPath = url.pathname;
  for (let i = 0; i < 3; i++) {
    let decoded;
    try { decoded = decodeURIComponent(apiPath); } catch { break; }
    if (decoded === apiPath) break;
    apiPath = decoded;
  }
  apiPath = apiPath.toLowerCase();
  if (url.origin === self.location.origin && (apiPath === '/api' || apiPath.startsWith('/api/'))) return;
  // Runtime cache pro Google Fonts (stale-while-revalidate)
  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
    e.respondWith(caches.open(CACHE).then(async (c) => {
      const hit = await c.match(request, { ignoreVary: true });
      const net = fetch(request).then((r) => {
        if (r.ok && r.status !== 206) e.waitUntil(putBounded(c, request, r.clone()));
        return r;
      }).catch(() => hit || new Response('', { status: 504, statusText: 'Gateway Timeout' }));
      return hit || net;
    }));
    return;
  }
  // Navigace: network-first -> cache -> SPA shell -> offline
  if (request.mode === 'navigate') {
    e.respondWith(fetch(request).then((r) => {
      if (r.ok && r.status !== 206) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => putBounded(c, request, copy))); }
      return r;
    }).catch(async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(request, { ignoreVary: true }))
        || (await cache.match('/index.html', { ignoreVary: true }))
        || (await cache.match('/offline.html', { ignoreVary: true }))
        || new Response('', { status: 503, statusText: 'Offline' });
    }));
    return;
  }
  // Ostatní: cache-first -> network
  e.respondWith(caches.open(CACHE).then((c) => c.match(request, { ignoreVary: true })).then((hit) => hit || fetch(request).then((r) => {
    if (isHtml(r) && request.destination !== 'document' && url.origin === self.location.origin) {
      return new Response('', { status: 503, statusText: 'Not found' });
    }
    // Deferred lazy assety (JS/CSS/fonty): cachuje se pri prvnim fetche; /api je uz vyse preskocena.
    if (r.ok && r.status !== 206 && url.origin === self.location.origin && CACHEABLE.has(request.destination)) {
      // clone synchronne hned po fetch (pred return r) — v async caches.open callback uz je body pouzite a clone by selhal.
      const copy = r.clone();
      e.waitUntil(caches.open(CACHE).then((c) => putBounded(c, request, copy)));
    }
    return r;
  }).catch(() => new Response('', { status: 503, statusText: 'Offline' }))));
});

self.addEventListener('push', (e) => {
  let payload = {};
  try { payload = e.data ? e.data.json() : {}; } catch {
    try { payload = { body: e.data ? e.data.text() : '' }; } catch { payload = {}; }
  }
  const title = typeof payload.title === 'string' && payload.title ? payload.title : 'AstroLab';
  const body = typeof payload.body === 'string' ? payload.body : '';
  const url = typeof payload.url === 'string' && payload.url.startsWith('/') && !payload.url.startsWith('//') ? payload.url : '/';
  e.waitUntil(self.registration.showNotification(title, {
    body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: typeof payload.tag === 'string' ? payload.tag : undefined,
    data: { url },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  let url = '/';
  try {
    const target = new URL(e.notification.data && typeof e.notification.data.url === 'string' ? e.notification.data.url : '/', self.location.origin);
    if (target.origin === self.location.origin && (target.protocol === 'https:' || target.protocol === 'http:')) url = target.pathname + target.search + target.hash;
  } catch { /* neplatná URL -> '/' */ }
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const client of list) {
      if ('focus' in client) {
        return client.focus().then(() => { if ('navigate' in client) return client.navigate(url).catch(() => {}); });
      }
    }
    return clients.openWindow(url);
  }));
});

self.addEventListener('pushsubscriptionchange', (e) => {
  const key = e.oldSubscription ? e.oldSubscription.options.applicationServerKey : null;
  if (!key) return;
  e.waitUntil((async () => {
    try {
      const sub = await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
      const list = await clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of list) client.postMessage({ type: 'push-subscription-changed', subscription: sub.toJSON() });
    } catch { /* rotation resync continues on next visit/toggle */ }
  })());
});
