// One game per phone, picked by whoever owned it. A phone says which with "play". Moth is in apps.js, Worm and Paddle are in flip.js.
import { S, OPT, save, saveOpt, h, emit } from './state.js';
import { icon } from './icons.js';
import { moth } from './moth.js';
import { rows, score, sweep } from './stubs.js';
import * as snd from './sound.js';

const pick = (L) => L[Math.floor(Math.random() * L.length)], mix = (L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* the scores already on the phone, with yours among them */
function board(D, dev, unit) {
  const el = h('ol.mb'), best = () => S.hi?.[dev] || 0, mine = dev === 'me' ? 'you' : 'guest';
  const draw = () => el.replaceChildren(h('li.mbh', null, h('span', null, 'Best'), h('b', null, unit)), ...line(rows(D.play, dev, D.game || [], mine, best()), 5)); draw(); setTimeout(() => sweep(D.play, dev, el.closest('.app')), 900);
  return { el, best, put(n) { if (n > best()) { const b0 = best(); (S.hi ||= {})[dev] = n; save(); emit('score', [dev, n, b0]); score(D.play, dev, n, el.closest('.app')); } draw(); } };
}
/* one row each. A beaten 404 is scratched out */
export const line = (L, n) => L.slice(0, n).map(([a, s, k, note]) => h('li' + (k ? '.' + k : ''), null, h('span', null, a, note && h('small', null, note)), h('b', null, String(s))));

/* ---- Blackout: every bulb you touch flips the ones beside it. Curtis ran lights for a living ---- */
function blackout({ D, dev, app }) {
  const N = 5, b = board(D, dev, 'stages'), grid = h('div.bo'), top = h('p.gtop'); let L = [], lv = 1, moves = 0, busy = 0, par = 1, neat = 0; const flip = (i) => { const x = i % N, y = Math.floor(i / N); for (const [a, c] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + c; if (X >= 0 && Y >= 0 && X < N && Y < N) L[Y * N + X] ^= 1; } };
  const B = Array.from({ length: N * N }, (_, i) => h('button.bulb', { 'aria-label': `Light ${i + 1}`, onclick: () => { if (busy) return; flip(i); moves++; snd.click(L[i] ? 1.7 : .9); snd.hap(8); draw(); if (!L.some(Boolean)) { busy = 1; b.put(lv); snd.latch(); neat = moves <= par ? neat + 1 : 0; if (neat) snd.kudos(); draw(); B.forEach((e, k) => { e.style.animationDelay = `${(Math.abs(k % N - i % N) + Math.abs(Math.floor(k / N) - Math.floor(i / N))) * 70}ms`; e.classList.add('wave'); }); setTimeout(() => { B.forEach((e) => e.classList.remove('wave')); lv++; deal(); }, 1150); } } })); grid.append(...B);
  const draw = () => { B.forEach((e, i) => e.classList.toggle('on', !!L[i])); top.textContent = L.some(Boolean) ? `Stage ${lv}. Turn them all off. ${moves ? `${moves} of ${par}` : `It can be done in ${par}`}` : moves <= par ? `Dark in ${moves}.${neat > 1 ? ` ${neat} clean ones in a row` : ' Nice and clean'}` : `Dark in ${moves}`; };
  const deal = () => { L = Array(N * N).fill(0); moves = 0; busy = 0; par = Math.min(12, lv + 1); do { L.fill(0); mix([...L.keys()]).slice(0, par).forEach(flip); } while (!L.some(Boolean)); draw(); }; deal();
  return app('gm', 'Blackout', h('div.gm', null, top, grid, h('button.gbtn', { onclick: () => { lv = Math.max(1, lv); deal(); } }, 'different lights'), b.el));
}

/* ---- Hunch: one word, six tries. Claire never missed one ---- */
const WORDS = 'ORGAN STAGE VOICE CABLE LIGHT GHOST PAPER CHAIR SOUND MUSIC RADIO CREEK HOUSE STORY NIGHT PIANO BRICK ROUTE PLANT BREAD CLOCK DREAM EARTH FLOOR GRAPE HONEY JUICE KNIFE LEMON MONEY NURSE OCEAN PHONE QUIET RIVER SHELF TIGER UNCLE WATER YOUTH ALARM ALIBI ANGLE APRON BADGE BATCH BEACH BENCH BLAME BLAZE BLOOD BOARD BRAIN BRAVE BRIDE BROOM BRUSH CANDY CARGO CHAIN CHALK CHEST CHILD CLAIM CLIFF CLOUD COACH COAST COUCH COUNT COURT COVER CRANE CRASH CRIME CROWD CROWN CURVE DAIRY DANCE DEPTH DIARY DIRTY DITCH DOUBT DRAIN DRESS DRILL DRIVE ELBOW EMPTY ENTRY FAINT FAITH FAULT FENCE FEVER FIELD FLAME FLASH FLOOD FLOUR FLUTE FORCE FRAME FRAUD FRONT FROST FRUIT GIANT GLASS GLOVE GRAIN GRAVE GUARD GUESS GUIDE HABIT HEART HEAVY HINGE HORSE HOTEL HURRY INDEX ISSUE JELLY JUDGE KNOCK LABEL LATCH LAUGH LAYER LEASH LEAVE LEVEL LIMIT LOCAL LUNCH MAPLE MARCH MATCH MAYOR METAL MIDST MINER MIXED MOTEL MOTOR MOUTH MOVIE NAVAL NERVE NOISE NORTH NOVEL OFFER OLIVE ONION OTHER PAINT PANEL PARTY PATCH PEARL PHOTO PIECE PILOT PITCH PLACE PLATE POINT PORCH POWER PRESS PRICE PRINT PROOF PROUD PUNCH QUEEN QUICK QUILT RANCH REACH REPLY RIDGE RIFLE RIGHT RINSE ROAST ROBIN ROUGH ROUND ROYAL RURAL SALAD SCALE SCARF SCENE SCOUT SEVEN SHADE SHARK SHARP SHEET SHIFT SHIRT SHOCK SHORE SHOVE SIREN SKILL SKIRT SLEEP SLICE SMELL SMILE SMOKE SNAKE SOLID SOUTH SPARE SPARK SPEED SPICE SPOON SPORT STAIR STAMP STARE STATE STEAL STEAM STEEL STICK STONE STORM STOVE STRAP SUGAR SWEAT SWIFT SWING SWORD TABLE TASTE THEFT THIEF THUMB TOAST TOOTH TORCH TOTAL TOUCH TOWEL TOWER TRACK TRADE TRAIL TRAIN TRASH TRIAL TRUCK TRUNK TRUST TRUTH TWIST VALUE VAULT VISIT WAGON WAIST WASTE WATCH WHALE WHEAT WHEEL WHITE WIDOW WITCH WOMAN WORRY WOUND WRIST YEAST'.split(' ');
let known = null, asking = 0; const learn = () => { if (known || asking) return; asking = 1; fetch('js/words5.txt').then((r) => (r.ok ? r.text() : '')).then((t) => { if (t.length > 5e4) known = new Set([...(t.match(/.{5}/g) || []), ...WORDS]); }).catch(() => { asking = 0; }); };
function hunch({ D, dev, app }) {
  learn(); const b = board(D, dev, 'in a row'), rows = h('div.hu'), kb = h('div.huk'), top = h('p.gtop'); let word, L, cur, over, run = 0, busy = 0, note = '';
  const see = (g) => { const out = Array(5).fill(0), left = [...word]; [...g].forEach((c, i) => { if (c === word[i]) { out[i] = 2; left[i] = ''; } }); [...g].forEach((c, i) => { if (!out[i] && left.includes(c)) { out[i] = 1; left[left.indexOf(c)] = ''; } }); return out; };
  const line = (r) => { const g = L[r] || (r === L.length ? cur : ''), s = L[r] ? see(L[r]) : null; return h('div', null, Array.from({ length: 5 }, (_, i) => h('span' + (s ? '.s' + s[i] : g[i] ? '.t' : ''), null, g[i] || ''))); };
  const keysUp = () => { const know = {}; L.forEach((g) => see(g).forEach((v, i) => { know[g[i]] = Math.max(know[g[i]] ?? -1, v); })); kb.replaceChildren(...['QWERTYUIOP', 'ASDFGHJKL', '<ZXCVBNM>'].map((r) => h('div', null, [...r].map((c) => h('button' + (c === '>' || c === '<' ? '.w' : know[c] != null ? '.s' + know[c] : ''), { 'aria-label': c === '>' ? 'Enter' : c === '<' ? 'Delete' : c, onclick: () => type(c) }, c === '>' ? 'enter' : c === '<' ? 'del' : c))))); };
  const words = () => { top.textContent = note || (over ? (over === 1 ? `${pick(['Got it.', 'Nice.', 'There it is.'])} ${run > 1 ? `${run} in a row. ` : ''}Tap enter for another` : `It was ${word}. Tap enter for another`) : L.length ? '\u00a0' : 'Filled in means right place. A ring means wrong place'); };
  const draw = () => { rows.replaceChildren(...Array.from({ length: 6 }, (_, r) => line(r))); keysUp(); words(); };
  const type = (c) => {
    if (busy) return; snd.click(1.5); note = ''; if (over) { if (c === '>') deal(); return; } const row = rows.children[L.length];
    if (c === '<') cur = cur.slice(0, -1); else if (c === '>') {
      if (cur.length < 5 || (known && !known.has(cur))) { snd.bad(); snd.hap(30); note = cur.length < 5 ? 'Five letters' : 'That\u2019s not a word'; row.classList.remove('no'); row.getBoundingClientRect(); row.classList.add('no'); return words(); }
      L.push(cur); const s = see(cur), won = cur === word; cur = ''; busy = 1; [...row.children].forEach((e, i) => setTimeout(() => { e.classList.add('turn'); setTimeout(() => { e.className = 'turn s' + s[i]; snd.click(1 + s[i] * .5); }, 130); }, i * 130 * (OPT.calm ? 0 : 1)));
      setTimeout(() => { busy = 0; if (won) { over = 1; b.put(++run); snd.kudos(); [...row.children].forEach((e, i) => { e.style.animationDelay = `${i * 60}ms`; e.classList.add('hop'); }); } else if (L.length === 6) { over = 2; run = 0; snd.bad(); } keysUp(); words(); }, OPT.calm ? 200 : 850); return;
    } else if (cur.length < 5) cur += c;
    const n = line(L.length); row.replaceWith(n); if (c !== '<' && cur.length) n.children[cur.length - 1].classList.add('put'); words();
  };
  const deal = () => { const n = (S.hun = ((S.hun ?? Math.floor(Math.random() * WORDS.length)) + 107) % WORDS.length); save(); word = WORDS[n]; L = []; cur = ''; over = 0; draw(); }; deal();
  return app('gm', 'Hunch', h('div.gm.hun', null, top, rows, kb, b.el));
}

/* ---- Patience: the one everybody's grandmother has. Tap a card and it goes where it can ---- */
const SUIT = '\u2660\u2665\u2663\u2666', RANK = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], red = (c) => c.s % 2 === 1;
const face = (c, on, cls = '', st = '') => h('button.cd1' + (c ? (c.up ? (red(c) ? '.r' : '') : '.dn') : '.mt') + cls, { style: st, 'data-c': c?.up ? c.s + '.' + c.r : null, onclick: on, 'aria-label': c ? (c.up ? RANK[c.r] + SUIT[c.s] : 'Face down') : 'Empty' }, c?.up ? [h('b', null, RANK[c.r]), h('i', null, SUIT[c.s] + '\ufe0e')] : null);
function patience({ D, dev, app }) {
  const b = board(D, dev, 'cards home'), box = h('div.pt'), top = h('p.gtop'); let T, F, K, W, old; const home = () => F.reduce((a, f) => a + f.length, 0);
  const deal = () => { const d = mix(Array.from({ length: 52 }, (_, i) => ({ s: i % 4, r: Math.floor(i / 4), up: 0 }))); T = Array.from({ length: 7 }, (_, i) => d.splice(0, i + 1)); T.forEach((t) => { t.at(-1).up = 1; }); F = [[], [], [], []]; K = d; W = []; old = []; draw(); };
  const keep = () => { old.push(JSON.stringify([T, F, K, W])); if (old.length > 60) old.shift(); }, undo = () => { const o = old.pop(); if (o) { [T, F, K, W] = JSON.parse(o); snd.click(.8); draw(); } };
  const goes = (c, one) => { if (one && F[c.s].length === c.r) return F[c.s]; const fits = T.filter((t) => (t.length ? t.at(-1).up && red(t.at(-1)) !== red(c) && t.at(-1).r === c.r + 1 : c.r === 12)); return fits.find((t) => t.length) || fits[0]; };
  const move = (from, i) => { const c = from[i]; if (!c?.up) return; const one = i === from.length - 1, to = goes(c, one); if (!to || to === from || (c.r === 12 && i === 0 && T.includes(from) && !F.includes(to))) { snd.click(.6); return; } keep(); to.push(...from.splice(i)); if (from.length && T.includes(from)) from.at(-1).up = 1; snd.put(); snd.hap(8); b.put(home()); draw(); };
  /* nothing face down and the deck gone: the rest is only clearing up */
  const tidy = () => { if (K.length || W.length > 1 || T.some((t) => t.some((c) => !c.up)) || home() === 52) return; const from = [W, ...T].find((t) => t.length && F[t.at(-1).s].length === t.at(-1).r); if (from) setTimeout(() => { if (!box.isConnected) return; F[from.at(-1).s].push(from.pop()); snd.put(); b.put(home()); draw(); }, 130); };
  const draw = () => {
    const at0 = {}; if (!OPT.calm) box.querySelectorAll('[data-c]').forEach((e) => { at0[e.dataset.c] = e.getBoundingClientRect(); });
    const n = home(); top.textContent = n === 52 ? 'All home. Well played' : `${n} of 52 home. ${K.length} left in the deck`;
    box.replaceChildren(h('div.ptt', null, face(K.length ? { up: 0 } : null, () => { keep(); if (K.length) { const c = K.pop(); c.up = 1; W.push(c); } else { K = W.reverse().map((c) => ({ ...c, up: 0 })); W = []; } snd.page(); draw(); }), face(W.at(-1), () => W.length && move(W, W.length - 1)), h('span'), F.map((f, s) => (f.length ? face(f.at(-1), () => {}) : h('span.cd1.mt', null, h('i', null, SUIT[s] + '\ufe0e'))))),
      h('div.ptc', { style: `height:${Math.max(290, 96 + Math.max(...T.map((t) => t.reduce((a, c) => a + (c.up ? 23 : 9), 0))))}px` }, T.map((t) => { let y = 0; return h('div', null, t.length ? t.map((c, i) => { const e = face(c, () => move(t, i), '', `top:${y}px`); y += c.up ? 23 : 9; return e; }) : face(null, null)); })));
    box.querySelectorAll('[data-c]').forEach((e) => { const a = at0[e.dataset.c], q = a && e.getBoundingClientRect(); if (a && Math.hypot(a.left - q.left, a.top - q.top) > 3) { e.style.zIndex = 9; e.animate([{ transform: `translate(${a.left - q.left}px,${a.top - q.top}px)` }, { transform: 'none' }], { duration: 170, easing: 'cubic-bezier(.2,.8,.3,1)' }).finished.catch(() => {}).then(() => { e.style.zIndex = ''; }); } }); tidy();
  }; deal();
  return app('gm', 'Patience', h('div.gm.felt', null, top, box, h('div.g2', null, h('button.gbtn', { onclick: undo }, 'take it back'), h('button.gbtn', { onclick: () => { snd.page(); deal(); } }, 'new deal')), b.el));
}

