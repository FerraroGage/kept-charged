// Looking closely: pinch, double tap and drag on any picture, and a magnifying glass that shows the words in plain text.
import { h, photo, S, PAPERS, READ } from './state.js';
import { icon } from './icons.js';
import * as snd from './sound.js';

/* a picture starts whole. Two fingers, a double tap or the mouse wheel get you closer.   onflip(1 or -1) when it is swiped at full size */
export function zoom(stage, im, { onflip } = {}) {
  let z = 1, x = 0, y = 0, d0 = 0, z0 = 1, mx0 = 0, my0 = 0, x0 = 0, y0 = 0, sx = 0, sy = 0, moved = 0, lt = 0, lx = 0, ly = 0; const P = new Map(), MAX = 6; stage.style.touchAction = 'none';
  const put = (soft) => { const r = stage.getBoundingClientRect(), w = im.offsetWidth * z, k = im.offsetHeight * z, mx = Math.max(0, (w - r.width) / 2), my = Math.max(0, (k - r.height) / 2); x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y)); im.style.transition = soft ? 'transform .22s cubic-bezier(.2,.8,.3,1)' : 'none'; im.style.transform = `translate(${x}px,${y}px) scale(${z})`; };
  const mid = () => { const r = stage.getBoundingClientRect(), [a, b] = [...P.values()]; return [(a.x + b.x) / 2 - r.left - r.width / 2, (a.y + b.y) / 2 - r.top - r.height / 2, Math.hypot(a.x - b.x, a.y - b.y)]; };
  const to = (n, px, py, soft) => { const k = Math.max(1, Math.min(MAX, n)); x = px - (px - x) * k / z; y = py - (py - y) * k / z; z = k; if (z === 1) x = y = 0; put(soft); };
  stage.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; try { stage.setPointerCapture(e.pointerId); } catch {} P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (P.size === 1) { sx = e.clientX; sy = e.clientY; moved = 0; } if (P.size === 2) { [mx0, my0, d0] = mid(); z0 = z; x0 = x; y0 = y; moved = 1; } });
  stage.addEventListener('pointermove', (e) => { const o = P.get(e.pointerId); if (!o) return; const dx = e.clientX - o.x, dy = e.clientY - o.y; o.x = e.clientX; o.y = e.clientY; if (P.size === 2) { const [mx, my, d] = mid(), k = Math.max(1, Math.min(MAX, z0 * d / d0)); x = mx - (mx0 - x0) * k / z0; y = my - (my0 - y0) * k / z0; z = k; put(); } else if (z > 1 && P.size === 1) { x += dx; y += dy; if (Math.hypot(e.clientX - sx, e.clientY - sy) > 6) moved = 1; put(); } });
  const end = (e) => { if (!P.delete(e.pointerId) || e.type !== 'pointerup') return; if (P.size) return; if (z < 1.08 && z !== 1) to(1, 0, 0, 1); const dx = e.clientX - sx, dy = e.clientY - sy; if (moved) return; if (z === 1 && Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) return onflip?.(dx < 0 ? 1 : -1);
    if (Math.hypot(dx, dy) < 9) { if (e.timeStamp - lt < 330 && Math.hypot(e.clientX - lx, e.clientY - ly) < 40) { const r = stage.getBoundingClientRect(); to(z > 1 ? 1 : 2.8, e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2, 1); lt = 0; } else { lt = e.timeStamp; lx = e.clientX; ly = e.clientY; } } };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  stage.addEventListener('wheel', (e) => { e.preventDefault(); const r = stage.getBoundingClientRect(); to(z * (e.deltaY < 0 ? 1.18 : 1 / 1.18), e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); }, { passive: false });
  return { reset() { z = 1; x = y = 0; put(); }, get z() { return z; } };
}

