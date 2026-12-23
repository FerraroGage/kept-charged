// The apps people kill time in: Glance (photos), VidTube (videos) and Moth (a game).
import { S, OPT, save, h, emit, when, photo, thumb, nameOf } from './state.js';
import { icon } from './icons.js';
import * as snd from './sound.js';

const FACE = { claire: 'id_claire', curtis: 'id_curtis', pryce: 'id_pryce', ruth: 'id_ruth', frank: 'id_frank', martin: 'id_martin', jo: 'id_jo' };
const face = (k, at) => h('span.gav', null, FACE[k] ? h('img', { src: thumb(FACE[k]), alt: '' }) : (at || nameOf(k))[0].toUpperCase());

/* ---- Glance ---- */
export function glance({ D, app, tagd }) {
  return app('glance', 'Glance', h('p.gnote', null, 'Saved posts. No connection.'), D.feed.map((p) => {
    const w = when(p.t); let on = !!S.hearts?.[p.id]; const n = h('b', null, `${p.likes + (on ? 1 : 0)} likes`);
    const heart = h('button.gh' + (on ? '.on' : ''), { 'aria-label': 'Like', onclick: () => { on = !on; (S.hearts ||= {})[p.id] = on ? 1 : 0; save(); heart.classList.toggle('on', on); n.textContent = `${p.likes + (on ? 1 : 0)} likes`; snd.click(1.6); snd.hap(8); }, html: icon('f:heart') });
    return h('article.gp', null, h('header', null, face(p.who, p.at), h('b', null, p.at), h('time', null, `${w.mon} ${w.d}`)), h('img.gi', { src: photo(p.img), alt: 'Posted photo', loading: 'lazy', draggable: 'false' }), h('div.gr', null, heart, n), h('p', null, h('b', null, p.at), ' ', p.text),
      (p.says || []).map(([id, k, at, t]) => tagd(h('p.gc', null, h('b', null, at), ' ', t), id)));
  }));
}

/* ---- VidTube: a still picture, moving slowly, with her words under it ---- */
export function vidtube({ D, app, push, bar }) {
  const row = (v) => { const w = when(v.t + 'T12:00'); return h('button.vr', { onclick: () => push(watch(v)) }, h('span.vt', null, h('img', { src: thumb(v.img), alt: '' }), h('i', null, `0:${String(v.len).padStart(2, '0')}`)), h('span.rt', null, h('b.wrap', null, v.title), h('small', null, `Dead Air, ${v.views}, ${w.mon} ${w.d}`))); };
  function watch(v) {
    let t = 0, last = 0, on = false, raf = 0; const line = h('p.vl'), pg = h('i'), im = h('img', { src: photo(v.img), alt: '' }), b = h('button.vplay', { 'aria-label': 'Play' }), box = h('div.vbox', null, im, line, b, h('div.vpg', null, pg));
    const draw = () => { line.textContent = v.lines.filter((l) => l[0] <= t).at(-1)?.[1] || ''; pg.style.width = `${Math.min(100, t / v.len * 100)}%`; im.style.transform = `scale(${1.04 + t / v.len * .12})`; b.innerHTML = icon(on ? 'f:pause' : 'f:play'); box.classList.toggle('on', on); };
    const go = (n) => { if (!on || !box.isConnected) return; t += Math.min(.1, (n - last) / 1000); last = n; if (t >= v.len) { on = false; t = 0; } draw(); if (on) raf = requestAnimationFrame(go); };
    box.onclick = () => { on = !on; snd.click(1.2); last = performance.now(); cancelAnimationFrame(raf); draw(); if (on) raf = requestAnimationFrame(go); }; draw();
    return h('section.app.vid', null, bar(''), h('div.body', null, box, h('h2', null, v.title), h('p.gnote', null, `${v.views}. Downloaded, so it plays without a connection.`), h('div.vlist', null, D.videos.filter((x) => x !== v).map(row))));
  }
  return app('vid', 'VidTube', h('p.gnote', null, 'Downloads'), h('div.vlist', null, D.videos.map(row)));
}

