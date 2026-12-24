// One game per phone, picked by whoever owned it. A phone says which with "play". Moth is in apps.js, Worm and Paddle are in flip.js.
import { S, OPT, save, saveOpt, h, emit } from './state.js';
import { icon } from './icons.js';
import { moth } from './apps.js';
import * as snd from './sound.js';

const pick = (L) => L[Math.floor(Math.random() * L.length)], mix = (L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* the scores already on the phone, with yours among them */
function board(D, dev, unit) {
  const el = h('ol.mb'), best = () => S.hi?.[dev] || 0, mine = dev === 'me' ? 'you' : 'guest';
  const draw = () => el.replaceChildren(h('li.mbh', null, h('span', null, 'Best'), h('b', null, unit)), ...[...(D.game || []), ...(best() ? [[mine, best()]] : [])].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, s]) => h('li' + (n === mine ? '.me' : ''), null, h('span', null, n), h('b', null, String(s))))); draw();
  return { el, best, put(n) { if (n > best()) { const b0 = best(); (S.hi ||= {})[dev] = n; save(); emit('score', [dev, n, b0]); } draw(); } };
}

/* ---- Blackout: every bulb you touch flips the ones beside it. Curtis ran lights for a living ---- */
function blackout({ D, dev, app }) {
  const N = 5, b = board(D, dev, 'stages'), grid = h('div.bo'), top = h('p.gtop'); let L = [], lv = 1, moves = 0, busy = 0; const flip = (i) => { const x = i % N, y = Math.floor(i / N); for (const [a, c] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + c; if (X >= 0 && Y >= 0 && X < N && Y < N) L[Y * N + X] ^= 1; } };
  const B = Array.from({ length: N * N }, (_, i) => h('button.bulb', { 'aria-label': `Light ${i + 1}`, onclick: () => { if (busy) return; flip(i); moves++; snd.click(L[i] ? 1.7 : .9); snd.hap(8); draw(); if (!L.some(Boolean)) { busy = 1; b.put(lv); snd.latch(); setTimeout(() => { lv++; deal(); }, 900); } } })); grid.append(...B);
  const draw = () => { B.forEach((e, i) => e.classList.toggle('on', !!L[i])); top.textContent = L.some(Boolean) ? `Stage ${lv}. Turn every light off. ${moves ? `${moves} ${moves === 1 ? 'move' : 'moves'}` : ''}` : `Stage ${lv} is dark`; };
  const deal = () => { L = Array(N * N).fill(0); moves = 0; busy = 0; do mix([...L.keys()]).slice(0, Math.min(12, lv + 1)).forEach(flip); while (!L.some(Boolean)); draw(); }; deal();
  return app('gm', 'Blackout', h('div.gm', null, top, grid, h('button.gbtn', { onclick: () => { lv = Math.max(1, lv); deal(); } }, 'different lights'), b.el));
}

