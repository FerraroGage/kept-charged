// The menu is a filing cabinet with one drawer for each case. Swipe to look through them, pull one open to work on it.
import { OPT, h, PACK, CASES, PHONES } from './state.js';
import { progress } from './board.js';
import * as snd from './sound.js';

const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000)), calm = () => OPT.calm || matchMedia('(prefers-reduced-motion:reduce)').matches;
const MAIN = { id: '', title: 'Kept Charged', label: 'MEMORIAL HALL. LOST AND FOUND', short: 'MEMORIAL HALL', note: 'do not unplug', phones: [['kestrel', 'img/photos/us_jo.webp'], ['orrin', 'img/photos/us_curtis.webp'], ['vela', 'img/photos/us_three.webp']] };
const asDrawer = (id, c) => ({ id, title: c.title, label: c.label || 'ANOTHER CASE', note: c.note || 'new', phones: c.phones.slice(0, 3).map((p) => [p.model, p.wall && (/\.\w+$/.test(p.wall) ? `cases/${id}/${p.wall}` : `img/photos/${p.wall}.webp`)]) });

/* a drawer rolls from a to b and is stopped dead by the end of its rail. The sound is made from the same movement, a little ahead if the phone's speaker runs late */
function glide(set, a, b, secs, rail, land) {
  return new Promise((ok) => {
    const late = snd.lag(), t0 = performance.now(), far = b - a; let hit = false;
    const at = (u) => a + far * Math.max(0, Math.min(1, u)) ** 1.55;
    const step = (n) => {
      const t = (n - t0) / 1000, u = t / secs, v = (t + late) / secs; set(at(u));
      if (v < 1) rail.at(Math.abs(far) * 1.55 * Math.max(.02, v) ** .55 / secs); else if (!hit) { hit = true; rail.stop(Math.min(1, .45 + Math.abs(far))); }
      if (u < 1) return requestAnimationFrame(step); land?.(); ok();
    }; requestAnimationFrame(step);
  });
}

