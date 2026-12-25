// The keys under the Blackbird's screen. Real ones: you type the passcode on them, a letter on the home screen opens the app that starts with it,
// space turns the page, and the little pad in the middle moves a highlight around the screen the way it did in 2013.
import { h } from './state.js';
import * as snd from './sound.js';
const W = 72, H = 47, CW = (W - 3.6) / 10, X = (x) => `${x / W * 100}%`, Y = (y) => `${(1 - y / H) * 100}%`;
const ROWS = [[28.2, 'q w1 e2 r3 t y u i o p'], [19.3, 'a s4 d5 f6 g h j k l <'], [10.4, '= z7 x8 c9 v b n m $ >']];
const LOW = [['=', 0, 1.6], ['00', 1.6, 2.7], [' ', 2.7, 6.9], ['=', 6.9, 8.2], ['=', 8.2, 10]];
/* act: { digit(c) or null when it is not locked, letter(c), page(way), call(), home(), back(), top() the screen on show } */
export function deck(src, act) {
  const el = h('div.deck', { style: `background-image:url("${src}")` });
  const put = (cx, cy, w, hh, name, go) => { const b = h('button.kk', { 'aria-label': name, style: `left:${X(cx - w / 2)};top:${Y(cy + hh / 2)};width:${X(w)};height:${hh / H * 100}%`, onclick: () => { snd.click(.9); snd.hap(8); go(); } }); el.append(b); return b; };
  const press = (k) => { const c = k[0], n = k[1], d = act.digit(); if (d) { if (c === '<') d('<'); else if (n) d(n); return; } if (c === '<') return act.back(); if (c === '>') return click(); if (c === ' ') return act.page(1); if (/[a-z]/.test(c)) act.letter(c); };
  for (const [y, r] of ROWS) r.split(' ').forEach((k, i) => { const b = put(1.8 + CW * (i + .5), y, CW, 8.6, k[0] === '<' ? 'Delete' : k[0] === '>' ? 'Enter' : k[1] ? `${k[0].toUpperCase()}, ${k[1]}` : k[0].toUpperCase(), () => press(k)); if (k[1]) b.dataset.n = k[1]; });
  for (const [k, a, b] of LOW) { const e = put(1.8 + CW * (a + b) / 2, 2.8, CW * (b - a), 6.6, k === ' ' ? 'Space' : k === '00' ? '0' : 'Shift', () => (k === '00' ? act.digit()?.('0') : press(k))); if (k === '00') e.dataset.n = '0'; }
  put(W / 2 - 28.3, 39.8, 13.2, 10, 'Phone', act.call); put(W / 2 - 14.2, 39.8, 13.2, 10, 'All apps', act.home); put(W / 2 + 14.2, 39.8, 13.2, 10, 'Back', act.back); put(W / 2 + 28.3, 39.8, 13.2, 10, 'End', act.home);
  /* the pad. Slide on it to move the highlight, press it to choose */
  let on = null; const all = () => [...(act.top()?.querySelectorAll('button') || [])].filter((b) => b.offsetWidth && !b.disabled), box = (b) => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const light = (b) => { on?.classList.remove('bbf'); on = b; if (b) { b.classList.add('bbf'); b.scrollIntoView({ block: 'nearest' }); } };
  const go = (dx, dy) => { const L = all(); if (!L.length) return act.page(dy || dx); if (!on || !L.includes(on)) return light(L[0]); const [x, y] = box(on); let best = null, d0 = 1e9; for (const b of L) { if (b === on) continue; const [u, v] = box(b), f = (u - x) * dx + (v - y) * dy, s = Math.abs((u - x) * dy) + Math.abs((v - y) * dx); if (f < 6) continue; const d = f + s * 2.2; if (d < d0) { d0 = d; best = b; } } if (best) light(best); else act.page(dy || dx); snd.hap(5); };
  function click() { if (on?.isConnected && all().includes(on)) on.click(); else light(all()[0] || null); }
  const pad = h('button.kk.pad2', { 'aria-label': 'Trackpad. Slide to move, press to choose', style: `left:${X(W / 2 - 5.6)};top:${Y(39.8 + 5.6)};width:${X(11.2)};height:${11.2 / H * 100}%` }); let p = null;
  pad.addEventListener('pointerdown', (e) => { p = [e.clientX, e.clientY, 0]; pad.setPointerCapture(e.pointerId); });
  pad.addEventListener('pointermove', (e) => { if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 17) return; if (Math.abs(dx) > Math.abs(dy)) go(Math.sign(dx), 0); else go(0, Math.sign(dy)); p = [e.clientX, e.clientY, 1]; });
  pad.addEventListener('pointerup', () => { if (p && !p[2]) { snd.click(1.2); snd.hap(10); click(); } p = null; }); pad.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); click(); } });
  el.append(pad); return el;
}