/* ---- Order Up: the ticket says what goes on, the hook brings whatever it likes, and you let go. Marcus was a cook ---- */
const FOOD = { bun: ['bun', 21], patty: ['patty', 15], cheese: ['cheese', 7], lettuce: ['lettuce', 9], tomato: ['tomato', 9], onion: ['onion', 8], bacon: ['bacon', 8], pickle: ['pickle', 7] };
function orders({ D, dev, app }) {
  const W = 300, H = 400, b = board(D, dev, 'orders'), cv = h('canvas', { width: W * 2, height: H * 2, 'aria-label': 'Order Up, a game. Tap to drop what is on the hook.' }), g = cv.getContext('2d'), base = 356, R = Math.random; g.scale(2, 2);
  let want = [], got = [], n = 0, left = 0, st = 'ready', T = 0, last = 0, raf = 0, hook, fall = null, junk = [], away = null, say = null, combo = 0, lean = 0, shake = 0, late = 0;
  const rr = (x, y, w, q, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, q, r) : g.rect(x, y, w, q); g.fill(); };
  /* everything is drawn from the middle of its underside */
  const K = 1.32, food = (k, x, y, top, s = 1) => {
    g.save(); g.translate(x, y); g.scale(s * K, s * K); const c = (v) => { g.fillStyle = v; };
    if (k === 'bun' && top) { c('#b97430'); rr(-42, -21, 84, 21, [30, 30, 7, 7]); c('#d9974a'); rr(-42, -21, 84, 15, [30, 30, 10, 10]); c('#f4dcab'); for (const [a, q] of [[-24, -13], [-9, -17], [7, -14], [21, -16], [31, -9], [-33, -8], [-2, -9]]) { g.beginPath(); g.ellipse(a, q, 2.7, 1.5, .5, 0, 7); g.fill(); } }
    else if (k === 'bun') { c('#b97430'); rr(-42, -17, 84, 17, [5, 5, 13, 13]); c('#efcf98'); rr(-42, -17, 84, 5, 3); }
    else if (k === 'patty') { c('#4b2817'); rr(-44, -15, 88, 15, 7); c('#6d3f26'); rr(-42, -15, 84, 7, 5); c('#3a1d10'); for (const a of [-29, -8, 13, 32]) rr(a - 4, -8, 9, 3, 2); }
    else if (k === 'cheese') { c('#f3b32c'); rr(-45, -6, 90, 6, 2); g.beginPath(); g.moveTo(-34, -1); g.lineTo(-22, 9); g.lineTo(-10, -1); g.moveTo(14, -1); g.lineTo(27, 11); g.lineTo(40, -1); g.fill(); c('#ffd263'); rr(-45, -6, 90, 2, 1); }
    else if (k === 'lettuce') { c('#4f8a2f'); g.beginPath(); g.moveTo(-49, -4); for (let i = 0; i <= 14; i++) g.quadraticCurveTo(-49 + i * 7 - 3.5, i % 2 ? 7 : 1, -49 + i * 7, -2); g.lineTo(46, -8); g.lineTo(-46, -8); g.fill(); c('#79b944'); rr(-46, -9, 92, 5, 3); }
    else if (k === 'tomato') { for (const a of [-23, 21]) { c('#b32c20'); rr(a - 21, -9, 42, 9, 4); c('#e4604a'); rr(a - 18, -8, 36, 4, 2); } }
    else if (k === 'onion') { for (const a of [-27, 0, 27]) { g.strokeStyle = '#cbb0cf'; g.lineWidth = 4; g.beginPath(); g.ellipse(a, -4, 15, 3.5, 0, 0, 7); g.stroke(); g.strokeStyle = '#f0e4f1'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(a, -5, 15, 3.5, 0, 0, 7); g.stroke(); } }
    else if (k === 'bacon') { for (const q of [-5, -1]) { g.strokeStyle = q < -2 ? '#c4523f' : '#8e2f24'; g.lineWidth = 5; g.beginPath(); g.moveTo(-46, q); for (let i = 1; i <= 6; i++) g.quadraticCurveTo(-46 + i * 15.3 - 7.6, q + (i % 2 ? -5 : 5), -46 + i * 15.3, q); g.stroke(); } g.strokeStyle = '#f0c3a5'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-42, -5); g.lineTo(42, -4); g.stroke(); }
    else { for (const a of [-29, -9, 11, 31]) { c('#4d6b22'); rr(a - 11, -7, 21, 7, 3); c('#a5bd52'); rr(a - 9, -6, 17, 3, 2); } }
    g.restore();
  };
  const high = () => got.reduce((a, q) => a + FOOD[q.k][1] * K, 0), topX = () => got.at(-1)?.x ?? 0;
  const next = () => { const k = Math.min(6, 1 + Math.floor((n + 1) / 3)); want = ['bun', ...Array.from({ length: k }, (_, i) => (i === 0 ? 'patty' : pick(Object.keys(FOOD).slice(2)))), 'bun']; got = []; lean = 0; load(); };
  /* half the time the hook has something nobody ordered */
  const load = () => { const w = want[got.length], bad = !hook?.wrong && R() < .42; hook = { ...hook, k: bad ? pick(Object.keys(FOOD).filter((x) => x !== w)) : w, wrong: bad, in: 0 }; };
  const word = (t, c) => { say = { t, c, a: 1 }; };
  const paint = () => {
    g.save(); if (shake) g.translate((R() - .5) * shake, (R() - .5) * shake); g.fillStyle = '#2a1c18'; g.fillRect(-9, -9, W + 18, H + 18); g.fillStyle = '#33231e'; for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) g.fillRect(x * 40 - (y % 2) * 20 + 1, 96 + y * 34, 38, 32); g.fillStyle = '#8f9298'; g.fillRect(0, base + 7, W, H); g.fillStyle = '#c1c4c9'; g.fillRect(0, base + 7, W, 4);
    /* the ticket hangs off the rail */ g.fillStyle = '#6b6f76'; g.fillRect(0, 20, W, 6); if (want.length) { const th = 26 + want.length * 15; g.save(); g.translate(9, 24); g.rotate(-.02 + late * .03 * Math.sin(T * 30)); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(3, 4, 78, th); g.fillStyle = '#f6f1df'; g.fillRect(0, 0, 78, th); g.fillStyle = '#c33a2b'; g.fillRect(0, 0, 78, 3); g.textAlign = 'left'; g.fillStyle = '#8b8068'; g.font = '700 11px Courier Prime, monospace'; g.fillText(`NO. ${n + 1}`, 7, 16); g.font = '700 14px Courier Prime, monospace'; [...want].reverse().forEach((k, i) => { const j = want.length - 1 - i, dn = j < got.length, now1 = j === got.length; if (now1) { g.fillStyle = '#f6d055'; g.fillRect(3, 21 + i * 15, 72, 15); } g.fillStyle = dn ? '#b8ae95' : '#2a241a'; g.fillText(FOOD[k][0], 8, 33 + i * 15); if (dn) g.fillRect(6, 28 + i * 15, g.measureText(FOOD[k][0]).width + 4, 1.4); }); g.restore(); }
    /* the plate, and what is on it */ const px = W / 2 + 22, ax = away ? away.x : 0; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(px + ax, base + 10, 84, 6, 0, 0, 7); g.fill(); g.fillStyle = '#d9d5ca'; rr(px - 78 + ax, base, 156, 9, [2, 2, 40, 40]); g.fillStyle = '#f3f0e8'; rr(px - 78 + ax, base, 156, 3, 2);
    let y = base; const L = away ? away.L : got; L.forEach((q, i) => { const sway = Math.sin(T * 5) * lean * i * .06; food(q.k, px + ax + q.x + sway, y + (q.sq || 0) * 3, i === L.length - 1 && L.length > 1 && q.k === 'bun', 1); y -= FOOD[q.k][1] * K; });
    for (const j of junk) { g.save(); g.translate(j.x, j.y); g.rotate(j.r); food(j.k, 0, 5, 0, .9); g.restore(); } if (fall) food(fall.k, fall.x, fall.y, got.length > 0 && fall.k === 'bun');
    if (st === 'on' && hook && !fall && !away) { g.strokeStyle = '#5d6168'; g.lineWidth = 2; g.beginPath(); g.moveTo(hook.x, 26); g.lineTo(hook.x, 66); g.stroke(); g.strokeStyle = '#b8bcc3'; g.lineWidth = 3; g.beginPath(); g.moveTo(hook.x - 60, 92); g.lineTo(hook.x - 30, 68); g.lineTo(hook.x + 30, 68); g.lineTo(hook.x + 60, 92); g.stroke(); food(hook.k, hook.x, 66 + 38 * Math.min(1, hook.in * 6), got.length > 0 && hook.k === 'bun', Math.min(1, .5 + hook.in * 4)); }
    if (st === 'on') { g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(100, 7, 190, 6); g.fillStyle = left > 6 ? '#f0b52f' : '#ef5a43'; g.fillRect(100, 7, 190 * Math.max(0, Math.min(1, left / 24)), 6); }
    if (say) { g.globalAlpha = Math.min(1, say.a * 2); g.fillStyle = say.c; g.textAlign = 'center'; g.font = '600 27px Barlow Condensed, sans-serif'; g.fillText(say.t, px, 170 - (1 - say.a) * 26); g.globalAlpha = 1; } g.restore();
    if (st !== 'on') { g.fillStyle = 'rgba(18,10,8,.74)'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.fillStyle = '#f6e6c8'; g.font = '600 31px Barlow Condensed, sans-serif'; g.fillText(st === 'dead' ? `${n} ${n === 1 ? 'order' : 'orders'} out` : 'Kitchen\u2019s open', W / 2, 172); g.font = '500 18px Barlow Condensed, sans-serif'; g.fillStyle = '#d3bf9f'; (st === 'dead' ? ['tap to start another shift'] : ['build it from the bottom up.', 'tap to drop what\u2019s on the hook,', 'but only if it\u2019s on the ticket.']).forEach((t, i) => g.fillText(t, W / 2, 202 + i * 22)); }
  };
  const end = () => { st = 'dead'; last = performance.now(); snd.bad(); snd.hap(60); b.put(n); paint(); };
  const land = () => {
    const w = want[got.length], px = W / 2 + 22, dx = fall.x - px - (got.length ? topX() : 0), k = fall.k; if (k !== w || Math.abs(dx) > 58) { junk.push({ k, x: fall.x, y: fall.y, vx: dx * 1.6 + (R() - .5) * 60, vy: -120, r: 0, w: (dx > 0 ? 1 : -1) * 5 }); left -= 2.2; combo = 0; shake = 7; snd.bad(); snd.hap(35); word(k !== w ? 'not on the ticket' : 'missed', '#ff8b74'); fall = null; return load(); }
    got.push({ k, x: fall.x - px, sq: 1 }); lean = Math.min(5, Math.abs(topX()) / 9); fall = null; snd.put(); snd.hap(9); if (Math.abs(dx) < 8) { combo++; left = Math.min(24, left + .7); if (combo > 1) word(`perfect x${combo}`, '#ffd97a'); else word('perfect', '#ffd97a'); snd.click(1.5 + combo * .1); } else combo = 0;
    if (got.length === want.length) { n++; left = Math.min(24, left + 4.2 + want.length * .7); snd.ping(); snd.hap([20, 40, 20]); away = { L: got, x: 0, v: 0 }; } else load();
  };
  const step = (t) => {
    if (!cv.isConnected) return; const dt = document.hidden ? 0 : Math.min(.034, (t - last) / 1000 || .016); last = t; T += dt; if (st !== 'on') return paint(); left -= dt; late = left < 6 ? 1 : 0; shake = Math.max(0, shake - dt * 26); if (say && (say.a -= dt * 1.5) <= 0) say = null; for (const q of got) q.sq = Math.max(0, (q.sq || 0) - dt * 7);
    hook.in += dt; const px = W / 2 + 22, sp = Math.min(2.9, 1.5 + n * .055); hook.ph = (hook.ph || 0) + dt * sp; const x0 = hook.x; hook.x = px + Math.sin(hook.ph) * 88; const turn = Math.sign(Math.cos(hook.ph)); if (hook.dir && turn !== hook.dir && !fall && !away) load(); hook.dir = turn; hook.v = (hook.x - (x0 ?? hook.x)) / (dt || 1);
    if (fall) { fall.vy += 1500 * dt; fall.y += fall.vy * dt; if (fall.y >= base - high()) { fall.y = base - high(); land(); } } if (away) { away.v += 900 * dt; away.x += away.v * dt; if (away.x > W) { away = null; next(); } }
    for (const j of junk) { j.vy += 900 * dt; j.x += j.vx * dt; j.y += j.vy * dt; j.r += j.w * dt; } junk = junk.filter((j) => j.y < H + 40); if (left <= 0) return end(); paint(); raf = requestAnimationFrame(step);
  };
  const drop = () => { if (st !== 'on') { if (st === 'dead' && performance.now() - last < 500) return; st = 'on'; n = 0; combo = 0; left = 24; junk = []; away = fall = null; hook = { ph: R() * 6 }; next(); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(step); snd.ping(); return; } if (fall || away) return; fall = { k: hook.k, x: hook.x, y: 104, vy: 60 }; snd.click(.8); };
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); drop(); }); const el = app('gm', 'Order Up', h('div.gm.diner', null, cv, b.el)); el.addEventListener('shown', paint); document.fonts?.ready.then(paint); el.play1 = { get s() { return { st, n, left, want, got, hook, fall, away, topX: topX(), px: W / 2 + 22 }; }, drop }; return el;
}