export function menu({ start, options, enter, hold, board }) {
  const LIST = [MAIN, ...CASES.map(({ id, c }) => asDrawer(id, c))], mine = PACK?.id || ''; let at = LIST.findIndex((x) => x.id === mine); if (at < 0) at = LIST.push(asDrawer(PACK.id, PACK)) - 1;
  let busy = false, iv = 0, first = 0;
  const rack = h('div.rack'), glo = h('div.gloom'), root = h('div.cabinet', { role: 'group', 'aria-label': 'Filing cabinet' }, rack, glo);
  /* a paper tag. Its string goes round the handle, and the string and the tag swing as one piece */
  const hang = (cls, x, text, act) => h('button.hang.' + cls, { style: `left:${x}%`, onpointerdown: (e) => { e.stopPropagation(); snd.wake(); }, onclick: (e) => { snd.wake(); snd.bagged(); act(e.currentTarget); } }, h('i.wrap'), h('span.swg', null, h('i.cord'), h('b', null, text)));
  const front = (img, cls, label, ...tags) => h('div.front.' + cls, null, h('img', { src: `img/bodies/${img}.webp`, alt: '', draggable: 'false' }), h('div.card', null, label), cls === 'dmain' && h('img.cables', { src: 'img/bodies/cables.webp', alt: '', draggable: 'false' }), ...tags);
  const status = (c) => { const p = progress(c.id); return p.ended ? `closed${p.grade ? ', ' + p.grade : ''}` : p.started ? `${p.done} of ${p.of} done` : c.note; };
  const small = (c, none) => (c ? [h('small', null, c.short || c.label), h('i.nextcard', null, c.title)] : none);
  let main, set, p = 0;
  function paint() {
    const c = LIST[at], up = LIST[at - 1], dn = LIST[at + 1], going = progress(c.id).started, guts = c.phones.map(([k, wall], i) => { const m = PHONES[k]; if (!m) return null; const s = m.skin || k; return h(`span.gut.i${i}.k-${s}` + (c.phones.length === 1 ? '.one' : ''), null, m.body ? h('img', { src: m.dir + m.body, alt: '' }) : h('span.plain', { style: `--case:${m.case || '#3b6ea5'}` }), !/finch|rook/.test(s) && h('b', { style: wall && s !== 'kestrel' ? `background-image:url(${wall})` : null })); });
    main = h('div.drawer.dmain', { role: 'button', tabindex: 0, 'aria-label': `${c.title}. ${going ? 'Open to go on' : 'Open to begin'}` }, h('span.cave', null, guts), front('drawer', 'dmain', [h('small', null, c.label), h('h1' + (c.title.length > 12 ? '.long' : ''), null, c.title), h('i', null, status(c))], hang('pull', 50, going ? 'keep going' : 'pull', () => open())));
    p = 0; set = (v) => { p = v; main.style.setProperty('--p', v); };
    rack.replaceChildren(h('div.half', null, h('img', { src: 'img/bodies/drawer2.webp', alt: '' })),
      h('div.drawer.dtop', { role: 'button', 'aria-label': up ? `Drawer above: ${up.title}` : 'Top drawer, locked' }, front('drawer2', 'dtop', small(up, [h('small', null, 'TICKET STUBS'), h('small', null, '1991 TO 2007')]), hang('h1', 40.6, 'options', options), hang('h2', 59.4, ['the', h('br'), 'board'], board))),
      main, h('div.drawer.dlow', { role: 'button', 'aria-label': dn ? `Drawer below: ${dn.title}` : 'Next case. Not in yet' }, front('drawer2', 'dlow', small(dn, [h('small', null, 'NEXT CASE'), h('i.nextcard', null, 'not in yet')]))),
      h('div.half', null, h('img', { src: 'img/bodies/drawer2.webp', alt: '' })));
  }
  /* the light moves down to the next drawer, or up to the one before */
  async function step(d) {
    if (busy) return; if (!LIST[at + d]) { snd.latch(); snd.hap(12); rack.animate([{ translate: '0 0' }, { translate: `0 ${-d * 9}px` }, { translate: '0 0' }], 200); rack.style.translate = ''; return; }
    busy = true; snd.roll(); snd.hap(8); const fast = calm(), from = rack.style.translate || '0 0', far = `0 ${-d * 34}%`, o = { easing: 'cubic-bezier(.4,0,1,.7)', fill: 'forwards' };
    const a = [rack.animate(fast ? [{ opacity: 1 }, { opacity: 0 }] : [{ translate: from, filter: 'brightness(1)' }, { translate: far, filter: 'brightness(.04)' }], { duration: 170, ...o })]; await sleep(.17);
    at += d; paint(); rack.style.translate = ''; a[0].cancel(); rack.animate(fast ? [{ opacity: 0 }, { opacity: 1 }] : [{ translate: `0 ${d * 26}%`, filter: 'brightness(.04)' }, { translate: '0 0', filter: 'brightness(1)' }], { duration: 300, easing: 'cubic-bezier(.1,.7,.2,1)' }); snd.click(.55); await sleep(.24); busy = false;
  }
  const settle = (from) => { const r = snd.rail(); return glide(set, from, 0, .14 + .3 * from, r).then(() => r.end()); };
  async function open(rail) {
    if (busy) return; busy = true; clearInterval(iv); clearTimeout(first); if (!rail) await snd.ready(); const r = rail || snd.rail(), from = p;
    if (from < .985) await glide(set, from, 1, calm() ? .2 : .24 + .44 * (1 - from), r); else r.stop(.8);
    snd.hap(26); if (!calm()) { rack.animate([{ translate: '0 0' }, { translate: '0 5px' }, { translate: '0 -2px' }, { translate: '0 0' }], { duration: 190, easing: 'ease-out' }); main.querySelector('.front').animate([{ translate: '0 0' }, { translate: '0 -1.6%' }, { translate: '0 0' }], { duration: 210, easing: 'ease-out' }); }
    setTimeout(() => r.end(), 60); const c = LIST[at], same = c.id === mine; root.classList.add('open'); await sleep(.4); if (!same) return enter(c.id, c.title); hold(); root.classList.add('away'); await sleep(.42); root.remove(); start();
  }
  /* one finger does everything: down on the big drawer pulls it, anything else looks up and down the cabinet, a tap does the obvious thing */
  let g = null;
  root.addEventListener('pointerdown', (e) => { if (busy || !e.isPrimary) return; snd.wake(); g = { x: e.clientX, y: e.clientY, on: e.target.closest('.drawer'), mode: '', y1: e.clientY, t1: performance.now(), rail: null, full: false }; try { root.setPointerCapture(e.pointerId); } catch {} });
  root.addEventListener('pointermove', (e) => {
    if (!g || busy) return; const dy = e.clientY - g.y; if (!g.mode && Math.abs(dy) > 7) { g.mode = dy > 0 && g.on === main ? 'pull' : 'look'; if (g.mode === 'pull') g.rail = snd.rail(); } if (!g.mode) return;
    if (g.mode === 'look') { rack.style.translate = `0 ${(LIST[at + (dy < 0 ? 1 : -1)] ? .55 : .16) * dy}px`; return; }
    const v = Math.max(0, Math.min(1, dy / (main.offsetHeight * .62))), now = performance.now(), sp = Math.abs(v - p) / Math.max(.008, (now - g.t1) / 1000); g.t1 = now; g.rail.at(Math.min(3.2, sp)); clearTimeout(g.rest); const r = g.rail; g.rest = setTimeout(() => r.at(0), 70);
    if (v >= 1 && !g.full) { g.full = true; r.stop(Math.min(1, .3 + sp * .3)); snd.hap(20); } if (v < .94) g.full = false; set(v);
  });
  const lift = (e) => {
    if (!g || busy) return void (g = null); const q = g, dy = e.clientY - q.y; g = null; clearTimeout(q.rest); snd.wake(); if (e.type === 'pointercancel') { rack.style.translate = ''; if (p) settle(p); q.rail?.end(); return; }
    if (!q.mode) { if (q.on === main) return open(); if (q.on?.matches('.dtop')) return step(-1); if (q.on?.matches('.dlow')) return step(1); return; }
    if (q.mode === 'look') { if (Math.abs(dy) > 38) return step(dy < 0 ? 1 : -1); rack.animate([{ translate: rack.style.translate }, { translate: '0 0' }], { duration: 160, easing: 'ease-out' }); rack.style.translate = ''; return; }
    if (p > .3) return open(q.rail); q.rail.end(); settle(p);
  };
  root.addEventListener('pointerup', lift); root.addEventListener('pointercancel', lift); root.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > 12) step(e.deltaY > 0 ? 1 : -1); }, { passive: true });
  const keys = (e) => { if (!root.isConnected) return removeEventListener('keydown', keys); if (document.querySelector('.options,.board')) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); step(e.key === 'ArrowDown' ? 1 : -1); } if ((e.key === 'Enter' || e.key === ' ') && (e.target === document.body || e.target === main)) { e.preventDefault(); snd.wake(); open(); } }; addEventListener('keydown', keys);
  // a flashlight that wanders, and follows your thumb
  let W = 390, H = 800; const size = () => { W = root.offsetWidth || W; H = root.offsetHeight || H; }; requestAnimationFrame(size); addEventListener('resize', size); let x = 0.5, y = 0.36, tx = x, ty = y, last = 0, born = performance.now();
  root.addEventListener('pointermove', (e) => { const r = root.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height - 0.06; last = performance.now(); });
  const beam = (t) => { if (!root.isConnected && t - born > 3000) return removeEventListener('resize', size); if (t - last > 1800) { tx = 0.5 + Math.sin(t / 2300) * 0.09; ty = 0.39 + Math.sin(t / 3100) * 0.05; } x += (tx - x) * 0.07; y += (ty - y) * 0.07; glo.style.transform = `translate3d(${(x - 0.5) * W}px,${(y - 0.5) * H}px,0)`; requestAnimationFrame(beam); }; requestAnimationFrame(beam);
  const rattle = () => { if (document.hidden || busy || g || !root.isConnected) return; root.classList.remove('bz'); root.getBoundingClientRect(); root.classList.add('bz'); snd.buzzFar(); snd.hap([120, 90, 120]); };
  /* nothing happens in here until the loading screen is gone */
  root.lit = () => { root.classList.add('lit'); iv = setInterval(rattle, OPT.calm ? 14000 : 9500); first = setTimeout(rattle, 1300); };
  paint(); return root;
}
