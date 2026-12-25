// Work done by hand at the bench. Each one opens over the folder, and leaves what you made in its box.
//   num    a calculator: work out one number            order  put cards in the order they happened
//   rings  three phone towers and a map                 scrub  find the one clear frame of a recording
//   torn   put a torn paper back together               tune   clean up a bad recording
//   pulse  nights off a watch: tick the odd ones         match  the same with pictures or water meters
//   spot   put a pin on a drawing
import { S, OPT, save, h, emit, photo, thumb, when, PAPERS, BENCH } from './state.js';
import { icon } from './icons.js';
import { paper } from './papers.js';
import * as snd from './sound.js';
import { graph, bars } from './pulse.js';

const fast = () => window.__fast || 1;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* what a finished one looks like in its box */
export function summary(x) {
  const v = S.form[x.do]; if (x.tool === 'state') return S.open[x.open] ? x.done || 'Open' : null; if (v == null || v === '') return null;
  if (x.tool === 'num') return (x.unit || '') + Number(v).toLocaleString('en-US'); if (x.tool === 'order') return v.map((id, i) => `${i + 1}. ${x.items.find((q) => q.id === id)?.s || ''}`).join('  '); if (x.tool === 'rings') return 'Pin on the map'; if (x.tool === 'pulse') return v.map((i) => nightOf(x, i)).join(' and ') || 'None of them'; if (x.tool === 'match') return v.map((i) => x.items.find((q) => q.id === i)?.name).join(', ') || 'None of them'; if (x.tool === 'spot') return 'Marked on the plan'; if (x.tool === 'scrub') return `Frame ${v + 1} of ${x.n}`; return x.done || 'Done';
}
export const good = (x) => { const v = S.form[x.do]; if (x.tool === 'state') return !!S.open[x.open]; if (v == null) return false; if (x.tool === 'num') return +v === x.ok; if (x.tool === 'order') return v.join() === x.ok.join(); if (x.tool === 'rings') return Math.hypot(v[0] - x.at[0], v[1] - x.at[1]) <= (x.r || 26); if (x.tool === 'spot') return v[0] >= x.ok[0] && v[0] <= x.ok[0] + x.ok[2] && v[1] >= x.ok[1] && v[1] <= x.ok[1] + x.ok[3]; if (x.tool === 'pulse' || x.tool === 'match') return [...v].sort().join() === [...x.ok].sort().join(); if (x.tool === 'scrub') return x.ok.includes(v); return !!v; };
/* how near a wrong answer was. Knowing you are close is worth more than a hint */
export const near = (x) => { const v = S.form[x.do]; if (x.tool === 'order' && v) { const n = v.filter((id, i) => id === x.ok[i]).length; return n ? `${n} of the ${v.length} are in the right place.` : 'None of those are in the right place.'; } if ((x.tool === 'pulse' || (x.tool === 'match' && x.ok.length > 1)) && v) { const n = v.filter((i) => x.ok.includes(i)).length; return n && n < x.ok.length && n === v.length ? 'Right so far, but that\u2019s not all of them.' : n ? (n === 1 ? 'One of those is right.' : `${n} of those are right.`) : ''; } return ''; };
/* a night on somebody's watch, by its id */
const night = (id) => Object.values(BENCH).flatMap((d) => d.pulse || []).find((p) => p.id === id), nightOf = (x, id) => { const w = when(night(id).day + 'T12:00'); return `${w.mon} ${w.d}`; };

let up = null; export const close = () => { up?.off?.(); up?.remove(); up = null; };
export function open(host, x, done) {
  close(); const set = (v) => { S.form[x.do] = v; save(); }, finish = (v, ms = 0) => { set(v); setTimeout(() => { close(); done(); }, ms * fast()); };
  const T = { num, order, rings, scrub, torn, tune, pulse, match, spot }[x.tool](x, { set, finish, val: S.form[x.do] });
  up = h('div.work.w-' + x.tool, { role: 'dialog', 'aria-label': x.label }, h('header', null, h('b', null, x.label), h('button.strip', { onclick: () => { snd.click(); close(); done(); } }, 'file')), T.el, T.foot && h('footer', null, T.foot)); up.off = T.off; host.append(up); T.ready?.(); snd.page(); return up;
}
const use = (t, f, dis) => h('button.send', { onclick: f, disabled: dis }, t);