/* ---- Hunch: one word a day, six tries. Claire never missed one ---- */
const WORDS = 'ORGAN STAGE VOICE CABLE LIGHT GHOST PAPER CHAIR SOUND MUSIC RADIO CREEK HOUSE STORY NIGHT PIANO BRICK ROUTE PLANT BREAD CLOCK DREAM EARTH FLOOR GRAPE HONEY JUICE KNIFE LEMON MONEY NURSE OCEAN PHONE QUIET RIVER SHELF TIGER UNCLE WATER YOUTH'.split(' ');
function hunch({ D, dev, app }) {
  const b = board(D, dev, 'days in a row'), rows = h('div.hu'), kb = h('div.huk'), top = h('p.gtop'); let word, L, cur, over, run = 0;
  const see = (g) => { const out = Array(5).fill(0), left = [...word]; [...g].forEach((c, i) => { if (c === word[i]) { out[i] = 2; left[i] = ''; } }); [...g].forEach((c, i) => { if (!out[i] && left.includes(c)) { out[i] = 1; left[left.indexOf(c)] = ''; } }); return out; };
  const draw = () => {
    const know = {}; rows.replaceChildren(...Array.from({ length: 6 }, (_, r) => { const g = L[r] || (r === L.length ? cur : ''), s = L[r] ? see(L[r]) : null; return h('div', null, Array.from({ length: 5 }, (_, i) => { if (s) know[g[i]] = Math.max(know[g[i]] ?? -1, s[i]); return h('span' + (s ? '.s' + s[i] : g[i] ? '.t' : ''), null, g[i] || ''); })); }));
    kb.replaceChildren(...['QWERTYUIOP', 'ASDFGHJKL', '<ZXCVBNM>'].map((r) => h('div', null, [...r].map((c) => h('button' + (c === '>' || c === '<' ? '.w' : know[c] != null ? '.s' + know[c] : ''), { 'aria-label': c === '>' ? 'Enter' : c === '<' ? 'Delete' : c, onclick: () => type(c) }, c === '>' ? 'enter' : c === '<' ? 'del' : c)))));
    top.textContent = over ? (over === 1 ? pick(['Got it.', 'Nice.', 'There it is.']) + ' Tap enter for another' : `It was ${word}. Tap enter for another`) : 'A filled dot is in the right place. A ring is in the word somewhere';
  };
  const type = (c) => {
    snd.click(1.5); if (over) { if (c === '>') deal(); return; } if (c === '<') cur = cur.slice(0, -1); else if (c === '>') { if (cur.length < 5) return snd.bad(); L.push(cur); if (cur === word) { over = 1; b.put(++run); snd.kudos(); } else if (L.length === 6) { over = 2; run = 0; snd.bad(); } cur = ''; } else if (cur.length < 5) cur += c; draw();
  };
  const deal = () => { const n = (S.hun = ((S.hun ?? Math.floor(Math.random() * WORDS.length)) + 7) % WORDS.length); save(); word = WORDS[n]; L = []; cur = ''; over = 0; draw(); }; deal();
  return app('gm', 'Hunch', h('div.gm', null, top, rows, kb, b.el));
}

/* ---- Patience: the one everybody's grandmother has. Tap a card and it goes where it can ---- */
const SUIT = '\u2660\u2665\u2663\u2666', RANK = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], red = (c) => c.s % 2 === 1;
const face = (c, on, cls = '', st = '') => h('button.cd1' + (c ? (c.up ? (red(c) ? '.r' : '') : '.dn') : '.mt') + cls, { style: st, onclick: on, 'aria-label': c ? (c.up ? RANK[c.r] + SUIT[c.s] : 'Face down') : 'Empty' }, c?.up ? [h('b', null, RANK[c.r]), h('i', null, SUIT[c.s] + '\ufe0e')] : null);
function patience({ D, dev, app }) {
  const b = board(D, dev, 'cards home'), box = h('div.pt'), top = h('p.gtop'); let T, F, K, W, old; const home = () => F.reduce((a, f) => a + f.length, 0);
  const deal = () => { const d = mix(Array.from({ length: 52 }, (_, i) => ({ s: i % 4, r: Math.floor(i / 4), up: 0 }))); T = Array.from({ length: 7 }, (_, i) => d.splice(0, i + 1)); T.forEach((t) => { t.at(-1).up = 1; }); F = [[], [], [], []]; K = d; W = []; old = []; draw(); };
  const keep = () => { old.push(JSON.stringify([T, F, K, W])); if (old.length > 60) old.shift(); }, undo = () => { const o = old.pop(); if (o) { [T, F, K, W] = JSON.parse(o); snd.click(.8); draw(); } };
  const goes = (c, one) => { if (one && F[c.s].length === c.r) return F[c.s]; const fits = T.filter((t) => (t.length ? t.at(-1).up && red(t.at(-1)) !== red(c) && t.at(-1).r === c.r + 1 : c.r === 12)); return fits.find((t) => t.length) || fits[0]; };
  const move = (from, i) => { const c = from[i]; if (!c?.up) return; const one = i === from.length - 1, to = goes(c, one); if (!to || to === from || (c.r === 12 && i === 0 && T.includes(from) && !F.includes(to))) { snd.click(.6); return; } keep(); to.push(...from.splice(i)); if (from.length && T.includes(from)) from.at(-1).up = 1; snd.put(); snd.hap(8); b.put(home()); draw(); };
  const draw = () => {
    const n = home(); top.textContent = n === 52 ? 'All home. Well played' : `${n} of 52 home. ${K.length} left in the deck`;
    box.replaceChildren(h('div.ptt', null, face(K.length ? { up: 0 } : null, () => { keep(); if (K.length) { const c = K.pop(); c.up = 1; W.push(c); } else { K = W.reverse().map((c) => ({ ...c, up: 0 })); W = []; } snd.page(); draw(); }), face(W.at(-1), () => W.length && move(W, W.length - 1)), h('span'), F.map((f, s) => (f.length ? face(f.at(-1), () => {}) : h('span.cd1.mt', null, h('i', null, SUIT[s] + '\ufe0e'))))),
      h('div.ptc', { style: `height:${Math.max(290, 96 + Math.max(...T.map((t) => t.reduce((a, c) => a + (c.up ? 23 : 9), 0))))}px` }, T.map((t) => { let y = 0; return h('div', null, t.length ? t.map((c, i) => { const e = face(c, () => move(t, i), '', `top:${y}px`); y += c.up ? 23 : 9; return e; }) : face(null, null)); })));
  }; deal();
  return app('gm', 'Patience', h('div.gm.felt', null, top, box, h('div.g2', null, h('button.gbtn', { onclick: undo }, 'take it back'), h('button.gbtn', { onclick: () => { snd.page(); deal(); } }, 'new deal')), b.el));
}

