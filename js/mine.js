// Your own phone. T. and Okafor text you on it, and you can ask T. for help on anything.
import { nameOf, string, S, OPT, save, saveOpt, h, on, emit, now, BENCH, PHONES, HELP, FILES, PACK, ITEMS, PAPERS, addT, addC } from './state.js';
import { RECAP, TALK, LEAVE, SHOW, SHRUG, NONE, LOOK } from '../cases/memorial/index.js';
import { award, tally, audit } from './kudos.js';
import * as stubs from './stubs.js';
import { make } from './smart.js';
import { icon } from './icons.js';
import { flick } from './flick.js';
import { todo, current, found, okIds, helpLevel, done, pointers, card, use, filled, key, worth, unseen, proof, isOpen, working, waits, short } from './files.js';
import * as snd from './sound.js';

const fast = () => window.__fast || 1, T = 't', O = 'ok';
let shown = null, up = false, place = () => '', stage = null, last = 0;
export const quiet = { on: false };

/* ---- threads that fill up while you play ---- */
const C = { get file() { return PACK ? -1 : FILES.indexOf(current()); }, get done() { return S.file; }, has: (id) => S.bag.includes(ITEMS[id]?.id2 || id), sol: (id) => !!S.solved[id] || FILES.some((f) => f.id === id && done(f)), open: (id) => !!S.open[id], said: (id) => (S.said?.[id] || 0) };
/* what you could say right now. One question about the thing you are stuck on, and at most one about what is in your hands. Everything else is behind the plus */
const inHand = () => { const w = place(); return w.startsWith('d:') ? { paper: w.slice(2) } : BENCH[w] ? { phone: w } : w.startsWith('f:') ? { folder: w.slice(2) } : {}; };
const urgent = ['garage', 'live'], calledIt = (k) => BENCH[k]?.called || 'phone', theOne = (k) => (/^(your|the) |[\u2019']s /i.test(calledIt(k)) ? '' : 'the ') + calledIt(k);
/* the thing you would ask, in your own words */
function asking(k) {
  if (!k) return 'Is there anything left to do?'; if (k === 'open') return 'Where do I start?'; if (k === 'back') return 'Which folder am I on?'; if (k === 'hold') return 'What am I missing for this one?'; if (k === 'send') return 'Is this ready to send?'; if (k === 'fill') return 'I think I have it all. Now what?'; if (k === 'unlock' || k === 'pickup') return 'What do I do?';
  if (k.startsWith('lock.')) { const [, d, app] = k.split('.'); return app === 'vm' ? 'What\u2019s his voicemail PIN?' : app ? `How do I get into ${BENCH[d]?.[app]?.name || 'that account'}?` : `How do I unlock ${theOne(d)}?`; }
  const p = part(k); if (!p) return 'What do I do next?'; const l = p.label || ''; if (/\?$/.test(l)) return l; if (p.do) return `How do I do \u201c${l}\u201d?`; return `Where do I find \u201c${l[0].toLowerCase() === l[0] || /^(The|A|An|What|Some|One|Proof|Something|Where|Who)\b/.test(l) ? l[0].toLowerCase() + l.slice(1) : l}\u201d?`;
}
const ownOf = (k) => HELP[k]?.length || 1;
function mainLine() {
  const k = step(), n = k ? S.lvl[k] || 0 : 0; if (!k) return { t: asking(k), now: 1 }; const len = ownOf(k), again = S.askedq === k && n > 0;
  return { t: !again ? asking(k) : n >= len ? 'Can you say that again?' : n === len - 1 && len > 2 ? 'Just tell me the answer' : 'I still don\u2019t get it', now: 1 };
}
function sideLine() {
  const f = current(), w = inHand(); if (!PACK) { const u = TALK.find((x) => urgent.includes(x.id) && !C.said(x.id) && x.on(S, C)); if (u) return { t: u.q, x: u }; }
  if (PACK && !f.easy && !away && !C.said('who.' + f.id)) return { t: 'Who are these people?', who: 1 };
  const lost = !f.easy && !C.said('recap.' + f.id + (todo()?.q.id || '')) && { t: 'Can you catch me up?', recap: 1 }; if (away && lost) return lost;
  if (w.paper) return S.asked === 'd.' + w.paper ? null : { t: 'Is this paper important?', worth: 'd.' + w.paper }; if (w.phone && (S.open[w.phone] || !BENCH[w.phone].code)) return S.asked === 'on.' + w.phone ? null : { t: `Is there anything on ${theOne(w.phone)}?`, on: w.phone };
  if (lost && (S.stuck?.n || 0) > 40) return lost;
  if (!PACK) { const x = TALK.filter((x) => !x.small && !urgent.includes(x.id) && !C.said(x.id) && x.on(S, C)).at(-1); if (x) return { t: x.q, x }; } return null;
}
function lines() {
  if (S.flags.askhelp) return quick0.map((t) => ({ t })); if (!S.started || S.ended) return [];
  if (S.flags.sub) { const n = TALK.find((x) => x.id === S.flags.sub); if (n) return n.more.map((m) => ({ t: m.q, m })); }
  return [mainLine(), sideLine()].filter(Boolean);
}
const quick = () => lines().map((x) => x.t), more = () => S.started && !S.ended && !S.flags.askhelp && !S.flags.sub && !current().easy;
BENCH.me.live = [
  { id: T, live: 1, stack: 1, name: 'T. (day shift)', msgs: () => S.tt, quick, plus: () => (more() ? favors : null), pick: (i, s) => ask(i, s), typing: () => S.flags.ttype },
  { id: O, live: 1, name: 'Det. Okafor', msgs: () => S.ot },
  /* whoever is at the top of all those scoreboards */
  { id: 'c', live: 1, unknown: 1, name: 'Unknown', msgs: () => stubs.msgs() },
];
const WHO = { t: ['T', PACK?.t?.name || 'T. (day shift)'], ok: ['O', 'Det. Okafor'], c: ['?', 'Unknown'] }; if (PACK?.t?.name) BENCH.me.live[0].name = PACK.t.name;
stubs.msgs().forEach(addC); on('c14', (m) => { addC(m); emit('live'); badge(); if (up && phone.reading() === 'c') { snd.ping(); return; } q.push(['c', m.text, m, 1, performance.now()]); if (!banner) next(); });
export const phone = make('me');

/* nothing shows up under your thumb, but everything does show up. A text waits for a short gap after your last tap (or a few seconds at
   most if you never pause), taps go straight through it for its first moment, and it stays up long enough to read whatever else you are
   doing. After that the next tap clears it. An emergency (now1) comes sooner */
let touched = 0, fingers = 0; const readT = (b) => (1300 + b.textContent.length * 40) * fast();
const hands = (e) => { touched = performance.now(); if (e.type === 'pointerdown') fingers = 1; if (e.type !== 'wheel' && banner && !banner.now1 && !e.target.closest?.('.tban') && touched - banner.t0 > readT(banner)) shoo(); };
for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, () => { fingers = 0; touched = performance.now(); }, { capture: true, passive: true });
for (const t of ['pointerdown', 'keydown', 'wheel']) addEventListener(t, hands, { capture: true, passive: true });
/* arriving somewhere counts as doing something */
export const stir = () => { touched = performance.now(); };
const still = (n, t0) => { const k = performance.now(), idle = (k - touched) / fast(), late = (k - t0) / fast(); if (fingers && k - touched < 4000) return false; return n ? idle > 700 || late > 2500 : idle > 1500 || (late > 5000 && idle > 250); };
export const whenStill = (fn, n = 1) => { const t0 = performance.now(), go = () => (still(n, t0) ? fn() : setTimeout(go, 200 * fast())); go(); };
const q = []; let banner = null, bt = 0;
function post(to, m) { const list = to === T ? S.tt : S.ot; list.push({ id: `me.${to}.${(S.mn = (S.mn || 0) + 1)}`, t: now().iso, seen: 0, ...m }); if (to === T) addT(list.at(-1)); if (list.length > 60 && !PACK?.top) list.splice(0, 20); save(); emit('live'); badge(); return list.at(-1); }
/* a text comes in: it lands in the thread, and shows at the top if you are not reading that thread */
export function text(from, t, now1 = 0, x = {}) {
  const m = post(from, { text: t, ...x }); last = performance.now(); if (up && phone.reading() === from) { snd.ping(); return; }
  q.push([from, t, m, now1, performance.now()]); if (!banner) next();
}
export const T_ = (t) => text(T, t);
export const ok = (t) => text(O, t);
export const nowT = (t) => text(T, t, 1), nowOk = (t) => text(O, t, 1);
function next() {
  clearTimeout(bt); banner?.remove(); banner = null; const u = q.findIndex((x) => x[3]); if (u > 0) q.unshift(q.splice(u, 1)[0]); const n = q[0]; if (!n) return;
  if (!still(n[3], n[4]) || document.querySelector('.cut,.w14,.snapc,body.midgame')) { bt = setTimeout(next, 250 * fast()); return; }
  q.shift(); const [from, t, m, now1] = n; if (m.seen) return next(); m.seen = 1; save(); badge(); if (!quiet.on) snd.ping(); snd.hap([60, 50, 60]);
  const mine1 = banner = h('button.tban.' + from, { 'aria-live': 'polite' }, h('span.ta', null, WHO[from][0]), h('span.tx', null, h('b', null, WHO[from][1]), h('span', null, t))); document.getElementById('lines').append(banner); banner.t0 = performance.now(); banner.now1 = now1; banner.m = m;
  flick(banner, { tap: () => openThread(from), gone: () => { if (banner === mine1) next(); } });
  const off = () => { if (mine1.held) bt = setTimeout(off, 400); else next(); }; bt = setTimeout(off, (3200 + t.length * 62) * fast());
}
/* it has been up long enough to read and you are busy again, so it goes */
function shoo() { const b = banner; clearTimeout(bt); banner = null; b.style.pointerEvents = 'none'; b.animate([{ translate: '0 0', opacity: 1 }, { translate: '0 -70%', opacity: 0 }], { duration: 170, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {}).then(() => b.remove()); if (q.length) bt = setTimeout(next, 250 * fast()); }
/* tapping a text opens the conversation it came from */
function openThread(from) { if (stage.querySelector('.end, .cabinet')) return next(); if (!up) return raise(from); clearBanners(); if (phone.unlocked()) phone.openLive(from); }
export const clearBanners = () => { q.length = 0; next(); };

/* ---- picking it up and putting it down ---- */
export function mount(st, where) { stage = st; place = where; }
const stub = h('button.tstub', { hidden: true, 'aria-label': 'Your phone', onclick: () => raise(T) }, h('i', { html: icon('f:chat-circle-dots') }), h('em'));
export function badge() { const n = [...S.tt, ...S.ot, ...stubs.msgs()].filter((m) => !m.me && !m.seen).length; stub.lastChild.textContent = n || ''; document.body.classList.toggle('minenew', n > 0); }
export function stubFor(w) { if (!stub.isConnected) stage.append(stub); stub.hidden = w === 'table' || !S.open.me && !PACK || up || !!stage.querySelector('.cabinet'); }
export function raise(th) {
  if (up) return; up = true; snd.click(0.8); S.flags.f_me = 1; save(); clearBanners();
  if (!shown) shown = h('div.mine', null, h('div.shade0', { onclick: lower }), h('div.body0', { style: `--case:${PHONES[BENCH.me.model].case}` }, h('div.glass', null, phone.build())), h('span.tag.mytag', null, h('span', null, 'your phone'), h('span', null, 'code 0417'), h('span.tied.t2', { html: string('0 0 40 60', 'M19 46 C15 38 14 29 16 19', 'M21 46 C24 38 21 29 18 19') })), h('button.strip.edge2', { onclick: lower }, 'put away'));
  /* the code on the tag is only there until you have used it */
  shown.querySelector('.mytag').classList.toggle('done1', !!S.open.me || !!PACK); if (!shown.isConnected) stage.append(shown); shown.getBoundingClientRect(); shown.classList.add('in'); pointers(); phone.fresh(); if (th && phone.unlocked()) phone.openLive(th); stub.hidden = true; emit('mine', true);
  /* said on tape until you have done it once */
  shown.querySelector('.swhint')?.remove(); if (!OPT.swiped && S.open.me + (S.nup = (S.nup || 0) + 1) > 1 && matchMedia('(pointer:coarse)').matches) shown.append(h('p.strip.swhint', null, 'swipe it down to put it away'));
}
export function lower() { if (!up) return; up = false; shown.classList.remove('in'); phone.leave(); emit('mine', false); badge(); }
export const isUp = () => up;
export const back = () => { if (!up) return false; if (!phone.back()) lower(); return true; };

/* ---- T.'s help ---- */
const fill = (t) => t.replace('{tab}', current().tab);
/* a locked phone. When its code is written down on another phone you have not opened either, that one comes first */
const shutOn = (d) => BENCH[d]?.code && !S.open[d], lockOf = (d) => 'lock.' + (shutOn(BENCH[d].codeOn) ? BENCH[d].codeOn : d);
/* the one thing to do next, as a key into the help */
export function step() {
  if (!S.open.me && !PACK) return S.flags.f_me ? 'unlock' : 'pickup';
  if (S.flags.askhelp) return 'choose';
  const t = todo(); if (!t || t.q.extra && done(t.f)) return t?.q.extra && S.ended === '' && !done(t.f) ? 'keeper' : null;
  if (place() === 'table' && !S.flags['s_' + t.f.id]) return 'open'; if (waits(t.q)) return 'hold';
  /* standing at a lock, that lock is the question */
  const w = inHand().phone; if (w && w !== 'me' && shutOn(w) && t.f.phones?.includes(w) && HELP['lock.' + w]) return lockOf(w);
  for (const x of t.parts) {
    const k = key(x); if (S.okd[k] || filled(x) || x.slot && found(x)) continue;
    if (x.slot) { const on = okIds(x), here = on.map((i) => ITEMS[i]).filter(Boolean), gate = here.length && here.every((i) => i.gate && !S.open[i.gate]) && here[0].gate, dev = here.length && here.every((i) => i.dev !== 'paper') && here[0].dev; if (dev && shutOn(dev)) return lockOf(dev); if (gate) return 'lock.' + gate; }
    if (x.tool === 'state') { const dev = x.open.split('.')[0]; return shutOn(dev) ? lockOf(dev) : 'lock.' + x.open; }
    return HELP[k] || !x.pick ? k : 'fill';
  }
  return t.parts.every(filled) ? 'send' : 'fill';
}
function part(k) { return FILES.flatMap((f) => f.sections).flatMap((s) => s.parts).find((x) => key(x) === k); }
export function hint(k, n) { const own = HELP[k]; if (own) { const t = fill(own[Math.min(n, own.length - 1)]), d = n >= own.length - 1 && k.startsWith('lock.') && k.split('.').length === 2 && k.slice(5); return d ? `${t.replace(/\.$/, '')}. That\u2019s for ${theOne(d)}${t.endsWith('.') ? '.' : ''}` : t; } const p = part(k); return p?.look || 'I\u2019m not sure on this one. Go back through everything in the folder'; }
/* there is one phone he does not want to talk about. Whatever you ask him then, he gets out of it */
function reply(t, then) { if (PACK?.mutes && current().mute) t = pick1(PACK.mutes, 'mute'); const L = [].concat(t); S.flags.ttype = 1; emit('live'); const go = () => { const x = L.shift(); setTimeout(() => { S.flags.ttype = L.length ? 1 : 0; T_(x); if (L.length) go(); else { then?.(); emit('live'); } }, (700 + x.length * 13) * fast()); }; go(); }
/* the right number on the wrong phone. He says so once, rather than let you think the number is no good */
on('badcode', (d, c) => { if (!d || BENCH[d]?.own || !helpLevel() || current().mute || S.ended) return; const o = Object.keys(BENCH).find((k) => k !== d && k !== 'me' && BENCH[k].code === c); if (!o || S.said?.[`mix.${d}.${o}`]) return; say(`mix.${d}.${o}`); T_(`${c} is for ${theOne(o)}. ${theOne(d)[0].toUpperCase() + theOne(d).slice(1)} has a different code`); });
const say = (id) => { (S.said ||= {})[id] = Math.max(1, S.file); save(); };
const pick1 = (list, k) => { const n = (S.turn ||= {})[k] = ((S.turn?.[k] ?? -1) + 1) % list.length; return list[n]; };
/* where the thing you need is, next to where you are looking for it */
function bearing(k) {
  const p = part(k); if (!p?.slot) return ''; const w = inHand(), L = okIds(p).map((i) => ITEMS[i]).filter(Boolean); if (!L.length) return ''; const devs = [...new Set(L.map((i) => i.dev))], onPaper = devs.every((d) => d === 'paper');
  if (w.phone) { if (devs.includes(w.phone)) return `You\u2019ve got the right phone.`; if (onPaper) return `It\u2019s not on a phone. It\u2019s one of the papers.`; return devs.length === 1 && BENCH[devs[0]] ? `It\u2019s not on ${theOne(w.phone)}. Try ${theOne(devs[0])}.` : `It\u2019s not on ${theOne(w.phone)}.`; }
  if (w.paper) { if (L.some((i) => i.id === 'd.' + w.paper)) return 'You\u2019re looking right at it.'; return onPaper ? 'It\u2019s not that paper.' : devs.length === 1 && BENCH[devs[0]] ? `It\u2019s not in the papers. Look on ${theOne(devs[0])}.` : 'It\u2019s not in the papers.'; } return '';
}
/* every time you ask about the same thing he says more: a nudge, a pointer, then the answer. You decide when. On "some" the answer itself takes a while */
function help() {
  const k = step(); if (!k) return reply('Nope, you\u2019re done. Nice work'); const f = current(), t = S.stuck?.k === k ? S.stuck.n : 0, H = f.easy ? 2 : helpLevel(); tally('now.' + f.id); const free = f.easy || ['open', 'back', 'fill', 'send', 'keeper', 'hold'].includes(k); if (k.startsWith('lock.')) say(k);
  if (!free && H === 0) return reply(pick1(NONE, 'none')); const len = ownOf(k), n = Math.min(S.lvl[k] || 0, len - 1); if (k === 'send') { const r = proof(); S.askedq = k; if (r && H) return reply(r.bad ? `Not yet. I\u2019d look at ${COUNT[r.bad] || 'some'} of those again` : r.gaps ? 'It\u2019s right, but some of the boxes are empty. You can send it, it just won\u2019t get as good a grade' : 'Yeah, send it. It\u2019s the dark button at the bottom of the folder'); }
  if (!free && H === 1 && n === len - 1 && len > 2 && t < 240) return reply(`You wanted to work it out, so not yet. ${hint(k, n - 1)}`);
  const again = S.askedq === k; S.lvl[k] = Math.min(len, (S.lvl[k] || 0) + 1); S.askedq = k; save(); pointers(); emit('redraw'); const b = !again && n < len - 1 ? bearing(k) : ''; if (!free && n === len - 1 && len > 2 && !S.flags.told) { S.flags.told = 1; return reply([hint(k, n), 'If I have to tell you the answer it takes a little off your grade, just so you know']); } if (PACK?.mutes && f.mute) return reply('', () => setTimeout(() => ok(hint(k, n)), 2200 * fast())); reply(b ? [b.replace(/\.$/, ''), hint(k, n)] : hint(k, n));
}
/* is there anything here we need? */
function whatsOn(d) {
  const H = helpLevel(), f = current(), t = todo(); S.asked = 'on.' + d; if (!H) return reply(pick1(NONE, 'none')); const need = (parts) => parts.filter((x) => x.slot && !S.okd[key(x)] && !filled(x) && !found(x) && okIds(x).some((i) => ITEMS[i]?.dev === d)), now1 = t ? need(t.parts) : [], after = f.sections.filter((q) => !S.solved[q.id] && q !== t?.q).flatMap((q) => need(q.parts));
  if (now1.length) return reply(H > 1 ? `Yeah. \u201c${now1[0].label}\u201d is on there somewhere${now1.length > 1 ? `, and ${COUNT[now1.length - 1]} more` : ''}` : `Yeah, there\u2019s something on there you need`); const hiding = Object.values(ITEMS).some((i) => i.dev === d && i.gate && !S.open[i.gate]);
  reply(after.length ? 'Not for the question you\u2019re on. There\u2019s something for later though, so grab anything that looks important' : `Not for this folder, I don\u2019t think${hiding ? '. But there\u2019s something on it that\u2019s still locked' : '. You can put it back'}`);
}
function ask(i, s) {
  if (S.flags.ttype) return; const L = lines();
  if (S.flags.askhelp) { S.flags.askhelp = 0; OPT.help = 2 - i; saveOpt(); post(T, { text: quick0[i], me: 1 }); reply(['Ok. I won\u2019t just give you the answers, but I\u2019ll check in if you go quiet', 'Ok. Text me if you get stuck, I\u2019ll be up', 'Ok, good luck. Okafor won\u2019t tell you which part\u2019s wrong either, just so you know'][i]); setTimeout(() => emit('helpset'), 1800 * fast()); return; }
  const c = L.find((x) => x.t === s) || L[i]; if (!c) return; post(T, { text: c.t, me: 1 }); const F = current();
  if (c.now) return help(); if (c.on) return whatsOn(c.on); if (c.worth) { S.asked = c.worth; return judge1(ITEMS[c.worth]); }
  if (c.recap) return recap();
  if (c.who) { say('who.' + F.id); return reply(F.who || PACK.who || 'Read through the texts, it\u2019ll make sense'); }
  if (c.m) { S.flags.sub = ''; if (c.m.set) { S.flags[c.m.set[0]] = c.m.set[1]; if (c.m.set[1] === 'pryce' && S.file < 4) S.flags.called = 1; } return reply(c.m.a); }
  chatter(c.x);
}
function chatter(x) { say(x.id); if (x.small && tally('small') >= 10) award('chatty'); reply(x.a, () => { if (x.more) { S.flags.sub = x.id; save(); } }); }
function recap() {
  const F = current(), f = Math.min(FILES.indexOf(F), RECAP.length - 1); const t = todo(); say('recap.' + F.id + (t?.q.id || '')); const left = t ? t.parts.filter((x) => !(S.okd[key(x)] || filled(x) || x.slot && found(x))).map((x) => x.label.replace(/^(The|A|An|Some\w+|One|Wh\w+|How|Proof|Get|Every\w+|Her|His|Name|Place|Two)\b/, (w) => w.toLowerCase()).replace(/\?$/, '')) : []; return reply([PACK ? F.recap || F.story || 'It\u2019s all on the front page of the folder' : RECAP[f], left.length ? `You still need: ${left.join(', ')}` : 'You\u2019ve got everything, just fill in the boxes and send it']); }

const quick0 = ['A lot, I\u2019m new', 'Some', 'None, I want to figure it out'];
/* hand T. something out of the bag */
function showIt() {
  const list = S.bag.map((i) => ITEMS[i]).filter(Boolean).reverse(); const sh = h('div.showt', null, h('header', null, h('b', null, 'Send to T.'), h('button', { onclick: () => sh.remove(), 'aria-label': 'Close', html: icon('x') })), h('div.cl', null, list.map((it) => card(it, () => { sh.remove(); give(it); }, null, 1)))); shown.querySelector('.screen').append(sh);
}
function give(it) {
  const id = ITEMS[it.id]?.id2 || it.id; post(T, it.img && it.kind === 'photo' ? { img: it.img, me: 1 } : { text: it.kind === 'paper' ? `[${PAPERS[it.paper].name}]` : it.kind === 'sound' ? `[recording: ${it.text}]` : `\u201c${it.text}\u201d`, me: 1 }); judge1(it);
}
function judge1(it) {
  const id = ITEMS[it.id]?.id2 || it.id;
  const again = S.shown?.includes(id); (S.shown ||= []).push(id); const u = use(id)?.[0], line = SHOW[id] && !PACK ? SHOW[id] : pick1(SHRUG[it.kind] || SHRUG.other, 'shrug'); if (!PACK && new Set(S.shown).size >= 10) award('show');
  const H = helpLevel(), [w, q] = worth(id), known = SHOW[id] && !PACK;
  const tail = u === 'used' ? 'You already sent Okafor that one' : !H ? null : w === 'ok' ? (H > 1 ? `That\u2019d work for \u201c${q}\u201d` : 'That\u2019s one Okafor would want. Look at what she\u2019s asking for') : w === 'near' ? 'It\u2019s close to what she wants, but I don\u2019t think it\u2019s quite it' : w === 'more' ? (H > 1 ? `I\u2019d add it as extra on \u201c${q}\u201d` : 'It wouldn\u2019t hurt to add it as extra') : w === 'later' ? 'Hang on to it' : known ? null : 'I don\u2019t think it helps with this one';
  reply(again && !tail ? 'You showed me that one already haha' : [again ? null : known || !tail || u === 'used' ? line : null, tail].filter(Boolean));
}

/* ---- things T. can do for you while you work ---- */
const topics = () => (PACK ? (PACK.lookup || []).filter(([, f]) => isOpen(FILES[f || 0])).map(([n, , ...a]) => [n, a]) : LOOK.filter(([, on]) => on(S, C)).map(([n, , a]) => [n, a]));
function sheet1(title, rows) { const sh = h('div.showt', null, h('header', null, h('b', null, title), h('button', { onclick: () => sh.remove(), 'aria-label': 'Close', html: icon('x') })), h('div.cl', null, rows.map(([t, d, f]) => h('button.fav', { onclick: () => { sh.remove(); f(); } }, h('b', null, t), d && h('small', null, d))))); shown.querySelector('.screen').append(sh); }
const COUNT = ['none', 'one', 'two', 'three', 'four', 'five'];
function favors() {
  const f = current(), T0 = topics(), rows = [], t = todo();
  if (S.bag.length) rows.push(['Show him something', 'He\u2019ll tell you if it\u2019s any use', showIt]);
  rows.push(['What haven\u2019t I looked at?', `In the ${short(f)} folder`, () => { post(T, { text: 'What haven\u2019t I looked at yet?', me: 1 }); const L = unseen(); reply(!L.length ? ['You\u2019ve opened everything in this one', f === FILES[0] ? 'So it\u2019s in something you already read. Go through it slower' : 'So it\u2019s in something you already read, or in one of the older folders'] : [`You haven\u2019t opened ${L.length > 1 ? L.slice(0, Math.min(3, L.length) - 1).join(', ') + ' or ' + L[Math.min(3, L.length) - 1] : L[0]}`, ...(L.length > 3 ? [L.length === 4 ? 'There\u2019s one more after that, but start with those' : `There are ${COUNT[L.length - 3] || L.length - 3} more after that, but start with those`] : [])]); }]);
  rows.push(['Catch me up', 'What happened, and what\u2019s left to find', () => { post(T, { text: 'Can you catch me up?', me: 1 }); recap(); }]);
  if (t && helpLevel() && !C.said('chk.' + f.id)) rows.push(['Check my report', 'Once per folder', () => {
    post(T, { text: 'Can you look my report over before I send it?', me: 1 }); const r = proof(); if (!r.in1) return reply('There\u2019s nothing in the boxes yet'); say('chk.' + f.id);
    reply(r.bad ? [`Don\u2019t send it yet. I\u2019d look at ${COUNT[r.bad] || 'some'} of those again`] : r.need ? ['What you\u2019ve got is right, but you haven\u2019t answered the main question yet'] : r.gaps ? ['It\u2019s right, but it\u2019s thin. Fill in the empty ones if you can'] : r.extra ? ['Looks good to me. Send it'] : ['It\u2019s all right. If you want a better grade, add something extra that backs it up']);
  }]);
  if (T0.length) rows.push(['Look something up', 'A name, a place or a phone number', () => sheet1('Look up', T0.map(([n, a]) => [n, C.said('look.' + n) ? 'Asked already' : '', () => { say('look.' + n); post(T, { text: `Can you look something up for me? ${n}`, me: 1 }); reply(a); }]))]);
  const chat = PACK ? [] : TALK.filter((x) => !C.said(x.id) && x.on(S, C)); if (chat.length) rows.push(['Just talk', 'About the case, or not', () => sheet1('Talk to T.', chat.reverse().slice(0, 7).map((x) => [x.q, '', () => { post(T, { text: x.q, me: 1 }); chatter(x); }]))]);
  sheet1('T. can\u2026', rows);
}
on('moved', () => { if (S.flags.moved || PACK || !S.flags.met) return; S.flags.moved = 1; save(); setTimeout(() => T_('Did you just rearrange somebody\u2019s apps? I mean, I do it too, but put them back after'), 1500 * fast()); });
/* you put one folder down and picked up another. T. says something, but not every time */
const called = (f) => (/,/.test(f.tab) ? (f.tab.split(', ')[1] || '').split(' ')[0] : `the ${short(f)} folder`), OUT = [(n) => `Taking a break from ${n}? That\u2019s fine, it\u2019ll keep`, (n) => `Ok, ${n} can wait. Sometimes it helps to look at something else`, (n) => `Setting ${n} aside? I do that too when I get stuck`];
const BACK = [(n, q) => `Back to ${n}? You were on \u201c${q}\u201d`, (n, q) => `Ok, ${n} again. \u201c${q}\u201d is where you left off`, (n, q) => `Good, I was wondering when you\u2019d get back to ${n}. You still have \u201c${q}\u201d to do`]; let swapped = -1e9;
export function switched(a, b) {
  if (!a || !b || a === b || a.easy || b.easy || S.redo || S.ended || done(a) || done(b) || !S.open.me && !PACK) return; const now1 = performance.now(), seen = !!S.said?.['in.' + b.id]; say('in.' + a.id); say('in.' + b.id); if (now1 - swapped < 45e3 * fast()) return; swapped = now1;
  const nm = PACK ? null : { f1: 'Jo' }[a.id], t = seen && todo(), q = t && t.f === b && t.q.title; if (q) return setTimeout(() => T_(pick1(BACK, 'back')(!PACK && b.id === 'f1' ? 'Jo' : called(b), q)), 900 * fast());
  setTimeout(() => T_(!PACK && LEAVE[a.id] ? pick1(LEAVE[a.id], 'lv' + a.id) : a.leave ? pick1([].concat(a.leave), 'lv' + a.id) : pick1(OUT, 'out')(nm || called(a))), 900 * fast());
}
/* the same, coming over from another case */
export function crossed(from) { if (S.ended || !S.started || long()) return; const t = todo(); setTimeout(() => T_(`Switching over from ${from}? Ok, everything over there is saved.${t?.q.title && !t.f.easy ? ` On this one you were in the ${short(t.f)} folder, on \u201c${t.q.title}\u201d` : ''}`), 1200 * fast()); }
/* where you left off, if it has been a while: the folder, the question, and the last thing you did. "Can you catch me up?" is there to tap for the rest */
let away = 0; const thing = (it) => { const n = nameOf(it.author).split(' ')[0]; return it.kind === 'text' && n ? `a text from ${n}` : it.kind === 'photo' && BENCH[it.dev]?.called ? `a photo off ${theOne(it.dev)}` : it.kind === 'paper' && it.text ? `the ${it.text.replace(/^(The|A) /i, '').replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}` : ''; };
on('bag', (id) => { const it = ITEMS[id], w = it && S.bag.includes(id) && it.dev !== 'me' && thing(it); if (w) S.did = ['b', w]; }); const long = () => Date.now() - (S.seen || Date.now()) >= 25 * 6e4;
export function welcome() {
  const t = todo(), gap = long(); S.seen = Date.now(); save(); if (!gap || !t || current().easy || S.live.some((m) => !m.seen)) return; away = 1; const d = S.did, last = !d ? '' : d[0] === 'q' ? `. You\u2019d just answered \u201c${d[1]}\u201d` : `. The last thing you bagged was ${d[1]}`;
  T_(`You\u2019re back. You were in the ${current().tab.split(',')[0][0] + current().tab.split(',')[0].slice(1).toLowerCase()} folder${t.q.title ? `, on \u201c${t.q.title}\u201d` : ''}${last}`);
}

/* T. speaks up by himself when you go quiet: once on "some", now and then on "lots". Always a nudge, never the answer */
export function tick(busy) {
  audit(); if (S.t && Math.random() < .1) S.seen = Date.now(); if (!S.started || S.ended || busy || stage.querySelector('.cabinet')) return; const k = step(); if (!k) return; if (S.stuck?.k !== k) S.stuck = { k, n: 0 }; S.stuck.n++;
  if (['choose', 'pickup', 'unlock'].includes(k)) return; const easy = current().easy, n = S.stuck.n;
  if (easy) { if ((n === 2 && !S.flags['h_' + k] && !['open', 'fill'].includes(k)) || (n > 40 && n % 40 === 0 && !up)) { S.flags['h_' + k] = 1; const l = S.lvl[k] || 0; if (l < 3) { S.lvl[k] = l + 1; pointers(); T_(hint(k, l)); } } return; }
  /* stuck for a good while with other folders to look at: say so, once a folder */
  const alt = working().filter((x) => x !== current()); if (n === (helpLevel() ? 240 : 420) && !up && alt.length && !S.said?.['alt.' + current().id]) { say('alt.' + current().id); return T_(`If the ${short(current())} folder\u2019s driving you crazy, put it down for a bit. ${alt.map(short).join(' and ')} ${alt.length > 1 ? 'are' : 'is'} open too and it\u2019ll still be there when you get back`); }
  const at = helpLevel() === 2 ? 110 : helpLevel() === 1 ? 300 : 0; if (at && n === at && !up && !(S.lvl[k] > 0)) { S.lvl[k] = 1; T_(hint(k, 0)); }
}
on('open', (k) => { if (k !== 'me' || !shown) return; const t = shown.querySelector('.mytag'); t.animate?.([{ translate: '0 0', rotate: '-2deg' }, { translate: '-20px 90px', rotate: '-24deg' }], { duration: 420, easing: 'cubic-bezier(.5,0,.8,.4)' }).finished.catch(() => {}).then(() => t.classList.add('done1')); });
on('openkudos', () => { if (stage.querySelector('.end')) return; if (!up) raise(); setTimeout(() => phone.openApp?.('kudos'), 350); });
export const poke = () => {};
