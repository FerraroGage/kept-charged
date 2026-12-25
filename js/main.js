// The shell: moving between the bench, the folders, the papers and the phones.
import { string, thumb, CASES, S, OPT, save, saveOpt, wipe, swap, h, on, emit, now, nameOf, bag, isBagged, ITEMS, PACK, BENCH, PHONES, FLIP, FILES, photo, when, want, clue } from './state.js';
import { graph, low, bars } from './pulse.js';
import * as snd from './sound.js';
import * as flip from './flip.js';
import { make } from './smart.js';
import { menu } from './menu.js';
import { offerAdd, addNote, canAdd } from './addhome.js';
import { holdScreen, askFull, offerFull, toggleFull, tapFull } from './hold.js';
import * as moves from './moves.js';
import { shelf, open as openFile, view as openPaper, judge, done, current, pointers, helpLevel, isOpen, forget, working, ready, wanted, short } from './files.js';
import { award } from './kudos.js';
import * as mine from './mine.js';
import { LETTERS, SAYS, letter, best, sheet, card as reportCard } from './grade.js';
import { shut } from './look.js';
import { icon } from './icons.js';
import * as power from './power.js';
import * as night from './night.js';
import * as chat from './chat.js';
import * as board from './board.js';
import * as lab from './lab.js';
import * as cut from './cut.js';
import * as stubs from './stubs.js';
import * as rust from './rust.js';
import * as store from './save.js';
import { home } from './home.js';
import './swipe.js';

/* the stage itself never scrolls, whatever is inside it */
for (const id of ['stage', 'here']) document.getElementById(id).addEventListener('scroll', (e) => { if (e.target.id === id) e.target.scrollTop = e.target.scrollLeft = 0; });
const stage = document.getElementById('stage'), here = document.getElementById('here'), $ = (q) => stage.querySelector(q);
const kit = { power: (k) => power.level(k), S, h, on, emit, snd, clue, bag: (id) => doBag(id), isBagged, ITEMS, save, when, now, want, graph, low, bars };
// One of these per phone in the folders. A phone with its own module builds itself.
const PH = Object.fromEntries(Object.entries(BENCH).filter(([k]) => k !== 'me').map(([k, d]) => [k, k === FLIP ? flip : PHONES[d.model]?.make ? PHONES[d.model].make({ ...kit, id: k, data: d }) : make(k)]));
const { wait } = night, { ok, T_ } = mine;
let where = '';

/* sounds, written down */
function cap(t) { if (!OPT.captions) return; const l = h('button.line.cap', { onclick: () => l.remove() }, h('span', null, t)); document.getElementById('lines').append(l); setTimeout(() => l.remove(), (1600 + t.length * 60) * (window.__fast || 1)); }

