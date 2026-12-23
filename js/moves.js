// How things move on the bench: a folder comes up off the pile and its cover swings open, and a paper is lifted out of it.
import { OPT, h } from './state.js';
const slow = () => window.__fast || 1, off = () => OPT.calm || matchMedia('(prefers-reduced-motion:reduce)').matches;
const OUT = 'cubic-bezier(.22,.8,.26,1)', EASE = 'cubic-bezier(.5,.05,.25,1)';
/* wait for the first paint of the new folder, so the movement itself never stutters */
const run = (el, frames, ms, o = {}) => el.animate(frames, { duration: ms * slow(), easing: OUT, fill: 'both', ...o, delay: (o.delay || 0) * slow() });
const place = (el, host) => { const a = el.getBoundingClientRect(), b = host.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; };
const from = (r, W, top) => { const s = r.w / W; return `translate(${r.x}px,${r.y - top * s}px) scale(${s})`; };

/* host holds both: the bench being left, and the folder that is already built but still closed */
export function open(host, bench, file, id) {
  const fold = bench.querySelector(`[data-f="${id}"]`), body = file.querySelector('.fbody'); if (!fold || off()) { bench.remove(); if (off()) run(file, [{ opacity: 0 }, { opacity: 1 }], 160, { fill: 'none' }); return; }
  const W = host.clientWidth, top = body.offsetTop, r = place(fold.querySelector('.fface'), host), start = from(r, W, top), i = +fold.style.getPropertyValue('--i');
  const cover = fold.querySelector('.fface').cloneNode(true); cover.className = 'cov'; cover.append(h('span.covback'));
  const swing = h('div.swing', null, h('div.hinge', { style: `top:${top}px` }, h('span.shade1'), cover)); host.append(swing);
  /* folders lying on top of this one slide off it */
  const over = h('div.shelf.part', { style: bench.querySelector('.shelf').getAttribute('style') }); bench.querySelectorAll('.fold').forEach((f) => { if (+f.style.getPropertyValue('--i') > i) { over.append(f.cloneNode(true)); f.style.visibility = 'hidden'; } }); host.append(over); fold.style.visibility = 'hidden';
  file.style.transform = swing.style.transform = start; requestAnimationFrame(() => requestAnimationFrame(() => { if (!file.isConnected) { swing.remove(); over.remove(); return; }
  run(over, [{ transform: 'none' }, { transform: `translateY(${host.clientHeight * .8}px)` }], 330, { easing: 'cubic-bezier(.5,0,.8,.4)' });
  for (const el of [file, swing]) run(el, [{ transform: start }, { transform: 'none' }], 380);
  run(swing.querySelector('.shade1'), [{ opacity: .55 }, { opacity: 0 }], 460, { delay: 250, easing: 'ease-out' });
  run(cover, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-112deg)' }], 520, { delay: 230, easing: EASE }).finished.catch(() => {}).then(() => { swing.remove(); over.remove(); bench.remove(); file.style.transform = ''; file.getAnimations().forEach((a) => a.cancel()); }); }));
}
export function shut(host, file, bench, id) {
  const fold = bench.querySelector(`[data-f="${id}"]`), body = file.querySelector('.fbody'); if (!fold || !body || off()) return file.remove();
  const top = body.offsetTop, end = from(place(fold.querySelector('.fface'), host), host.clientWidth, top); file.style.pointerEvents = 'none'; host.append(file);
  const cover = fold.querySelector('.fface').cloneNode(true); cover.className = 'cov'; cover.append(h('span.covback')); const swing = h('div.swing', { style: 'pointer-events:none' }, h('div.hinge', { style: `top:${top}px` }, cover)); host.append(swing);
  run(cover, [{ transform: 'rotateY(-104deg)' }, { transform: 'rotateY(0deg)' }], 250, { easing: 'cubic-bezier(.3,.3,.4,1)' });
  for (const el of [file, swing]) run(el, [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .75 }, { transform: end, opacity: 0 }], 290, { delay: 170, easing: EASE }).finished.catch(() => {}).then(() => el.remove());
}
/* a paper goes from its place in the folder to your hand */
export function lift(host, r, view) {
  const p = view.querySelector('.pp'); if (!r || !p || off()) return; const q = place(p, host);
  run(p, [{ transform: `translate(${r.x - q.x}px,${r.y - q.y}px) scale(${r.w / q.w}) rotate(-2deg)`, opacity: .5 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], 300, { fill: 'none' }); p.style.transformOrigin = '0 0';
}
export const where = place;
