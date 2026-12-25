// The scenes in the last case: camera footage, a photo that moves, words on black, and texts that come in while you can do nothing.
// A tap goes on to the next bit. "skip" goes past all of it. The steps are written in the case file, under "cuts".
import { OPT, PACK, h, photo } from './state.js';
import * as snd from './sound.js';

const fast = () => window.__fast || 1, calm = () => OPT.calm || matchMedia('(prefers-reduced-motion:reduce)').matches;
export const isUp = () => !!document.querySelector('.cut');
const NOISE = { steps: () => snd.steps(7, .6), thud: () => { snd.thud(); snd.hap(70); }, knock: () => snd.knock(3), buzz: () => snd.buzz(2), latch: () => snd.latch(), lights: () => snd.lights(false) };

export function play(host, steps) {
  if (!steps?.length || isUp()) return Promise.resolve();
  return new Promise((ok) => {
    let next = null, over = false; const wait = (s) => new Promise((r) => { const t = setTimeout(r, s * 1000 * fast()); next = () => { clearTimeout(t); r(); }; });
    const at = h('div.cutin'), el = h('div.cut', { role: 'dialog', 'aria-label': 'A scene', onclick: () => next?.() }, at, h('button.strip.cutx', { onclick: (e) => { e.stopPropagation(); over = true; next?.(); } }, 'skip')); host.append(el); el.getBoundingClientRect(); el.classList.add('in');
    const caps = (box, list) => { const T = (list || []).map(([s, t]) => setTimeout(() => box.replaceChildren(h('p', null, t)), s * 1000 * fast())); return () => T.forEach(clearTimeout); };
    const show = (node) => { const old = [...at.children]; at.append(node); node.getBoundingClientRect(); node.classList.add('on'); old.forEach((o) => { o.classList.remove('on'); setTimeout(() => { o.querySelector('video')?.pause(); o.remove(); }, 420); }); };
    (async () => {
      await wait(.35);
      for (const s of steps) {
        if (over) break; if (s.sound && NOISE[s.sound]) NOISE[s.sound](); const cap = h('div.cutc', { 'aria-live': 'polite' }); let stop = null, secs = s.secs || s.black || 3;
        if (s.vid) {
          const v = h('video', { src: photo(s.vid + '.mp4'), poster: photo(s.vid + '.webp'), muted: true, playsinline: true, preload: 'auto' }); v.muted = true; show(h('div.cutv' + (s.full ? '.wide1' : ''), null, v, cap)); v.play().catch(() => {}); stop = caps(cap, s.caps);
        } else if (s.img) {
          const [[p0, z0], [p1, z1]] = s.pan || [['50% 50%', 1], ['50% 50%', 1.06]], im = h('img', { src: photo(s.img), alt: '' }); show(h('div.cutv.wide1', null, im, cap)); im.style.transformOrigin = p1; im.style.objectPosition = p0;
          if (!calm()) im.animate([{ transform: `scale(${z0})`, objectPosition: p0 }, { transform: `scale(${z1})`, objectPosition: p1 }], { duration: secs * 1100 * fast(), easing: 'cubic-bezier(.4,0,.5,1)', fill: 'both' }); stop = caps(cap, s.caps);
        } else if (s.chat) {
          const box = h('div.cutchat', null, h('small', null, s.from || 'Unknown')); show(h('div.cutb', null, box));
          for (const t of s.chat) { await wait(.9); if (over) break; box.append(h('p', null, t)); snd.ping(); snd.hap([60, 50, 60]); await wait(1 + t.length * .045); if (over) break; } secs = 1.2;
        } else if (s.phones) show(h('div.cutb', null, h('div.cutph', null, s.phones.map((u, i) => (u[0] === '#' ? h('i', { style: `--i:${i};--case:${u}` }) : h('img', { src: u, alt: '', style: `--i:${i}` })))), s.text && h('p.cutt', null, s.text)));
        else show(h('div.cutb', null, s.text && h('p.cutt', null, s.text)));
        if (!over) await wait(secs); stop?.();
      }
      at.querySelectorAll('video').forEach((v) => v.pause()); el.classList.remove('in'); setTimeout(() => el.remove(), 340); ok(over);
    })();
  });
}
/* the videos are asked for early, so they start when they should */
export const warm = () => { const C = PACK?.cuts; if (!C) return; for (const v of new Set(Object.values(C).flat().map((s) => s.vid).filter(Boolean))) { const l = h('link', { rel: 'prefetch', as: 'video', href: photo(v + '.mp4') }); document.head.append(l); } };
