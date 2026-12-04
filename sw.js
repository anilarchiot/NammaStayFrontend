// NammaStay service worker: after the first visit the app shell opens from the device, so pages
// still load quickly on a very slow or flaky connection. Data calls (/api, Supabase) are never cached.
const CACHE = 'ns-static-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

const isStatic = (url) =>
  (url.origin === self.location.origin && (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/marketplace/'))) ||
  url.hostname === 'cdn.jsdelivr.net';

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin && url.pathname.startsWith('/api/')) return;

  if (isStatic(url)) {
    // Serve the saved copy immediately and refresh it in the background.
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req);
      const refresh = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; });
      if (hit) { refresh.catch(() => {}); return hit; }
      return refresh;
    })());
    return;
  }

  if (req.mode === 'navigate' && url.origin === self.location.origin) {
    // Pages: try the network briefly, then fall back to the saved page so a weak signal never blocks the app.
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(req, { ignoreSearch: true });
      try {
        const res = await Promise.race([
          fetch(req),
          new Promise((_, rej) => setTimeout(() => rej(new Error('slow')), cached ? 2500 : 20000)),
        ]);
        if (res.ok) cache.put(req, res.clone());
        return res;
      } catch (e) {
        if (cached) return cached;
        throw e;
      }
    })());
  }
});
