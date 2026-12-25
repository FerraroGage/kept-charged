// The flip phone. The screen is a real 240 x 320 canvas and it only listens to buttons.
import { rows, sweep, score as beat } from './stubs.js';
import { S, OPT, save, h, on, emit, when, now, isBagged, nameOf, photo, BENCH, FLIP, PHONES } from './state.js';
import { level } from './power.js';
import * as snd from './sound.js';
import { glass, canRead, readPhoto } from './look.js';
import { played } from './games.js';

// positions in millimetres, shared with the 3D model in tools/
const L = {"w": 52, "h": 110, "screen": {"x": 9, "y": 5, "w": 34, "h": 45.333}, "nav": {"x": 26, "y": 63.6, "r": 8.2, "ok": 3.4}, "keys": [{"id": "softL", "x": 9.4, "y": 59.6, "w": 12.6, "h": 5.4}, {"id": "softR", "x": 42.6, "y": 59.6, "w": 12.6, "h": 5.4}, {"id": "send", "x": 9.4, "y": 67.2, "w": 12.6, "h": 6}, {"id": "end", "x": 42.6, "y": 67.2, "w": 12.6, "h": 6}, {"id": "clr", "x": 26, "y": 75.4, "w": 13.4, "h": 4.8}, {"id": "1", "x": 10.2, "y": 82.2, "w": 14.8, "h": 5.9}, {"id": "2", "x": 26, "y": 82.2, "w": 14.8, "h": 5.9}, {"id": "3", "x": 41.8, "y": 82.2, "w": 14.8, "h": 5.9}, {"id": "4", "x": 10.2, "y": 88.95, "w": 14.8, "h": 5.9}, {"id": "5", "x": 26, "y": 88.95, "w": 14.8, "h": 5.9}, {"id": "6", "x": 41.8, "y": 88.95, "w": 14.8, "h": 5.9}, {"id": "7", "x": 10.2, "y": 95.7, "w": 14.8, "h": 5.9}, {"id": "8", "x": 26, "y": 95.7, "w": 14.8, "h": 5.9}, {"id": "9", "x": 41.8, "y": 95.7, "w": 14.8, "h": 5.9}, {"id": "*", "x": 10.2, "y": 102.45, "w": 14.8, "h": 5.9}, {"id": "0", "x": 26, "y": 102.45, "w": 14.8, "h": 5.9}, {"id": "#", "x": 41.8, "y": 102.45, "w": 14.8, "h": 5.9}]};
const W = 240, H = 320;
const JO = { inbox: [], sent: [], drafts: [], contacts: [], calls: [], pics: [], notes: [], cal: [], alarms: [], ...(BENCH[FLIP] || {}) };
let cv, g, stack = [], ringing = null, raf = 0, imgs = {}, playing = null, root;

const img = (n) => { if (!imgs[n]) { const i = new Image(); i.onload = draw; if (n !== 'none') i.src = photo(n); imgs[n] = i; } return imgs[n]; };
const F = (px, w = 600) => `${w} ${px}px "Source Sans 3", sans-serif`;
const MF = PHONES[BENCH[FLIP]?.model] || {}, LK = { bar: '#7a1c2c', sel: '#c9536a', dark: '#2b0c13', soft: '#f3cdd4', ...MF.look };
const C = { bg: '#eef0f4', ink: '#15161a', dim: '#5a5d66', bar: LK.bar, sel: LK.sel, line: '#cfd2da' };