/* ---- the magnifying glass: the screen goes dark and the words are just words ---- */
const host = () => document.getElementById('stage');
export const glass = (go, cls = '') => h('button.glassb' + cls, { 'aria-label': 'Read it as plain text', html: icon('f:magnifying-glass'), onclick: (e) => { e.stopPropagation(); go(); } });
export function read(title, kids) {
  document.querySelector('.readv')?.remove(); snd.click(1.3); const off = () => { v.classList.remove('in'); setTimeout(() => v.remove(), 180); };
  const v = h('div.readv', { role: 'dialog', 'aria-label': title || 'Plain text', onclick: (e) => { if (e.target === v || e.target.classList.contains('rin')) off(); } }, h('button.rx', { 'aria-label': 'Close', html: icon('x'), onclick: off }), h('div.rin', null, title && h('h2', null, title), kids)); v.shut = off; host().append(v); v.getBoundingClientRect(); v.classList.add('in'); return v;
}
const clean = (t) => String(t).replace(/\*\*|__/g, '').replace(/\[\[(.+?)\]\]/g, '[blacked out]');
/* a line in READ is a string, a [name, value] pair, or { table: rows } */
const plain = (l) => {
  if (l == null) return null; if (typeof l === 'string') return h('p', null, clean(l)); if (Array.isArray(l)) return h('p.rk', null, h('span', null, clean(l[0])), h('b', null, clean(l[1])));
  if (l.table) return h('table', null, h('tbody', null, l.table.map((r, i) => h('tr', null, r.map((c) => h(i ? 'td' : 'th', null, clean(c)))))));
  if (l.hand) return h('p.rh', null, h('small', null, 'Handwritten'), clean(l.hand)); if (l.who) return h('p', null, h('b', null, l.who), h('br'), clean(l.t)); if (l.bars) return l.bars.map(([a, b]) => h('p.rk', null, h('span', null, a), h('b', null, `${b} kWh`)));
  if (l.cal) return [...(l.x || []).map(([d, t]) => h('p.rk', null, h('span', null, `The ${d}${[, 'st', 'nd', 'rd'][d % 10 < 4 && (d < 11 || d > 13) ? d % 10 : 0] || 'th'}`), h('b', null, t))), ...(l.ring || []).map((d) => h('p.rh', null, h('small', null, 'Marked by hand'), `A red circle around the ${d}${[, 'st', 'nd', 'rd'][d % 10 < 4 && (d < 11 || d > 13) ? d % 10 : 0] || 'th'}`))]; return null;
};
export const canRead = (img) => !!READ[img];
export const readPhoto = (img) => { const r = READ[img]; if (r) read(r.title, r.lines.map(plain).flat()); };
export function readPaper(id, bits) {
  const p = PAPERS[id]; if (p.look === 'photo') return READ[p.img] ? readPhoto(p.img) : read(p.name, [plain(p.cap || 'Nothing is written on this one.')]);
  read(p.title || p.name, [p.org && plain(p.org), p.sub && plain(p.sub), p.no && plain(['Number', p.no]), ...p.lines.map(plain), p.cap && plain(p.cap), p.below && plain(p.below), p.stamp && plain(['Stamped', p.stamp])].flat().filter(Boolean));
}

/* ---- a picture on its own, over whatever you were doing ---- */
export function big(src, { img, alt = '' } = {}) {
  document.querySelector('.bigv')?.remove(); snd.click(1.1); const off = () => { v.classList.remove('in'); setTimeout(() => v.remove(), 180); }; const im = h('img', { src, alt, draggable: 'false' }), st = h('div.stage', null, im);
  const v = h('div.bigv', { role: 'dialog', 'aria-label': alt || 'Picture' }, st, h('button.rx', { 'aria-label': 'Close', html: icon('x'), onclick: off }), img && canRead(img) && glass(() => readPhoto(img))); v.shut = off; zoom(st, im); host().append(v); v.getBoundingClientRect(); v.classList.add('in'); return v;
}
export const bigPhoto = (img, alt) => big(photo(img), { img, alt });
/* the back button closes these first */
export const shut = () => { const v = document.querySelector('.readv') || document.querySelector('.bigv'); if (!v) return false; v.shut(); return true; };
