// Putting things away with a thumb. Whatever is on top follows your finger down and drops off the bottom of the screen if you let it go
// far enough, or fast enough. A paper can also be pushed left or right to get to the next one. The buttons still do the same thing.
// It only starts when what you are touching is already scrolled to its top, so it never fights with reading.
import { OPT, saveOpt } from './state.js';
import * as snd from './sound.js';

const fast = () => window.__fast || 1, press = (q) => (el) => el.querySelector(q)?.click(), self1 = (el) => el.click();
/* what can be put away: how to find it, what moves, how it goes, and when it can not.
   'fling' drops off the screen and then closes. 'melt' closes with its own movement, from where your finger left it */
const RULES = [
  ['.bigv', { move: (v) => v.querySelector('.stage'), off: (v) => v.shut(), way: 'fling', fade: 1, ok: (v) => !/scale\((?!1\))/.test(v.querySelector('.stage img')?.style.transform || '') }],
  ['.readv', { off: (v) => v.shut(), way: 'fling', fade: 1 }],
  ['.alb', { off: press('.x9'), way: 'fling', side: 2, ok: (v) => !v.querySelector('.x9').hidden }],
  ['.options', { move: (v) => v.querySelector('.sticky'), off: self1, way: 'fling', side: 1 }],
  ['.thin', { move: (v) => v.querySelector('.sticky'), off: self1, way: 'fling', side: 1 }],
  ['.chooser', { off: press('header .x'), way: 'fling' }],
  ['.work', { off: press('header .strip'), way: 'fling', from: 'header' }],
  ['.board', { off: press('.bback'), way: 'fling', side: 2, start: () => document.body.classList.remove('under'), back: () => document.body.classList.add('under') }],
  ['.mine', { move: (v) => v.querySelector('.body0'), off: press('.edge2'), way: 'melt', dim: (v) => v.querySelector('.shade0'), ok: (v, t) => !v.querySelector('.shade') && !t.closest('.gm,.app.moth,.viewer,.wall,.wig') }],
  ['.paperv', { move: (v) => v.querySelector('.pscroll'), off: press('.edge2'), way: 'fling', turn: (v, d) => { const b = v.querySelector(d < 0 ? '.nx.r' : '.nx:not(.r)'); return b && !b.disabled ? b : null; } }],
  ['.filev', { off: press('.fh .x'), way: 'melt', far: 130 }],
];
const NO = '.pull,input,select,textarea,canvas,.jogs,.ord,.mapb,.tornt,.knob,.quick,.lev';
const find = (t) => { for (let n = t; n && n.id !== 'stage'; n = n.parentElement) for (const [q, r] of RULES) if (n.matches?.(q)) return [n, r]; return null; };
/* is everything between the finger and the thing scrolled right up? */
const atTop = (t, end) => { for (let n = t; n; n = n.parentElement) { if (n.scrollTop > 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return false; if (n === end) break; } return true; };

let g = null;
document.addEventListener('touchstart', (e) => {
  if (g?.on) { if (e.touches.length > 1) return; drop(); } g = null; const t = e.touches[0]; if (e.touches.length > 1 || !t || document.querySelector('.busy,.cut') || t.target.closest?.(NO)) return; const f = find(t.target); if (!f) return; const [el, r] = f;
  if ((r.from && !t.target.closest(r.from)) || (r.ok && !r.ok(el, t.target))) return; g = { el, r, x: t.clientX, y: t.clientY, t0: performance.now(), top: atTop(t.target, el), id: t.identifier, on: '', box: r.move?.(el) || el };
}, { passive: true });
document.addEventListener('touchmove', (e) => {
  if (!g) return; if (e.touches.length > 1) return drop(); const t = [...e.touches].find((x) => x.identifier === g.id); if (!t) return; const dx = t.clientX - g.x, dy = t.clientY - g.y;
  if (!g.on) {
    if (Math.hypot(dx, dy) < 9) return; const side = Math.abs(dx) > Math.abs(dy) * 1.25;
    if (side ? !(g.r.turn || g.r.side) : !(dy > 0 && g.top)) { g = null; return; } if (side && g.r.turn && !g.r.turn(g.el, dx) && Math.abs(dx) < 9) { g = null; return; }
    g.on = side ? 'x' : 'y'; g.x0 = t.clientX; g.y0 = t.clientY; g.r.start?.(g.el); g.box.style.transition = 'none'; g.box.style.animation = 'none'; const d = g.r.dim?.(g.el); if (d) d.style.transition = 'none';
  }
  if (e.cancelable) e.preventDefault(); g.dx = t.clientX - g.x0; g.dy = Math.max(0, t.clientY - g.y0); const H = innerHeight;
  if (g.on === 'x') { const k = g.r.turn && !g.r.turn(g.el, g.dx) ? .22 : 1; g.box.style.translate = `${g.dx * k}px 0`; if (g.r.side === 1) g.box.style.rotate = `${-1.6 + g.dx * .03}deg`; }
  else { const d = g.r.way === 'melt' && g.el.matches('.filev') ? g.dy * .55 : g.dy; g.box.style.translate = `0 ${d}px`; if (g.r.fade) g.el.style.opacity = Math.max(.3, 1 - g.dy / H); const s = g.r.dim?.(g.el); if (s) s.style.opacity = Math.max(0, 1 - g.dy / (H * .8)); }
}, { passive: false });
const tidy = (box, el, r) => { for (const k of ['translate', 'rotate', 'transition', 'animation']) box.style[k] = ''; el.style.opacity = ''; const d = r.dim?.(el); if (d) { d.style.opacity = ''; d.style.transition = ''; } };
function drop() { const q = g; g = null; if (!q?.on) return; q.box.style.transition = 'translate .22s cubic-bezier(.2,.9,.3,1), rotate .22s'; q.box.style.translate = '0 0'; q.box.style.rotate = ''; q.el.style.opacity = ''; const d = q.r.dim?.(q.el); if (d) { d.style.transition = 'opacity .22s'; d.style.opacity = ''; } q.r.back?.(q.el); setTimeout(() => tidy(q.box, q.el, q.r), 240); }
function up(e) {
  if (!g) return; if (!g.on) { g = null; return; } if (e.type === 'touchcancel') return drop(); const q = g, d = q.on === 'x' ? Math.abs(q.dx) : q.dy, v = d / Math.max(1, performance.now() - q.t0), far = q.on === 'x' ? 90 : q.r.far || Math.min(170, innerHeight * .2);
  if (d < far && !(v > .55 && d > 44)) return drop(); const { box, el, r } = q; g = null; snd.hap(12); if (!OPT.swiped) { OPT.swiped = 1; saveOpt(); }
  if (q.on === 'x' && r.turn) { const b = r.turn(el, q.dx); if (!b) { g = q; return drop(); } b.click(); return; }
  if (r.way === 'melt' && !el.matches('.mine')) { box.style.transition = 'translate .2s ease-out'; box.style.translate = '0 0'; r.off(el); setTimeout(() => tidy(box, el, r), 420); return; }
  /* off the bottom, or off the side for a sticky note */
  const out = q.on === 'x' ? `${Math.sign(q.dx) * innerWidth * 1.1}px 0` : `0 ${innerHeight}px`; box.style.transition = 'translate .2s cubic-bezier(.4,0,.8,.6)'; box.style.translate = out; if (r.fade) { el.style.transition = 'opacity .2s'; el.style.opacity = 0; } const s = r.dim?.(el); if (s) { s.style.transition = 'opacity .2s'; s.style.opacity = 0; }
  setTimeout(() => { r.off(el); setTimeout(() => { if (box.isConnected || el.matches('.mine')) tidy(box, el, r); }, el.matches('.mine') ? 330 : 400); }, 170 * fast());
}
document.addEventListener('touchend', up, { passive: true }); document.addEventListener('touchcancel', up, { passive: true });
/* leaving the page in the middle of one puts it back */
document.addEventListener('visibilitychange', () => { if (document.hidden) drop(); }); addEventListener('blur', () => drop());