/* ------------------------------------------------------------- places --- */
/* nine specks in the lamp light */
const motes = () => { const L = [11, 12.75, 14.5, 16, 17.75, 19.5, 21.25, 23, 24.5].map((d, i) => { const el = h('i', { style: `--x:${(i * 37 + 11) % 100}%;--y:${(i * 53 + 23) % 90 + 5}%;--s:${1 + (i % 3) * .6}px` }); if (!still()) moves.dust(el, d, i * 3.1); return el; }); return h('div.dust', { 'aria-hidden': 'true' }, L); };
function table() {
  const m = PHONES[BENCH.me.model], first = !S.flags.f_me;
  return h('div.table', null, motes(),
    h('div.top', null, h('span.clock', null, h('b', null, now().time), ' ' + now().ap), h('button.tocab.strip', { onclick: () => { snd.put(); cabinet(); } }, 'cases'), S.stage !== 'first' && h('button.bopen.strip', { onclick: () => board.open(stage, jump, 'bench', goHome) }, 'board'), h('button.opt.strip', { onclick: options }, 'options')),
    shelf(go), stubs.caught() && h('img.o-stap', { src: 'img/bodies/stapler.webp', alt: 'A red stapler. There is tape on it that says good one' }),
    h('button.obj.o-me' + (first ? '.call' : ''), { onclick: () => mine.raise('t'), 'aria-label': 'Your phone' }, h('span.plain', { style: `--case:${m.case}` }), h('span.glow'), h('em'), h('span.tag', null, h('span', null, first ? (PACK?.loaner ? 'a loaner' : 'your work phone') : PACK?.top && S.ended ? 'nobody\u2019s on' : 'stuck?'), h('span', null, PACK?.top && S.ended ? 'day shift' : S.open.me || PACK ? 'text T.' : 'code 0417')),
      /* tied right round the phone */ h('span.tied', { html: string('0 0 100 204', 'M-10 151 C-6 142 -3 141 1 141 C35 145 66 143 98 137 C100 136 100 138 100 140', 'M-10 151 C-7 158 -4 157 1 156') })));
}
const held = {}, still = () => OPT.calm || matchMedia('(prefers-reduced-motion:reduce)').matches;
export function go(w) {
  if (where === w) return; snd.click(0.8); const was = where; if (PH[was]) { PH[was].leave?.(); if (was === FLIP) snd.flip(); } where = w;
  /* a phone is put down, not switched off like a light */
  Object.entries(held).forEach(([k, e]) => { if (k === was && PH[was] && !PH[w] && !still()) { e.classList.add('down'); setTimeout(() => { e.classList.remove('down'); if (where !== k) e.classList.add('off'); }, 230); } else e.classList.add('off'); }); const old = [...here.children].filter((c) => !c.classList.contains('held')); const last = old.filter((c) => c.matches('.table,.filev')).at(-1);
  const [kind, id] = w.includes(':') ? [w[0], w.slice(2)] : [w, w];
  const mini = kind === 'd' && last?.querySelector(`[data-go="${w}"] .mini`), mr = mini && moves.where(mini, stage); const keep = last && ((was === 'table' && kind === 'f') || (was.startsWith('f:') && w === 'table')) ? last : null; old.forEach((c) => { if (c !== keep) c.remove(); });
  mine.stir(); stage.dataset.at = kind === 'f' ? 'file' : kind === 'd' ? 'paper' : PH[w] ? (w === FLIP ? 'jo' : { orrin: 'cb', pico: 'mt', vela: 'wh' }[PHONES[BENCH[w].model].skin] || 'mt') : 'table';
  if (w === 'table') { const t = table(); here.append(t); if (keep) { snd.put(); moves.shut(here, keep, t, was.slice(2)); } }
  else if (kind === 'f') { const F0 = FILES.find((x) => x.id === id), first = !S.flags['s_' + id]; S.flags['s_' + id] = 1; if (isOpen(F0) && !done(F0)) take(F0); save(); if (first && !S.redo) introduce(F0); if (was === 'table') forget(id); const f = openFile(id, go); here.append(f); if (was === 'table' && !still()) { f.classList.add('fresh'); setTimeout(() => f.classList.remove('fresh'), 1500); } if (keep) { snd.page(); moves.open(here, keep, f, id); } }
  else if (kind === 'd') { fileOf = was.startsWith('f:') ? was.slice(2) : fileOf; const v = openPaper(id, go, fileOf); here.append(v); if (was.startsWith('d:') && !still()) { const P = FILES.find((x) => x.id === fileOf)?.papers || [], d = P.indexOf(id) > P.indexOf(was.slice(2)) ? 1 : -1; v.querySelector('.pscroll').animate([{ translate: `${d * 70}% 0`, rotate: `${d * 5}deg`, opacity: .3 }, { translate: '0 0', rotate: '0deg', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,.8,.25,1)' }); snd.page(); } if (mr) { snd.page(); moves.lift(stage, mr, v); } }
  else {
    const f = FILES.find((x) => x.phones.includes(w)); S.read[w] = 1; save(); pointers();
    if (!held[w]) { held[w] = h('div.held', null, h('div.inhand', null, PH[w].build(), power.dead(w) && power.screen(w)), h('button.edge.strip', { onclick: () => go('f:' + f.id), 'aria-label': 'Put it back in the folder' }, 'file'), h('button.stub', { onclick: options, 'aria-label': 'Options' }, 'opts')); here.append(held[w]); }
    held[w].classList.remove('off', 'down'); PH[w].fresh?.(); if (w === FLIP) { snd.flip(); flip.ring(night.ringNow()); night.picked(); }
    if (!PACK && !S.flags['f_' + w]) { S.flags['f_' + w] = 1; save(); if (w === 'jo') ok('That phone is eighteen years old and it turned right on. Somebody\u2019s been taking care of it.'); if (w === 'wh') ok('Hers is still online. I left it that way. Anyone who wants to reach her still can.'); }
  }
  mine.stubFor(w); night.mark(); aimAt(null);
}
let fileOf = 'f0';
/* this is the folder being worked on now */
function take(f) { const was = FILES.find((x) => x.id === S.cur); S.cur = f.id; mine.switched(was, f); }

/* -------------------------------------------- tap or hold to bag it --- */
/* the bag button is always in the same place, beside "file". It takes whatever you tapped last, or whatever is filling the screen */
let hold = null, sel = null, aimed = '';
const bagB = h('button.bagit.strip', { hidden: true, onclick: (e) => { e.stopPropagation(); const id = aim(); if (id) return doBag(id); snd.click(.6); hint('Tap the thing you want first'); } }, 'bag it'); stage.append(bagB);
const surface = () => (mine.isUp() ? $('.mine') : where.startsWith('d:') ? $('.paperv') : PH[where] ? held[where] : null);
function aim() {
  const on1 = surface(); if (!on1) return null; if (sel?.isConnected && on1.contains(sel) && sel.getClientRects().length && !sel.closest('.view:not(:last-child)')) return sel.dataset.id;
  if (!mine.isUp()) { if (where === FLIP) return flip.item(); if (where.startsWith('d:')) return 'd.' + where.slice(2); }
  const v = on1.querySelector('.views')?.lastElementChild; if (!v || !(v.matches('.viewer') || v.querySelector('article'))) return null; const L = new Set([...(v.dataset.id ? [v] : []), ...v.querySelectorAll('[data-id]')].map((e) => e.dataset.id)); return L.size === 1 ? [...L][0] : null;
}
function paintBag() { const s1 = surface(), id = s1 && aim(), k = !s1 ? 'x' : !id ? '-' : (isBagged(id) ? 'out' : 'in'); if (k === aimed) return; aimed = k; bagB.hidden = k === 'x'; bagB.classList.toggle('ready', k === 'in'); bagB.classList.toggle('out', k === 'out'); bagB.textContent = k === 'out' ? 'take out' : 'bag it'; }
function aimAt(el) { sel?.classList.remove('picked'); sel = el; el?.classList.add('picked'); paintBag(); }
/* it only looks again while something is going on, or once a second */
let stir = 0, beats = 0; for (const t of ['pointerdown', 'pointerup', 'keydown', 'scroll']) addEventListener(t, () => { stir = performance.now(); }, { capture: true, passive: true });
setInterval(() => { if (document.hidden || (performance.now() - stir > 1800 && ++beats % 6)) return; paintBag(); }, 180);
const note1 = (b, ms) => { document.querySelectorAll('#lines .bagnote').forEach((x) => x.remove()); document.getElementById('lines').append(b); setTimeout(() => b.remove(), ms); };
const hint = (t) => note1(h('div.bagnote', null, t), 1500);
stage.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary) return drop(); if (e.target.closest('.bagit')) return; const el = e.target.closest('[data-id]'); if (sel && el !== sel && !e.target.closest('.glassb')) aimAt(null); if (!el || !ITEMS[el.dataset.id]) return;
  const x = e.clientX, y = e.clientY; el.classList.add('hold');
  const t = setTimeout(() => { hold = null; el.classList.remove('hold'); if (!el.matches('.pp')) aimAt(el); doBag(el.dataset.id); const eat = (ev) => { ev.stopPropagation(); ev.preventDefault(); }; el.addEventListener('click', eat, { capture: true, once: true }); const up = () => { ['pointerup', 'pointercancel'].forEach((k) => window.removeEventListener(k, up, true)); setTimeout(() => el.removeEventListener('click', eat, true), 400); }; ['pointerup', 'pointercancel'].forEach((k) => window.addEventListener(k, up, true)); }, 480); hold = { t, x, y, el };
}, true);
function drop(e) { if (!hold) return; const q = hold.el; clearTimeout(hold.t); q.classList.remove('hold'); hold = null; if (e?.type === 'pointerup' && !e.target.closest('button') && !q.matches('button') && !q.matches('.pp')) { aimAt(q); snd.click(1.4); snd.hap(6); } }
stage.addEventListener('pointermove', (e) => { if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 9) drop(); }, true);
['pointerup', 'pointercancel', 'scroll'].forEach((t) => stage.addEventListener(t, drop, true)); stage.addEventListener('contextmenu', (e) => e.preventDefault());
/* what you bag flies into the bag */
function fly(id) {
  if (still() || bagB.hidden) return; const el = sel?.dataset.id === id ? sel : surface()?.querySelector(`[data-id="${CSS.escape(id)}"]`), it = ITEMS[id]; const a = (el || surface())?.getBoundingClientRect(), b = bagB.getBoundingClientRect(), c = stage.getBoundingClientRect(); if (!a?.width) return;
  const w = Math.min(150, a.width), x = a.left + a.width / 2 - c.left - w / 2, y = Math.max(40, Math.min(c.height - 200, a.top + a.height / 2 - c.top - 34)), f = h('div.fly' + (it?.img ? '.im' : ''), { style: `left:${x}px;top:${y}px;width:${w}px` }, it?.img && it.kind === 'photo' ? h('img', { src: thumb(it.img), alt: '' }) : h('span', null, (it?.text || '').slice(0, 60))); stage.append(f);
  const dx = b.left + b.width / 2 - c.left - (x + w / 2), dy = b.top + b.height / 2 - c.top - (y + 34); f.animate([{ transform: 'scale(.9) rotate(-2deg)', opacity: 0 }, { transform: 'translate(0,-16px) scale(1) rotate(-4deg)', opacity: 1, offset: .22 }, { transform: `translate(${dx * .55}px,${dy * .35 - 26}px) scale(.7) rotate(3deg)`, opacity: 1, offset: .6 }, { transform: `translate(${dx}px,${dy}px) scale(.12) rotate(9deg)`, opacity: .5 }], { duration: 520, easing: 'cubic-bezier(.45,.05,.6,1)' }).finished.catch(() => {}).then(() => { f.remove(); bagB.animate([{ scale: 1 }, { scale: 1.12, rotate: '-3deg' }, { scale: 1 }], { duration: 200 }); });
}
/* bagging something says whether it was worth it, unless you asked for no help */
function doBag(id) {
  pointers(); const real = ITEMS[id]?.id2 || id, t = helpLevel() > 1 && wanted(real), inb = bag(id); if (inb) fly(id); snd.bagged(); snd.hap(inb ? [18, 40, 28] : 12);
  const b = h('div.bagnote' + (inb && t ? '.good' : ''), null, inb ? (t ? (t === current() ? 'Bagged. That\u2019s one we need' : `Bagged. That\u2019s for the ${short(t)} folder`) : 'Bagged') : 'Taken out'); note1(b, t ? 2100 : 1200); emit('redraw'); mine.poke(); paintBag();
}
on('dobag', doBag);
on('poke', () => { if (S.flags.poked) return; S.flags.poked = 1; save(); setTimeout(() => T_('Did you just try to tap the screen? It\u2019s from 2008, you have to use the buttons haha'), 900 * (window.__fast || 1)); });

