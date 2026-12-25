// The menu is a filing cabinet with one drawer for each case. It scrolls like any list, and a tap opens the drawer in the middle.
// The phone does the scrolling itself, which is as smooth as that phone gets. Nothing in here runs while nobody is touching it.
import { OPT, saveOpt, h, PACK, CASES, PHONES } from './state.js';
import { progress } from './board.js';
import { still } from './home.js';
import * as rust from './rust.js';
import { ebb, rise } from './moves.js';
import * as stubs from './stubs.js';
import * as snd from './sound.js';
import { settled } from './hold.js';

const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000)), calm = () => OPT.calm || matchMedia('(prefers-reduced-motion:reduce)').matches;
const MAIN = { id: '', title: 'Don\u2019t Wait Up', label: 'MEMORIAL HALL. LOST AND FOUND', note: 'do not unplug', phones: [['kestrel', 'img/photos/us_jo.webp'], ['orrin', 'img/photos/us_curtis.webp'], ['vela', 'img/photos/us_three.webp']] };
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

/* the light from a flashlight: clear in the middle, black at the edges. Drawn once, very small, and stretched */
function torch() { const c = h('canvas', { width: 96, height: 96 }), g = c.getContext('2d'), r = g.createRadialGradient(48, 48, 0, 48, 48, 48); [[0, 'rgba(255,244,214,.07)'], [.3, 'rgba(4,5,4,.04)'], [.56, 'rgba(4,5,4,.4)'], [.8, 'rgba(3,4,3,.88)'], [1, 'rgba(3,4,3,.95)']].forEach(([a, b]) => r.addColorStop(a, b)); g.fillStyle = r; g.fillRect(0, 0, 96, 96); return c; }