function wrap(t, w, font) {
  g.font = font; const out = [];
  for (const para of t.split('\n')) { let l = ''; for (const word of para.split(' ')) { const n = l ? l + ' ' + word : word; if (g.measureText(n).width > w && l) { out.push(l); l = word; } else l = n; } out.push(l); }
  return out;
}
const T = (s, x, y, font = F(15), c = C.ink, a = 'left') => { g.font = font; g.fillStyle = c; g.textAlign = a; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const box = (x, y, w, hh, c) => { g.fillStyle = c; g.fillRect(x, y, w, hh); };
const fit = (s, w, font) => { g.font = font; if (g.measureText(s).width <= w) return s; while (s && g.measureText(s + '\u2026').width > w) s = s.slice(0, -1); return s + '\u2026'; };

function status(light) {
  const c = light ? '#fff' : '#fff'; box(0, 0, W, 20, light ? 'rgba(0,0,0,.45)' : LK.dark);
  g.strokeStyle = c; g.lineWidth = 1.4; for (let i = 0; i < 4; i++) g.strokeRect(6 + i * 5, 13 - i * 2.5, 2.4, 2 + i * 2.5); g.beginPath(); g.moveTo(5, 4); g.lineTo(26, 17); g.stroke();
  T(now().time + (now().ap === 'AM' ? 'a' : 'p'), W / 2, 11, F(13), c, 'center'); if (JO.alarms.some((a) => S.alarms[a[0]])) { g.beginPath(); g.arc(188, 10, 4.4, 0, 7); g.moveTo(188, 7); g.lineTo(188, 10); g.lineTo(190, 11.5); g.stroke(); }
  g.strokeRect(206, 5.5, 24, 10); box(231, 8, 2.5, 5, c); { const n = level(FLIP), k = n > 75 ? 4 : n > 50 ? 3 : n > 25 ? 2 : n > 8 ? 1 : 0; for (let i = 0; i < k; i++) box(208 + i * 5, 7.5, 4, 6, n <= 20 ? '#ff6a5a' : c); }
}
function softs(l, r) { box(0, 296, W, 24, LK.dark); if (l === 'Bag') { box(0, 296, 46, 24, '#e3b53a'); T(l, 8, 309, F(15), '#241b04'); } else T(l || '', 8, 309, F(14), '#fff'); T(r || '', W - 8, 309, F(14), '#fff', 'right'); }
function title(t) { box(0, 20, W, 24, C.bar); T(t, 8, 32.5, F(15), '#fff'); }
const mark = (x, y) => { box(x, y, 11, 8, '#e3b53a'); box(x + 3, y - 3, 5, 3, '#e3b53a'); };

/* ---- screens ---- */
function idle() {
  return { draw() {
    const i = img(JO.wall || 'none'); box(0, 0, W, H, '#000'); if (i.complete && i.naturalWidth) g.drawImage(i, 74, 0, 180, 240, 0, 0, W, H);
    status(1); const n = now(); box(0, 36, W, 58, 'rgba(0,0,0,.42)'); T(n.time, W / 2, 58, F(36, 400), '#fff', 'center'); T(`${n.wd.slice(0, 3)}, ${n.mon} ${n.d}`, W / 2, 82, F(14), '#fff', 'center');
    T('No service', W / 2, 284, F(14), '#fff', 'center'); softs('Menu', 'Contacts');
  }, key(k) { if (k === 'softL' || k === 'ok') push(menu()); if (k === 'softR') openApp('Contacts'); if (k === 'send') openApp('Calls'); if (k === 'down') openApp('Contacts'); if (k === 'right') openApp('Messages'); } };
}
const APPS = [['Messages', () => folder()], ['Contacts', () => contacts()], ['Calls', () => calls()], ['Pictures', () => pictures()], ['Voice notes', () => voices()], ['Calendar', () => cal()], ['Alarms', () => alarms()], ['Games', () => games()], ['Settings', () => page('Settings', 'KESTREL K-340\nSoftware 2.04\n\nMemory\n1.1 MB free\n\nLife timer\n41 h 12 min\n\nBattery\nReplaced')]].map(([n, f]) => [n, () => { const v = f(); v.app = n; return v; }]);
const openApp = (n) => push(APPS.find((a) => a[0] === n)[1]());
function glyph(i, x, y, c) {
  g.save(); g.translate(x, y); g.strokeStyle = g.fillStyle = c; g.lineWidth = 2.2; g.lineJoin = 'round'; g.beginPath();
  [() => { g.rect(-14, -9, 28, 19); g.moveTo(-14, -9); g.lineTo(0, 3); g.lineTo(14, -9); }, () => { g.arc(0, -5, 6, 0, 7); g.moveTo(-12, 12); g.arc(0, 13, 12, Math.PI, 0); }, () => { g.lineWidth = 6; g.arc(0, -8, 14, Math.PI * .2, Math.PI * .8); }, () => { g.rect(-14, -8, 28, 18); g.moveTo(6, 1); g.arc(0, 1, 6, 0, 7); g.rect(-5, -12, 10, 4); }, () => { [4, 9, 14, 7, 12, 5].forEach((v, j) => { g.moveTo(-13 + j * 5.2, -v); g.lineTo(-13 + j * 5.2, v); }); }, () => { g.rect(-12, -9, 24, 20); g.moveTo(-12, -3); g.lineTo(12, -3); g.moveTo(-6, -13); g.lineTo(-6, -6); g.moveTo(6, -13); g.lineTo(6, -6); }, () => { g.arc(0, 1, 11, 0, 7); g.moveTo(0, -5); g.lineTo(0, 1); g.lineTo(5, 4); g.moveTo(-12, -8); g.lineTo(-7, -13); g.moveTo(12, -8); g.lineTo(7, -13); }, () => { g.rect(-14, -8, 28, 17); g.moveTo(-9, 0); g.lineTo(-3, 0); g.moveTo(-6, -3); g.lineTo(-6, 3); g.moveTo(6, -2); g.lineTo(6.1, -2); g.moveTo(9, 3); g.lineTo(9.1, 3); }, () => { g.arc(0, 0, 5, 0, 7); for (let a = 0; a < 8; a++) { const q = a * Math.PI / 4; g.moveTo(Math.cos(q) * 9, Math.sin(q) * 9); g.lineTo(Math.cos(q) * 13, Math.sin(q) * 13); } }][i]();
  g.stroke(); g.restore();
}
function menu() { let s = 0; return { draw() { box(0, 0, W, H, C.bg); status(); title(APPS[s][0]); for (let i = 0; i < 9; i++) { const x = (i % 3) * 80, y = 50 + Math.floor(i / 3) * 80; if (i === s) box(x + 5, y + 3, 70, 72, C.sel); glyph(i, x + 40, y + 39, i === s ? '#fff' : LK.bar); } softs('Select', 'Back'); },
  key(k) { const o = s; if (k === 'left') s = (s + 8) % 9; if (k === 'right') s = (s + 1) % 9; if (k === 'up') s = (s + 6) % 9; if (k === 'down') s = (s + 3) % 9; if (/^[1-9]$/.test(k)) { s = k - 1; return push(APPS[s][1]()); } if (k === 'ok' || k === 'softL') return push(APPS[s][1]()); if (o !== s) draw(); } }; }

function list(name, rows, { left = 'Open', two = true, empty = 'Empty' } = {}) {
  let s = 0, top = 0; const rh = two ? 42 : 30, vis = Math.floor(252 / rh);
  return { get item() { return rows[s]?.id; }, draw() {
    box(0, 0, W, H, C.bg); status(); title(name); T(rows.length ? `${s + 1}/${rows.length}` : '', W - 8, 32.5, F(13), LK.soft, 'right');
    if (!rows.length) T(empty, W / 2, 160, F(15), C.dim, 'center'); if (s < top) top = s; if (s >= top + vis) top = s - vis + 1;
    rows.slice(top, top + vis).forEach((r, j) => { const y = 44 + j * rh, on = top + j === s; if (on) box(0, y, W, rh, C.sel); else box(0, y + rh - 1, W, 1, C.line); const c = on ? '#fff' : C.ink; const dx = r.pic ? 58 : 8;
      if (r.pic) { const i = img(r.pic); if (i.naturalWidth) { g.drawImage(i, 6, y + 3, 48, 36); if (r.dark) box(6, y + 3, 48, 36, 'rgba(0,0,0,.93)'); } }
      T(fit(r.t, W - dx - (r.r ? 58 : 14), F(15)), dx, y + (two ? 13 : 15), F(15), c); if (r.r) T(r.r, W - 8, y + (two ? 13 : 15), F(12), on ? '#fff' : C.dim, 'right'); if (two && r.s != null) T(fit(r.s, W - dx - 22, F(14, 400)), dx, y + 30, F(14, 400), on ? '#fff' : C.dim); if (r.id && isBagged(r.id)) mark(W - 20, y + rh - 14); });
    softs(rows.length ? left : '', 'Back');
  }, key(k) { if (!rows.length) return; if (k === 'up') s = (s + rows.length - 1) % rows.length; if (k === 'down') s = (s + 1) % rows.length; if (k === 'ok' || k === 'softL') return rows[s].go?.(); draw(); } };
}
function page(name, body, { id, head, right } = {}) {
  let y = 0, max = 0; return { item: id, draw() {
    box(0, 0, W, H, C.bg); const ls = wrap(body, W - 18, F(17, 400)); let o = 54 - y; if (head) { box(0, 44 - y, W, head.length * 18 + 8, '#dde0e8'); head.forEach((x, i) => T(x, 8, 57 + i * 18 - y, F(13), C.dim)); o += head.length * 18 + 8; }
    ls.forEach((l, i) => T(l, 9, o + 10 + i * 21, F(17, 400))); max = Math.max(0, o + y + ls.length * 21 + 12 - 296); if (max) { box(W - 4, 44, 4, 252, C.line); box(W - 4, 44 + (252 - 60) * (y / max || 0), 4, 60, C.sel); }
    status(); title(name); if (id && isBagged(id)) mark(W - 22, 29); softs(id ? (isBagged(id) ? 'Take out' : 'Bag') : '', 'Back');
  }, key(k) { if (k === 'softL' && id) return doBag(); if (k === 'down') y = Math.min(max, y + 42); if (k === 'up') y = Math.max(0, y - 42); if (k === 'left' && right?.prev) return right.prev(); if (k === 'right' && right?.next) return right.next(); draw(); } };
}
const stamp = (t) => { const w = when(t); return `${w.short} ${w.time}${w.ap[0].toLowerCase()}`; };
const who = (k) => ({ mama: 'MAMA', pryce: 'Mr Pryce', ruth: 'Ms Amberley', frank: 'Frank V', martin: 'Martin S', curtis: 'Curtis', kelsey: 'Kelsey' }[k] || nameOf(k) || '(no number)');
function box3(name, arr, pre, lab) {
  const open = (i, rep) => { const [t, p, x] = arr[i]; const v = page(name, x, { id: `${FLIP}.${pre}.${i}`, head: [`${lab} ${who(p)}`, stamp(t)], right: { prev: i ? () => open(i - 1, 1) : null, next: i < arr.length - 1 ? () => open(i + 1, 1) : null } }); if (rep) stack.pop(); push(v); if (pre === 'dr') emit('flag', 'drafts'); };
  return list(name, arr.map(([t, p, x], i) => ({ id: `${FLIP}.${pre}.${i}`, t: who(p), r: when(t).short, s: x, go: () => open(i) })));
}
const folder = () => list('Messages', [['Inbox', JO.inbox, 'in', 'From'], ['Sent', JO.sent, 'out', 'To'], ['Drafts', JO.drafts, 'dr', 'To']].map(([n, a, p, l]) => ({ t: `${n} (${a.length})`, go: () => push(box3(n, a, p, l)) })), { two: false });
const contacts = () => list('Contacts', JO.contacts.map(([n, d]) => ({ t: n, s: `(509) 555-${d}`, go: () => push(page(n, `(509) 555-${d}\n\nNo service.\nCan not place call.`)) })));
const calls = () => list('Calls', JO.calls.map(([t, d, n, x]) => ({ t: (d === 'in' ? '\u2193 ' : '\u2191 ') + n, r: when(t).short, s: `${when(t).time} ${when(t).ap}  ${x}` })), { left: '' });
const cal = () => list('Calendar', JO.cal.map(([t, x], i) => ({ id: `${FLIP}.cal.${i}`, t: x, s: `${when(t).wd}, ${when(t).short}`, go: () => doBag() })), { left: 'Bag' });
const alarms = () => { const rows = () => JO.alarms.map(([id, t, x]) => ({ t: `${t}   ${S.alarms[id] ? 'ON' : 'off'}`, s: x, go: () => { S.alarms[id] = S.alarms[id] ? 0 : 1; save(); stack.pop(); push(alarms()); } })); return list('Alarms', rows(), { left: 'On/Off' }); };
const pictures = () => list('Pictures', JO.pics.map(([p, t, n, x = {}], i) => ({ id: `p.${p}`, pic: p, dark: x.dark, t: n, r: when(t).short, s: x.cap || `${when(t).time} ${when(t).ap}`, go: () => push(picture(i)) })));
function picture(i0) {
  let i = i0, b = 0; const px = document.createElement('canvas'); px.width = 240; px.height = 180; const q = px.getContext('2d', { willReadFrequently: true });
  return { get pic() { return JO.pics[i][0]; }, get item() { return `p.${JO.pics[i][0]}`; }, get bright() { return b; }, draw() {
    const [p, t, n, x = {}] = JO.pics[i], m = img(p); if (this.sn !== p) { this.sn = p; emit('seen', 'p.' + p); } box(0, 0, W, H, '#000'); status(1);
    if (m.naturalWidth) { q.drawImage(m, 0, 0, 240, 180); const gain = (x.dark ? 0.045 : 1) * 2 ** (b * (x.dark ? 0.9 : 0.35)); if (gain !== 1) { const d = q.getImageData(0, 0, 240, 180), a = d.data; for (let k = 0; k < a.length; k += 4) { const nz = x.dark ? (Math.random() - 0.5) * b * 5 : 0; a[k] = a[k] * gain + nz; a[k + 1] = a[k + 1] * gain + nz; a[k + 2] = a[k + 2] * gain + nz * 1.4; } q.putImageData(d, 0, 0); } g.drawImage(px, 0, 44); }
    T(n + '.JPG', 8, 238, F(14), '#fff'); T(stamp(t), 8, 256, F(13, 400), '#b9bcc6'); T('Bright', W - 96, 247, F(13), '#fff', 'right'); for (let k = 0; k < 6; k++) box(W - 88 + k * 14, 252 - k * 2.5, 10, 3 + k * 2.5, k < b ? '#e8b7c0' : '#3a3c44');
    if (isBagged(this.item)) mark(W - 20, 29); T('\u25C4 \u25BA light    \u25B2 \u25BC next', W / 2, 282, F(12, 400), '#8d909b', 'center'); softs(isBagged(this.item) ? 'Take out' : 'Bag', 'Back');
  }, key(k) { if (k === 'softL') return doBag(); if (k === 'left') b = Math.max(0, b - 1); if (k === 'right') { b = Math.min(6, b + 1); if (JO.pics[i][3]?.dark && b === 5 && !S.flags.dark) { S.flags.dark = 1; save(); emit('flag', 'dark'); } } if (k === 'up') { i = (i + JO.pics.length - 1) % JO.pics.length; b = 0; } if (k === 'down') { i = (i + 1) % JO.pics.length; b = 0; } draw(); } };
}
const voices = () => list('Voice notes', JO.notes.map(([id, t, n, len], i) => ({ id, t: n + '.AMR', r: `0:${String(len).padStart(2, '0')}`, s: stamp(t), go: () => push(voice(i)) })));
function voice(i) {
  const [id, t, n, len, kind, caps] = JO.notes[i]; let t0 = 0;
  const stop = () => { playing = null; snd.stopRec(); t0 = 0; };
  const start = () => { t0 = performance.now(); snd.play(kind, len); playing = () => { if ((performance.now() - t0) / 1000 > len) { stop(); if (i === 0) emit('flag', 'voice'); } }; };
  return { item: id, leave: stop, draw() { box(0, 0, W, H, C.bg); status(); title(n + '.AMR'); const p = t0 ? Math.min(len, (performance.now() - t0) / 1000) : 0; T(stamp(t), W / 2, 62, F(13), C.dim, 'center');
    for (let k = 0; k < 44; k++) { const a = Math.abs(Math.sin(k * 1.7) * Math.cos(k * 0.6 + i)) * 26 + 3; box(10 + k * 5, 110 - a / 2, 3, a, k / 44 < p / len ? C.sel : '#b8bcc8'); }
    T(`0:${String(Math.floor(p)).padStart(2, '0')} / 0:${String(len).padStart(2, '0')}`, W / 2, 146, F(20, 400), C.ink, 'center'); if (OPT.captions && t0) { const c = caps.filter((x) => x[0] <= p).slice(-3); c.forEach((x, j) => wrap(x[1], 220, F(15, 400)).forEach((l, q) => T(l, W / 2, 186 + j * 34 + q * 17, F(15, 400), j === c.length - 1 ? C.ink : C.dim, 'center'))); }
    if (isBagged(id)) mark(W - 22, 29); softs(t0 ? 'Stop' : 'Play', 'Back'); },
  key(k) { if (k === 'ok' || k === 'softL') { t0 ? stop() : start(); tick(); } draw(); } };
}
/* Worm, the game every phone had */
const PLAY1 = JO.play === 'paddle' ? 'paddle' : 'worm', scores = () => rows(PLAY1, FLIP, JO.game || [], 'GUEST', S.hi?.[FLIP]).map(([n, s, k]) => [k === 'gone' ? '\u2592\u2592\u2592' : n, s]);
const GN = JO.play === 'paddle' ? 'Paddle' : 'Worm';
const games = () => list('Games', [{ t: GN, s: 'Play', go: () => { played(GN.toLowerCase()); setTimeout(() => sweep(PLAY1, FLIP, cv), 700); push(GN === 'Worm' ? worm() : paddle()); } }, { t: 'High scores', s: GN, go: () => push(page('High scores', scores().map(([n, s], i) => `${i + 1}.  ${n}   ${s}`).join('\n') || 'Nobody yet.')) }], { left: 'OK' });
function worm() {
  const N = 20, M = 20, C1 = 12, oy = 50; let w, d, nx, f, sc, dead, id; /* turns wait in line, so two quick ones both count */ const put = () => { do f = [Math.floor(Math.random() * N), Math.floor(Math.random() * M)]; while (w.some((p) => p[0] === f[0] && p[1] === f[1])); };
  const reset = () => { w = [[6, 10], [5, 10], [4, 10], [3, 10]]; d = [1, 0]; nx = []; sc = 0; dead = 0; put(); clearInterval(id); id = setInterval(step, 150); };
  const step = () => { if (!cv?.isConnected || cur() !== me) return; d = nx.shift() || d; const q = [w[0][0] + d[0], w[0][1] + d[1]]; if (q[0] < 0 || q[1] < 0 || q[0] >= N || q[1] >= M || w.some((p) => p[0] === q[0] && p[1] === q[1])) { dead = 1; clearInterval(id); snd.bad(); if (sc > (S.hi?.[FLIP] || 0)) { const b = S.hi?.[FLIP] || 0; (S.hi ||= {})[FLIP] = sc; save(); emit('score', [FLIP, sc, b]); beat(PLAY1, FLIP, sc, cv); } return draw(); } w.unshift(q); if (q[0] === f[0] && q[1] === f[1]) { sc += 9; snd.click(2); put(); } else w.pop(); draw(); };
  const me = { leave: () => clearInterval(id), draw() { box(0, 0, W, H, '#a9b98a'); status(); T(`Worm   ${sc}`, 8, 36, F(14), '#26301a'); T(`Best ${scores()[0]?.[1] || 0}`, W - 8, 36, F(14), '#26301a', 'right'); g.strokeStyle = '#26301a'; g.lineWidth = 2; g.strokeRect(1, oy - 2, 238, M * C1 + 4); w.forEach(([x, y]) => box(x * C1 + 1, oy + y * C1 + 1, C1 - 2, C1 - 2, '#26301a')); box(f[0] * C1 + 3, oy + f[1] * C1 + 3, C1 - 6, C1 - 6, '#26301a'); if (dead) { box(36, 130, 168, 62, '#26301a'); T('GAME OVER', W / 2, 150, F(17), '#cfdcb4', 'center'); T('OK to play again', W / 2, 174, F(14, 400), '#cfdcb4', 'center'); } softs(dead ? 'Again' : '', 'Back'); },
    key(k) { const m = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0], 2: [0, -1], 8: [0, 1], 4: [-1, 0], 6: [1, 0] }[k]; if (dead) { if (k === 'ok' || k === 'softL') { reset(); draw(); } return; } const l = nx.at(-1) || d; /* across, never straight back or the same way again */ if (m && nx.length < 2 && !!m[0] !== !!l[0]) nx.push(m); } };
  reset(); return me;
}
/* Paddle: a ball, a bat and a wall. Hold left or right */
function paddle() {
  const X0 = 4, X1 = W - 4, Y0 = 46, YB = 284, BW = 44; let x, d, b, L, sc, st, lives, id, lvl; const wall = () => { L = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) L.push([X0 + 2 + c * 28.6, Y0 + 14 + r * 12, r]); };
  const serve = () => { b = [x + BW / 2, YB - 8, 1.7 + Math.random() * .7, -2.5 - lvl * .25]; st = 'hold'; };
  const reset = () => { x = W / 2 - BW / 2; d = 0; sc = 0; lives = 3; lvl = 0; wall(); serve(); };
  const over = () => { st = 'dead'; snd.bad(); const b0 = S.hi?.[FLIP] || 0; if (sc > b0) { (S.hi ||= {})[FLIP] = sc; save(); emit('score', [FLIP, sc, b0]); beat(PLAY1, FLIP, sc, cv); } };
  const step = () => {
    if (!cv?.isConnected || cur() !== me) return; x = Math.max(X0, Math.min(X1 - BW, x + d * 4.4)); if (st === 'hold') { b[0] = x + BW / 2; if (d) draw(); return; } if (st !== 'on') return;
    b[0] += b[2]; b[1] += b[3]; if (b[0] < X0 + 3 || b[0] > X1 - 3) { b[2] *= -1; b[0] = Math.max(X0 + 3, Math.min(X1 - 3, b[0])); snd.click(1.4); } if (b[1] < Y0 + 3) { b[3] = Math.abs(b[3]); snd.click(1.4); }
    if (b[3] > 0 && b[1] > YB - 5 && b[1] < YB + 5 && b[0] > x - 3 && b[0] < x + BW + 3) { b[3] = -Math.abs(b[3]); b[2] = (b[0] - x - BW / 2) / (BW / 2) * 3 + .15; snd.click(1.1); }
    const i = L.findIndex(([a, c]) => b[0] > a - 2 && b[0] < a + 27 && b[1] > c - 2 && b[1] < c + 11); if (i >= 0) { L.splice(i, 1); b[3] *= -1; sc += 5; snd.click(2); if (!L.length) { lvl++; wall(); serve(); } }
    if (b[1] > YB + 12) { snd.bad(); if (--lives) serve(); else over(); } draw();
  };
  const me = { leave: () => clearInterval(id), up: () => { d = 0; }, draw() {
    box(0, 0, W, H, '#11152b'); status(1); T(`Paddle  ${sc}`, 8, 36, F(14), '#dfe5ff'); T('\u25CF'.repeat(Math.max(0, lives)), W - 8, 36, F(12), '#ffb347', 'right'); g.strokeStyle = '#3b4575'; g.lineWidth = 1; g.strokeRect(X0 - .5, Y0 - .5, X1 - X0 + 1, YB + 10 - Y0); for (const [a, c, r] of L) box(a, c, 26, 9, ['#e4576b', '#f0964a', '#e8cf57', '#63b76c', '#5790d8'][r]); box(x, YB, BW, 5, '#dfe5ff'); g.fillStyle = '#fff'; g.beginPath(); g.arc(b[0], b[1], 3.4, 0, 7); g.fill();
    if (st === 'hold') T('OK to serve', W / 2, 190, F(15), '#dfe5ff', 'center'); if (st === 'dead') { box(36, 150, 168, 62, '#dfe5ff'); T('GAME OVER', W / 2, 170, F(17), '#11152b', 'center'); T('OK to play again', W / 2, 194, F(14, 400), '#11152b', 'center'); } softs(st === 'dead' ? 'Again' : st === 'hold' ? 'Serve' : '', 'Back'); },
    key(k) { if (k === 'left' || k === '4') d = -1; else if (k === 'right' || k === '6') d = 1; else if (k === 'ok' || k === 'softL' || k === 'up') { if (st === 'dead') reset(); else if (st === 'hold') st = 'on'; } draw(); } };
  reset(); id = setInterval(step, 24); return me;
}
function ringScreen() { const a = JO.alarms.find((x) => x[0] === ringing); return { draw() { const fl = Math.floor(performance.now() / 350) % 2; box(0, 0, W, H, fl && !OPT.calm ? '#c9536a' : '#7a1c2c'); status(); T(a[1], W / 2, 120, F(44, 400), '#fff', 'center'); T(a[2], W / 2, 168, F(24), '#fff', 'center'); T('\u2665', W / 2, 206, F(26), '#fff', 'center'); softs('Off', 'Snooze'); }, key(k) { if (['softL', 'softR', 'end', 'ok', 'clr'].includes(k)) emit('hush'); } }; }