/* ---- Order Up: read the ticket, stack it, send it. Marcus was a cook ---- */
const FOOD = [['bun', 'bun', '#d49a4e'], ['patty', 'patty', '#6b3f27'], ['cheese', 'cheese', '#f0b52f'], ['lettuce', 'lettuce', '#6fa23f'], ['tomato', 'tomato', '#c8402e'], ['onion', 'onion', '#d9c3d6'], ['bacon', 'bacon', '#a13d31'], ['pickle', 'pickle', '#7f8f34']];
function orders({ D, dev, app }) {
  const b = board(D, dev, 'orders'), tick = h('div.ot'), plate = h('div.op'), bar = h('i'), top = h('p.gtop'), keys = h('div.ok1'); let want = [], got = [], n = 0, left = 0, on = 0, iv = 0, last = 0; const col = (k) => FOOD.find((f) => f[0] === k);
  const draw = () => { tick.replaceChildren(h('b', null, on ? `Ticket ${n + 1}` : n ? `${n} ${n === 1 ? 'order' : 'orders'} out` : 'Kitchen\u2019s open'), h('ol', null, on ? want.map((k, i) => h('li' + (i < got.length ? '.ok' : ''), null, col(k)[1])) : [h('li', null, 'Stack each order from the top of the ticket down'), h('li', null, 'A mistake throws the plate away')])); plate.replaceChildren(...got.map((k, i) => h('span.f-' + k + (k === 'bun' && i ? '.tp' : ''), { style: `background:${col(k)[2]}` }))); top.textContent = ''; keys.classList.toggle('off1', !on); go.hidden = !!on; };
  const next = () => { const k = Math.min(7, 2 + Math.floor(n / 3)); want = ['bun', 'patty', ...Array.from({ length: k - 1 }, () => pick(FOOD.slice(1))[0]), 'bun']; got = []; draw(); };
  const end = () => { on = 0; clearInterval(iv); snd.bad(); snd.hap(60); b.put(n); draw(); };
  const add = (k) => { if (!on) return; if (want[got.length] === k) { got.push(k); snd.put(); snd.hap(6); if (got.length === want.length) { n++; left = Math.min(22, left + 5.5); snd.ping(); return next(); } } else { got = []; left -= 2; snd.bad(); } draw(); };
  keys.append(...FOOD.map(([k, t, c]) => h('button', { onclick: () => add(k) }, h('i', { style: `background:${c}` }), t)));
  const go = h('button.gbtn.go1', { onclick: () => { n = 0; left = 22; on = 1; next(); last = performance.now(); clearInterval(iv); iv = setInterval(() => { if (!bar.isConnected) return clearInterval(iv); const t = performance.now(); if (!document.hidden) left -= (t - last) / 1000; last = t; bar.style.width = `${Math.max(0, left / 22 * 100)}%`; if (left <= 0) end(); }, 100); } }, 'start the shift'); draw();
  return app('gm', 'Order Up', h('div.gm.diner', null, h('div.otb', null, bar), h('div.ow', null, tick, plate), go, keys, top, b.el));
}

