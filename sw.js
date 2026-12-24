// Network first, so updates always arrive. The cache is only for playing offline or when a file fails to come.
const CACHE = 'kept-charged', CODE = /(\/|\.(js|css|html|json|webmanifest))$/;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
/* going from one case to another loads the page again. Everything was fetched a moment ago, so for a few seconds the copies are good enough */
let again = 0; self.addEventListener('message', (e) => { if (e.data === 'again') again = Date.now() + 12000; });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // code is checked with the server every time, so an old file never gets mixed with a new one. Pictures may come from the browser
  const ask = () => (CODE.test(u.pathname) ? fetch(e.request, { cache: 'no-cache' }) : fetch(e.request));
  if (Date.now() < again) return e.respondWith(caches.match(e.request).then((m) => m || ask()));
  e.respondWith(ask().then((r) => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then((k) => k.put(e.request, c)); return r; }
    return r.status >= 500 ? caches.match(e.request).then((m) => m || r) : r;
  }).catch(() => caches.match(e.request).then((m) => m || Response.error())));
});