/* ---- a calculator, so nobody has to leave the game for one ---- */
function num(x, { finish, val }) {
  let cur = val ? String(val) : '0', acc = null, op = '', fresh = true; const tape = h('p.tapel'), out = h('b.lcd2'); const show = (n) => Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const paint = () => { out.textContent = show(cur) + (cur.endsWith('.') ? '.' : ''); btn.textContent = `Write down ${x.unit || ''}${show(cur)}`; };
  const calc = (a, b) => ({ '+': a + b, '\u2212': a - b, '\u00d7': a * b, '\u00f7': b ? a / b : 0 }[op]);
  const key = (k) => { snd.click(1.3); snd.hap(6); if (/\d/.test(k)) { cur = fresh || cur === '0' ? k : (cur + k).slice(0, 9); fresh = false; } else if (k === 'C') { cur = '0'; acc = null; op = ''; fresh = true; tape.textContent = ''; } else if (k === '=') { if (op) { tape.textContent = `${show(acc)} ${op} ${show(cur)} =`; cur = String(calc(acc, +cur)); op = ''; acc = null; } fresh = true; } else { if (op && !fresh) cur = String(calc(acc, +cur)); acc = +cur; op = k; fresh = true; tape.textContent = `${show(acc)} ${op}`; } paint(); };
  const btn = use('', () => { snd.scratch(); finish(Math.round(+cur)); }); const el = h('div.wk', null, x.note && h('p.wn', null, x.note), h('div.calc', null, h('div.cw', null, tape, out), h('div.ck', null, ['7', '8', '9', '\u00f7', '4', '5', '6', '\u00d7', '1', '2', '3', '\u2212', 'C', '0', '=', '+'].map((k) => h('button' + (/\d/.test(k) ? '' : k === 'C' ? '.c' : '.o'), { onclick: () => key(k) }, k))))); paint(); return { el, foot: btn };
}

/* ---- pulses, one above the other. Tick the ones that do not belong ---- */
function pulse(x, { finish, set, val }) {
  let V = [...(val || [])]; const btn = use('', () => finish([...V])), paint = () => { btn.disabled = !V.length; btn.textContent = V.length ? `Not ${x.whose}: ${V.map((i) => nightOf(x, i)).join(', ')}` : 'Tick the ones that don\u2019t match'; };
  const el = h('div.wk.wkp', null, h('p.wn', null, x.note), x.nights.map((id) => { const p = night(id), w = when(p.day + 'T12:00'), n = h('b'), t = h('span'), box = h('button.pk', { 'aria-pressed': V.includes(id) ? 'true' : 'false', 'aria-label': `${w.mon} ${w.d}`, onclick: () => { V = V.includes(id) ? V.filter((i) => i !== id) : [...V, id].sort(); box.setAttribute('aria-pressed', V.includes(id) ? 'true' : 'false'); snd.scratch(); snd.hap(8); set([...V]); paint(); } }, h('i'), h('span', null, `${w.wd.slice(0, 3)}, ${w.mon} ${w.d}`));
    return h('div.pn', null, h('header', null, box, h('span.pv', null, n, t)), graph(p, { hh: 74, lo: 34, hi: 112, start: p.at, say: (v, c) => { n.textContent = v; t.textContent = ' at ' + c.replace(' ', '').toLowerCase(); } })); })); paint(); return { el, foot: btn };
}

