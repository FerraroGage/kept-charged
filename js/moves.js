// How things move on the bench: a folder comes up off the pile, its front falls open towards you, and a paper is lifted out of it.
import { OPT, h } from './state.js';
const slow = () => window.__fast || 1, off = () => OPT.calm || matchMedia('(prefers-reduced-motion:reduce)').matches;
const OUT = 'cubic-bezier(.22,.8,.26,1)', EASE = 'cubic-bezier(.5,.05,.25,1)';
/* wait for the first paint of the new folder, so the movement itself never stutters */
const run = (el, frames, ms, o = {}) => el.animate(frames, { duration: ms * slow(), easing: OUT, fill: 'both', ...o, delay: (o.delay || 0) * slow() });
const place = (el, host) => { const a = el.getBoundingClientRect(), b = host.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; };
const from = (r, W, top) => { const s = r.w / W; return `translate(${r.x}px,${r.y - top * s}px) scale(${s})`; };

/* slow drifting that never ends: dust, a swinging tag, a wandering light. Twenty small steps a second look the same as sixty when something only moves a hair at a time,
   and the phone can rest in between. These are written as CSS, so they stop by themselves when what they move is gone or hidden. at(0 to 1) gives the style */
const made = {}; let sheet = null; const rule = (key, css) => { if (made[key]) return key; made[key] = 1; sheet ||= document.head.appendChild(h('style')).sheet; sheet.insertRule(`@keyframes ${key}{${css()}}`, sheet.cssRules.length); return key; };
export const ebb = (el, key, at, secs) => { const n = Math.round(secs * 20); rule(key, () => Array.from({ length: n + 1 }, (_, i) => `${(i / n * 100).toFixed(4)}%{${at(i / n)}}`).join('')); el.style.animation = `${key} ${secs}s step-end infinite`; };
export function dust(el, secs, late) {
  const k = (a, b) => `animation-timing-function:steps(${Math.max(1, Math.round((b - a) * secs * 20))})`, id = String(secs).replace('.', '_');
  rule('motx' + id, () => `0%{translate:0 0;${k(0, .5)}}50%{translate:26px -46px;${k(.5, 1)}}100%{translate:-8px -110px}`); rule('moto' + id, () => `0%{opacity:0;${k(0, .2)}}20%{opacity:.5}70%{opacity:.5;${k(.7, 1)}}100%{opacity:0}`);
  el.style.animation = `motx${id} ${secs}s -${late}s infinite,moto${id} ${secs}s -${late}s infinite`;
}