/* ---- machine ---- */
const cur = () => (ringing ? ringScreen() : stack[stack.length - 1]);
function push(s) { stack.push(s); if (s.app) emit('app', [FLIP, s.app, APPS.map((a) => a[0])]); draw(); }
function back() { if (stack.length > 1) { stack.pop().leave?.(); draw(); } }
function home() { while (stack.length > 1) stack.pop().leave?.(); draw(); }
function draw() { if (!g || !cv.isConnected) return; if (!stack.length) stack.push(idle()); cur().draw(); const p = !ringing && cur().pic; gb.hidden = !p || !canRead(p); }
function tick() { cancelAnimationFrame(raf); const f = () => { if (!cv?.isConnected) return; if (playing) playing(); if (playing || ringing) { draw(); raf = requestAnimationFrame(f); } }; f(); }
export function press(k) { snd.key(); if (ringing) return cur().key(k); if (k === 'end') return home(); if (k === 'clr' || (k === 'softR' && stack.length > 1)) return back(); cur()?.key(k); }
export function doBag() { const id = cur()?.item; if (id) { emit('dobag', id); draw(); } }
export const ring = (id) => { ringing = id; if (id) tick(); draw(); };
export const phoneBack = () => { if (stack.length < 2) return false; back(); return true; };
export { phoneBack as back };
/* put down, it stays on the screen it was on. A game does not wait */
export const leave = () => { playing = null; snd.stopRec(); const c = stack.at(-1); c?.leave?.(); if (c?.leave && !c.item) stack.pop(); };
export const item = () => (ringing ? null : cur()?.item);
on('bag', () => draw()); on('minute', () => draw());