/* ---- a stack of strips to compare. Tick what does not belong, or the only one that does ---- */
function match(x, { finish, set, val }) {
  let V = [...(val || [])]; const one = x.ok.length === 1, btn = use('', () => finish([...V])), nm = (i) => x.items.find((q) => q.id === i)?.name, boxes = {}, paint = () => { btn.disabled = !V.length; btn.textContent = V.length ? `${x.tick}: ${V.length > 2 ? V.length + ' of them' : V.map(nm).join(', ')}` : one ? 'Tick one' : 'Tick the ones that don\u2019t belong'; for (const k in boxes) boxes[k].setAttribute('aria-pressed', V.includes(k) ? 'true' : 'false'); };
  const el = h('div.wk.wkp', null, h('p.wn', null, x.note), x.items.map((q) => { const n = h('b'), t = h('span'), box = boxes[q.id] = h('button.pk', { 'aria-label': q.name, onclick: () => { V = V.includes(q.id) ? V.filter((i) => i !== q.id) : one ? [q.id] : [...V, q.id].sort(); snd.scratch(); snd.hap(8); set([...V]); paint(); } }, h('i'), h('span', null, q.name));
    return h('div.pn', { 'data-m': q.id }, h('header', null, box, h('span.pv', null, q.bars ? [n, ' gal', t] : q.side || '')), q.sub && OPT.help > 0 && h('p.psub', null, q.sub), q.bars && bars(q.bars, { from: q.from || 0, hh: 66, start: q.at, say: (v, c) => { n.textContent = v; t.textContent = ' at ' + c; } }), q.img && h('img.pimg', { src: photo(q.img), alt: '', draggable: 'false' })); })); paint(); return { el, foot: btn };
}

/* ---- a drawing and a pin ---- */
function spot(x, { finish, val }) {
  const box = h('div.mapb.spotb', { html: x.svg }), svg = box.querySelector('svg'), pin = document.createElementNS('http://www.w3.org/2000/svg', 'g'); let at = val || null; pin.setAttribute('class', 'pinm'); pin.innerHTML = '<g transform="scale(.8)"><ellipse cx="3" cy="2" rx="9" ry="4" fill="#000" opacity=".3"/><path d="M0 0C-4-12-13-17-13-28a13 13 0 0 1 26 0C13-17 4-12 0 0z" fill="#c1272d" stroke="#5e0d10" stroke-width="1.500"/><circle cy="-28" r="4.500" fill="#fff"/></g>'; svg.append(pin);
  const btn = use('', () => finish(at)), paint = () => { pin.setAttribute('transform', at ? `translate(${at})` : 'translate(-99 -99)'); btn.disabled = !at; btn.textContent = at ? x.go2 || 'It\u2019s here' : 'Tap the drawing'; }; paint();
  svg.addEventListener('click', (e) => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; at = [Math.round((e.clientX - r.left) / r.width * vb.width), Math.round((e.clientY - r.top) / r.height * vb.height)]; pin.classList.remove('drop'); paint(); pin.getBoundingClientRect(); pin.classList.add('drop'); snd.put(); snd.hap(14); });
  return { el: h('div.wk.wk2', null, h('p.wn', null, x.note), box), foot: btn };
}

/* one finger moving one thing. It listens to the whole window, so a finger that slides off the edge, a second finger, or a text coming in
   can not leave something hanging in the air */
let held = 0;
function drag(on, e, move, end, start) {
  if (held || (e.button || 0) > 0) return; held = 1; const id = e.pointerId; try { on.setPointerCapture(id); } catch {} start?.();
  const go = (ev) => { if (ev.pointerId !== id) return; if (ev.pointerType === 'mouse' && !ev.buttons) return stop(); move(ev); }, stop = (ev) => { if (ev?.pointerId != null && ev.pointerId !== id) return; if (!held) return; held = 0; removeEventListener('pointermove', go); for (const t of OFF) removeEventListener(t, stop); document.removeEventListener('visibilitychange', stop); end(); };
  addEventListener('pointermove', go); for (const t of OFF) addEventListener(t, stop); document.addEventListener('visibilitychange', stop);
}
const OFF = ['pointerup', 'pointercancel', 'blur'];