/* ---- Jacks: five card draw against nobody. Ray plays cards even when nobody comes over ---- */
const PAY = [['Straight flush', 50], ['Four of a kind', 25], ['Full house', 9], ['Flush', 6], ['Straight', 4], ['Three of a kind', 3], ['Two pair', 2], ['Jacks or better', 1]];
export function rate(H) {
  const r = H.map((c) => c.r).sort((a, b) => a - b), n = Object.values(r.reduce((a, x) => ({ ...a, [x]: (a[x] || 0) + 1 }), {})).sort((a, b) => b - a), fl = H.every((c) => c.s === H[0].s), st = n.length === 5 && (r[4] - r[0] === 4 || r.join() === '0,9,10,11,12');
  if (fl && st) return 0; if (n[0] === 4) return 1; if (n[0] === 3 && n[1] === 2) return 2; if (fl) return 3; if (st) return 4; if (n[0] === 3) return 5; if (n[0] === 2 && n[1] === 2) return 6; if (n[0] === 2) { const p = +Object.entries(r.reduce((a, x) => ({ ...a, [x]: (a[x] || 0) + 1 }), {})).find((x) => x[1] === 2)[0]; if (p === 0 || p > 9) return 7; } return -1;
}
function jacks({ D, dev, app }) {
  const b = board(D, dev, 'most chips'), hand = h('div.jh'), top = h('p.gtop'), pay = h('div.jp'), btn = h('button.gbtn.go1', { onclick: () => press() }); let chips = S.chips ?? 100, H = [], hold = [], K = [], st = 0, won = -1;
  const draw = () => { hand.replaceChildren(...Array.from({ length: 5 }, (_, i) => h('div' + (hold[i] ? '.hd' : ''), null, face(H[i] || { up: 0 }, () => { if (st !== 1) return; hold[i] = !hold[i]; snd.click(1.4); draw(); }, '.big1'), h('small', null, hold[i] ? 'keep' : '')))); pay.replaceChildren(...PAY.map(([n, x], i) => h('span' + (won === i ? '.w' : ''), null, n, h('b', null, `${x * 5}`)))); top.textContent = st === 1 ? 'Tap the cards you want to keep' : st === 2 ? (won < 0 ? 'Nothing. It happens' : `${PAY[won][0]}. ${PAY[won][1] * 5} chips`) : 'Five chips a hand'; btn.textContent = st === 1 ? 'draw' : chips < 5 ? 'borrow 100 chips' : `deal (${chips} chips)`; };
  const press = () => { if (st !== 1) { if (chips < 5) { chips = 100; st = 0; H = []; won = -1; S.chips = chips; save(); return draw(); } chips -= 5; K = mix(Array.from({ length: 52 }, (_, i) => ({ s: i % 4, r: Math.floor(i / 4), up: 1 }))); H = K.splice(0, 5); hold = []; won = -1; st = 1; snd.page(); } else { H = H.map((c, i) => (hold[i] ? c : K.pop())); hold = []; won = rate(H); st = 2; if (won >= 0) { chips += PAY[won][1] * 5; snd.ping(); } else snd.put(); b.put(chips); } S.chips = chips; save(); draw(); }; draw();
  return app('gm', 'Jacks', h('div.gm.felt', null, pay, hand, top, btn, b.el));
}

export const GAMES = { moth: ['Moth', 'butterfly', '', moth], blackout: ['Blackout', 'lightbulb', 'gb1', blackout], hunch: ['Hunch', 'puzzle-piece', 'gb2', hunch], patience: ['Patience', 'spade', 'gb3', patience], orders: ['Order Up', 'hamburger', 'gb4', orders], jacks: ['Jacks', 'poker-chip', 'gb5', jacks] };
/* somebody has opened a game. Five different ones is an achievement */
export const played = (id) => { (OPT.games ||= {})[id] = 1; saveOpt(); emit('played', Object.keys(OPT.games).length); };