/* ------------------------------------------------------------ options --- */
// Options are written on a sticky note, stuck over whatever is in front of you.
function options() {
  if ($('.sticky')) return; snd.peel(); snd.hap(10);
  const tick = '<svg viewBox="0 0 40 34" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8 L29 6.500 L30 29 L6.500 30 Z" stroke-width="2.200"/><path class="ck" d="M10 17 L17 25.500 L37 2" stroke-width="3.400"/></svg>';
  const sw = (k, t, d) => { const b = h('button.or', { role: 'switch', 'aria-checked': OPT[k] ? 'true' : 'false', onclick: () => { OPT[k] = OPT[k] ? 0 : 1; saveOpt(); snd.scratch(); b.setAttribute('aria-checked', OPT[k] ? 'true' : 'false'); document.body.classList.toggle('calm', !!OPT.calm); } }, h('i', { html: tick }), h('span', null, t, d && h('small', null, d))); return b; };
  const off = () => { snd.peel(); m.classList.add('off'); setTimeout(() => m.remove(), 240); };
  const act = (t, f, cls = '') => h('button.pen' + cls, { onclick: f }, t);
  const warn = h('p.warn'), mark = (v) => m.querySelectorAll('.lev button').forEach((b, i) => b.setAttribute('aria-pressed', 2 - i === v ? 'true' : 'false'));
  const m = h('div.options', { role: 'dialog', 'aria-label': 'Options', onclick: (e) => { if (e.target === m) off(); } }, h('div.sticky', null, h('div.oh', null, h('h2', null, 'options'), h('button.inf', { 'aria-label': 'Credits', onclick: () => credits(m) , html: '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M31 7.500 C18 1 5 10 6 23 C7 36 21 41 31 35 C41 29 41 13 27 6" stroke-width="2.400"/><path d="M23 20 C22.500 25 22 28 22.500 31.500" stroke-width="3.200"/><path d="M23.200 13.200 L23.400 13.600" stroke-width="4.400"/></svg>' })),
    h('label.vol', null, h('span', null, 'sound'), h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: OPT.sound, oninput: (e) => { OPT.sound = +e.target.value; saveOpt(); snd.level(); }, onchange: () => snd.click() })),
    h('label.vol', null, h('span', null, 'music'), h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: OPT.music, 'aria-label': 'Music', oninput: (e) => { OPT.music = +e.target.value; saveOpt(); snd.musicLevel(); } })),
    h('div.lev', null, h('span', null, 'help from T.'), h('div', null, [[2, 'lots'], [1, 'some'], [0, 'none']].map(([v, t]) => h('button', { 'aria-pressed': OPT.help === v ? 'true' : 'false', onclick: () => { if (v === OPT.help) return warn.replaceChildren(); const set = () => { OPT.help = v; saveOpt(); }; snd.scratch(); if (!S.started || S.ended || S.flags.askhelp || !S.flags.met && !PACK) { set(); mark(v); return; } mark(v); warn.replaceChildren(`the ${short(current())} folder starts over, and this run won\u2019t count for a difficulty in Kudos. `, h('button.pen', { onclick: () => { set(); warn.replaceChildren(); off(); S.mixed = 1; const f = current(); clearFile(f); save(); where = ''; go('table'); T_(['Ok, no more hints from me', 'Ok, I\u2019ll only step in if you\u2019re stuck', 'Ok, I\u2019ll help you out more'][OPT.help] + `. You\u2019re starting the ${short(f)} folder over`); } }, 'do it'), ' ', h('button.pen', { onclick: () => { mark(OPT.help); warn.replaceChildren(); } }, 'never mind')); } }, t))), warn),
    sw('captions', 'write down what I hear'), sw('buzz', 'buzz', 'Android only'), sw('calm', 'go easier on me', 'no flashing, more time'),
    offerFull() && act('full screen', () => { off(); toggleFull(stage); }),
    canAdd() && act('add to home screen', () => { off(); setTimeout(() => addNote(stage), 260); }),
    S.stage === 'first' && !!S.started && act('skip the practice file', () => { off(); skip(); }),
    !!S.started && act('start over', (e) => { const b = e.target; if (b.dataset.sure) wipe(); b.dataset.sure = 1; b.textContent = 'sure? erases all of it'; }), act('ok', off, '.ok'),
    store.part !== null && h('p.kept', null, store.part < 1 ? `saving the game to this phone. ${Math.floor(store.part * 100)}%` : 'saved on this phone. it works with no signal')));
  stage.append(m);
}