/* ---- cards on a line of string ---- */
function order(x, { finish, set, val }) {
  let L = val?.length === x.items.length ? [...val] : x.items.map((q) => q.id); const box = h('ol.ord'), get = (id) => x.items.find((q) => q.id === id);
  const cards = Object.fromEntries(x.items.map((q) => [q.id, h('li', { 'data-o': q.id }, h('i.pin'), q.img && h('img', { src: thumb(q.img), alt: '', class: q.dark ? 'dk' : null, draggable: 'false' }), h('span', null, q.t), h('i.grip'))])); box.append(...L.map((i) => cards[i]));
  box.addEventListener('pointerdown', (e) => {
    const li = e.target.closest('li'); if (!li) return; e.preventDefault(); const id = li.dataset.o; let y0 = e.clientY;
    /* the card under the finger is never moved in the list itself, the others go round it. It also stays inside the list */
    const at = (y) => { const top = -li.offsetTop - 14, low = box.offsetHeight - li.offsetTop - li.offsetHeight + 14; return clamp(y, top, low); };
    drag(box, e, (ev) => {
      const dy = ev.clientY - y0, i = L.indexOf(id), up1 = cards[L[i - 1]], dn = cards[L[i + 1]], o = dn && dy > (dn.offsetHeight + 10) * .55 ? dn : up1 && dy < -(up1.offsetHeight + 10) * .55 ? up1 : null;
      if (o) { const to = L.indexOf(o.dataset.o), a = o.offsetTop, m = li.offsetTop; L.splice(i, 1); L.splice(to, 0, id); to > i ? li.before(o) : li.after(o); y0 += li.offsetTop - m; o.animate([{ transform: `translateY(${a - o.offsetTop}px)` }, { transform: 'none' }], { duration: 170, easing: 'ease-out' }); snd.click(.9); snd.hap(6); }
      li.style.transform = `translateY(${at(ev.clientY - y0)}px) rotate(-1.2deg) scale(1.03)`;
    }, () => { li.classList.remove('up'); li.style.transform = ''; snd.put(); set([...L]); }, () => { li.classList.add('up'); snd.hap(10); snd.peel(); });
  });
  return { el: h('div.wk', null, h('p.wn', null, x.note || 'First at the top. Drag the cards.'), box), foot: use('That\u2019s the order', () => finish([...L])) };
}

/* ---- three towers ---- */
function rings(x, { finish, val }) {
  const M = x.map, V = x.towers.map(() => 1), box = h('div.mapb', { html: M.svg }), svg = box.querySelector('svg'), NS = 'http://www.w3.org/2000/svg'; const mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); svg.append(e); return e; };
  const ring = x.towers.map((t) => mk('circle', { cx: t.at[0], cy: t.at[1], r: M.mile, class: 'ring' })); x.towers.forEach((t) => { mk('circle', { cx: t.at[0], cy: t.at[1], r: 9, class: 'tow' }); const e = mk('text', { x: t.at[0], y: t.at[1] + 5, class: 'towt' }); e.textContent = t.k; });
  let at = val || null; const pin = mk('g', { class: 'pinm', transform: at ? `translate(${at})` : 'translate(-99 -99)' }); pin.innerHTML = '<ellipse cx="3" cy="2" rx="9" ry="4" fill="#000" opacity=".3"/><path d="M0 0C-4-12-13-17-13-28a13 13 0 0 1 26 0C13-17 4-12 0 0z" fill="#c1272d" stroke="#5e0d10" stroke-width="1.500"/><circle cy="-28" r="4.500" fill="#fff"/>';
  const btn = use('', () => finish(at)), paint = () => { btn.disabled = !at; btn.textContent = at ? 'Pin it here' : 'Tap the map to drop a pin'; }; paint();
  svg.addEventListener('click', (e) => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; at = [Math.round((e.clientX - r.left) / r.width * vb.width), Math.round((e.clientY - r.top) / r.height * vb.height)]; pin.setAttribute('transform', `translate(${at})`); pin.classList.remove('drop'); pin.getBoundingClientRect(); pin.classList.add('drop'); snd.put(); snd.hap(14); paint(); });
  const sl = x.towers.map((t, i) => { const n = h('b', null, '1.00 mi'); return h('label.rs', null, h('i', null, t.k), h('input', { type: 'range', min: .3, max: 3.6, step: .05, value: 1, 'aria-label': `Tower ${t.k}, miles`, oninput: (e) => { V[i] = +e.target.value; ring[i].setAttribute('r', V[i] * M.mile); n.textContent = `${V[i].toFixed(2)} mi`; snd.hap(3); } }), n); });
  return { el: h('div.wk.wk2', null, h('p.wn', null, x.note || 'Each tower heard the phone from a different distance.'), box, h('div.rss', null, sl)), foot: btn };
}

