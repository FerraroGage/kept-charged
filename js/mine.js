// Your own phone. T. and Okafor text you on it, and you can ask T. for help on anything.
import { S, OPT, save, saveOpt, h, on, emit, now, BENCH, PHONES, HELP, FILES, PACK, isBagged } from './state.js';
import { WHO, RECAP } from '../cases/memorial/index.js';
import { make } from './smart.js';
import { icon } from './icons.js';
import { todo, current, found, okIds, helpLevel, done, pointers } from './files.js';
import * as snd from './sound.js';

const fast = () => window.__fast || 1, T = 't', O = 'ok';
let shown = null, up = false, place = () => '', stage = null, last = 0;
export const quiet = { on: false };

/* ---- threads that fill up while you play ---- */
const quick = () => (S.flags.askhelp ? ['a lot, i\u2019m new', 'some', 'none. let me struggle'] : S.started && !S.ended ? ['what now?', 'catch me up', 'who are these people?'] : []);
BENCH.me.live = [
  { id: T, live: 1, stack: 1, name: 'T. (day shift)', msgs: () => S.tt, quick, pick: (i) => ask(i), typing: () => S.flags.ttype },
  { id: O, live: 1, name: 'Det. Okafor', msgs: () => S.ot },
];
export const phone = make('me');

const q = []; let banner = null, bt = 0;
function post(to, m) { const list = to === T ? S.tt : S.ot; list.push({ id: `me.${to}.${list.length}`, t: now().iso, seen: 0, ...m }); if (list.length > 60) list.splice(0, 20); save(); emit('live'); badge(); return list.at(-1); }
/* a text comes in: it lands in the thread, and shows at the top if you are not reading that thread */
export function text(from, t) {
  const m = post(from, { text: t }); last = performance.now(); if (up && phone.reading() === from) { snd.ping(); return; }
  q.push([from, t, m]); if (!banner) next();
}
export const T_ = (t) => text(T, t);
export const ok = (t) => text(O, t);
function next() {
  clearTimeout(bt); banner?.remove(); banner = null; const n = q.shift(); if (!n) return; const [from, t, m] = n; m.seen = 1; save(); badge(); if (!quiet.on) snd.ping(); snd.hap([60, 50, 60]);
  banner = h('button.tban.' + from, { 'aria-live': 'polite', onclick: next }, h('span.ta', null, from === T ? 'T' : 'O'), h('span.tx', null, h('b', null, from === T ? 'T. (day shift)' : 'Det. Okafor'), h('span', null, t))); document.getElementById('lines').append(banner);
  bt = setTimeout(next, (2600 + t.length * 58) * fast());
}
export const clearBanners = () => { q.length = 0; next(); };

/* ---- picking it up and putting it down ---- */
export function mount(st, where) { stage = st; place = where; }
const stub = h('button.tstub', { hidden: true, 'aria-label': 'Your phone', onclick: () => raise(T) }, h('i', { html: icon('f:chat-circle-dots') }), h('em'));
export function badge() { const n = [...S.tt, ...S.ot].filter((m) => !m.me && !m.seen).length; stub.lastChild.textContent = n || ''; document.body.classList.toggle('minenew', n > 0); }
export function stubFor(w) { if (!stub.isConnected) stage.append(stub); stub.hidden = w === 'table' || !S.open.me && !PACK || up || !!stage.querySelector('.cabinet'); }
export function raise(th) {
  if (up) return; up = true; snd.click(0.8); S.flags.f_me = 1; save(); clearBanners();
  if (!shown) shown = h('div.mine', null, h('div.shade0', { onclick: lower }), h('div.body0', { style: `--case:${PHONES[BENCH.me.model].case}` }, h('div.glass', null, phone.build())), h('span.tag.mytag', null, h('span', null, 'your phone'), h('span', null, 'code 0417')), h('button.strip.edge2', { onclick: lower }, 'put away'));
  if (!shown.isConnected) stage.append(shown); shown.getBoundingClientRect(); shown.classList.add('in'); pointers(); phone.fresh(); if (th && phone.unlocked()) phone.openLive(th); stub.hidden = true; emit('mine', true);
}
export function lower() { if (!up) return; up = false; shown.classList.remove('in'); phone.leave(); emit('mine', false); badge(); }
export const isUp = () => up;
export const back = () => { if (!up) return false; if (!phone.back()) lower(); return true; };

