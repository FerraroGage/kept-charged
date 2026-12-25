// Puts the whole game on the device, a few files at a time, and keeps that copy up to date. sw.js plays from it.
import { APP } from './state.js';

const CACHE = 'kept-charged-2', ROOT = new URL('.', document.baseURI).href, key = (p, h) => `${ROOT}${p}?h=${h}`, note = (n) => ROOT + '~' + n;
const able = () => 'serviceWorker' in navigator && !!navigator.serviceWorker.controller && !!self.caches && !!crypto.subtle, sum = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 8).map((x) => x.toString(16).padStart(2, '0')).join('');
/* how much of it is here, 0 to 1. Null until there is something to say */
export let part = null; let busy = 0, mine;
export async function keep(fresh) {
  if (busy || document.hidden || !able()) return; busy = 1;
  try {
    const c = await caches.open(CACHE), read = async (n) => (await c.match(note(n)))?.json(), write = (n, v) => c.put(note(n), new Response(JSON.stringify(v))), done = await read('done'); if (mine === undefined) mine = done?.v || ''; if (done) part = 1;
    if (navigator.connection?.saveData && !done && !APP) return;
    const r = await fetch(`files.json?t=${Date.now()}`, { cache: 'no-store' }); if (!r.ok) return; const next = await r.json(); if (next.v === done?.v) return; if (next.v === (await read('ready'))?.v) { part = 1; return; }
    await write('coming', next); const here = new Set((await c.keys()).map((q) => q.url)), all = Object.entries(next.f), todo = all.filter(([p, [x]]) => !here.has(key(p, x))), size = all.reduce((n, [, [, s]]) => n + s, 0); let left = todo.reduce((n, [, [, s]]) => n + s, 0), bad = 0; const say = () => { if (!done) part = 1 - left / size; }; say();
    const get = async (u, o) => { const q = await fetch(u, { priority: 'low', ...o }); return q.ok ? q : null; }, one = async ([p, [x, s]]) => {
      /* what was only just played is still in the browser, and does not have to come twice */
      for (const [u, o] of [...(APP ? [] : [[ROOT + p, { cache: 'force-cache' }]]), [key(p, x), {}]]) { const q = await get(u, o); if (q && await sum(await q.clone().arrayBuffer()) === x) { await c.put(key(p, x), q); left -= s; return say(); } } bad++;
    };
    await Promise.all([0, 1, 2].map(async () => { while (todo.length && !bad) await one(todo.shift()).catch(() => { bad++; }); })); if (bad) return;
    await write('ready', next); await c.delete(note('coming')); part = 1; navigator.storage?.persist?.().catch(() => {}); if (mine && next.v !== mine) fresh?.();
  } catch {} finally { busy = 0; }
}
