// The high scores, and what you get for them. Somebody called 404 is at the top of every board on every phone, and everybody in town knows what that name means.
// Beat him at a game and a torn ticket comes out of the phone. There are eight games, so there are eight. They open the top drawer.
// This is kept apart from the cases, because it runs through all of them.
import { LAB, OPT, S, PACK, h, on, emit, save, now } from './state.js';
import { award } from './kudos.js';
import * as snd from './sound.js';

/* what it takes. Each of these can be done in a few tries by somebody who has never played it */
export const TOP = { moth: 28, worm: 126, paddle: 165, blackout: 6, hunch: 5, patience: 26, orders: 9, jacks: 160 };
export const GAMES = Object.keys(TOP);
export const NAMES = { moth: 'Moth', worm: 'Worm', paddle: 'Paddle', blackout: 'Blackout', hunch: 'Hunch', patience: 'Patience', orders: 'Order Up', jacks: 'Jacks' };
/* what is printed on the front: the show, the night, and the number on the back */
export const PRINT = {
  worm: ['THE WINTER ORATORIO', 'DEC 14, 1991', '6'], paddle: ['BRASS AT THE HALL', 'JUN 5, 1993', '0'], patience: ['EVENING OF HYMNS', 'APR 9, 1995', '1'], blackout: ['THE LIGHTHOUSE, A PLAY', 'OCT 25, 1997', '4'],
  jacks: ['CHARITY CARD NIGHT', 'FEB 12, 2000', '1'], orders: ['PANCAKE SUPPER & SONGS', 'MAR 2, 2002', '9'], hunch: ['THE BIG SPELLING BEE', 'NOV 13, 2004', '0'], moth: ['ORGAN AFTER DARK', 'OCT 31, 2007', '8'],
};
const KEY = 'kept-charged-stubs' + LAB; let D = { got: {}, beat: {}, back: {}, msgs: [] }; try { D = { ...D, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch {} };
export const count = () => GAMES.filter((g) => D.got[g]).length, all = () => count() === GAMES.length, has = (g) => !!D.got[g];

export const boards = () => Object.keys(D.beat).length, msgs = () => D.msgs, opened = () => !!D.open; export const setOpen = () => { D.open = 1; keep(); };
const here = (dev) => `${dev === 'me' ? '' : PACK?.id || ''}/${dev}`, today = () => new Date().toISOString().slice(0, 10), hash = (t) => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
/* the last case is over, and the name is gone from every board. The scores are still there to beat */
export const caught = () => !!D.caught, setCaught = () => { D.caught = 1; keep(); }, isHome = () => !!D.home, setHome = () => { D.home = 1; keep(); };
export const says = (t, id) => { const m = { id: id || `me.c.${D.msgs.length}`, t: now().iso, text: t, seen: 0, live: 1, author: 'c14' }; D.msgs.push(m); keep(); emit('c14', m); };
export const beaten = (dev) => !!D.beat[here(dev)];

/* the rows of a board. 404 is on it. Once he is beaten his name is scratched out, and some nights, on some phones, he has been back */
export function rows(play, dev, list, you, mine) {
  const top = TOP[play]; if (!top) return [...list, ...(mine ? [[you, mine]] : [])].sort((a, b) => b[1] - a[1]); const k = here(dev), b = D.beat[k]; let his = [D.caught ? '\u2592\u2592\u2592' : '404', top, b ? 'gone' : 'him'];
  if (b && b !== today() && !D.open && hash(k + today()) % 3 === 0) his = ['404', mine + 1, 'him', 'last night'];
  return [...list, his, ...(mine ? [[you, mine, 'me']] : [])].sort((a, c) => c[1] - a[1] || (c[2] === 'me') - (a[2] === 'me'));
}
/* a score came in. Called by every game, also for one that was set before any of this existed */
export function score(play, dev, n, el) {
  if (!TOP[play] || n < TOP[play] || D.beat[here(dev)]) return; D.beat[here(dev)] = today(); const first = !D.got[play]; if (first) D.got[play] = today(); keep(); emit('beat14c', { play, dev, first });
  setTimeout(() => show(play, n, first, el), 650 * (window.__fast || 1));
}

/* ---- the ticket itself ---- */
export const stub = (g, side = '') => { const [show1, date, no] = PRINT[g], i = GAMES.indexOf(g); return h('span.tix1' + side, { style: `--h:${[14, 205, 42, 330, 190, 28, 265, 0][i]}` }, h('span.tkf', null, h('small', null, 'HARROW MEMORIAL HALL'), h('b', null, show1), h('i', null, date), h('span.tks', null, h('em', null, 'ROW', h('u', null, 'KDAMFBPC'[i])), h('em', null, 'SEAT', h('u', null, String([12, 3, 7, 21, 9, 15, 4, 18][i]))))), h('span.tkb', { style: `background-position:${(i % 2) * 100}% ${Math.floor(i / 2) / 3 * 100}%` }, h('b', null, no))); };
/* eight padlocks on a hasp. The ones you have earned are gone */
export const locks = (n) => h('span.lks', { 'aria-label': `${8 - n} locks left` }, GAMES.map((_, i) => h('i' + (i < n ? '.off' : ''))));

/* the tickets you have, laid out. With all eight, the backs come together before the drawer opens for the first time */
export function album(host, then) {
  if (host.querySelector('.alb')) return; const n = count(), done = n === GAMES.length, g = h('div.albg', null, GAMES.map((k) => (has(k) ? h('button', { 'aria-label': `Ticket stub, ${PRINT[k][0]}`, onclick: (e) => { snd.page(); e.currentTarget.firstChild.classList.toggle('back'); } }, stub(k, '.back')) : h('span.albm', null, NAMES[k]))));
  const off = () => { a.classList.remove('in'); setTimeout(() => a.remove(), 240); };
  const a = h('div.alb', { role: 'dialog', 'aria-label': 'Ticket stubs' }, h('h2', null, done ? 'all eight' : n ? `${n} of 8` : 'locked'), g, h('p', null, done ? (then ? '' : 'That\u2019s our evidence room.') : n ? 'He leaves one of these at every house. Eight locks, eight phone games. Take #1 from him at each of these.' : 'Eight locks. The same killer is at the top of the high scores on every phone. Beat him.'), h('button.strip.x9', { onclick: () => { snd.click(); off(); } }, 'close'));
  host.append(a); const fit = () => g.querySelectorAll('.tix1').forEach((t) => { t.style.scale = t.parentNode.clientWidth / 276; }); fit(); a.getBoundingClientRect(); a.classList.add('in');
  if (then && done) { a.querySelector('.x9').hidden = true; (async () => { await wait(1.1); snd.slide(); g.classList.add('join'); await wait(1.9); const p = a.querySelector('p'); p.textContent = 'That\u2019s our evidence room.'; snd.thump(); snd.hap(60); await wait(2.2); off(); then(); })(); }
}

const wait = (s) => new Promise((r) => setTimeout(r, s * 1000 * (window.__fast || 1))), calm = () => OPT.calm || matchMedia('(prefers-reduced-motion:reduce)').matches;
async function show(play, n, first, el) {
  const stage = document.getElementById('stage'); if (!stage || stage.querySelector('.w14')) return; let skip = null; const next = (s) => Promise.race([wait(s), new Promise((r) => { skip = r; })]);
  const him = h('li.him', null, h('b', null, '404', h('span.scr', { html: '<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M2 24C18 10 26 30 40 16S62 30 74 14 90 26 98 18M4 14C20 30 34 8 50 26S78 10 96 28"/></svg>' })), h('i', null, String(TOP[play]))), you = h('li.you', null, h('b', null, 'YOU'), h('i', null, String(n)));
  const list = h('ol.wl', null, him, you), w = h('div.w14', { role: 'dialog', 'aria-label': `You beat 404 at ${NAMES[play]}`, onclick: () => skip?.() }, h('i.wnoise'), h('p.wg', null, NAMES[play].toUpperCase(), ' ', h('span', null, 'HIGH SCORES')), list);
  /* the screen tears first, as if the phone did not agree */
  if (first) FILM.forEach((u) => { new Image().src = u; }); const scr = el?.isConnected ? el : null; if (scr && !calm()) { scr.classList.add('tearing'); snd.fizz(); snd.hap([30, 40, 30, 40, 60]); await wait(.6); scr.classList.remove('tearing'); }
  document.body.classList.add('winning'); stage.append(w); torn(w); await next(.42);
  w.classList.add('ws1'); snd.climb(); snd.hap([12, 60, 12, 60, 12, 60, 50]); await next(.56); w.classList.add('ws2'); snd.marker(); snd.hap([18, 30, 18, 30, 18]); await next(first ? .62 : 1.5);
  if (first) {
    /* out of the slot, torn off, and over in one go */
    const c = count(), t = stub(play), box = h('div.wtk', null, h('i.prslot'), h('span.wtm', null, t)); w.classList.add('ws3'); w.append(box); torn(w, .7); snd.printer(); snd.hap([14, 40, 14, 40, 14, 40, 14]); await next(.54);
    box.classList.add('up'); snd.rip(); snd.hap(40); await next(.2); t.classList.add('turn'); snd.page(); w.append(h('p.ws', null, h('b', null, c === 8 ? 'All eight.' : `${c} of 8`), h('span', null, c === 8 ? 'They all fit together.' : c === 1 ? 'There\u2019s part of a picture on the back.' : 'Another piece of the picture.'))); await next(1.15);
    await snapped(stage, c, () => w.remove());
  }
  w.classList.remove('in'); w.classList.add('out'); await wait(.2); w.remove(); document.body.classList.remove('winning'); award('s_' + play); if (all()) award('stubs'); if (boards() >= BOARDS) award('boards'); setTimeout(() => emit('stubdone', count()), 900 * (window.__fast || 1));
}
/* one picture tears into the next. Whatever is underneath shows through the gaps */
function torn(el, k = 1) { if (!calm()) { el.classList.remove('torn'); el.getBoundingClientRect(); el.classList.add('torn'); el.addEventListener('animationend', (e) => { if (e.target === el) el.classList.remove('torn'); }, { once: true }); } el.classList.add('in'); snd.tear(k); snd.hap([12, 20, 12]); }
/* the padlock was filmed once, giving way: tools/padlock.py. 20 pictures, five to a row */
const FILM = ['img/bodies/lockfall.webp', 'img/bodies/drawer.webp', 'img/bodies/drawer2.webp'];
/* a cut to the cabinet, in the dark, close up. One padlock gives. Then back to whatever was in your hand. A tap skips ahead */
async function snapped(stage, c, there) {
  let skip = null; const next = (s) => Promise.race([wait(s), new Promise((r) => { skip = r; })]), half = () => h('div.sch', null, h('img', { src: FILM[2], alt: '' })), L = locks(c - 1), k = L.children[c - 1], n = h('i', null, c > 1 ? `${c - 1} of 8` : 'locked'), side = c > 4 ? -1 : 1;
  const cam = h('div.scam', { style: `--fx:${50 + (c - 1 - 3.5) * 5.5}%` }, half(), half(), h('div.drawer.dmain.dtop', null, h('div.front.dmain', null, h('img', { src: FILM[1], alt: '' }), h('div.card', null, h('small', null, 'TICKET STUBS'), h('small', null, '1991 TO 2007'), n), L)), half(), half()), box = h('div.snapc', { role: 'dialog', 'aria-label': `A lock on the top drawer snaps off. ${8 - c} left`, onclick: () => skip?.() }, cam, h('i.svg1'));
  const film = h('i.lkf'), pic = new Image(); pic.src = FILM[0]; k.append(film); stage.append(box); await Promise.race([Promise.all([pic, ...box.querySelectorAll('img')].map((m) => m.decode?.().catch(() => {}))), wait(1.5)]);
  box.classList.add('on'); torn(box); setTimeout(there, 260 * (window.__fast || 1)); await next(.12); cam.classList.add('near'); await next(.42); k.classList.add('pull1'); snd.tug(); snd.hap([20, 40, 20, 40, 20]); await next(.36);
  /* it goes. The shackle springs, hangs for a moment, and the lock turns over on its way to the floor */
  k.classList.remove('pull1'); k.classList.add('gone1'); cam.classList.add('jolt'); [...L.children].forEach((q, i) => { if (i !== c - 1) { q.style.setProperty('--sw', `${(i < c - 1 ? -1 : 1) * 9 / Math.abs(i - c + 1)}deg`); q.classList.add('swing1'); } }); snd.unlock(); snd.hap([60, 30, 90]);
  if (!calm()) for (let i = 0; i < 9; i++) k.append(h('i.flk', { style: `--x:${(Math.random() - .5) * 46}px;--y:${8 + Math.random() * 60}px;--d:${.3 + Math.random() * .35}s;--z:${1 + Math.random() * 2}px` }));
  setTimeout(() => { snd.clank(); snd.hap([35, 60, 15]); }, 560 * (window.__fast || 1)); setTimeout(() => { n.textContent = c === 8 ? 'it\u2019s open' : `${c} of 8`; n.classList.add('ink'); snd.scratch(); }, 540 * (window.__fast || 1));
  const show1 = (i) => { film.style.backgroundPosition = `${i % 5 * 25}% ${Math.floor(i / 5) * 33.3333}%`; }, t0 = performance.now(); let over = 0;
  const roll = () => { const t = (performance.now() - t0) / 1000 / (window.__fast || 1); if (over || t > .86) { film.style.visibility = 'hidden'; return; } const f = t < .10 ? 1 : t < .16 ? 2 : t < .22 ? 3 : t < .28 ? 4 : Math.min(19, 5 + Math.floor((t - .28) * 28)), q = Math.max(0, t - .24); show1(f); film.style.transform = `translate(${side * q * 70}%,${q * q * 760}%) scale(${1 + q * 1.15})`; film.style.opacity = calm() ? Math.max(0, 1 - q * 5) : 1; requestAnimationFrame(roll); }; roll();
  await next(1.14); over = 1; if (c === 8) { cam.classList.add('backoff'); cam.querySelector('.dtop').classList.add('ajar'); snd.pull(); snd.hap([20, 60, 40]); await next(1.15); }
  /* and back */
  snd.tear(.8); box.classList.add(calm() ? 'fade1' : 'tornout'); await wait(.2); box.remove();
}
/* every phone in the game that has a scoreboard */
export const BOARDS = 17;
/* scores from before he turned up count as well. Checked whenever a game is opened */
export const sweep = (play, dev, el) => { const n = S.hi?.[dev] || 0; if (n) score(play, dev, n, el); };

/* ---- he notices ---- */
/* all lower case, and never one apostrophe out of place */
export const SAYS = { 3: ['that was my score', 'don\u2019t get used to it'], 5: ['do you know who had that phone', 'i do'], 7: ['you\u2019re really good at this haha', 'one more'], 8: ['top drawer', '404'] };
on('stubdone', (n) => { for (const k of [3, 5, 7, 8]) if (n >= k && !D['said' + k]) { D['said' + k] = 1; const L = SAYS[k]; L.forEach((t, i) => setTimeout(() => { D.msgs.push({ id: `me.c.${D.msgs.length}`, t: now().iso, text: t, seen: 0, live: 1, author: 'c14' }); keep(); emit('c14', D.msgs.at(-1)); }, (5000 + i * 3200) * (window.__fast || 1))); break; } });
export const readAll = () => { let d = 0; for (const m of D.msgs) if (!m.seen) { m.seen = 1; d = 1; } if (d) keep(); };
/* for testing */
export const cheat = (n) => { D.got = {}; GAMES.slice(0, n).forEach((g) => { D.got[g] = today(); }); keep(); save(); };