const gb = glass(() => { const p = cur()?.pic; if (p) readPhoto(p); }); gb.hidden = true;
const LABEL = { softL: 'Left soft key', softR: 'Right soft key', send: 'Call', end: 'End', clr: 'Clear', up: 'Up', down: 'Down', left: 'Left', right: 'Right', ok: 'OK' };
export function build() {
  cv = h('canvas', { width: W, height: H, role: 'img', 'aria-label': 'Flip phone screen' }); g = cv.getContext('2d');
  const pc = (v, t) => `${(v / t) * 100}%`; const at = (x, y, w, hh) => `left:${pc(x - w / 2, L.w)};top:${pc(y - hh / 2, L.h)};width:${pc(w, L.w)};height:${pc(hh, L.h)}`;
  const mk = (id, x, y, w, hh, cls = '') => { const b = h('button.k' + cls, { style: at(x, y, w, hh), 'aria-label': LABEL[id] || id, 'data-k': id }); let tm = 0, held = 0;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); b.classList.add('dn'); snd.hap(8); if (id === 'ok' && !ringing) { held = 0; tm = setTimeout(() => { held = 1; doBag(); }, 430); } else { press(id); if (id === 'up' || id === 'down') { tm = setTimeout(function rep() { press(id); tm = setTimeout(rep, 110); }, 420); } } });
    const up = (e) => { if (!b.classList.contains('dn')) return; b.classList.remove('dn'); clearTimeout(tm); if (!ringing) cur()?.up?.(id); if (id === 'ok' && !ringing && !held && e.type === 'pointerup') press('ok'); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('click', (e) => { if (e.detail === 0) press(id); }); return b; };
  const n = L.nav, scr = h('div.lcd', { style: `left:${pc(L.screen.x, L.w)};top:${pc(L.screen.y, L.h)};width:${pc(L.screen.w, L.w)};height:${pc(L.screen.h, L.h)}` }, cv);
  let tm; scr.addEventListener('pointerdown', () => { tm = setTimeout(() => { tm = 0; doBag(); }, 430); }); scr.addEventListener('pointerup', () => { if (tm) { clearTimeout(tm); emit('poke'); } });
  root = h('div.flip', { style: `--ar:${L.w / L.h}` }, h('img', { src: (MF.dir || 'phones/kestrel/') + (MF.open || 'open.webp'), alt: '', draggable: 'false' }), scr, gb,
    mk('up', n.x, n.y - 6.6, 11, 6.2, '.r'), mk('down', n.x, n.y + 6.6, 11, 6.2, '.r'), mk('left', n.x - 6.6, n.y, 6, 9, '.r'), mk('right', n.x + 6.6, n.y, 6, 9, '.r'), mk('ok', n.x, n.y, 7.4, 7.4, '.r'), L.keys.map((k) => mk(k.id, k.x, k.y, k.w + 0.8, k.h + 0.8)));
  setTimeout(draw); Promise.all([400, 600].map((w) => document.fonts?.load(F(16, w)))).then(draw); return root;
}
addEventListener('keyup', () => { if (!ringing) stack.at(-1)?.up?.(); });
const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'ok', Backspace: 'clr', Escape: 'end', '[': 'softL', ']': 'softR' };
export function keyboard(e) { if (e.key === 'b') return doBag(); const k = KEYS[e.key] || (/^[0-9*#]$/.test(e.key) ? e.key : null); if (!k) return; e.preventDefault(); const b = root.querySelector(`[data-k="${k}"]`); b?.classList.add('dn'); setTimeout(() => b?.classList.remove('dn'), 90); press(k); }