/* who and what the game is made of. The long version is CREDITS.md */
const CREDITS = [['made by', 'FerraroGage'], ['places', 'photos from Poly Haven and Wikimedia Commons'], ['old buildings', 'filmed by Charlotte Floderer, memoires de villes and Drozwik Drones, CC BY 3.0'], ['faces', 'made with Google Gemini and StyleGAN. nobody here is real'], ['music', '\u201cMysterious Ambience\u201d by cynicmusic'], ['voices, footsteps and doors', 'elevenlabs.io'], ['fonts and icons', 'Barlow, Courier Prime, Reenie Beanie, Rubik, Source Sans 3, Phosphor'], ['phones and cabinet', 'built in three.js']];
function credits(m) {
  const note = m.querySelector('.sticky'), was = [...note.childNodes]; snd.page(); m.setAttribute('aria-label', 'Credits');
  note.replaceChildren(h('h2', { onclick: () => lab.tap(stage) }, 'credits'), h('dl.crd', null, [...(PACK?.credit ? [['this case', PACK.credit]] : []), ...CREDITS].map(([a, b]) => h('div', null, h('dt', null, a), h('dd', null, b)))),
    h('div.two', null, h('a.pen', { href: 'https://github.com/FerraroGage/kept-charged/blob/main/CREDITS.md', target: '_blank', rel: 'noopener' }, 'the full list'), h('button.pen.ok', { onclick: () => { snd.page(); m.setAttribute('aria-label', 'Options'); note.replaceChildren(...was); note.scrollTop = 0; } }, 'back')));
  note.scrollTop = 0;
}

