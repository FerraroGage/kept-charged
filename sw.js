// The whole game is kept on the device. It always runs from one complete copy, so a bad signal changes nothing and an old file never meets a new one.
// js/save.js fetches the next copy in the background. It takes over the next time the page loads, once every file of it has arrived.
const CACHE = 'kept-charged-2', ROOT = self.registration.scope, key = (p, h) => `${ROOT}${p}?h=${h}`, note = (n) => ROOT + '~' + n;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
let now = null, again = 0; self.addEventListener('message', (e) => { if (e.data === 'again') again = Date.now() + 12000; });
const box = () => caches.open(CACHE), read = async (n) => { const r = await (await box()).match(note(n)); return r ? r.json().catch(() => null) : null; }, write = async (n, v) => (await box()).put(note(n), new Response(JSON.stringify(v)));
const late = (s) => new Promise((ok) => setTimeout(ok, s * 1000)), copy = async () => (now ||= await read('done'));
const sum = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 8).map((x) => x.toString(16).padStart(2, '0')).join('');

/* a copy that has completely arrived becomes the one in use, and what only the old one needed is thrown out */
async function turnOver() {
  const next = await read('ready'); if (!next) return; const c = await box(); await write('done', next); now = next; await c.delete(note('ready')); await caches.delete('kept-charged');
  const want = new Set(Object.entries(next.f).map(([p, [x]]) => key(p, x))); for (const r of await c.keys()) if (r.url.includes('?h=') && !want.has(r.url)) await c.delete(r);
}
/* a small update is picked up on the way in. A big one waits its turn, and nobody waits long for either */
async function small() {
  const old = await copy(); if (!old || Date.now() < again || navigator.onLine === false) return; const stop = new AbortController(); setTimeout(() => stop.abort(), 4000);
  const r = await Promise.race([fetch(`${ROOT}files.json?t=${Date.now()}`, { cache: 'no-store', signal: stop.signal }), late(1.5)]); if (!r?.ok) return; const next = await r.json(); if (next.v === old.v) return;
  const c = await box(), need = Object.entries(next.f).filter(([p, [x]]) => old.f[p]?.[0] !== x); if (need.reduce((n, [, [, s]]) => n + s, 0) > 1.2e6) return;
  for (const [p, [x]] of Object.entries(next.f)) if (old.f[p]?.[0] === x && !(await c.match(key(p, x)))) return;
  await Promise.all(need.map(async ([p, [x]]) => { const k = key(p, x); if (await c.match(k)) return; const q = await fetch(k, { signal: stop.signal }), b = await q.clone().arrayBuffer(); if (!q.ok || await sum(b) !== x) throw 0; await c.put(k, q); })); await write('ready', next);
}
async function enter() { try { if (!(await read('ready'))) await Promise.race([small().catch(() => {}), late(4)]); await turnOver(); } catch {} }

/* sound and video ask for a piece at a time */
async function part(r, range) {
  const m = /bytes=(\d*)-(\d*)/.exec(range || ''); if (!m || r.status !== 200) return r; const b = await r.arrayBuffer(), n = b.byteLength, a = m[1] ? +m[1] : Math.max(0, n - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1; if (a >= n) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type') || '', 'Content-Range': `bytes ${a}-${z}/${n}`, 'Content-Length': z - a + 1, 'Accept-Ranges': 'bytes' } });
}
/* the browser must not hold on to a file by itself, or an old one turns up beside new ones */
const plain = (r) => { const H = new Headers(r.headers); H.set('Cache-Control', 'no-cache'); H.delete('Expires'); return new Response(r.body, { status: r.status, headers: H }); };
async function serve(req, path) {
  const m = await copy(), c = await box(), x = m?.f[path]?.[0], range = req.headers.get('range');
  if (x) { const r = await c.match(key(path, x)); if (r) return part(plain(r), range); }
  try { return await (/(^|\/)[^/]*\.(js|css|html|json|webmanifest)$/.test(path) ? fetch(req, { cache: 'no-cache' }) : fetch(req)); } catch (e) {
    /* nothing complete yet, and no signal. What has arrived so far may be enough */
    const half = await read('coming'), h = half?.f[path]?.[0], r = h && await c.match(key(path, h)); if (r) return part(r, range); throw e;
  }
}
self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || !q.url.startsWith(ROOT) || u.searchParams.has('h') || q.cache === 'force-cache') return;
  const path = decodeURIComponent(u.pathname.slice(new URL(ROOT).pathname.length)) || 'index.html'; if (path === 'files.json' || path === 'sw.js') return;
  e.respondWith(q.mode === 'navigate' && path === 'index.html' ? enter().then(() => serve(q, path)) : serve(q, path));
});
