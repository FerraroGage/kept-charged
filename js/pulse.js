// A pulse, as a watch writes it down: the number at any minute, and the line it draws.
import { h } from './state.js';
const NS = 'http://www.w3.org/2000/svg';
export const mins = (t) => +t.slice(0, 2) * 60 + +t.slice(3, 5);
/* a record that runs past midnight keeps counting up */
const rel = (p, t) => { const a = mins(p.from), m = mins(t); return m < a ? m + 1440 : m; };
export const span = (p) => [mins(p.from), rel(p, p.to)];
const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
export function bpm(p, m) {
  const P = p.pts.map(([t, v]) => [rel(p, t), v]); if (m <= P[0][0]) return P[0][1]; const i = P.findIndex(([t]) => t >= m); if (i < 0) return P.at(-1)[1]; const [a, x] = P[i - 1] || P[0], [b, y] = P[i], f = b === a ? 1 : (m - a) / (b - a), w = p.wob ?? 3;
  return Math.max(30, Math.round(x + (y - x) * f + (hash(Math.floor(m * 2)) - .5) * w * 1.6 + Math.sin(m / 11 + (p.pts[0][1] % 7)) * w * .5));
}
export const moving = (p, m) => (p.mv || []).some(([a, b]) => m >= rel(p, a) && m < rel(p, b));
export const clockOf = (m) => { const x = Math.round(m) % 1440, H = Math.floor(x / 60); return `${H % 12 || 12}:${String(x % 60).padStart(2, '0')} ${H < 12 ? 'AM' : 'PM'}`; };
export const low = (p) => { const [a, b] = span(p); let n = 999; for (let m = a; m <= b; m += 2) n = Math.min(n, bpm(p, m)); return n; };
/* the graph. Slide a finger along it to read a minute. say(bpm, time, moving) is called with what is under it */
export function graph(p, { w = 260, hh = 96, say, lo = 35, hi = 185, start } = {}) {
  const [a, b] = span(p), X = (m) => (m - a) / (b - a) * w, Y = (v) => hh - 12 - (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo) * (hh - 18), step = Math.max(.5, (b - a) / w / 1.2); let d = ''; for (let m = a; m <= b; m += step) d += `${d ? 'L' : 'M'}${X(m).toFixed(1)} ${Y(bpm(p, m)).toFixed(1)}`;
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `0 0 ${w} ${hh}`); s.setAttribute('class', 'pgraph'); s.setAttribute('role', 'slider'); s.setAttribute('aria-label', 'Pulse'); s.setAttribute('tabindex', '0');
  const ticks = []; const every = b - a > 420 ? 120 : b - a > 200 ? 60 : 30; for (let m = Math.ceil(a / every) * every; m < b; m += every) ticks.push(`<path d="M${X(m)} 0V${hh - 11}" class="tk"/>`);
  s.innerHTML = `${ticks.join('')}<path d="${d}L${w} ${hh - 11}L0 ${hh - 11}Z" class="fill"/><path d="${d}" class="ln"/>${(p.mv || []).map(([x, y]) => `<rect x="${X(rel(p, x)).toFixed(1)}" y="${hh - 7}" width="${Math.max(1.5, X(rel(p, y)) - X(rel(p, x))).toFixed(1)}" height="4" rx="2" class="mv"/>`).join('')}<path class="cur" d="M0 0V${hh - 9}"/><circle class="dot" r="4"/>`;
  const cur = s.querySelector('.cur'), dot = s.querySelector('.dot'); const at = (m) => { m = Math.min(b, Math.max(a, m)); s.m = m; const v = bpm(p, m); cur.setAttribute('transform', `translate(${X(m)})`); dot.setAttribute('cx', X(m)); dot.setAttribute('cy', Y(v)); say?.(v, clockOf(m), moving(p, m)); };
  const go = (e) => { const r = s.getBoundingClientRect(); at(a + (e.clientX - r.left) / r.width * (b - a)); }; s.addEventListener('pointerdown', (e) => { e.stopPropagation(); s.setPointerCapture(e.pointerId); s.drag = 1; go(e); }); s.addEventListener('pointermove', (e) => s.drag && go(e)); for (const k of ['pointerup', 'pointercancel']) s.addEventListener(k, () => { s.drag = 0; }); s.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') at(s.m + 1); if (e.key === 'ArrowLeft') at(s.m - 1); });
  at(start ? rel(p, start) : a + (b - a) * .5); return s;
}
export const wrap = (...x) => h('div.pwrap', null, ...x);
/* one bar an hour. Tap or slide to read one */
export function bars(vals, { from = 0, w = 260, hh = 96, say, start } = {}) {
  const n = vals.length, top = Math.max(...vals, 1), bw = w / n, H = hh - 15, s = document.createElementNS(NS, 'svg'), name = (i) => { const x = (from + i) % 24; return `${x % 12 || 12} ${x < 12 ? 'AM' : 'PM'}`; }; s.setAttribute('viewBox', `0 0 ${w} ${hh}`); s.setAttribute('class', 'pbars'); s.setAttribute('role', 'slider'); s.setAttribute('aria-label', 'By the hour'); s.setAttribute('tabindex', '0');
  s.innerHTML = `${vals.map((v, i) => `<rect class="b" x="${(i * bw + bw * .14).toFixed(1)}" y="${(H - v / top * (H - 4)).toFixed(1)}" width="${(bw * .72).toFixed(1)}" height="${(v / top * (H - 4)).toFixed(1)}"/>`).join('')}<path class="ax" d="M0 ${H}H${w}"/>${vals.map((_, i) => ((from + i) % 6 ? '' : `<text x="${(i * bw + 1).toFixed(1)}" y="${hh - 3}">${name(i)}</text>`)).join('')}`;
  const B = [...s.querySelectorAll('.b')], at = (i) => { i = Math.min(n - 1, Math.max(0, i)); s.i = i; B.forEach((b, k) => b.classList.toggle('at', k === i)); say?.(vals[i], name(i)); }, go = (e) => { const r = s.getBoundingClientRect(); at(Math.floor((e.clientX - r.left) / r.width * n)); };
  s.addEventListener('pointerdown', (e) => { e.stopPropagation(); s.setPointerCapture(e.pointerId); s.drag = 1; go(e); }); s.addEventListener('pointermove', (e) => s.drag && go(e)); for (const k of ['pointerup', 'pointercancel']) s.addEventListener(k, () => { s.drag = 0; }); s.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') at(s.i + 1); if (e.key === 'ArrowLeft') at(s.i - 1); }); at(start ?? Math.floor(n / 2)); return s;
}