/* ------------------------------------------------- handing in a form --- */
/* the last question of the last case: she checks the proof first, and then you say one name out loud */
function sure(q, x) {
  const v = S.form[x.pick], off = () => m.remove(), m = h('div.thin', { role: 'dialog', 'aria-label': 'Are you sure?', onclick: (e) => { if (e.target === m) off(); } }, h('div.sticky', null, h('h2', null, nameOf(v) + '?'), h('p', null, 'She believes you. Whoever you say, they\u2019ll arrest. You can only say it once.'), h('div.two', null, h('button.pen', { onclick: () => { snd.click(); off(); } }, 'wait'), h('button.pen.ok', { onclick: () => { off(); if (v === x.ok) return emit('submit', q.id, 1); wrongName(v, q); } }, 'I\u2019m sure')))); snd.peel(); stage.append(m);
}
async function wrongName(v, q) {
  sheet(FILES.find((f) => f.sections.includes(q))).secs[q.id].miss++; S.flags.wronged = (S.flags.wronged || 0) + 1; save(); mine.clearBanners(); mine.lower(); document.body.classList.remove('dusk'); await cut.play(stage, PACK.cuts?.wrong); award('wrongseat'); const W = PACK.wrongend || {};
  pages([W[v], ...(W['*'] || [])].filter(Boolean), () => [h('h1', null, 'Not found'), h('p.sm', null, 'It doesn\u2019t have to end like this. You\u2019ve still got the folder, and he isn\u2019t up the stairs yet.'), h('button', { onclick: () => { $('.end').remove(); delete S.form.who; save(); where = ''; go('f:' + S.cur); } }, 'Go back to the folder'), h('button', { onclick: () => { $('.end').remove(); cabinet(); } }, 'Back to the cabinet')]);
}
on('submit', async (id, now1) => {
  const f = FILES.find((x) => x.sections.some((q) => q.id === id)), Q = f.sections.find((q) => q.id === id), one = Q.final && !now1 && Q.parts.find((x) => x.pick), [good, words] = judge(id, !!one), F = window.__fast || 1; if (good === 2) { emit('redraw'); return sure(Q, one); } if (!good) { snd.bad(); snd.hap([30, 50, 30]); save(); (f.easy ? T_ : ok)(words); emit('redraw'); return; }
  emit('solved', id); if (PACK?.cuts?.[id] && !S.redo) { save(); await cut.play(stage, PACK.cuts[id]); } if (id === 'who' && S.flags.called) award('called'); save();
  if (f.sections.find((q) => q.id === id)?.extra || !done(f)) { snd.thud(); snd.hap(40); (f.easy ? T_ : ok)(words); emit('redraw'); setTimeout(() => { const b = $('.fbody'), q = $(`[data-q="${id}"]`); if (b && q) b.scrollTo({ top: q.offsetTop - 12, behavior: 'smooth' }); }, 80); return; }
  const l = grade(f); emit('solvedfile', f); if (l) emit('graded', [f, l]); solvedFile(f, words, l);
});
/* the grade only ever goes up. After the first try it moves one letter at a time, and stops at an A */
function grade(f) {
  const l = letter(f); if (!l) return ''; (S.best ||= {}); const a = LETTERS.indexOf(l), b = LETTERS.indexOf(S.best[f.id] || ''); if (a > b) S.best[f.id] = l; save(); return l;
}
/* a folder as it was before anybody touched it. Wrong answers already sent still count */
function clearFile(f) { for (const q of f.sections) { delete S.solved[q.id]; if (S.extra) delete S.extra[q.id]; for (const x of q.parts) { const k = x.slot || x.pick || x.do; for (const o of [S.form, S.okd, S.tried]) if (o) delete o[k]; } } }
/* doing one folder over. Everything else is put aside and comes back when it is finished, or given up on */
on('redo', (id) => {
  const f = FILES.find((x) => x.id === id), now1 = { ...S }, was = best(f), g = sheet(f), old = [...new Set([...(g.old || []), ...f.sections.flatMap((q) => S.extra?.[q.id] || [])])];
  S.redo = { f: id, was, back: JSON.stringify(now1) }; S.ended = ''; S.miss = 0; S.bag = [...(PACK?.given || [])]; S.stuck = null;
  clearFile(f); for (const q of f.sections) for (const x of q.parts) if (S.lvl) delete S.lvl[x.slot || x.pick || x.do];
  delete S.flags['st_' + id]; S.gr[id] = { secs: {}, old, cap: was ? Math.min(3, LETTERS.indexOf(was) + 1) : 3 }; if (was === 'A+') S.gr[id].cap = 3; save(); go('table'); setTimeout(() => go('f:' + id), 260 * (window.__fast || 1)); T_(old.length ? 'Doing that one over? Ok. She already saw the extra evidence you sent last time, so try to find something new' : 'Doing that one over? Ok. Put in more proof this time and be sure before you send anything');
});
function unredo(keep) {
  const r = S.redo; if (!r) return; const { tt, ot, hi, tally } = S, o = JSON.parse(r.back), l = S.best?.[r.f], g = S.gr[r.f], up = LETTERS.indexOf(l || '') > LETTERS.indexOf(r.was || '');
  if (keep) { (o.best ||= {})[r.f] = l; if (up) o.gr = { ...o.gr, [r.f]: g }; else ((o.gr ||= {})[r.f] ||= { secs: {} }).old = g.old; } swap({ ...o, tt, ot, hi, tally }); mine.badge(); emit('redraw'); return up;
}
on('unredo', () => { const id = S.redo?.f; unredo(0); where = ''; go('f:' + id); });
/* the last question of a folder is right: the stamp comes down, the folder shuts, and you are back at the bench */
async function solvedFile(f, words, l) {
  stage.classList.add('busy'); emit('redraw'); await wait(.25); const body = $('.fbody'); if (body) { body.scrollTo({ top: 0, behavior: 'smooth' }); await wait(.45); await moves.stamp(stage, $('.pp.brief'), snd, l); S.flags['st_' + f.id] = 1; save(); } stage.classList.remove('busy');
  if (S.redo) { const was = S.redo.was, up = unredo(1); where = ''; go('f:' + f.id); ok(!was ? `Got it. That one gets a${/^A/.test(best(f)) ? 'n' : ''} ${best(f)}.` : up ? `That\u2019s a better report. I\u2019ve changed your grade to ${best(f)}.` : was === 'A' || was === 'A+' ? 'Still good. I\u2019m leaving your grade where it was.' : `Thanks for going over it, but it isn\u2019t better than the last one. Your ${was} stands.`); return; }
  S.file = FILES.filter(done).length; const last = FILES.every(done); (f.easy ? T_ : ok)(words); if (l) ok(SAYS[l]); if (!PACK && last) return; if (where !== 'table') go('table'); await wait(PACK && last ? 2.6 : 2.2); if (PACK && last) return closePack(); nextFile();
}
/* what Okafor says about a folder: when it lands on its own, or the first time it is opened if several came together */
const INTRO = {
  f2: ['Curtis Bell. Same hall, six years after Jo. As far as I can tell nobody ever connected the two.'],
  f3: ['This one\u2019s Claire Halloway. She\u2019s been missing nine days, and I think there\u2019s a good chance she\u2019s alive. So work fast, but be careful.'],
  f4: ['Now we put it together. Same hall, same weekend every time, same kind of text. I need to know who did this and where Claire is.'],
};
function introduce(f) { if (S.flags['i_' + f.id]) return; S.flags['i_' + f.id] = 1; save(); talk((PACK ? f.say : INTRO[f.id]) || []); }
/* a file is finished: whatever it was holding up lands on the bench */
/* a moment when a note on the screen is in nobody's way */
const quiet0 = () => where === 'table' && !mine.isUp() && !$('.options,.cut,.work,.cabinet,.board,.alb,.w14,.snapc,.thin,.end,.toast') && !document.querySelector('.tban') && !document.body.matches('.dark,.ringing,.blink,.winning');
async function nextFile() {
  S.file = FILES.filter(done).length; S.since = 0; S.miss = 0; save(); const first = !PACK && S.stage === 'first';
  if (first) { T_('Ok, that\u2019s the warm-up done. Okafor has the real one for you'); await wait(3.5); go('table'); snd.lights(false); document.body.classList.add('blink'); snd.thud(); await wait(1.2); document.body.classList.remove('blink'); snd.lights(true); S.stage = 'main'; S.bag = []; save(); }
  const N = ready(); N.forEach((f) => { (S.landed ||= {})[f.id] = 1; }); const L = working(); if (N.length === 1) S.cur = N[0].id; save(); where = ''; go('table');
  if (!N.length) { if (L.length) { await wait(.6); T_(`Nice. ${L.map(short).join(' and ')} ${L.length > 1 ? 'are' : 'is'} still on your bench`); } return; }
  for (const f of N) { $(`[data-f="${f.id}"]`)?.classList.add('land'); snd.put(); snd.hap(30); if (N.length > 1) await wait(.16); } await wait(.8);
  if (first) { ok('This is Detective Okafor. Three phones were turned in from Harrow Memorial Hall yesterday. They belong to three people who went missing years apart, and all three families got a text saying they were fine. I don\u2019t think any of them sent those texts.'); await wait(3); ok('All three folders are on your bench. Jo Pruitt was the first, so she\u2019s a good place to start, but you can work them in any order and go back and forth.'); offerAdd(stage, quiet0); return; }
  if (N.length > 1) return ok(`${N.map(short).join(' and ')} are on your bench too now. Work them in any order you want, and go back and forth if you get stuck.`);
  introduce(N[0]);
}
function skip() { if (S.stage !== 'first') return; S.open.me = 1; S.flags.f_me = 1; S.flags.askhelp = 0; S.solved.f0 = 1; save(); mine.lower(); nextFile(); }

