// A conversation that happens while you play, on a phone in a case from cases/. The words are in the case file.
import { S, save, h, emit, now, PACK, BENCH, addChat } from './state.js';
import * as snd from './sound.js';
import { quiet, whenStill, lower } from './mine.js';
import { flick } from './flick.js';

const wait = (s) => new Promise((r) => setTimeout(r, s * 1000 * (window.__fast || 1)));
let A = null; const busy = {};
const C = (k) => ((S.chats ||= {})[k] ||= { on: 0, step: 0, m: [], q: [], ask: 0 });

export function setup(api) {
  A = api;
  for (const p of PACK.phones) if (p.live0) {
    const L = p.live0, k = p.id;
    BENCH[k].live = [{ id: 'live', live: 1, unknown: !!L.unknown, name: L.name, stack: 1, msgs: () => C(k).m, quick: () => (C(k).ask ? L.steps[C(k).step].pick.map((x) => x.text) : []), pick: (i) => answer(k, i), typing: () => C(k).ty }]; C(k).ty = 0;
  }
}
/* once a second: has its moment come? */
export function tick() {
  for (const p of PACK.phones) if (p.live0) { const L = p.live0, c = C(p.id); if (!c.on && S.at[L.after || 'start'] > (L.wait || 0)) { c.on = 1; c.q.push(...L.steps[0].say); save(); } if (c.on && !busy[p.id]) pump(p); }
}
function put(p, m, me) {
  const c = C(p.id), o = { id: m.id || `${p.id}.live.${c.m.length}`, t: now().iso, text: typeof m === 'string' ? m : m.text || '', img: m.img, tic: m.tic, me: me ? 1 : 0, seen: 0 }; addChat(p.id, o); c.m.push(o); save(); emit('live'); if (me) return;
  if (!A.phone(p.id)?.reading?.()) whenStill(() => { if (o.seen || A.phone(p.id)?.reading?.()) return; if (!quiet.on) snd.buzz(2); snd.hap([240, 160, 240]); const t = h('button.toast', null, h('b', null, `On the ${p.called}: ${p.live0.name}`), h('span', null, o.text || 'Sent a photo')); document.getElementById('lines').append(t); flick(t, { tap: () => { t.remove(); lower(); if (A.where() !== p.id) A.go(p.id); A.phone(p.id).openLive('live'); } }); setTimeout(() => t.remove(), 10000 * (window.__fast || 1)); });
}
async function pump(p) {
  const c = C(p.id), L = p.live0; busy[p.id] = 1;
  while (c.q.length) { const m = c.q[0]; if (m.pause) { c.q.shift(); await wait(m.pause); continue; } c.ty = 1; emit('live'); await wait(1.8 + (m.text || m).length * 0.035); c.ty = 0; c.q.shift(); put(p, m); await wait(0.9); }
  if (!c.end && !c.ask) { const s = L.steps[c.step]; if (s.pick) c.ask = 1; else if (s.end || !L.steps[c.step + 1]) { c.end = 1; S.at['chat:' + p.id] ||= 1; } else { c.step++; c.q.push(...L.steps[c.step].say); } save(); emit('live'); }
  busy[p.id] = 0;
}
function answer(k, i) {
  const c = C(k), p = PACK.phones.find((x) => x.id === k), L = p.live0, a = L.steps[c.step].pick[i]; if (!c.ask || !a) return; c.ask = 0; if (a.flag) S.flags[a.flag] = 1; if (a.say) emit('talk', a.say);
  put(p, a.text, 1); c.q.push(...(a.then || [])); if (a.end) { c.end = 1; } else { c.step = a.go ?? c.step + 1; if (L.steps[c.step]) c.q.push(...L.steps[c.step].say); else c.end = 1; } save(); if (c.end) { const done = () => (c.q.length || busy[k] ? setTimeout(done, 400) : (S.at['chat:' + k] ||= 1)); done(); }
}