/* ---- Jacks: five card draw against nobody. Ray plays cards even when nobody comes over ---- */
const PAY = [['Straight flush', 50], ['Four of a kind', 25], ['Full house', 9], ['Flush', 6], ['Straight', 4], ['Three of a kind', 3], ['Two pair', 2], ['Jacks or better', 1]];
export function rate(H) {
  const r = H.map((c) => c.r).sort((a, b) => a - b), n = Object.values(r.reduce((a, x) => ({ ...a, [x]: (a[x] || 0) + 1 }), {})).sort((a, b) => b - a), fl = H.every((c) => c.s === H[0].s), st = n.length === 5 && (r[4] - r[0] === 4 || r.join() === '0,9,10,11,12');
  if (fl && st) return 0; if (n[0] === 4) return 1; if (n[0] === 3 && n[1] === 2) return 2; if (fl) return 3; if (st) return 4; if (n[0] === 3) return 5; if (n[0] === 2 && n[1] === 2) return 6; if (n[0] === 2) { const p = +Object.entries(r.reduce((a, x) => ({ ...a, [x]: (a[x] || 0) + 1 }), {})).find((x) => x[1] === 2)[0]; if (p === 0 || p > 9) return 7; } return -1;
}
function jacks({ D, dev, app }) {
  const b = board(D, dev, 'most chips'), hand = h('div.jh'), top = h('p.gtop'), pay = h('div.jp'), btn = h('button.gbtn.go1', { onclick: () => press() }); let fresh = [], chips = S.chips ?? 100, H = [], hold = [], K = [], st = 0, won = -1;
  const draw = () => { hand.replaceChildren(...Array.from({ length: 5 }, (_, i) => h('div' + (hold[i] ? '.hd' : '') + (fresh.includes(i) ? '.dealt' : '') + (st === 2 && won >= 0 ? '.won' : ''), { style: `--i:${fresh.indexOf(i)}` }, face(H[i] || { up: 0 }, () => { if (st !== 1) return; hold[i] = !hold[i]; snd.click(1.4); draw(); }, '.big1'), h('small', null, hold[i] ? 'keep' : '')))); pay.replaceChildren(...PAY.map(([n, x], i) => h('span' + (won === i ? '.w' : ''), null, n, h('b', null, `${x * 5}`)))); top.textContent = st === 1 ? 'Tap the cards you want to keep' : st === 2 ? (won < 0 ? 'Nothing. It happens' : `${PAY[won][0]}. ${PAY[won][1] * 5} chips`) : 'Five chips a hand'; btn.textContent = st === 1 ? 'draw' : chips < 5 ? 'borrow 100 chips' : `deal (${chips} chips)`; };
  const press = () => { if (st !== 1) { if (chips < 5) { chips = 100; st = 0; H = []; won = -1; S.chips = chips; save(); return draw(); } chips -= 5; K = mix(Array.from({ length: 52 }, (_, i) => ({ s: i % 4, r: Math.floor(i / 4), up: 1 }))); H = K.splice(0, 5); hold = []; won = -1; st = 1; fresh = [0, 1, 2, 3, 4]; for (let i = 0; i < 5; i++) setTimeout(snd.put, i * 80); } else { fresh = [0, 1, 2, 3, 4].filter((i) => !hold[i]); fresh.forEach((_, i) => setTimeout(snd.put, i * 80)); H = H.map((c, i) => (hold[i] ? c : K.pop())); hold = []; won = rate(H); st = 2; if (won >= 0) { chips += PAY[won][1] * 5; snd.ping(); } else snd.put(); b.put(chips); } S.chips = chips; save(); draw(); fresh = []; }; draw();
  return app('gm', 'Jacks', h('div.gm.felt', null, pay, hand, top, btn, b.el));
}

export const GAMES = { moth: ['Moth', 'butterfly', '', moth], blackout: ['Blackout', 'lightbulb', 'gb1', blackout], hunch: ['Hunch', 'puzzle-piece', 'gb2', hunch], patience: ['Patience', 'spade', 'gb3', patience], orders: ['Order Up', 'hamburger', 'gb4', orders], jacks: ['Jacks', 'poker-chip', 'gb5', jacks] };
/* somebody has opened a game. Five different ones is an achievement */
export const played = (id) => { (OPT.games ||= {})[id] = 1; saveOpt(); emit('played', Object.keys(OPT.games).length); };