/* ------------------------------------------------------------- ending --- */
const clock = () => { const c = $('.clock'); if (c) c.replaceChildren(h('b', null, now().time), ' ' + now().ap); };
function ending() {
  mine.clearBanners(); mine.lower();
  if (PACK) return pages((PACK.ending || ['Case closed.']).map((p) => (p.if ? (S.flags[p.if] || S.solved[p.if] ? p.then : p.else) : p)).filter(Boolean), () => [h('h1', null, PACK.title), reportCard() || '', h('p.sm', null, PACK.credit || ''), h('button', { onclick: () => { $('.end').remove(); where = ''; go('table'); } }, 'Look through the folders again'), h('button', { onclick: () => board.open(stage, jump, 'back', goHome) }, 'See the board'), h('button', { onclick: () => { $('.end').remove(); cabinet(); } }, 'Back to the cabinet'), h('button', { onclick: wipe }, 'Play it again')]);
  const P = [
    S.ended === 'clean' ? 'Alan Pryce, 71, was arrested on the third floor of the county building at 1:29 in the morning. He asked if somebody could lock up the organ.' : 'They found Alan Pryce at ten past four in the morning, in the empty hall. He was at the organ. He finished the hymn before he stood up.',
    ['sc_wall', `Claire Halloway had been in the back bedroom at 41 Alder Court for nine days. She asked for water, then for Kate.${S.wrong ? ' One car had gone to the wrong place first. The medic said not to dwell on it.' : ''}`],
    'On Thursday the county took up the floor of the blower room. Lorraine Pruitt and Deb Bell waited in row F, together.',
    'The restoration fund was short by $212,400. He had been taking it a thousand at a time.',
    S.solved.keeper ? 'Ruth Amberley was asked why she had charged two phones every Sunday for so many years, and then a third. She said somebody had to.' : 'Nobody ever said who had kept the phones charged.',
  ];
  pages(P, () => [h('h1', null, 'Don\u2019t Wait Up'), reportCard() || '', h('p.sm', null, 'There is another drawer under this one. More cases and more phones are on the way.'), h('p.sm', null, 'Places: Poly Haven, CC0. Music: cynicmusic. Everyone in this story is made up, and so are their faces.'), h('button', { onclick: wipe }, 'Start a new shift'), h('button', { onclick: () => { $('.end').remove(); where = ''; go('table'); } }, 'Look through the folders again'), h('button', { onclick: () => { $('.end').remove(); cabinet(); } }, 'Back to the cabinet')], 'There is a new voice note on the red phone. It was recorded at 1:26 this morning. It is four seconds long.');
}
function pages(P, last, note) {
  let i = 0; const box = h('div.end'); const show = () => {
    if (i < P.length) box.replaceChildren(h('div.pp.endp', null, ...(Array.isArray(P[i]) ? [h('img', { src: photo(P[i][0]), alt: '' }), h('p', null, P[i][1])] : [h('p', null, P[i])])), h('button', { onclick: () => { i++; snd.click(0.7); show(); } }, 'Go on'));
    else if (note && i === P.length) box.replaceChildren(h('div.pp.endp', null, h('p', null, note)), h('button', { onclick: (e) => { e.target.remove(); i++; snd.play('last', 4); cap('[one low organ note]'); setTimeout(show, 4600); } }, 'Listen'));
    else box.replaceChildren(...last());
  };
  show(); stage.append(box);
}


/* ------------------------------------------ cases from the cases/ folder --- */
const talk = (l) => l.forEach((x) => (Array.isArray(x) && x[0] === '404' ? stubs.says(x[1]) : Array.isArray(x) && x[0] === 'T.' ? T_(x[1]) : ok(Array.isArray(x) ? x[1] : x)));
function packTick() {
  if (S.redo) return; S.t += 1 / 22; const m = Math.floor(S.t); if (m !== S.m) { S.m = m; emit('minute'); clock(); } S.at ||= {}; S.at.start ||= 1; for (const k in S.open) S.at['open:' + k] ||= 1; for (const k of S.bag) S.at['bag:' + k] ||= 1; FILES.flatMap((f) => f.sections).forEach((q, i) => { if (S.solved[q.id]) { S.at['solved:' + (i + 1)] ||= 1; S.at['solved:' + q.id] ||= 1; } }); FILES.filter(isOpen).forEach((f) => { S.at['folder:' + f.id] ||= 1; }); chat.tick(); for (const k in S.at) S.at[k]++;
  (PACK.events || []).forEach((e, i) => { if (S.flags['e' + i] || S.solved[e.before] || !(S.at[e.after || 'start'] > (e.wait || 0))) return; S.flags['e' + i] = 1; save(); if (e.sound === 'knock') snd.knock(3); if (e.sound === 'steps') snd.steps(6, 0.5); if (e.sound === 'thud') snd.thud(); if (e.fall) emit('watchfall', e.fall); if (e.ping) emit('ping', e.ping); if (e.sound === 'buzz') { snd.buzz(2); snd.hap([240, 160, 240]); } if (e.lights) { document.body.classList.toggle(PACK.top ? 'dusk' : 'dark', e.lights === 'off'); snd.lights(e.lights !== 'off'); if (PACK.top) S.flags.dusk = e.lights === 'off' ? 1 : 0; } if (e.fake) { if (e.fake.thread === 'c') stubs.says(e.fake.text, e.fake.id); else mine.text('t', e.fake.text, 0, { id: e.fake.id }); } if (e.say) talk(e.say); }); if (S.at.start % 5 === 0) save();
}
on('talk', (l) => talk(l)); on('goto', (w) => { board.close(); mine.lower(); if (where !== w) go(w); });
/* somebody has to answer the watch. What you press is what you press */
on('watchok', ([id, how]) => { S.flags.watch = how; save(); if (how === 1) award('okay'); const d = (BENCH[id].answer || [])[how]; if (d) talk(d); });
async function closePack() { go('table'); document.body.classList.remove('dark', 'dusk'); S.flags.dusk = 0; if (PACK.cuts?.end) { mine.clearBanners(); mine.lower(); await cut.play(stage, PACK.cuts.end); if (PACK.top) stubs.setCaught(); } if (PACK.outro) talk(PACK.outro); await wait(1.5 + (PACK.outro || []).length * 3.6); S.ended = 'clean'; save(); emit('ended', 'clean'); ending(); }