/* ---- Moth: keep it near the light and off the glass ---- */
export function moth({ D, dev, app }) {
  const W = 300, H = 460, cv = h('canvas', { width: W * 2, height: H * 2, 'aria-label': 'Moth, a game. Tap to fly.' }), g = cv.getContext('2d'), board = h('ol.mb'), wrap = h('div.mg', null, cv, board); g.scale(2, 2);
  const mine = dev === 'me' ? 'you' : 'guest', best = () => S.hi?.[dev] || 0;
  const table = () => board.replaceChildren(...[...(D.game || []), ...(best() ? [[mine, best()]] : [])].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([n, s]) => h('li' + (n === mine ? '.me' : ''), null, h('span', null, n), h('b', null, String(s)))));
  let y, v, gaps, score, state = 'ready', last = 0, raf = 0, T = 0;
  const reset = () => { y = H * .45; v = 0; gaps = []; score = 0; T = 0; }; reset();
  const paint = () => {
    g.fillStyle = '#12161f'; g.fillRect(0, 0, W, H); g.fillStyle = '#1a202c'; for (let i = 0; i < 6; i++) g.fillRect(((i * 62 - T * 14) % 372 + 372) % 372 - 40, 0, 24, H);
    for (const q of gaps) { g.fillStyle = '#39424f'; g.fillRect(q.x, 0, 40, q.y - 62); g.fillRect(q.x, q.y + 62, 40, H); g.fillStyle = '#56616f'; g.fillRect(q.x - 4, q.y - 72, 48, 10); g.fillRect(q.x - 4, q.y + 62, 48, 10); g.fillStyle = q.got ? '#6b5a2e' : '#f6d982'; g.beginPath(); g.arc(q.x + 20, q.y, q.got ? 3 : 7, 0, 7); g.fill(); }
    const f = Math.sin(T * 34) * (state === 'on' ? 1 : .35); g.save(); g.translate(76, y); g.rotate(Math.max(-.5, Math.min(.9, v / 420))); g.fillStyle = '#d9cfba'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(-3, s * 7, 12, 8 * (.55 + .45 * f * s * s), s * .5, 0, 7); g.fill(); } g.fillStyle = '#6a5e4c'; g.beginPath(); g.ellipse(0, 0, 9, 4, 0, 0, 7); g.fill(); g.restore();
    g.fillStyle = '#f3efe4'; g.textAlign = 'center'; g.font = '600 38px Barlow Condensed, sans-serif'; if (state !== 'ready') g.fillText(score, W / 2, 56); g.font = '600 21px Barlow Condensed, sans-serif'; if (state === 'ready') g.fillText('tap to fly', W / 2, H * .3); if (state === 'dead') g.fillText('tap to go again', W / 2, H * .3);
  };
  const die = () => { state = 'dead'; last = performance.now(); snd.bad(); snd.hap(60); if (score > best()) { const b0 = best(); (S.hi ||= {})[dev] = score; save(); emit('score', [dev, score, b0]); } table(); };
  const step = (n) => {
    if (!cv.isConnected) return; const dt = Math.min(.034, (n - last) / 1000 || .016); last = n; if (state !== 'on') return paint();
    T += dt; v += 900 * dt; y += v * dt; if (!gaps.length || gaps.at(-1).x < W - 168) gaps.push({ x: W + 20, y: 110 + Math.random() * (H - 230) });
    for (const q of gaps) { q.x -= (112 + Math.min(50, score)) * dt; if (!q.got && q.x + 20 < 76) { q.got = 1; score++; snd.click(2); } if (76 + 8 > q.x && 76 - 8 < q.x + 40 && Math.abs(y - q.y) > 55) { die(); return paint(); } }
    gaps = gaps.filter((q) => q.x > -60); if (y > H - 6 || y < 4) { die(); return paint(); } paint(); raf = requestAnimationFrame(step);
  };
  const tap = (e) => { e.preventDefault(); if (state === 'dead' && performance.now() - last < 450) return; if (state !== 'on') { reset(); state = 'on'; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(step); } v = -285; };
  cv.addEventListener('pointerdown', tap); table(); const el = app('moth', 'Moth', wrap); el.addEventListener('shown', paint); document.fonts?.ready.then(paint); return el;
}
