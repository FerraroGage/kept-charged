// The menu is a filing cabinet. One drawer has something in it.
import { S, OPT, h, wipe, PACK, CASES, PHONES, BENCH } from './state.js';
import * as snd from './sound.js';

const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));
export function menu({ start, options, leave, hold, board }) {
  let gone = false;
  const inside = (PACK ? PACK.phones.slice(0, 3).map((p) => p.model) : S.stage === 'first' ? ['work'] : ['kestrel', 'orrin', 'vela']).map((k) => PHONES[k]);
  const front = (img, cls, ...label) => h('div.front.' + cls, null, h('img', { src: `img/bodies/${img}.webp`, alt: '', draggable: 'false' }), h('div.card', null, ...label), cls === 'dmain' && h('img.cables', { src: 'img/bodies/cables.webp', alt: '', draggable: 'false' }));
  const hang = (cls, text, act) => h('button.hang.' + cls, { onclick: (e) => { snd.wake(); snd.bagged(); act(e.currentTarget); } }, h('span', null, text));
  const drawer = (cls, img, name, label, act, guts) => {
    const d = h('button.drawer.' + cls, { 'aria-label': name }, h('span.cave', null, guts), front(img, cls, ...label));
    let y0 = null, p = 0, rolled = 0; const size = () => d.offsetHeight * (cls === 'dmain' ? 0.62 : 0.5); const set = (v) => { p = v; d.style.setProperty('--p', v); };
    d.addEventListener('pointerdown', (e) => { if (gone) return; snd.wake(); y0 = e.clientY; d.setPointerCapture(e.pointerId); d.classList.add('drag'); });
    d.addEventListener('pointermove', (e) => { if (y0 == null) return; const v = Math.max(0, Math.min(1, (e.clientY - y0) / size())); if (act) { if (Math.abs(v - rolled) > 0.07) { snd.roll(); rolled = v; } set(v); } else set(Math.min(0.03, v)); });
    const up = async (e) => { if (y0 == null) return; const moved = Math.abs(e.clientY - y0) > 6; y0 = null; d.classList.remove('drag'); if (!act) { snd.latch(); set(0); return; } if (p > 0.32) { set(1); snd.drawer(); return act(d, set); } if (!moved && cls === 'dmain') { set(1); snd.drawer(); return act(d, set); } if (!moved) { set(0.2); snd.roll(); await sleep(0.32); if (!gone && y0 == null) { set(0); snd.latch(); } return; } set(0); snd.latch(); };
    d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up); d.addEventListener('click', (e) => { if (e.detail === 0 && act && !gone) { snd.wake(); set(1); act(d, set); } }); return d;
  };
  const begin = async () => { if (gone) return; gone = true; hold(); clearInterval(iv); root.classList.add('open'); await sleep(1.05); root.classList.add('away'); await sleep(0.55); root.remove(); start(); };
  /* the drawer below holds the next case: another one from cases/, or a card saying it is not in yet */
  const others = [...(PACK ? [{ id: '', title: 'Kept Charged', label: 'MEMORIAL HALL' }] : []), ...CASES.filter((c) => c.id !== PACK?.id)]; let pickd = 0;
  const lowText = () => (others.length ? [h('small', null, others[pickd].label || 'ANOTHER CASE'), h('i.nextcard', null, others[pickd].title)] : [h('small', null, 'NEXT CASE'), h('i.nextcard', null, 'not in yet')]);
  const low = [h('div.lowt', null, lowText())];
  const flick = () => { pickd = (pickd + 1) % others.length; root.querySelector('.lowt').replaceChildren(...lowText()); };
  const restart = (t) => { if (t.dataset.sure) return wipe(); t.dataset.sure = 1; t.firstChild.replaceChildren('sure? all of it'); setTimeout(() => { delete t.dataset.sure; t.firstChild.replaceChildren('start over'); }, 4000); };
  const root = h('div.cabinet', null, h('div.half', null, h('img', { src: 'img/bodies/drawer2.webp', alt: '' })),
    drawer('dtop', 'drawer2', 'Top drawer', [h('small', null, 'TICKET STUBS'), h('small', null, '1991 TO 2007')], null),
    drawer('dmain', 'drawer', (PACK ? PACK.title : 'Kept Charged') + (S.started ? '. Open to go on' : '. Open to begin'), [h('small', null, PACK ? PACK.label || '' : 'MEMORIAL HALL. LOST AND FOUND'), h('h1' + (PACK && PACK.title.length > 13 ? '.long' : ''), null, PACK ? PACK.title : 'Kept Charged'), h('i', null, S.ended ? 'closed' : S.started ? 'not finished' : PACK ? PACK.note || 'new' : 'do not unplug')], begin, inside.map((n, i) => h('span.gut.i' + i + (inside.length === 1 ? '.one' : ''), null, n.body ? h('img', { src: n.dir + n.body, alt: '' }) : h('span.plain', { style: `--case:${n.case || '#3b6ea5'}` }), h('b')))),
    drawer('dlow', 'drawer2', others.length ? `Another case: ${others[0].title}` : 'Next case. Not in yet', low, others.length ? async () => { gone = true; await sleep(0.7); leave(others[pickd].id); } : null),
    h('div.half', null, h('img', { src: 'img/bodies/drawer2.webp', alt: '' })),
  );
  root.querySelector('.drawer.dtop').after(hang('h1' + (S.started ? '.two' : '.lft'), 'options', options), S.started ? hang('h2', 'start over', restart) : ''); root.querySelector('.drawer.dtop').after(hang('brd' + (S.started ? '.mid' : ''), 'the board', board)); if (!S.started) root.querySelector('.drawer.dmain').after(hang('pull', 'pull', () => { const d = root.querySelector('.drawer.dmain'); d.style.setProperty('--p', 1); snd.drawer(); begin(); })); root.querySelector('.drawer.dlow').after(others.length > 1 ? hang('next', 'the next one', flick) : others.length ? '' : hang('next.tease', 'more phones, more cases, soon', (t) => { t.classList.toggle('flip'); }));
  // a flashlight that wanders, and follows your thumb
  const glo = h('div.gloom'); root.append(glo); let W = 390, H = 800; const size = () => { W = root.offsetWidth || W; H = root.offsetHeight || H; }; requestAnimationFrame(size); addEventListener('resize', size); let x = 0.5, y = 0.36, tx = x, ty = y, last = 0;
  root.addEventListener('pointermove', (e) => { const r = root.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height - 0.06; last = performance.now(); });
  const beam = (t) => { if (!root.isConnected && t > 3000) return removeEventListener('resize', size); if (t - last > 1800) { tx = 0.5 + Math.sin(t / 2300) * 0.09; ty = 0.39 + Math.sin(t / 3100) * 0.05; } x += (tx - x) * 0.07; y += (ty - y) * 0.07; glo.style.transform = `translate3d(${(x - 0.5) * W}px,${(y - 0.5) * H}px,0)`; requestAnimationFrame(beam); }; requestAnimationFrame(beam);
  const rattle = () => { if (document.hidden) return; root.classList.remove('bz'); root.getBoundingClientRect(); root.classList.add('bz'); snd.buzzFar(); snd.hap([120, 90, 120]); };
  const iv = setInterval(rattle, OPT.calm ? 14000 : 9500); setTimeout(rattle, 900);
  return root;
}
