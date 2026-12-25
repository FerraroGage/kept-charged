// The drawer nobody uses. It starts out as good as the rest of them, and it does not keep.
import { LAB, h } from './state.js';

const KEY = 'kept-charged-old' + LAB, W = 720, H = 662; let G = { s: 0, x: 0 }; try { G = { ...G, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch {} };
/* a second of somebody playing */
export const tick = () => { G.s++; if (G.s % 15 === 0) keep(); };
/* how far gone it is, 0 to 1: mostly how many folders are closed, and a bit for the hours */
export const age = (closed, of) => Math.min(1, (of ? closed / of : 0) * .74 + G.s / 18000 * .6);
export const set = (s, x = 0) => { G = { s, x }; keep(); };

const load = (n) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, W, H); ok(g.getImageData(0, 0, W, H).data); }; i.onerror = no; i.src = `img/bodies/${n}.webp`; });
const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
/* low_age says when: red for the rust, green for the blood. The other two say what it looks like once it is there */
export async function wear(front, v) {
  if (v < .01) return null; const [new1, old, red, at] = await Promise.all(['drawer', 'low_drawer', 'low_bleed', 'low_age'].map(load)), cv = h('canvas.rusty', { width: W, height: H, 'aria-hidden': 'true' }), g = cv.getContext('2d'), base = g.createImageData(W, H), b = base.data, R = v * .84, L = [];
  for (let i = 0; i < b.length; i += 4) {
    const y = (i >> 2) / W | 0, x = (i >> 2) % W, card = x > 126 && x < 594 && y > 81 && y < 324, a = cl((R - at[i] / 255) / (card ? .22 : .05)), e = card ? 1 : 1 - 1.28 * a * (1 - a);
    for (let k = 0; k < 3; k++) b[i + k] = (new1[i + k] * (1 - a) + old[i + k] * a) * e; b[i + 3] = new1[i + 3]; if (red[i + 3] > 6) L.push(i);
  }
  const out = new ImageData(new Uint8ClampedArray(b), W, H), o = out.data; let was = -1;
  const run = () => { const B = v < .1 ? 0 : cl((v - .1) / .9 + G.x) * 1.04; if (Math.abs(B - was) < .0006) return; was = B; for (const i of L) { const a = red[i + 3] / 255 * cl((B - at[i + 1] / 255) / .03); for (let k = 0; k < 3; k++) o[i + k] = b[i + k] * (1 - a) + red[i + k] * a; } g.putImageData(out, 0, 0); };
  run(); front.querySelector('img').after(cv); let t = 0;
  /* it only moves while it is being looked at */
  return (on) => { clearInterval(t); if (!on) return keep(); if (v >= .1) t = setInterval(() => { if (!cv.isConnected) return clearInterval(t); if (document.hidden) return; G.x = Math.min(.3, G.x + .0007); run(); }, 220); };
}