/* -------------------------------------------------------------- start --- */
night.setup({ go, where: () => where, vela: PH.wh, cap, clock, ending });
mine.mount(stage, () => where);
if (PACK && !PACK.broken) chat.setup({ go, where: () => where, phone: (k) => PH[k] });
if (S.flags.dusk && PACK?.top && !S.ended) document.body.classList.add('dusk'); cut.warm(); on('mine', (up) => { stage.classList.toggle('minedup', up); mine.stubFor(where); if (!up && where === 'table') { where = ''; go('table'); } });
on('open', async (k) => { if (k !== 'me' || S.flags.met) return; S.flags.met = 1; save(); await wait(0.5); S.flags.askhelp = 1; T_('Hey, you got it open. I\u2019m T., I work days. Welcome to the evidence lab'); await wait(1.6); T_('So basically detectives send us phones and we figure out what happened. How much help do you want tonight?'); });
/* T. minds a lot about his score */
on('score', ([dev, n, b0]) => { if (dev === 'me' && n > 19 && b0 <= 19) T_('Did you just beat my Moth score?'); else if (dev !== 'me' && b0 === 0 && n > 0 && !(PACK && S.t < 1) && !S.flags.gamed) { S.flags.gamed = 1; T_('Are you playing games on an evidence phone? Haha'); } });
/* the first time anybody sees who is at the top of a scoreboard */
on('played', () => { if (OPT.saw404 || !S.started || PACK?.top) return; OPT.saw404 = 1; saveOpt(); setTimeout(() => { T_('Don\u2019t worry about that name on the scoreboard. I think Dev put it on there to be funny'); ok('It isn\u2019t funny. 404 is what that man texts people right before he kills them. You get the number, and then he\u2019s in your house.'); ok('I don\u2019t know who\u2019s putting it on our phones, but I\u2019m going to find out.'); }, 6500 * (window.__fast || 1)); });
on('solvedfile', (f) => { if (!f.easy) offerAdd(stage, quiet0); });
on('bag', () => { pointers(); if (mine.isUp()) mine.phone.fresh(); });
on('helpset', async () => { pointers(); if (S.stage !== 'first') return; await wait(0.4); T_('Let\u2019s do an easy one first. Yesterday somebody got on my phone and told the whole break room I quit'); await wait(2.2); T_('There\u2019s a practice file on your bench for it. Start by finding the text I didn\u2019t write. It\u2019s in Messages, under Break room. Tap it, then tap bag it'); });
/* what a phone does about its battery. T. mentions it once */
const flat = (k) => { const e = held[k]; if (!e || e.querySelector('.flat')) return; e.querySelector('.inhand').append(power.screen(k)); e.classList.add('out'); };
on('died', (k) => { flat(k); PH[k].leave?.(); if (S.flags.died) return; S.flags.died = 1; save(); setTimeout(() => T_('Oh no, it died on you. I plugged it in, it\u2019ll come back on in a bit. Read something else while you wait'), 1200 * (window.__fast || 1)); });
on('wake', (k) => { const e = held[k]; if (!e) return; const f = e.querySelector('.flat'); e.classList.remove('out'); if (!f) return; if (where === k) { snd.woke(); snd.hap(20); } f.classList.add('on'); setTimeout(() => f.remove(), 700); });
on('lowbatt', ([, n]) => { if (n !== 20 || S.flags.lowb) return; S.flags.lowb = 1; save(); setTimeout(() => T_('That battery\u2019s getting low. Put it back in the folder for a couple minutes and it\u2019ll charge up. You can read the papers while you wait'), 1500 * (window.__fast || 1)); });
const inUse = () => { const k = PH[where] && !$('.end') ? where : ''; if (!k) return power.tick(''); const c = S.chats?.[k]; power.tick(k, { busy: night.isBusy() || !!night.ringNow() || !!(c?.on && !c.end) || (k === 'wh' && S.live.length > 0 && !S.ended), idle: mine.isUp() }); };
setInterval(() => { if ($('.cabinet') || document.hidden) return power.tick(''); inUse(); }, 1000);
setInterval(() => { if (!document.hidden && S.started) rust.tick(); if ($('.cabinet')) return; if (PACK) { if (S.started && !S.ended && !document.hidden) packTick(); } else night.beat(); mine.tick(night.isBusy() || document.hidden); }, 1000);
/* the corkboard, and going from it to a folder or a phone. One in another case means loading that case first */
const jumped = () => { try { const t = sessionStorage.getItem('kc-go'); sessionStorage.removeItem('kc-go'); return t; } catch { return null; } };
function jump(id, to) {
  if (id !== (PACK?.id || '')) { try { if (to) sessionStorage.setItem('kc-go', to); if (S.started && !S.ended) sessionStorage.setItem('kc-from', PACK?.title || 'Don\u2019t Wait Up'); } catch {} return leave(id); }
  board.close(); const c = $('.cabinet'); if (c) { if (!S.started || !to) return; c.remove(); holdScreen(goBack); inside = true; return arrive(to); } $('.end')?.remove(); if (mine.isUp()) mine.lower(); if (to) land(to); else go('table');
}
function land(to) { const k = to.startsWith('f:') ? to.slice(2) : to, f = FILES.find((x) => x.id === k || x.phones.includes(k)); if (!f || !isOpen(f) || (S.redo && S.redo.f !== f.id)) return go('table'); if (PH[k] && where !== 'f:' + f.id) { S.flags['s_' + f.id] = 1; if (!done(f)) take(f); save(); } go(to); }
async function arrive(to) { snd.lights(true); crossing(); mine.badge(); if (S.queue?.length) night.pump(); if (!S.ended && !S.redo && ready().length) await nextFile(); where = ''; go('table'); await wait(.25); land(to); }
try { localStorage.setItem('kc-n' + location.hash, PACK?.title || 'Unlocked'); } catch {}
const nameOfCase = (id) => (id ? CASES.find((c) => c.id === id)?.title || 'Case file' : 'Don\u2019t Wait Up');
/* another case is another page. The loading screen covers the join */
export function leave(id, cov) { save(); navigator.serviceWorker?.controller?.postMessage('again'); window.__load.leave(nameOfCase(id), () => { history.replaceState(null, '', id ? '#case-' + id : location.pathname + location.search); location.reload(); }, cov); }
const enter = (id, name, cov) => { try { sessionStorage.setItem('kc-go', '*'); } catch {} leave(id, cov); };
/* out of the drawer and onto the desk */
const lay = (cov) => { if (cov) moves.deal(stage, cov, current().id, snd).catch(() => cov.remove()); };
/* the cabinet again, without loading anything */
const goHome = () => { board.close(); mine.lower(); mine.clearBanners(); home(stage, cut.play).then(() => { $('.end')?.remove(); $('.cabinet')?.remove(); cabinet(); }); };
let inside = false; const begin = (cov) => { if (inside) { where = ''; go('table'); if (S.ended) ending(); else mine.badge(); return lay(cov); } inside = true; start(); lay(cov); };
function cabinet() { const up = $('.cabinet'); if (up) return up; mine.clearBanners(); mine.lower(); snd.stopRec(); const c = menu({ start: begin, options, enter, hold: () => holdScreen(goBack), early: tapFull, board: () => board.open(stage, jump, 'cabinet', goHome) }); stage.append(c); mine.stubFor(where); paintBag(); c.lit(); return c; }