/* the name tab starts where it was on the pile and slides over as the folder comes up */
const tabFrom = (fold, file, host, r, W) => { const a = place(fold.querySelector('.tab'), host), t = file.querySelector('.fh .tab'), k = r.w / W; return [t, `translateX(${(a.x - r.x - t.offsetLeft * k) / k}px)`]; };
/* host holds both: the bench being left, and the folder that is already built but still closed */
export function open(host, bench, file, id) {
  const fold = bench.querySelector(`[data-f="${id}"]`), body = file.querySelector('.fbody'); if (!fold || off()) { bench.remove(); if (off()) run(file, [{ opacity: 0 }, { opacity: 1 }], 160, { fill: 'none' }); return; }
  const W = host.clientWidth, top = body.offsetTop, r = place(fold.querySelector('.fface'), host), start = from(r, W, top), i = +fold.style.getPropertyValue('--i');
  const cover = fold.querySelector('.fface').cloneNode(true); cover.className = 'cov'; cover.append(h('span.covback'));
  const swing = h('div.swing', null, h('div.hinge', { style: `top:${top}px` }, h('span.shade1'), cover)); host.append(swing);
  /* folders lying on top of this one slide off it */
  const over = h('div.shelf.part', { style: bench.querySelector('.shelf').getAttribute('style') }); bench.querySelectorAll('.fold').forEach((f) => { if (+f.style.getPropertyValue('--i') > i) { over.append(f.cloneNode(true)); f.style.visibility = 'hidden'; } }); host.append(over); fold.style.visibility = 'hidden';
  const [tab, tabAt] = tabFrom(fold, file, host, r, W), tape = file.querySelector('.fh .x'); tab.style.transform = tabAt; tape.style.opacity = 0;
  file.style.transform = swing.style.transform = start; requestAnimationFrame(() => requestAnimationFrame(() => { if (!file.isConnected) { swing.remove(); over.remove(); return; }
  /* the tab is along the top, so the fold is along the bottom. Up off the pile first, then the front falls towards you */
  run(over, [{ transform: 'none' }, { transform: `translateY(${host.clientHeight * .8}px)` }], 330, { easing: 'cubic-bezier(.5,0,.8,.4)' });
  const up = `translateY(-26px) ${start}`; for (const el of [file, swing]) run(el, [{ transform: start, easing: 'cubic-bezier(.3,0,.4,1)' }, { transform: up, offset: .26, easing: OUT }, { transform: 'none' }], 460);
  run(tab, [{ transform: tabAt }, { transform: tabAt, offset: .3 }, { transform: 'none' }], 520, { easing: 'cubic-bezier(.4,0,.2,1)' }).finished.catch(() => {}).then(() => { tab.style.transform = ''; }); run(tape, [{ opacity: 0, translate: '60px 0' }, { opacity: 1, translate: '0 0' }], 260, { delay: 330 }).finished.catch(() => {}).then(() => { tape.style.opacity = ''; });
  run(swing.querySelector('.shade1'), [{ opacity: .6 }, { opacity: 0 }], 460, { delay: 330, easing: 'ease-out' });
  run(cover, [{ transform: 'rotateX(0deg)', filter: 'brightness(1)' }, { transform: 'rotateX(-58deg)', filter: 'brightness(.72)', offset: .55 }, { transform: 'rotateX(-104deg)', filter: 'brightness(.4)' }], 520, { delay: 330, easing: 'cubic-bezier(.45,.02,.6,1)' }).finished.catch(() => {}).then(() => { swing.remove(); over.remove(); bench.remove(); file.style.transform = ''; file.getAnimations().forEach((a) => a.cancel()); }); }));
}
export function shut(host, file, bench, id) {
  const fold = bench.querySelector(`[data-f="${id}"]`), body = file.querySelector('.fbody'); if (!fold || !body || off()) return file.remove();
  const top = body.offsetTop, end = from(place(fold.querySelector('.fface'), host), host.clientWidth, top); file.style.pointerEvents = 'none'; host.append(file);
  const cover = fold.querySelector('.fface').cloneNode(true); cover.className = 'cov'; cover.append(h('span.covback')); const swing = h('div.swing', { style: 'pointer-events:none' }, h('div.hinge', { style: `top:${top}px` }, cover)); host.append(swing);
  run(cover, [{ transform: 'rotateX(-100deg)', filter: 'brightness(.45)' }, { transform: 'rotateX(0deg)', filter: 'brightness(1)' }], 280, { easing: 'cubic-bezier(.3,.2,.4,1)' });
  const W = host.clientWidth, [tab, tabAt] = tabFrom(fold, file, host, place(fold.querySelector('.fface'), host), W); run(tab, [{ transform: 'none' }, { transform: tabAt }], 300, { delay: 200, easing: EASE }); run(file.querySelector('.fh .x'), [{ opacity: 1 }, { opacity: 0 }], 120); run(body, [{ opacity: 1 }, { opacity: 0 }], 1, { delay: 275 });
  for (const el of [file, swing]) run(el, [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .75 }, { transform: end, opacity: 0 }], 300, { delay: 230, easing: EASE }).finished.catch(() => {}).then(() => el.remove());
}
/* a paper goes from its place in the folder to your hand */
export function lift(host, r, view) {
  const p = view.querySelector('.pp'); if (!r || !p || off()) return; const q = place(p, host);
  run(p, [{ transform: `translate(${r.x - q.x}px,${r.y - q.y}px) scale(${r.w / q.w}) rotate(-2deg)`, opacity: .5 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], 300, { fill: 'none' }); p.style.transformOrigin = '0 0';
}
/* the big rubber stamp: down out of nowhere, a hit, ink, and away again. Resolves when the ink has been looked at */
export async function stamp(host, sheet, snd, letter) {
  const s = slow(), wait = (ms) => new Promise((r) => setTimeout(r, ms * s)); const mark = h('span.bigmark', null, h('b', null, 'SOLVED'), h('i', null, 'HARROW CO. EVIDENCE LAB')); sheet.append(mark);
  const pen = () => { if (!letter) return; const c = h('span.circ.new', null, letter); mark.after(c); snd.scratch(); setTimeout(() => snd.scratch(), 230 * s); }; if (off()) { mark.classList.add('in'); snd.stamp(); pen(); return wait(1900); }
  const r = place(mark, host), W = Math.min(host.clientWidth * .98, r.w * 1.5), box = h('div.stampw', { style: `left:${r.x + r.w / 2}px;top:${r.y + r.h / 2}px;width:${W}px` }, h('i.sh'), h('img', { src: 'img/bodies/stamp.webp', alt: '' })); host.append(box); const im = box.lastChild, sh = box.firstChild; await (im.decode?.() || Promise.resolve()).catch(() => {});
  run(sh, [{ transform: 'translate(-20%,26%) scale(1.5)', opacity: 0 }, { transform: 'translate(-34%,-20%) scale(1.25)', opacity: .5, offset: .62 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: .95 }], 620, { easing: 'linear' });
  await run(im, [{ transform: 'translate(-50%,-190%) scale(2.1) rotate(-20deg)', opacity: 1, easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: 'translate(-50%,-76%) scale(1.62) rotate(-14deg)', opacity: 1, offset: .62, easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: 'translate(-50%,-50%) scale(1) rotate(-7deg)', opacity: 1 }], 620, { easing: 'linear' }).finished.catch(() => {});
  snd.stamp(); snd.hap([70, 30, 20]); mark.classList.add('in'); host.animate([{ translate: '0 0' }, { translate: '-3px 7px' }, { translate: '2px -4px' }, { translate: '-1px 2px' }, { translate: '0 0' }], { duration: 260 * s, easing: 'ease-out' });
  sheet.animate([{ scale: 1 }, { scale: .985 }, { scale: 1.004 }, { scale: 1 }], { duration: 300 * s });
  for (let i = 0; i < 16; i++) { const d = h('i.drop1', { style: `left:${r.x + r.w / 2}px;top:${r.y + r.h / 2}px;width:${2 + Math.random() * 5}px` }); host.append(d); const a = Math.random() * 6.3, R = r.w * (.42 + Math.random() * .4); run(d, [{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { transform: `translate(${Math.cos(a) * R}px,${Math.sin(a) * R * .55}px)`, opacity: .85, offset: .3 }, { transform: `translate(${Math.cos(a) * R * 1.06}px,${Math.sin(a) * R * .58}px)`, opacity: 0 }], 1900).finished.catch(() => {}).then(() => d.remove()); }
  await wait(240); snd.inkup(); run(sh, [{ transform: 'translate(-50%,-50%)', opacity: .95 }, { transform: 'translate(-20%,30%) scale(1.6)', opacity: 0 }], 520);
  await run(im, [{ transform: 'translate(-50%,-50%) scale(1) rotate(-7deg)' }, { transform: 'translate(-49%,-55%) scale(1.05) rotate(-5deg)', offset: .25 }, { transform: 'translate(-30%,-230%) scale(2.2) rotate(9deg)' }], 560, { easing: 'cubic-bezier(.5,0,.8,.5)' }).finished.catch(() => {}); box.remove(); if (letter) { await wait(350); pen(); } await wait(letter ? 1900 : 1500);
}
export const where = place;

/* out of the drawer. The folder comes up from behind the drawer's front edge (lip, measured from the top), over it, and right up to you */
export function rise(host, cov, lip, deep, snd) {
  const H = host.clientHeight; host.append(cov); cov.style.zIndex = 58; if (off()) { snd.slide(); return run(cov, [{ transform: 'translateY(112%)' }, { transform: 'none' }], 380, { easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.catch(() => {}); }
  const w = h('div.liftw', { style: 'position:absolute;inset:0;z-index:58;pointer-events:none' }); cov.replaceWith(w); w.append(cov); const top = cov.offsetTop, y = (v) => v - top;
  snd.slide(); run(w, [{ clipPath: `inset(-60px 0 ${H - lip}px 0)`, easing: 'linear' }, { clipPath: `inset(-60px 0 ${H - lip}px 0)`, offset: .4, easing: 'cubic-bezier(.5,0,.6,1)' }, { clipPath: 'inset(-60px 0 -60px 0)', offset: .86 }, { clipPath: 'inset(-60px 0 -60px 0)' }], 640, { easing: 'linear' });
  return run(cov, [{ transform: `translateY(${y(lip + 44)}px) scale(.8) rotate(.6deg)`, easing: 'cubic-bezier(.25,.6,.4,1)' }, { transform: `translateY(${y(lip - deep * .62)}px) scale(.81) rotate(-1.4deg)`, offset: .42, easing: 'cubic-bezier(.55,0,.3,1)' }, { transform: 'translateY(0) scale(1) rotate(0deg)' }], 640, { easing: 'linear' }).finished.catch(() => {}).then(() => { host.append(cov); w.remove(); cov.getAnimations().forEach((a) => a.cancel()); });
}
/* and down onto the desk: the front tips away and lies flat where that folder belongs, the rest of the pile spreads out from under it, and your phone slides in */
export async function deal(host, cov, id, snd) {
  const q = (x) => host.querySelector('#here ' + x), pile = [...host.querySelectorAll('#here .fold')], f = q(`.fold[data-f="${id}"]`) || pile.at(-1); cov.style.zIndex = 58;
  if (cov.parentElement !== host) host.append(cov);
  if (off() || !f || host.querySelector('.end')) { snd.slide(); return run(cov, [{ transform: 'none' }, { transform: `translateY(112%) rotate(${off() ? 0 : 5}deg)` }], 420, { easing: 'cubic-bezier(.5,0,.8,.5)' }).finished.catch(() => {}).then(() => cov.remove()); }
  const r = place(f.querySelector('.fface'), host), W = cov.offsetWidth, top = cov.offsetTop, k = r.w / W, x = r.x + r.w / 2 - (cov.offsetLeft + W / 2), y = r.y - top, P = 3000, tall = cov.offsetHeight * k; let lean = 60; while (lean < 89) { const n = lean * Math.PI / 180; if (tall * Math.cos(n) * P / (P - tall * Math.sin(n)) <= r.h) break; lean += .25; } /* so far over that it is just as tall as the folder it turns into */
  const end = `translate(${x}px,${y}px) scale(${k}) rotateX(${lean}deg)`; host.style.perspective = P + 'px'; host.style.perspectiveOrigin = `50% ${r.y}px`;
  const me = q('.o-me'), bar = q('.top'), rest = pile.filter((p) => p !== f), at = +f.style.getPropertyValue('--i'), F = { fill: 'backwards' };
  /* nothing may be seen before its turn */
  run(f, [{ opacity: 0 }, { opacity: 0, offset: .99 }, { opacity: 1 }], 400, F);
  rest.forEach((p) => { const d = +p.style.getPropertyValue('--i') - at, b = place(p, host), a = place(f, host); run(p, [{ transform: `translateY(${a.y - b.y}px) scale(.96)`, opacity: 0 }, { transform: `translateY(${a.y - b.y}px) scale(.96)`, opacity: 1, offset: .01 }, { transform: `translateY(${d > 0 ? 7 : -5}px)`, offset: .78 }, { transform: 'none' }], 380, { ...F, delay: 400 + Math.abs(d) * 45, easing: 'cubic-bezier(.3,.6,.3,1)' }); if (Math.abs(d) < 3) setTimeout(() => snd.page(), (430 + Math.abs(d) * 90) * slow()); });
  if (me) run(me, [{ transform: 'translate(150%,46%) rotate(24deg)' }, { transform: 'translate(-7%,-2%) rotate(-2.5deg)', offset: .74 }, { transform: 'none' }], 520, { ...F, delay: 330, easing: 'cubic-bezier(.2,.7,.3,1)' });
  if (bar) run(bar, [{ transform: 'translateY(-150%)' }, { transform: 'translateY(6%)', offset: .72 }, { transform: 'none' }], 360, { ...F, delay: 470 });
  await run(cov, [{ transform: 'translate(0,0) scale(1) rotateX(0deg)', opacity: 1, easing: 'cubic-bezier(.5,0,.75,.6)' }, { transform: end, opacity: 1, offset: .9, easing: 'linear' }, { transform: end, opacity: 0 }], 450, { easing: 'linear' }).finished.catch(() => {}); cov.remove(); host.style.perspective = host.style.perspectiveOrigin = '';
  snd.land(); snd.hap(28); run(f, [{ transform: 'translateY(-3px) scale(1.012)' }, { transform: 'translateY(2px)', offset: .4 }, { transform: 'none' }], 190, { fill: 'none' }); host.animate([{ translate: '0 0' }, { translate: '0 3px' }, { translate: '0 -1px' }, { translate: '0 0' }], { duration: 200 * slow(), easing: 'ease-out' });
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, e = h('i.puff', { style: `left:${s > 0 ? r.x + r.w - 6 : r.x + 6}px;top:${r.y + r.h * (.2 + Math.random() * .8)}px` }); if (Math.random() < .5) e.style.left = r.x + r.w * Math.random() + 'px', e.style.top = r.y + r.h + 'px'; host.append(e); run(e, [{ transform: 'none', opacity: .7 }, { transform: `translate(${s * (8 + Math.random() * 26)}px,${6 + Math.random() * 22}px)`, opacity: 0 }], 500 + Math.random() * 500, { easing: 'cubic-bezier(.1,.7,.4,1)' }).finished.catch(() => {}).then(() => e.remove()); }
}