export function menu({ start, options, enter, hold, board, early }) {
  const TOP = CASES.filter((x) => x.c.top).map(({ id, c }) => ({ ...asDrawer(id, c), top: 1 })), LIST = [...TOP, MAIN, ...CASES.filter((x) => !x.c.top).map(({ id, c }) => asDrawer(id, c))], mine = PACK?.id || '', T0 = TOP.length, shutUp = (i) => LIST[i].top && !stubs.opened(), no = (i) => (LIST[i].top ? '404' : i + 1 - T0),
    /* until there are eight tickets the locked drawer can be seen but not stopped at. It pushes you back down to the first one */
    bar = () => T0 && shutUp(0) && !stubs.all(), low = () => (bar() ? 1 : 0); let at = LIST.findIndex((x) => x.id === mine); if (at < 0) at = LIST.push(asDrawer(PACK.id, PACK)) - 1;
  let busy = false, iv = 0, first = 0, held = false; const N = LIST.length, tick = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13 L10 19 L21 5"/></svg>', chev = (d) => `<svg viewBox="0 0 24 14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${d < 0 ? 'M3 11 L12 3 L21 11' : 'M3 3 L12 11 L21 3'}"/></svg>`;
  /* a paper tag. Its string goes round the handle, and the string and the tag swing as one piece */
  const hang = (text) => h('span.hang', { style: 'left:50%' }, h('i.lash'), h('span.swg', null, h('i.cord'), h('b', null, text)));
  const front = (img, cls, label, ...more) => h('div.front.' + cls, null, h('img', { src: `img/bodies/${img}.webp`, alt: '', draggable: 'false' }), h('div.card', null, label), ...more);
  const done = LIST.map((c) => progress(c.id)), status = (c, p) => (stubs.isHome() ? 'picked up' : p.ended ? `closed${p.grade ? ', ' + p.grade : ''}` : p.started ? `${p.done} of ${p.of} done` : c.note);
  const D = LIST.map((c, i) => { const p = done[i]; if (shutUp(i)) return h('div.drawer.dmain.dtop', { role: 'button', tabindex: 0, 'aria-label': `Ticket stubs, 1991 to 2007. Locked, ${8 - stubs.count()} locks left`, onclick: () => tap(i) }, h('span.cave'), front('drawer', 'dmain', [h('small', null, 'TICKET STUBS'), h('small', null, '1991 TO 2007'), h('i', null, stubs.all() ? 'it\u2019s open' : stubs.count() ? `${stubs.count()} of 8` : 'locked')], stubs.all() ? hang('pull') : stubs.locks(stubs.count())));
    return h('div.drawer.dmain', { role: 'button', tabindex: 0, 'aria-label': `${c.title}. ${p.started ? 'Open to go on' : 'Open to begin'}`, onclick: () => tap(i) }, h('span.cave'), front('drawer', 'dmain', [h('small', null, c.label), h('h1' + (c.title.length > 12 ? '.long' : ''), null, c.title), h('i', null, status(c, p))], i === T0 && h('img.cables', { src: 'img/bodies/cables.webp', alt: '', draggable: 'false' }), hang(p.started && !p.ended ? 'keep going' : 'pull'))); });
  const half = () => h('div.half', null, h('img', { src: 'img/bodies/drawer2.webp', alt: '', draggable: 'false' })), cap = (...t) => h('div.drawer.dcap', { 'aria-hidden': 'true' }, front('drawer2', 'dcap', t));
  const LOW = h('div.drawer.dmain.dlow', { role: 'button', tabindex: -1, 'aria-label': 'A drawer with nothing on the card', onclick: () => under() }, h('span.cave'), front('drawer', 'dmain', null)); let deep = 0, bleed = null;
  rust.wear(LOW.querySelector('.front'), rust.age(done.reduce((n, p) => n + (p.done || 0), 0), done.reduce((n, p) => n + (p.of || 0), 0))).then((f) => { bleed = f; if (deep) f?.(1); }, () => {});
  const roll = h('div.roll', null, h('div.fill.up', null, half(), half(), T0 ? half() : cap(h('small', null, 'TICKET STUBS'), h('small', null, '1991 TO 2007'))), D, cap(h('small', null, 'NEXT CASE'), h('i.nextcard', null, 'not in yet')), LOW, h('div.fill', null, half(), half(), half())), rack = h('div.rack', null, roll);
  /* the numbers down the side: how many there are, which one this is, and which are closed */
  const nums = LIST.map((c, i) => h('button.cn' + (done[i].ended ? '.fin' : '') + (shutUp(i) ? '.lkd' : ''), { 'aria-label': shutUp(i) ? 'The locked drawer' : `Case ${no(i)}, ${c.title}${done[i].ended ? ', closed' : ''}`, onclick: () => look(i) }, h('span', done[i].ended ? { html: tick } : null, done[i].ended ? null : shutUp(i) ? '' : c.top ? '!' : String(no(i))))), arrow = (d) => h('button.ca', { 'aria-label': d < 0 ? 'Case above' : 'Case below', html: chev(d), onclick: () => look(at + d) }), up = arrow(-1), dn = arrow(1);
  const lamp = h('i.lx', null, h('i.ly', null, torch())), glo = h('div.gloom', null, lamp), tip = (!OPT.looked && N > 1 && h('p.cswipe.strip', null, matchMedia('(pointer:coarse)').matches ? 'swipe up for more cases' : 'scroll for more cases')) || null;
  const root = h('div.cabinet' + (bar() ? '.barred' : ''), { role: 'group', 'aria-label': 'Filing cabinet' }, rack, glo, h('div.top', null, h('span.clock.cwhich'), h('button.bopen.strip', { onclick: () => { snd.wake(); board(); } }, 'board'), h('button.opt.strip', { onclick: () => { snd.wake(); options(); } }, 'options')), h('div.cidx', { role: 'group', 'aria-label': 'Cases' }, up, nums, dn), tip);

  /* what is in a drawer is only put there when it is the one in front of you */
  const fill = (i) => { const cave = D[i].firstChild; if (cave.firstChild) return; const c = LIST[i]; if (shutUp(i) && !stubs.all()) return; if (stubs.isHome()) return cave.append(h('span.hung', null, h('i'), h('i'), h('i'))); cave.append(h('span.hung', null, h('i'), h('i'), h('i')), ...c.phones.map(([k, wall], j) => { const m = PHONES[k]; if (!m) return ''; const s = m.skin || k; return h(`span.gut.i${j}.k-${s}` + (c.phones.length === 1 ? '.one' : ''), null, m.body ? h('img', { src: m.dir + m.body, alt: '' }) : h('span.plain', { style: `--case:${m.case || '#3b6ea5'}` }), !/finch|rook/.test(s) && h('b', { style: wall && s !== 'kestrel' ? `background-image:url(${wall})` : null })); })); };
  let sway = null, rest = 0; const stock = () => { rest = 0; if (root.isConnected) fill(at); };
  function mark(i, quiet) {
    D[at].classList.remove('mid'); nums[at].classList.remove('on'); at = i; D[at].classList.add('mid'); nums[at].classList.add('on'); up.disabled = !at; dn.disabled = at === N - 1; root.querySelector('.cwhich').replaceChildren(...(shutUp(at) ? [h('b', null, `${stubs.count()}`), ' of 8 stubs'] : LIST[at].top ? [h('b', null, '404')] : [h('b', null, `${no(at)}`), ` of ${N - T0}`]));
    if (sway) sway.style.animation = ''; sway = calm() ? null : D[at].querySelector('.hang'); if (sway) ebb(sway, 'sway', (u) => `rotate:${(1.05 - 2.05 * Math.cos(u * 2 * Math.PI)).toFixed(3)}deg`, 3.8); clearTimeout(rest); rest = setTimeout(stock, quiet ? 0 : 420); if (!quiet) { snd.click(.55); snd.hap(8); }
  }
  /* measured every time it is needed. A height that was right a minute ago is wrong as soon as the screen changes size */
  const tall = () => D[0].getBoundingClientRect().height || D[0].offsetHeight || 1, place = () => { rack.scrollTop = at * tall(); };
  /* past the last one. Nothing on this screen says that it is there */
  const lowY = () => (N - .5) * tall() + D[N - 1].nextSibling.offsetHeight + LOW.offsetHeight / 2, isLow = () => rack.scrollTop > ((N - 1) * tall() + lowY()) / 2;
  const sink = (v) => { if (deep === v) return; deep = v; bleed?.(v); root.classList.toggle('sunk', !!v); LOW.classList.toggle('mid', !!v); D[at].classList.toggle('mid', !v); nums[at].classList.toggle('on', !v); snd.click(.4); snd.hap(8); if (v) low1().then((m) => m.warm(), () => {}); };
  const low1 = () => import('./low.js');
  /* which drawer is really in the middle of the screen, going by where the drawers are and not by any counting */
  const seenAt = () => { const b = rack.getBoundingClientRect(), y = b.top + b.height / 2; let k = at, m = 1e9; D.forEach((d, i) => { const q = d.getBoundingClientRect(), e = Math.abs(q.top + q.height / 2 - y); if (e < m) { m = e; k = i; } }); return k; };
  /* it gives a little, the locks rattle, and it comes back */
  let shook = 0; const rattleLocks = () => { if (performance.now() - shook < 900) return; shook = performance.now(); snd.latch(); snd.hap([20, 40, 20]); const l = D[0].querySelector('.lks'); if (!l) return; l.classList.remove('rat'); l.getBoundingClientRect(); l.classList.add('rat'); };
  /* the list moves without scrolling. Snapping is off meanwhile, or the browser tries to follow it */
  let wob = null; const wobble = (frames, opt) => { rack.style.scrollSnapType = 'none'; const me = wob = roll.animate(frames, opt), back = () => { if (wob === me) wob = null; if (!busy) rack.style.scrollSnapType = ''; }; me.finished.then(back, back); };
  /* a finger on the list always gets a list that snaps, and nothing may be left standing between two drawers */
  let down = 0, idle = 0; const settle = () => { clearTimeout(idle); idle = setTimeout(() => { if (down || busy || m0 || wob || !root.isConnected) return; if (isLow()) { if (Math.abs(rack.scrollTop - lowY()) > 3) rack.scrollTo({ top: lowY(), behavior: calm() ? 'auto' : 'smooth' }); return; } const y = rack.scrollTop / tall(), i = Math.max(low(), Math.min(N - 1, Math.round(y))); if (Math.abs(y - i) > .012) rack.scrollTo({ top: i * tall(), behavior: calm() ? 'auto' : 'smooth' }); }, 130); };
  rack.addEventListener('touchstart', () => { down = 1; wob?.cancel(); }, { passive: true }); /* the last one is further down than the others are apart, so a firm swipe is helped along */
  const sent = () => { const y = rack.scrollTop, a = (N - 1) * tall(), b = lowY(), go = !deep && at === N - 1 && y - a > .34 * tall() ? b : deep && b - y > .24 * tall() ? a : null; if (go == null || busy) return false; clearTimeout(idle); rack.style.scrollSnapType = 'none'; rack.style.overflowY = 'hidden'; rack.getBoundingClientRect(); rack.style.overflowY = ''; rack.scrollTo({ top: go, behavior: calm() ? 'auto' : 'smooth' }); setTimeout(() => { if (!down && !busy) rack.style.scrollSnapType = ''; }, 620); return true; };
  for (const t of ['touchend', 'touchcancel']) rack.addEventListener(t, (e) => { down = e.touches.length; if (!down && sent()) return; settle(); }, { passive: true }); rack.addEventListener('scroll', settle, { passive: true });
  const push = () => { rattleLocks(); if (calm()) return; const H = tall(); wobble([{ transform: 'none' }, { transform: `translateY(${.24 * H}px)`, offset: .4, easing: 'cubic-bezier(.4,0,.2,1)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.4,1)' }); };
  const look = (i) => { if (busy) return; snd.wake(); if (i === 0 && bar()) return push(); if (!LIST[i]) { snd.latch(); return; } learned(); rack.scrollTo({ top: i * tall(), behavior: calm() ? 'auto' : 'smooth' }); };
  const learned = () => { if (tip) tip.classList.add('off'); clearInterval(peek); if (!OPT.looked) { OPT.looked = 1; saveOpt(); } };
  rack.addEventListener('scroll', () => { if (rest) { clearTimeout(rest); rest = setTimeout(stock, 420); } if (!busy) { const v = isLow() ? 1 : 0; if (v && at !== N - 1) mark(N - 1); sink(v); } const y = rack.scrollTop / tall(), i = Math.max(low(), Math.min(N - 1, Math.round(y))); if (held && y < .62 && bar()) rattleLocks(); if (i !== at && !busy) { mark(i); if (held) learned(); } }, { passive: true });
  /* a thumb can run down the numbers as well */
  const side = root.querySelector('.cidx'); let run = -1; side.addEventListener('pointerdown', (e) => { run = at; if (e.pointerType !== 'mouse') side.releasePointerCapture?.(e.pointerId); }); side.addEventListener('pointermove', (e) => { if (run < 0 || busy) return; const i = nums.findIndex((b) => { const q = b.getBoundingClientRect(); return e.clientY >= q.top && e.clientY < q.bottom; }); if (i >= low() && i !== run) { run = i; look(i); } }); for (const t of ['pointerup', 'pointercancel']) side.addEventListener(t, () => { run = -1; });
  /* until somebody has swiped once, the drawers slide up a little and back, so it can be seen that they do */
  let peek = 0; const nudge = () => { if (busy || document.hidden || !root.isConnected || calm() || document.querySelector('.options,.board')) return; const d = at === N - 1 ? 1 : -1, H = tall(); wobble([{ transform: 'none' }, { transform: `translateY(${d * .2 * H}px)`, offset: .42, easing: 'cubic-bezier(.5,0,.3,1)' }, { transform: `translateY(${d * .19 * H}px)`, offset: .56, easing: 'cubic-bezier(.4,0,.2,1)' }, { transform: 'none' }], { duration: 1250, easing: 'cubic-bezier(.3,0,.2,1)' }); };

  const tap = (i) => { try { snd.wake(); } catch {} if (dragged || busy) return; if (i === 0 && bar()) { rattleLocks(); return stubs.album(root); } const k = Math.max(low(), seenAt()); if (k !== at) mark(k); if (i === at) return go();
    /* one further up or down slides to the middle and then opens, so whatever drawer is tapped is the one that opens */
    look(i); clearTimeout(after); after = setTimeout(() => { if (busy || !root.isConnected) return; if (i !== at) mark(i); go(); }, calm() ? 60 : 560); }; let after = 0;
  /* whatever goes wrong with the sound or the movement, the case still opens. A cabinet that will not open is the end of the game */
  const go = () => {
    if (busy) return; if (shutUp(at)) { if (!stubs.all()) { snd.latch(); snd.hap([20, 40, 20]); const l = D[at].querySelector('.lks'); l.classList.remove('rat'); l.getBoundingClientRect(); l.classList.add('rat'); return stubs.album(root); } return stubs.album(root, () => { stubs.setOpen(); go(); }); }
    const c = LIST[at], same = c.id === mine; let left = false, big = null; if (same) try { early?.(); hold(); } catch {}
    const out = () => { if (left) return; left = true; clearTimeout(late); if (!same) return enter(c.id, c.title, big && c.front); if (root.isConnected) root.remove(); start(big); }, late = setTimeout(out, 5000);
    open((e) => { big = e; }, () => left).catch((e) => { console.warn('The drawer stuck.', e); }).then(out);
  };
  /* it does not want to open */
  async function under() {
    if (dragged || busy) return; if (!deep) return rack.scrollTo({ top: lowY(), behavior: calm() ? 'auto' : 'smooth' }); busy = true; try { snd.wake(); hold(); } catch {} const set = (v) => LOW.style.setProperty('--p', v), cave = LOW.firstChild; let m;
    try { [m] = await Promise.all([low1(), settled()]); } catch { busy = false; return snd.latch(); } const inside = () => { let g = cave.querySelector('img'); if (!g) cave.append(h('span.gut.one.lowg', null, g = h('img', { alt: '' }))); g.src = m.art1(); }; inside(); rack.style.overflow = 'hidden'; rack.scrollTop = lowY(); root.classList.add('going'); await snd.ready(); snd.latch(); snd.hap([20, 40, 20]);
    const r = snd.rail(); if (!calm()) { await glide(set, 0, .16, .24, r); snd.tug(); await sleep(.34); } await glide(set, calm() ? 0 : .16, 1, .95, r); snd.hap(26); setTimeout(() => r.end(), 60); await sleep(.25); if (!root.isConnected) return;
    m.open(root.parentElement, async () => { inside(); const q = snd.rail(); await glide(set, 1, 0, .6, q); q.end(); root.classList.remove('going'); rack.style.overflow = ''; busy = false; });
  }
  async function open(give, gone) {
    busy = true; clearInterval(iv); clearInterval(peek); clearTimeout(first); tip?.classList.add('off'); fill(at); const main = D[at], face = main.querySelector('.front'), cave = main.firstChild, set = (v) => main.style.setProperty('--p', v), soft = calm();
    /* going full screen freezes the picture for a moment. The drawer waits for that, or nobody sees it move */
    await settled(); rack.style.overflow = 'hidden'; place(); root.classList.add('going'); await snd.ready(); const r = snd.rail(), W = 760; snd.latch();
    if (!soft) { face.animate([{ translate: '0 0' }, { translate: '0 -1%' }, { translate: '0 0' }], { duration: 110, easing: 'ease-out' }); const y = place && main.getBoundingClientRect(), b = rack.getBoundingClientRect(); rack.style.transformOrigin = `50% ${(y.top + y.height * .3 - b.top)}px`; rack.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.09)' }], { duration: W, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' }); }
    await glide(set, 0, 1, soft ? .55 : .66, r); snd.hap(26); setTimeout(() => r.end(), 60); if (gone()) return;
    /* the drawer stops and what is in it does not, quite */
    if (!soft) { roll.animate([{ translate: '0 0' }, { translate: '0 6px' }, { translate: '0 -2px' }, { translate: '0 0' }], { duration: 210, easing: 'ease-out' }); face.animate([{ translate: '0 0' }, { translate: '0 -1.8%' }, { translate: '0 0' }], { duration: 230, easing: 'ease-out' }); cave.querySelectorAll('.gut,.hung i').forEach((g, i) => g.animate([{ translate: '0 0' }, { translate: `${i % 2 ? 1 : -1}px 7%` }, { translate: '0 -2%' }, { translate: '0 0' }], { duration: 330 + i * 25, easing: 'cubic-bezier(.2,.7,.4,1)' })); }
    await sleep(soft ? .25 : .2); if (gone()) return; const s = root.getBoundingClientRect(), lip = face.getBoundingClientRect().top - s.top, deep = lip - (cave.getBoundingClientRect().top - s.top), cov = window.__load.front(LIST[at].front = { no: LIST[at].top ? 'THE LAST ONE' : `CASE ${no(at)}`, title: LIST[at].title, label: LIST[at].label });
    root.classList.add('open'); await rise(root.parentElement, cov, lip, deep, snd); if (gone()) return cov.remove(); give(cov);
  }
  /* a mouse can drag it too. Fingers do not need any of this */
  let m0 = null, dragged = false; root.addEventListener('pointerdown', (e) => { snd.wake(); held = true; dragged = false; clearTimeout(after); if (e.pointerType === 'mouse' && e.target.closest('.rack')) m0 = { y: e.clientY, s: rack.scrollTop }; });
  root.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || busy) return; if (m0) { const d = e.clientY - m0.y; if (Math.abs(d) > 5) { dragged = true; rack.style.scrollSnapType = 'none'; } if (dragged) rack.scrollTop = m0.s - d; } });
  const drop = () => { if (!m0) return; const was = m0; m0 = null; if (!dragged) return; const H = tall(), d = rack.scrollTop - was.s; if (isLow()) { rack.scrollTo({ top: lowY(), behavior: 'smooth' }); setTimeout(() => { rack.style.scrollSnapType = ''; }, 420); return; } const i = Math.max(low(), Math.min(N - 1, Math.round(was.s / H) + (Math.abs(d) > H * .18 ? Math.sign(d) * Math.max(1, Math.round(Math.abs(d) / H)) : 0))); rack.scrollTo({ top: i * H, behavior: 'smooth' }); setTimeout(() => { rack.style.scrollSnapType = ''; }, 420); }; root.addEventListener('pointerup', drop); root.addEventListener('pointerleave', drop); rack.addEventListener('wheel', () => { held = true; }, { passive: true });
  const keys = (e) => { if (!root.isConnected) return removeEventListener('keydown', keys); if (document.querySelector('.options,.board,.lowv')) return; if (deep) { if (e.key === 'ArrowUp') { e.preventDefault(); look(N - 1); } if (e.key === 'Enter') under(); return; } if (e.key === 'ArrowDown' && at === N - 1) { e.preventDefault(); return rack.scrollTo({ top: lowY(), behavior: calm() ? 'auto' : 'smooth' }); } if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); look(at + (e.key === 'ArrowDown' ? 1 : -1)); } if ((e.key === 'Enter' || e.key === ' ') && (e.target === document.body || e.target.matches('.drawer'))) { e.preventDefault(); tap(at); } }; addEventListener('keydown', keys);
  const size = () => { if (!root.isConnected) return removeEventListener('resize', size); if (deep) rack.scrollTop = lowY(); else if (!busy) place(); }; addEventListener('resize', size); if (self.ResizeObserver) new ResizeObserver(size).observe(rack);
  /* the light wanders a little on its own */
  const wander = () => { if (calm()) return; ebb(lamp, 'lampx', (u) => `translate:${(9 * Math.sin(u * 2 * Math.PI)).toFixed(3)}cqw 0`, 14.4); ebb(lamp.firstChild, 'lampy', (u) => `translate:0 ${(5 * Math.sin(u * 2 * Math.PI)).toFixed(3)}cqh`, 19.2); };
  let heard = 0; const rattle = () => { if (document.hidden || busy || !root.isConnected) return; if (deep) return; if (at === N - 1 && !still() && ++heard === 2) { snd.knock(3, .3); return; } root.classList.remove('bz'); root.getBoundingClientRect(); root.classList.add('bz'); snd.buzzFar(); snd.hap([120, 90, 120]); };
  /* the desk is not drawn at all while the cabinet stands in front of it */
  const seen = () => document.body.classList.remove('cab'); document.body.classList.add('cab'); root.remove = () => { seen(); clearInterval(iv); clearInterval(peek); clearTimeout(first); Element.prototype.remove.call(root); };
  /* nothing happens in here until the loading screen is gone */
  root.lit = () => { place(); root.classList.add('lit'); wander(); iv = setInterval(rattle, OPT.calm ? 14000 : 9500); first = setTimeout(rattle, 1300); if (tip) { setTimeout(nudge, 2300); peek = setInterval(nudge, 6500); } };
  mark(at, true); Promise.resolve().then(place); return root;
}