/* ---- security footage: one sheet of small frames ---- */
function scrub(x, { finish, val }) {
  let f = val ?? 0, play = 0; const C = x.cols, R = Math.ceil(x.n / C), scr = h('div.crt', { style: `background-image:url("${photo(x.sheet)}");background-size:${C * 100}% ${R * 100}%` }, h('i.scan')), n = h('span'), im = new Image(); im.src = photo(x.sheet);
  const go = (v, q) => { f = clamp(v, 0, x.n - 1); scr.style.backgroundPosition = `${(f % C) / (C - 1) * 100}% ${Math.floor(f / C) / (R - 1) * 100}%`; n.textContent = `${f + 1} / ${x.n}`; r.value = f; if (!q) { snd.click(1.7); snd.hap(4); } };
  const r = h('input.jog', { type: 'range', min: 0, max: x.n - 1, step: 1, value: f, 'aria-label': 'Frame', oninput: (e) => { stop(); go(+e.target.value); } }); const stop = () => { clearInterval(play); play = 0; pb.innerHTML = icon('f:play'); }, pb = h('button', { 'aria-label': 'Play', onclick: () => { if (play) return stop(); if (f >= x.n - 1) go(0); pb.innerHTML = icon('f:pause'); play = setInterval(() => { if (f >= x.n - 1) return stop(); go(f + 1, 1); }, 330 * fast()); }, html: icon('f:play') });
  const el = h('div.wk.wk2', null, h('p.wn', null, x.note), h('div.mon', null, scr), h('div.jogs', null, h('button', { onclick: () => { stop(); go(f - 1); }, 'aria-label': 'Back one frame', html: icon('caret-left') }), pb, h('button', { onclick: () => { stop(); go(f + 1); }, 'aria-label': 'On one frame', html: icon('caret-right') }), n), r); setTimeout(() => go(f, 1)); return { el, off: () => clearInterval(play), foot: use('Print this frame', () => { stop(); snd.page(); finish(f); }) };
}

