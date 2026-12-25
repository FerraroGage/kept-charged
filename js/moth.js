// Moth, the game on your own phone. The light keeps you alive and everything worth having is in the dark.
import { rows, sweep, score as beat } from './stubs.js';
import { line } from './games.js';
import { S, OPT, save, h, emit } from './state.js';
import * as snd from './sound.js';

const W = 300, H = 460, TICK = 1 / 120, R = Math.random, TAU = Math.PI * 2, FONT = 'Barlow Condensed, sans-serif';
const EDGE = { l: 13, r: W - 13, t: 34, b: H - 26 }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function moth({ D, dev, app }) {
  const K = clamp(Math.ceil(devicePixelRatio || 2), 2, 3), cv = h('canvas', { width: W * K, height: H * K, 'aria-label': 'Moth, a game. Drag to fly. Stay near the light.' }), g = cv.getContext('2d'), board = h('ol.mb'), wrap = h('div.mg', null, cv, board); g.scale(K, K);
  const mine = dev === 'me' ? 'you' : 'guest', best = () => S.hi?.[dev] || 0, table = () => board.replaceChildren(...line(rows('moth', dev, D.game || [], mine, best()), 6)); setTimeout(() => sweep('moth', dev, wrap.closest('.app')), 900);
  const grass = Array.from({ length: 46 }, (_, i) => [i * 6.7 + R() * 5, 14 + R() * 34, R() * 14 - 7]);
  /* ready, on, held (you looked away), dead */
  let state = 'ready', T, m, lamp, warm, score, lv, motes, bats, bits, aim, nextBat, safe, shake = 0, pop = 0, flap = 0, diedAt = 0, raf = 0, last = 0, left = 0, look = 0;

  const mote = () => {
    let x, y, n = 0; do { x = 22 + R() * (W - 44); y = 66 + R() * (H - 136); } while (++n < 20 && (Math.hypot(x - lamp.x, y - lamp.y) < lamp.r * .95 || Math.hypot(x - m.x, y - m.y) < 60 || motes.some((q) => Math.hypot(x - q.x, y - q.y) < 34)));
    motes.push({ x, y, t: 0, life: 8 + R() * 2.5, big: R() < .1, p: R() * 7 });
  };
  const reset = () => { T = score = lv = safe = 0; warm = 1; lamp = { x: W / 2, y: 156, r: 112, a: 0, b: 0 }; m = { x: W / 2 + 46, y: 218, vx: 0, vy: 0, a: -.5 }; aim = { x: m.x, y: m.y }; motes = []; bats = []; bits = []; nextBat = 9; for (let i = 0; i < 4; i++) mote(); }; reset();
  const puff = (x, y, c, n = 7, v = 60) => { for (let i = 0; i < n; i++) { const a = R() * TAU, k = v * R(); bits.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k, t: .6, c }); } };

  /* ---- what happens. Always in the same small steps, so it plays the same on a fast screen and a slow one ---- */
  function tick() {
    const dt = TICK; T += dt; shake = Math.max(0, shake - dt * 24); pop = Math.max(0, pop - dt * 4); safe = Math.max(0, safe - dt);
    for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 40 * dt; b.t -= dt; } if (bits.length) bits = bits.filter((b) => b.t > 0); if (state !== 'on') return;
    /* the lamp swings wider and burns lower the longer you last. It gets there gradually */
    lv += (Math.min(1, score / 40) - lv) * dt * .8; lamp.a += (.55 + lv * .5) * dt; lamp.b += (.9 + lv * .4) * dt; lamp.x = W / 2 + Math.sin(lamp.a) * (26 + lv * 66); lamp.y = 150 + Math.cos(lamp.b) * (6 + lv * 20); lamp.r = 112 - lv * 44;
    const k = Math.min(1, dt * 15); m.vx += ((aim.x - m.x) * 11 - m.vx) * k; m.vy += ((aim.y - m.y) * 11 - m.vy) * k; const v = Math.hypot(m.vx, m.vy); if (v > 360) { m.vx *= 360 / v; m.vy *= 360 / v; }
    m.x = clamp(m.x + (m.vx + Math.sin(T * 9) * 16) * dt, EDGE.l, EDGE.r); m.y = clamp(m.y + (m.vy + Math.cos(T * 11) * 16) * dt, EDGE.t, EDGE.b); flap += dt * (19 + Math.min(1, v / 240) * 17);
    if (v > 16) { const d = Math.atan2(m.vy, m.vx) - m.a; m.a += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 11); }
    const dx = m.x - lamp.x, dy = m.y - lamp.y, far = Math.hypot(dx, dy); warm = Math.min(1, warm + (far < lamp.r ? .62 : -(.21 + lv * .13)) * dt);
    /* the bulb burns once, throws you clear, and gives you a moment */
    if (far < 14 && !safe) { const q = far || 1, ux = far ? dx / q : 0, uy = far ? dy / q : 1; warm -= .22; safe = .55; m.vx = ux * 340; m.vy = uy * 340; aim = { x: clamp(lamp.x + ux * 52, EDGE.l, EDGE.r), y: clamp(lamp.y + uy * 52, EDGE.t, EDGE.b) }; snd.bulb(); snd.hap(30); puff(m.x, m.y, '#ffd36b', 9); shake = 5; }
    for (const q of motes) { q.t += dt; if (Math.hypot(q.x - m.x, q.y - m.y) < (q.big ? 20 : 17)) { q.got = 1; score += q.big ? 3 : 1; pop = 1; snd.mote(q.big ? 1.5 : 1 + Math.min(.4, score / 100)); snd.hap(7); puff(q.x, q.y, q.big ? '#ffd36b' : '#a9d6ff'); } } motes = motes.filter((q) => !q.got && q.t < q.life); while (motes.length < 4) mote();
    nextBat -= dt; if (nextBat < 0 && score > 4) { nextBat = 5.6 - lv * 2.8 + R() * 2; const s = R() < .5 ? 1 : -1; bats.push({ x: s > 0 ? -30 : W + 30, y: clamp(m.y + (R() - .5) * 60, 74, H - 90), vx: s * (190 + lv * 110), t: -.95, w: R() * 7 }); }
    for (const b of bats) { const was = b.t; b.t += dt; if (b.t < 0) continue; if (was < 0) snd.bat(); b.x += b.vx * dt; b.y += Math.sin(b.t * 5 + b.w) * 90 * dt; if (!b.hit && Math.hypot(b.x - m.x, (b.y - m.y) * 1.3) < 20) { b.hit = 1; warm -= .4; safe = .55; shake = 9; snd.smack(); snd.hap([40, 30, 40]); puff(m.x, m.y, '#d9cbb0', 12, 80); m.vx += b.vx * .7; } } if (bats.length) bats = bats.filter((b) => b.x > -60 && b.x < W + 60);
    if (warm <= 0) die();
  }
  /* texts wait until you are done */
  const to = (v) => { state = v; document.body.classList.toggle('midgame', v === 'on'); };
  const bank = () => { const b0 = best(); if (score <= b0) return 0; (S.hi ||= {})[dev] = score; save(); emit('score', [dev, score, b0]); return 1; };
  const die = () => { to('dead'); warm = 0; diedAt = performance.now(); snd.fell(); snd.hap(60); puff(m.x, m.y, '#d9cbb0', 18, 90); shake = 8; if (bank()) beat('moth', dev, score, wrap.closest('.app')); table(); };
  /* looking away stops it where it is */
  const hold = () => { if (state !== 'on') return; to('held'); fingers.clear(); lead = null; bank(); paint(); };
  const seen = () => { const r = cv.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (t === cv || wrap.contains(t)); };
  const run = () => { cancelAnimationFrame(raf); last = performance.now(); left = 0; raf = requestAnimationFrame(frame); };
  function frame(n) {
    raf = 0; if (!cv.isConnected || document.hidden) return hold(); if (state === 'on' && n > look) { look = n + 250; if (!seen()) return hold(); }
    left += Math.min(.1, Math.max(0, (n - last) / 1000)); last = n; while (left >= TICK) { left -= TICK; tick(); }
    paint(); if (state === 'on' || (state === 'dead' && (bits.length || shake > 0))) raf = requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) hold(); });

  /* ---- what it looks like ---- */
  const wings = (x, y, a, s, dull) => {
    const beat1 = Math.sin(flap), up = .62 + .38 * (beat1 * .5 + .5); g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    for (const q of [-1, 1]) {
      g.save(); g.scale(1, q * up); g.fillStyle = dull ? '#77706a' : '#a58c66'; g.beginPath(); g.moveTo(-1, 1.5); g.bezierCurveTo(-3, 9, -9, 15, -14, 12.5); g.bezierCurveTo(-17, 9, -12, 3, -3, 1); g.fill();
      g.fillStyle = dull ? '#979089' : '#dccbaa'; g.beginPath(); g.moveTo(5, 1.5); g.bezierCurveTo(9, 7, 8, 18, 3, 21); g.bezierCurveTo(-3, 21, -8, 13, -3, 2); g.fill();
      g.strokeStyle = 'rgba(70,48,28,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(6.4, 9); g.quadraticCurveTo(1, 9.5, -4.6, 8); g.moveTo(6.2, 15.5); g.quadraticCurveTo(1, 16.5, -3.4, 15); g.stroke(); g.fillStyle = 'rgba(48,32,20,.8)'; g.beginPath(); g.arc(1.8, 12.4, 1.7, 0, 7); g.fill(); g.restore();
    }
    g.fillStyle = dull ? '#5e5852' : '#6e573c'; g.beginPath(); g.ellipse(-3, 0, 8.5, 2.7, 0, 0, 7); g.fill(); g.fillStyle = dull ? '#8b857e' : '#c9b48d'; g.beginPath(); g.ellipse(3.6, 0, 3.9, 3.3, 0, 0, 7); g.fill();
    g.strokeStyle = dull ? '#8b857e' : '#b79d74'; g.lineWidth = .9; g.beginPath(); g.moveTo(7, -1.2); g.quadraticCurveTo(12, -3, 14, -7.5); g.moveTo(7, 1.2); g.quadraticCurveTo(12, 3, 14, 7.5); g.stroke(); g.restore();
  };
  const bat = (b) => { const f = Math.sin(b.t * 17); g.save(); g.translate(b.x, b.y); g.scale(b.vx < 0 ? -1 : 1, 1); g.fillStyle = '#020306'; g.strokeStyle = 'rgba(120,128,150,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(-10, -12 * f - 5, -27, -5 * f); g.quadraticCurveTo(-19, 0, -16, 5); g.quadraticCurveTo(-10, 0, -5, 6); g.quadraticCurveTo(0, 9, 5, 6); g.quadraticCurveTo(10, 0, 16, 5); g.quadraticCurveTo(19, 0, 27, -5 * f); g.quadraticCurveTo(10, -12 * f - 5, 0, -4); g.fill(); g.stroke(); g.fillStyle = '#c8321f'; g.fillRect(4, -3, 1.6, 1.6); g.fillRect(8, -3, 1.6, 1.6); g.restore(); };
  const say = (a, b, y) => { g.fillStyle = '#f3efe4'; g.textAlign = 'center'; g.font = `600 21px ${FONT}`; g.fillText(a, W / 2, y); g.font = `500 17px ${FONT}`; g.fillStyle = '#b9b4a6'; b.forEach((t, i) => g.fillText(t, W / 2, y + 25 + i * 21)); };
  function paint() {
    const j = OPT.calm ? 0 : shake; g.save(); if (j > 0) g.translate((R() - .5) * j, (R() - .5) * j); g.fillStyle = '#0a0e14'; g.fillRect(-9, -9, W + 18, H + 18);
    /* it gutters when you are nearly out */
    const low = state === 'on' && !OPT.calm ? Math.max(0, .45 - warm) : 0, fl = 1 - low * (.5 + .3 * Math.sin(T * 13) + .2 * Math.sin(T * 31)), L = g.createRadialGradient(lamp.x, lamp.y, 4, lamp.x, lamp.y, lamp.r * 1.25);
    L.addColorStop(0, `rgba(255,222,150,${.62 * fl})`); L.addColorStop(.35, `rgba(226,166,82,${.3 * fl})`); L.addColorStop(.8, `rgba(120,86,52,${.13 * fl})`); L.addColorStop(1, 'rgba(10,14,20,0)'); g.fillStyle = L; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#1d232d'; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2, -10); g.quadraticCurveTo(W / 2, lamp.y * .5, lamp.x, lamp.y - 20); g.stroke(); g.fillStyle = '#252c37'; g.beginPath(); g.moveTo(lamp.x - 7, lamp.y - 22); g.lineTo(lamp.x + 7, lamp.y - 22); g.lineTo(lamp.x + 22, lamp.y - 5); g.lineTo(lamp.x - 22, lamp.y - 5); g.fill(); g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(lamp.x, lamp.y, 8, 0, 7); g.fill();
    if (state !== 'ready') for (const q of motes) { const s = Math.min(1, q.t * 3, Math.max(0, (q.life - q.t) / 1.4)), k = .6 + .4 * Math.sin(T * 4 + q.p); g.fillStyle = q.big ? '#ffd36b' : '#a9d6ff'; g.globalAlpha = s * .22 * k; g.beginPath(); g.arc(q.x, q.y, q.big ? 15 : 10, 0, 7); g.fill(); g.globalAlpha = s; g.beginPath(); g.arc(q.x, q.y, q.big ? 4.6 : 2.8, 0, 7); g.fill(); } g.globalAlpha = 1;
    for (const b of bats) { if (b.t < 0) { if (Math.floor(b.t * 7) % 2) { g.fillStyle = '#c8321f'; const ex = b.vx > 0 ? 7 : W - 15; g.fillRect(ex, b.y, 3, 3); g.fillRect(ex + 6, b.y, 3, 3); } } else bat(b); }
    for (const b of bits) { g.globalAlpha = Math.max(0, b.t / .6); g.fillStyle = b.c; g.fillRect(b.x, b.y, 2, 2); } g.globalAlpha = 1;
    if (state !== 'dead') { if (safe > 0) g.globalAlpha = .55 + .45 * Math.cos(safe * 34); wings(m.x, m.y, m.a, 1 + pop * .22, warm < .3); g.globalAlpha = 1; }
    g.strokeStyle = '#04060a'; g.lineWidth = 2.2; g.beginPath(); for (const [x, hh, l] of grass) { g.moveTo(x, H + 2); g.quadraticCurveTo(x + l * .3, H - hh * .6, x + l + Math.sin(T * 1.3 + x) * 2, H - hh); } g.stroke(); g.restore();
    if (state === 'ready') return say('drag to fly', ['the dark has the good stuff.', 'the light keeps you alive.'], H * .66);
    g.fillStyle = '#f3efe4'; g.textAlign = 'left'; g.font = `600 ${34 + pop * 8}px ${FONT}`; g.fillText(score, 16, 42);
    /* how warm it still is */ if (state !== 'dead') { g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(W - 106, 24, 90, 6); g.fillStyle = warm > .3 ? '#f6c667' : '#ef5a43'; g.fillRect(W - 106, 24, 90 * Math.max(0, warm), 6); }
    if (state === 'dead') say(score > 0 && score === best() ? 'your best yet' : 'the cold got you', ['tap to go again'], H * .66); if (state === 'held') say('paused', ['tap to go on'], H * .66);
  }

  /* ---- your thumb. The moth goes the way it goes, so it never has to cover the moth. The newest finger steers. Reaching the edge does not wind it up ---- */
  const fingers = new Map(); let lead = null; const at = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault(); if (e.button > 0) return; try { cv.setPointerCapture(e.pointerId); } catch {}
    if (state === 'dead' && performance.now() - diedAt < 450) return; if (state === 'dead' || state === 'ready') { reset(); to('on'); snd.wings(); look = 0; run(); } else if (state === 'held') { to('on'); look = 0; run(); }
    fingers.set(e.pointerId, at(e)); lead = e.pointerId; aim = { x: m.x, y: m.y };
  });
  cv.addEventListener('pointermove', (e) => {
    const was = fingers.get(e.pointerId); if (!was) return; const p = at(e); fingers.set(e.pointerId, p); if (e.pointerId !== lead || state !== 'on') return;
    let x = aim.x + (p.x - was.x) * 1.08, y = aim.y + (p.y - was.y) * 1.08; const d = Math.hypot(x - m.x, y - m.y); if (d > 95) { x = m.x + (x - m.x) * 95 / d; y = m.y + (y - m.y) * 95 / d; } aim = { x: clamp(x, EDGE.l, EDGE.r), y: clamp(y, EDGE.t, EDGE.b) };
  });
  const up = (e) => { fingers.delete(e.pointerId); if (e.pointerId === lead) lead = [...fingers.keys()].at(-1) ?? null; }; for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(k, up);
  table(); const el = app('moth', 'Moth', wrap); el.addEventListener('shown', paint); document.fonts?.ready.then(paint); paint();
  el.play1 = { get s() { return { state, score, warm, m, lamp, motes, bats, aim }; }, aim: (x, y) => { aim = { x, y }; }, set: (o) => { if ('score' in o) score = o.score; if ('warm' in o) warm = o.warm; } }; return el;
}
