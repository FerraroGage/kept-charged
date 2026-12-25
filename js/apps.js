// VidTube, the videos app. Moth is in moth.js and the other games are in games.js.
import { clip, OPT, h, when, emit } from './state.js';
import { icon } from './icons.js';
import * as snd from './sound.js';

/* ---- VidTube: videos somebody saved to the phone, and what people said under them ---- */
export function vidtube({ D, app, push, bar }) {
  const age = (t) => { const w = when(t.length > 10 ? t : t + 'T12:00'); return `${w.mon} ${w.d}`; }, len = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`, by = (v) => v.by || 'Dead Air';
  const row = (v) => h('button.vr', { onclick: () => push(watch(v)) }, h('span.vt', null, h('img', { src: clip(v.vid) + '.webp', alt: '' }), h('i', null, len(v.len))), h('span.rt', null, h('b.wrap', null, v.title), h('small', null, `${by(v)}  ${v.views}  ${age(v.t)}`)));
  function watch(v) {
    const vid = h('video', { src: clip(v.vid) + '.mp4', poster: clip(v.vid) + '.webp', playsinline: true, preload: 'metadata', 'aria-label': v.title }), line = h('p.vl'), pg = h('i'), tm = h('span.vtm'), b = h('i.vplay'), bar1 = h('div.vpg', { role: 'slider', 'aria-label': 'Time' }, pg), box = h('div.vbox', null, vid, line, b, tm, bar1);
    vid.volume = Math.min(1, OPT.sound); vid.muted = !(OPT.sound > 0); let said = '';
    const paint = () => { const t = vid.currentTime, w = (v.lines || []).filter((l) => l[0] <= t + .05).at(-1)?.[1] || ''; if (w !== said) { said = w; line.replaceChildren(w && h('span', null, w)); } pg.style.width = `${Math.min(100, t / (vid.duration || v.len) * 100)}%`; tm.textContent = `${len(t)} / ${len(v.len)}`; box.classList.toggle('on', !vid.paused); b.innerHTML = icon(vid.paused ? 'f:play' : 'f:pause'); };
    const tick = () => { if (!box.isConnected) return vid.pause(); paint(); if (!vid.paused) requestAnimationFrame(tick); }; vid.addEventListener('play', tick); vid.addEventListener('pause', paint); vid.addEventListener('ended', () => { paint(); if (v.bad) line.replaceChildren(h('span.vbad', null, v.bad)); emit('watched', v.id); }); vid.addEventListener('waiting', () => box.classList.add('wait')); vid.addEventListener('playing', () => box.classList.remove('wait'));
    box.onclick = () => { snd.click(1.2); if (vid.paused) vid.play().catch(() => {}); else vid.pause(); }; const seek = (e) => { const r = bar1.getBoundingClientRect(); vid.currentTime = Math.max(0, Math.min(.995, (e.clientX - r.left) / r.width)) * (vid.duration || v.len); paint(); };
    bar1.addEventListener('click', (e) => e.stopPropagation()); bar1.addEventListener('pointerdown', (e) => { e.stopPropagation(); bar1.setPointerCapture(e.pointerId); bar1.on = 1; seek(e); }); bar1.addEventListener('pointermove', (e) => bar1.on && seek(e)); bar1.addEventListener('pointerup', () => { bar1.on = 0; }); paint();
    const says = v.says || []; return h('section.app.vid', null, bar(''), h('div.body', null, box, h('h2', null, v.title), h('p.gnote', null, `${v.views}  ${age(v.t)}. Saved on this phone.`), h('div.vch', null, h('span.av', null, by(v)[0]), h('b', null, by(v)), h('small', null, v.subs || '')), h('h3.vcn', null, `${says.length || 'No'} ${says.length === 1 ? 'comment' : 'comments'}`), says.map(([who, t, d, up, own]) => h('div.vcm' + (own ? '.re' : ''), null, h('span.av', null, who[0].toUpperCase()), h('div', null, h('small', null, who, h('i', null, age(d))), h('p', null, t), up ? h('small.vup', null, h('i', { html: icon('f:heart') }), String(up)) : null))), h('div.vlist', null, D.videos.filter((x) => x !== v).map(row))));
  }
  return app('vid', 'VidTube', h('p.gnote', null, 'Downloads'), h('div.vlist', null, D.videos.map(row)));
}