/* ---- torn paper ---- */
export function shards(n = 4, m = 3, seed = 5) {   // a grid with every inner corner pushed about, and torn edges between corners
  let r = seed; const R = () => (r = (r * 16807) % 2147483647) / 2147483647, P = []; for (let y = 0; y <= n; y++) { P.push([]); for (let x = 0; x <= m; x++) P[y].push([x === 0 ? 0 : x === m ? 100 : x / m * 100 + (R() - .5) * 17, y === 0 ? 0 : y === n ? 100 : y / n * 100 + (R() - .5) * 11]); }
  const E = {}, edge = (a, b, k) => (E[k] ||= (() => { const out = []; for (let i = 1; i < 7; i++) { const t = i / 7; out.push([a[0] + (b[0] - a[0]) * t + (R() - .5) * 3.4, a[1] + (b[1] - a[1]) * t + (R() - .5) * 2]); } return out; })());
  const out = []; for (let y = 0; y < n; y++) for (let x = 0; x < m; x++) { const a = P[y][x], b = P[y][x + 1], c = P[y + 1][x + 1], d = P[y + 1][x]; const H = (q, w, yy) => (yy === 0 || yy === n ? [] : edge(q, w, `h${yy}.${x}`)), V = (q, w, xx) => (xx === 0 || xx === m ? [] : edge(q, w, `v${y}.${xx}`)); out.push([a, ...H(a, b, y), b, ...V(b, c, x + 1), c, ...[...H(d, c, y + 1)].reverse(), d, ...[...V(a, d, x)].reverse()]); }
  return out;
}
const poly = (p) => `polygon(${p.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',')})`, grow = (p, k) => { const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cy = p.reduce((a, q) => a + q[1], 0) / p.length; return p.map(([x, y]) => [x + (x - cx) * k, y + (y - cy) * k]); };
export function scraps(id) { const L = shards(2, 2, 9); return h('div.scraps', null, L.map((p, i) => h('i', { style: `clip-path:${poly(p)};translate:${[-5, 7, -8, 4][i]}px ${[-6, -2, 5, 8][i]}px;rotate:${[-7, 5, 4, -9][i]}deg` }, paper(id, 1, 1)))); }
function torn(x, { finish }) {
  const L = shards(x.rows || 4, x.cols || 2, x.seed || 5), table = h('div.tornt'), W = 262; let left = L.length, top = 2; const bits = [];
  const ready = () => {
    const first = paper(x.paper, 0, 1); first.style.width = W + 'px'; table.append(first); const Hh = first.offsetHeight; first.remove(); const bw = table.clientWidth, bh = table.clientHeight, k = Math.min(1, (bh - 24) / Hh, (bw - 30) / W); const ox = (bw - W * k) / 2, oy = Math.max(8, (bh - Hh * k) / 2); let r = 11; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
    const ghost = h('div.ghost', { style: `left:${ox}px;top:${oy}px;width:${W * k}px;height:${Hh * k}px` }); table.append(ghost); const order = L.map((_, i) => i).sort(() => R() - .5);
    L.forEach((p, i) => {
      const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cy = p.reduce((a, q) => a + q[1], 0) / p.length; const pg = paper(x.paper, 0, 1); pg.style.cssText = `width:${W}px;height:${Hh}px;clip-path:${poly(p)}`; const b = h('div.bit', { style: `width:${W}px;height:${Hh}px;transform-origin:0 0` }, h('span', { style: `clip-path:${poly(grow(p, .035))}` }), pg);
      const s = order[i], pc = L.length > 8 ? 3 : 2, tx = bw * (pc === 2 ? .26 + .5 * (s % 2) : .2 + .3 * (s % 3)) + (R() - .5) * 22, ty = bh * (.11 + .72 * Math.floor(s / pc) / Math.max(1, Math.ceil(L.length / pc) - 1)) + (R() - .5) * 18; const o = { x: tx - cx / 100 * W * k, y: ty - cy / 100 * Hh * k, a: (R() - .5) * 44, on: 0, b, cx, cy }; bits.push(o);
      o.put = () => { b.style.transform = `translate(${o.x}px,${o.y}px) scale(${k})`; b.style.setProperty('--a', `${o.a}deg`); b.firstChild.style.transformOrigin = pg.style.transformOrigin = `${cx}% ${cy}%`; }; o.put(); table.append(b);
      const grab = (e) => {
        if (o.on) return; e.preventDefault(); e.stopPropagation(); let px = e.clientX, py = e.clientY;
        drag(table, e, (ev) => { const mx = cx / 100 * W * k, my = cy / 100 * Hh * k; o.x = clamp(o.x + ev.clientX - px, 12 - mx, bw - 12 - mx); o.y = clamp(o.y + ev.clientY - py, 12 - my, bh - 12 - my); px = ev.clientX; py = ev.clientY; o.a *= .93; o.put(); },
          () => { b.classList.remove('up'); if (Math.hypot(o.x - ox, o.y - oy) < 24) { o.on = 1; o.a = 0; o.x = ox; o.y = oy; b.classList.add('set'); b.style.zIndex = 0; snd.put(); snd.scratch(); snd.hap([14, 30, 14]); if (!--left) fin(); } else snd.click(.7); o.put(); },
          () => { top++; b.style.zIndex = top; b.classList.add('up'); snd.peel(); snd.hap(8); });
      }; pg.addEventListener('pointerdown', grab);
    });
    const fin = () => { snd.thud(); snd.hap(40); table.classList.add('whole'); for (const [a, b, c] of [[-14, .24, -9], [62, .5, 6], [8, .76, -4]]) table.append(h('i.mend', { style: `left:${ox + W * k * a / 100}px;top:${oy + Hh * k * b}px;rotate:${c}deg;width:${W * k * .5}px` })); emit('flag', 'torn'); finish(1, 1700); };
    window.__bits = { bits, ox, oy };
  };
  return { el: h('div.wk.full1', null, h('p.wn', null, x.note || 'Drag the pieces together.'), table), ready };
}