addEventListener('keydown', (e) => { if (e.target.matches('input,select,textarea') || e.key === 'Tab') return; if (mine.isUp()) return e.key === 'Escape' ? goBack() : mine.phone.keyboard(e); if (where === FLIP) return flip.keyboard(e); if (PH[where]) return PH[where].keyboard?.(e); if (e.key === 'Escape') goBack(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { snd.stopRec(); snd.stopAlarm(); } else if (night.ringNow()) snd.alarm(); });
document.body.classList.toggle('calm', !!OPT.calm); S.pumping = 0; S.flags.typing = 0; S.flags.ttype = 0;
/* the real phone's back button: close what is on top, then one step back */
function goBack() {
  if ($('.lowv')) return emit('lowback');
  if (shut() || board.close()) return;
  if ($('.sticky')) return $('.sticky .ok').click(); if ($('.chooser')) return $('.chooser').remove(); if ($('.cabinet') || $('.end')) return; if (mine.back()) return; if (where === 'table') return cabinet();
  if (PH[where]?.back?.()) return; if (where.startsWith('f:')) return go('table'); go('f:' + (where.startsWith('d:') ? fileOf : FILES.find((x) => x.phones.includes(where)).id));
}
const crossing = () => { try { const t = sessionStorage.getItem('kc-from'); sessionStorage.removeItem('kc-from'); if (t) mine.crossed(t); } catch {} };
async function start() {
  crossing();
  snd.wake(); snd.lights(true); snd.music(); mine.badge(); mine.stubFor(where); if (S.queue?.length) night.pump(); if (S.ended) return ending(); if (S.started) { if (S.redo) { if (done(current())) { unredo(1); where = ''; go('table'); } return; } if (S.stage === 'first' ? done(FILES[0]) : ready().length) nextFile(); else if (PACK && FILES.every(done)) closePack(); else mine.welcome(); return; }
  S.started = 1; ready().forEach((f) => { (S.landed ||= {})[f.id] = 1; }); S.flags['i_' + FILES[0].id] = 1; save(); if (PACK) { if (PACK.cuts?.open) await cut.play(stage, PACK.cuts.open); await wait(0.9); talk(PACK.intro || []); return; }
  await wait(0.9); while (!S.flags.f_me) { snd.buzz(2); snd.hap([240, 160, 240]); await wait(4); }
}
for (const f of ['400 16px "Source Sans 3"', '600 16px "Source Sans 3"', '16px "Reenie Beanie"', '600 16px "Barlow Condensed"', '400 16px "Courier Prime"', '700 16px "Courier Prime"']) document.fonts?.load(f);
/* the top drawer is locked until there are eight tickets, however you got to its address */
const shutOut = PACK?.top && !stubs.opened() && !lab.LAB1; if (shutOut) leave('');
if (PACK?.broken) { window.__load.done(); stage.append(h('div.broken', null, h('h2', null, 'This case won\u2019t open'), PACK.broken.map((t) => h('p', null, t)), h('button.wide', { onclick: () => leave('') }, 'Back to the cabinet'))); } else go('table');
/* a newer build is out: say so once, and never in the middle of something. Everything is already saved */
let built = 0, told = 0; async function newer() {
  if (told || document.hidden) return; try {
    const t = Date.parse((await fetch('index.html?t=' + Date.now(), { method: 'HEAD', cache: 'no-store' })).headers.get('last-modified') || ''); if (!t) return; built ||= t; if (t < built + 2000 || document.body.matches('.dark,.ringing') || $('.busy,.work')) return;
    fresh1();
  } catch {}
}
function fresh1() {
  told = 1; const n = h('div.newv', { role: 'status' }, h('span', null, 'A new version is out. Your progress is saved.'), h('button', { onclick: () => location.reload() }, 'refresh'), h('button', { 'aria-label': 'Later', onclick: () => n.remove(), html: icon('x') })); stage.append(n);
}
/* with a copy on the device, the note waits until all of the new one has arrived */
const late1 = () => { if (told) return; if (document.hidden || document.body.matches('.dark,.ringing') || $('.busy,.work')) return void setTimeout(late1, 20000); fresh1(); };
const news = () => { if (navigator.serviceWorker?.controller) store.keep(late1); else newer(); };
setTimeout(news, 6000); setInterval(news, 4 * 6e4); document.addEventListener('visibilitychange', () => setTimeout(news, 1500));
window.__game = { addNote: () => addNote(stage), offerAdd: () => offerAdd(stage, quiet0), newer, goHome, cut, stubs, wrong: (v) => wrongName(v, FILES.at(-1).sections.at(-1)), quietly: mine.clearBanners, phoneOf: (k) => PH[k], S, OPT, leave, go, ITEMS, bag: doBag, submit: (id) => emit('submit', id), press: flip.press, hush: night.hush, isBagged, mine, FILES, emit, ending, cabinet, place: () => where, table: () => { where = ''; go('table'); }, anew: (k) => { held[k]?.remove(); delete held[k]; if (where === k) where = ''; }, finish: (f, l) => solvedFile(f, 'Got it.', l) };
lab.wake(stage);
/* the loading screen goes when what is behind it can really be seen, and not before */
if (!PACK?.broken && !shutOut) (async () => {
  const to = jumped(), direct = to != null && (to === '*' || S.started), c = direct ? null : menu({ start: begin, options, enter, hold: () => holdScreen(goBack), early: tapFull, board: () => board.open(stage, jump, 'cabinet', goHome) }); if (c) stage.append(c);
  const see = (u) => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); }, face = (f) => document.fonts?.load(f).catch(() => {});
  await Promise.race([Promise.all([face('16px "Reenie Beanie"'), face('600 16px "Barlow Condensed"'), face('500 16px "Barlow Condensed"'), ...[matchMedia('(max-width:480px) and (max-height:853px) and (max-resolution:2dppx)').matches ? 'bench_s' : 'bench', ...(c ? ['drawer', 'drawer2', 'cables', 'tag_v', 'tape'] : ['folder', 'manila', 'sheet', 'tag_h'])].map((n) => see(`img/bodies/${n}.webp`))]), wait(12)]);
  const got = await window.__load.done(direct); if (c) { c.lit(); await wait(1.5); if (c.isConnected && !$('.options,.board')) askFull(stage); return; }
  snd.wake(); snd.music(); holdScreen(goBack); inside = true; if (to === '*') start(); else arrive(to); if (got) { stage.append(got.el); got.off(); lay(got.el); }
})();
if ('serviceWorker' in navigator && (location.protocol === 'https:' || window.__sw)) navigator.serviceWorker.register('sw.js').catch(() => {});