/* ---- T.'s help ---- */
const fill = (t) => t.replace('{tab}', current().tab);
/* the one thing to do next, as a key into the help */
export function step() {
  if (!S.open.me && !PACK) return S.flags.f_me ? 'unlock' : 'pickup';
  if (S.flags.askhelp) return 'choose';
  const t = todo(); if (!t || t.q.extra && done(t.f)) return t?.q.extra && S.ended === '' && !done(t.f) ? 'keeper' : null;
  for (const x of t.slots) {
    if (S.okd[x.slot] || found(x)) continue; const on = okIds(x), dev = t.f.phones.find((k) => on.some((i) => i.startsWith(k + '.') || i.startsWith('p.'))); const d = dev && BENCH[dev];
    if (d?.code && !S.open[dev] && !on.some((i) => i.startsWith('d.') && t.f.papers.includes(i.slice(2)))) return S.flags['s_' + t.f.id] || place() !== 'table' ? 'lock.' + dev : 'open'; return place() === 'table' && !S.flags['s_' + t.f.id] ? 'open' : x.slot;
  }
  for (const x of t.picks) if (!S.form[x.pick] && !S.okd[x.pick]) return HELP[x.pick] ? x.pick : 'fill';
  return t.q.parts.every((x) => S.form[x.slot || x.pick]) ? 'send' : 'fill';
}
function part(k) { return FILES.flatMap((f) => f.sections).flatMap((s) => s.parts).find((x) => (x.slot || x.pick) === k); }
export function hint(k, n) { const own = HELP[k]; if (own) return fill(own[Math.min(n, own.length - 1)]); const p = part(k); return p?.look ? p.look : 'honestly? open everything in the folder and read it twice'; }
function reply(t) { S.flags.ttype = 1; emit('live'); setTimeout(() => { S.flags.ttype = 0; T_(t); }, (700 + t.length * 9) * fast()); }
function ask(i) {
  if (S.flags.ttype) return;
  if (S.flags.askhelp) { S.flags.askhelp = 0; OPT.help = 2 - i; saveOpt(); post(T, { text: quick0[i], me: 1 }); reply(['ok. i\u2019ll walk you through it and point at things', 'ok. text me when you\u2019re stuck, i\u2019m up', 'respect. okafor won\u2019t tell you what\u2019s wrong either. i\u2019m here if you crack'][i]); setTimeout(() => emit('helpset'), 1800 * fast()); return; }
  post(T, { text: quick()[i], me: 1 });
  if (i === 0) { const k = step(); if (!k) return reply('nothing. you did it'); const n = S.lvl[k] || 0; S.lvl[k] = n + 1; save(); return reply(hint(k, helpLevel() ? n : Math.min(n, 1))); }
  const f = Math.min(S.file, RECAP.length - 1), C = current();
  if (i === 1) { const t = todo(), left = t ? t.q.parts.filter((x) => !(x.slot ? found(x) || S.okd[x.slot] : S.form[x.pick])).map((x) => x.label.toLowerCase()) : []; return reply((PACK ? C.recap || C.story || 'read the front of the folder' : RECAP[f]) + (left.length ? `. still need: ${left.join(', ')}` : '. you have everything, send it')); }
  reply(PACK ? C.who || PACK.who || 'read the texts, you\u2019ll get it' : WHO[f]);
}
const quick0 = ['a lot, i\u2019m new', 'some', 'none. let me struggle'];

/* T. speaks up by himself: every new step on the easiest setting, only when you go quiet on the middle one */
let prev = '', since = 0;
export function tick(busy) {
  if (!S.started || S.ended || busy || stage.querySelector('.cabinet')) { since = 0; return; } const k = step(); if (!k) return;
  if (k !== prev) { prev = k; since = 0; if (helpLevel() === 2 && !S.flags['h_' + k] && !['open', 'pickup', 'unlock', 'choose', 'fill'].includes(k)) { S.flags['h_' + k] = 1; S.lvl[k] = Math.max(S.lvl[k] || 0, 1); T_(hint(k, 0)); } return; }
  since++; const lim = helpLevel() === 2 ? 45 : helpLevel() === 1 ? 160 : 1e9;
  if (since > lim && !up && !['choose', 'pickup', 'unlock'].includes(k)) { since = 0; const n = S.lvl[k] || 0; if (n > 2) return; S.lvl[k] = n + 1; T_(hint(k, n)); }
}
export const poke = () => { since = Math.min(since, 20); };