/* ---- two knobs and a bad recording ---- */
function tune(x, { finish, val }) {
  const K = [.5, .5], cv = h('canvas', { width: 640, height: 240 }), g = cv.getContext('2d'), words = h('p.words'), D = snd.dial(x.sound); let raf = 0, hold = 0, last = 0, over = 0, t0 = performance.now();
  const clear = () => x.at.reduce((a, t, i) => a * Math.max(0, 1 - Math.abs(K[i] - t) / .34) ** 1.4, 1);
  const draw = (n) => { if (!cv.isConnected) return; const c = clear(), dt = Math.min(.1, (n - last) / 1000); last = n; const T = (n - t0) / 1000 % x.len; D?.set(c); g.fillStyle = '#0b120d'; g.fillRect(0, 0, 640, 240); g.strokeStyle = 'rgba(120,200,150,.12)'; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < 8; i++) { g.moveTo(i * 80, 0); g.lineTo(i * 80, 240); } for (let i = 1; i < 4; i++) { g.moveTo(0, i * 60); g.lineTo(640, i * 60); } g.stroke();
    g.strokeStyle = `rgba(${150 - c * 20},${215 + c * 40},${165 - c * 30},.95)`; g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i <= 320; i++) { const q = i / 320 * x.len, w = x.words.some(([a, , l]) => q > a && q < a + l) ? 1 : .05, v = Math.sin(i * .9) * Math.sin(i * .23 + 2) * Math.abs(Math.sin(i * .071 + 1)) * w * 86, z = (Math.random() - .5) * 190 * (1 - c) ** 1.2; g[i ? 'lineTo' : 'moveTo'](i * 2, 120 + v * (.15 + .85 * c) + z); } g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(T / x.len * 640, 0, 2, 240);
    words.replaceChildren(...x.words.map(([, w]) => h('span', null, [...w].map((ch, i) => (ch === ' ' || (i * 37 % 100) / 100 < c * 1.25 - .15 ? ch : '\u2592')).join('') + ' '))); el.classList.toggle('hotk', c > .72); hold = c > .86 ? hold + dt : 0; if (hold > 1.1 * fast() && !over) { over = 1; snd.thud(); snd.hap([30, 60, 30]); el.classList.add('clr'); foot.disabled = false; foot.textContent = 'Keep this version'; } raf = requestAnimationFrame(draw); };
  const knob = (i, name) => { const k = h('i.kn'), w = h('label.kb', null, k, h('span', null, name)); const p = () => { k.style.rotate = `${(K[i] - .5) * 270}deg`; }; p(); let a0 = null; const ang = (e) => { const r = k.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
    k.addEventListener('pointerdown', (e) => { e.preventDefault(); if (over) return; k.setPointerCapture(e.pointerId); a0 = ang(e); }); k.addEventListener('pointermove', (e) => { if (a0 == null || over) return; const a = ang(e); let d = a - a0; if (d > 180) d -= 360; if (d < -180) d += 360; a0 = a; const o = Math.round(K[i] * 40); K[i] = clamp(K[i] + d / 270, 0, 1); if (Math.round(K[i] * 40) !== o) { snd.click(1.5); snd.hap(3); } p(); }); for (const t of ['pointerup', 'pointercancel']) k.addEventListener(t, () => { a0 = null; }); k.set = (v) => { K[i] = v; p(); }; return w; };
  const foot = use('Turn the knobs until it clears', () => finish(1), true), kn = x.knobs.map((n, i) => knob(i, n)), el = h('div.wk.wk2', null, h('p.wn', null, x.note), h('div.scope', null, cv, words), h('div.kbs', null, kn)); window.__knobs = kn.map((k) => k.firstChild); if (val) { K[0] = x.at[0]; K[1] = x.at[1]; }
  return { el, foot, ready: () => { last = performance.now(); raf = requestAnimationFrame(draw); }, off: () => { cancelAnimationFrame(raf); D?.stop(); } };
}
