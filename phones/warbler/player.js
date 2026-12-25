// The Warbler, 2004. White in front, steel behind, no buttons except a wheel. Turn it with a thumb, press the middle to choose, MENU to go back.
import { icon } from '../../js/icons.js';

export default function ({ power, id, data: D, h, snd, clue, on, emit, isBagged, S, save, want, when, now }) {
  let root = null, views = null, stack = [], turned = false, song = null, el = null, at = 0, tm = 0;
  const SONGS = D.songs || [], by = Object.fromEntries(SONGS.map((s) => [s[0], s])), I = (n) => h('i.ji', { html: icon('f:' + n) });
  const tag = (e, k) => { e.dataset.id = k; if (isBagged(k)) e.classList.add('bagd'); return e; };
  const day = (t) => { const w = when(t); return `${w.mon} ${w.d}, ${w.y}, ${w.time} ${w.ap}`; }, mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const alive = () => !!root?.isConnected && !root.closest('.off');

  /* one screen of a list. The wheel moves a bar, and the list follows it */
  const push = (v) => { stack.at(-1)?.classList.remove('in'); v.classList.add('jv'); views.append(v); stack.push(v); v.getBoundingClientRect(); v.classList.add('in'); v.shown?.(); head(); };
  const pop = () => { if (stack.length < 2) return false; const v = stack.pop(); v.classList.remove('in'); v.gone?.(); setTimeout(() => v.remove(), 220); stack.at(-1).classList.add('in'); stack.at(-1).again?.(); head(); return true; };
  function menu(title, rows) {
    let i = 0; const v = h('section.jl', { 'data-t': title }), box = h('div.jb'); v.append(box);
    const L = () => (typeof rows === 'function' ? rows() : rows).filter(Boolean); let cur = L();
    const paint = () => { cur = L(); i = Math.min(i, cur.length - 1); box.replaceChildren(...cur.map((r, k) => { const b = h('button.jr' + (k === i ? '.on' : '') + (r.id && want.ids.has(r.id) && !isBagged(r.id) ? '.hot' : ''), { 'data-app': r.app || null, onclick: () => { i = k; mark(); pick(); } }, h('span', null, r.t), r.v ? h('em', null, r.v) : r.go ? I('caret-right') : null); return r.id ? tag(b, r.id) : b; })); mark(); };
    const mark = () => { [...box.children].forEach((b, k) => b.classList.toggle('on', k === i)); const b = box.children[i]; if (b) { const lo = b.offsetTop, hi = lo + b.offsetHeight; if (lo < box.scrollTop) box.scrollTop = lo; if (hi > box.scrollTop + box.clientHeight) box.scrollTop = hi - box.clientHeight; } };
    const pick = () => { const r = cur[i]; if (r?.go) { snd.click(1.5); snd.hap(8); r.go(); } };
    v.turn = (d) => { const n = Math.max(0, Math.min(cur.length - 1, i + d)); if (n === i) return false; i = n; mark(); return true; }; v.pick = pick; v.again = paint; v.t0 = title; paint(); return v;
  }
  /* a page of writing */
  function page(k, title, t, body) {
    emit('seen', k); const box = h('div.jb.jtx', null, tag(h('article', null, h('h3', null, title), t && h('p.jd', null, day(t)), body.split('\n').map((l) => h('p', null, l || '\u00a0'))), k)), v = h('section.jl', null, box);
    v.turn = (d) => { const a = box.scrollTop; box.scrollTop += d * 26; return box.scrollTop !== a; }; v.pick = () => {}; v.t0 = 'Notes'; return v;
  }
  /* ---- playing ---- */
  function stop() { clearInterval(tm); if (el) { el.pause(); el = null; } snd.hold1(false); }
  function play(k, list) {
    stop(); song = { k, list: list || SONGS.map((s) => s[0]), on: true }; at = 0; const s = by[k]; el = new Audio(s[4]); el.loop = true; el.volume = vol(); snd.hold1(true); el.play().catch(() => {}); emit('seen', k);
    tm = setInterval(() => { if (!song?.on) return; at += .5; if (at >= s[3]) skip(1); else stack.at(-1)?.tock?.(); }, 500);
  }
  const vol = () => (S.jv ?? .6) * snd.volume();
  const pause = () => { if (!song) return play(SONGS[0][0]), showing(); song.on = !song.on; if (el) song.on ? el.play().catch(() => {}) : el.pause(); snd.hold1(song.on); head(); stack.at(-1)?.tock?.(); };
  const skip = (d) => { if (!song) return; const L = song.list; if (d < 0 && at > 3) { at = 0; if (el) el.currentTime = 0; stack.at(-1)?.tock?.(); return; } play(L[(L.indexOf(song.k) + d + L.length) % L.length], L); stack.at(-1)?.redo?.(); head(); };
  const showing = () => { if (!stack.at(-1)?.redo) push(playing()); };
  function playing() {
    const v = h('section.jn'); let bar, a, b, vb, vt = 0; v.t0 = 'Now Playing';
    v.redo = () => { const s = by[song.k], L = song.list; bar = h('u'); a = h('span'); b = h('span'); vb = h('div.jvol', null, I('speaker-low'), h('i.jbr', null, h('u')), I('speaker-high')); v.replaceChildren(tag(h('article', null, h('small', null, `${L.indexOf(s[0]) + 1} of ${L.length}`), h('b', null, s[1]), h('p', null, s[2]), h('p.jc', null, `Played ${s[5].toLocaleString('en-US')} times`), h('p.jc', null, `Last: ${day(s[6])}`)), s[0]), h('div.jt', null, a, h('i.jbr', null, bar), b), vb); v.tock(); };
    v.tock = () => { const s = by[song.k]; bar.style.width = `${at / s[3] * 100}%`; a.textContent = mmss(at); b.textContent = `-${mmss(s[3] - at)}`; };
    v.turn = (d) => { S.jv = Math.max(0, Math.min(1, (S.jv ?? .6) + d * .05)); if (el) el.volume = vol(); vb.querySelector('u').style.width = `${S.jv * 100}%`; vb.classList.add('in'); clearTimeout(vt); vt = setTimeout(() => vb.classList.remove('in'), 1100); return true; };
    v.pick = () => {}; v.redo(); return v;
  }
  /* ---- the menus ---- */
  const songs = (title, ids) => menu(title, () => ids.map((k) => ({ id: k, t: by[k][1], v: title === 'Most Played' ? String(by[k][5]) : '', go: () => { play(k, ids); push(playing()); } })));
  const main = () => menu('Warbler', () => [
    { t: 'Music', app: 'Music', go: () => push(menu('Music', [{ t: 'Playlists', app: 'Playlists', go: () => push(menu('Playlists', (D.lists || []).map(([n, ids]) => ({ t: n, go: () => push(songs(n, ids)) })))) }, { t: 'Songs', app: 'Songs', go: () => push(songs('Songs', SONGS.map((s) => s[0]))) }, { t: 'Most Played', app: 'Most Played', go: () => push(songs('Most Played', [...SONGS].sort((a, b) => b[5] - a[5]).map((s) => s[0]))) }])) },
    { t: 'Notes', app: 'Notes', go: () => push(menu('Notes', () => (D.notes || []).map(([k, t, n, body]) => ({ id: k, t: n, go: () => push(page(k, n, t, body.replace(/^[^\n]*\n\n?/, ''))) })))) },
    { t: 'Clock', app: 'Clock', go: () => push(clock()) },
    { t: 'About', app: 'About', go: () => push(menu('About', [{ t: 'Songs', v: String(SONGS.length) }, { t: 'Capacity', v: '18.5 GB' }, { t: 'Available', v: '18.4 GB' }, { t: 'Version', v: '3.1.1' }, { t: 'Made in', v: '2004' }])) },
    song && { t: 'Now Playing', go: () => push(playing()) }]);
  const clock = () => { const v = h('section.jk'); v.t0 = 'Clock'; v.again = () => { const n = now(); v.replaceChildren(h('b', null, n.time, h('small', null, ' ' + n.ap)), h('p', null, `${n.wd}, ${n.month} ${n.d}`)); }; v.again(); v.turn = () => false; v.pick = () => {}; return v; };
  /* ---- the lock: four wheels, one thumb ---- */
  function lock() {
    let i = 0, c = [0, 0, 0, 0]; const v = h('section.jo', null, I('lock-simple'), h('p', null, 'Enter the combination'), h('div.jw')), row = v.lastChild, tip = clue(D.hint); if (tip) v.append(tip); v.t0 = 'Locked';
    const paint = () => row.replaceChildren(...c.map((n, k) => h('button' + (k === i ? '.on' : ''), { 'aria-label': `Number ${k + 1}: ${n}`, onclick: () => { i = k; paint(); snd.click(1.6); } }, h('i', null, String((n + 9) % 10)), h('b', null, String(n)), h('i', null, String((n + 1) % 10)))));
    const check = () => { const s = c.join(''); if (s === D.code) { S.open[id] = 1; save(); snd.click(.8); snd.hap([15, 40, 25]); emit('open', id); stack = []; views.replaceChildren(); push(main()); } else { emit('badcode', id, s); tip?.miss(); snd.hap([40, 40, 40]); row.classList.remove('shake'); row.getBoundingClientRect(); row.classList.add('shake'); i = 0; setTimeout(paint, 320); } };
    v.turn = (d) => { c[i] = (c[i] + d + 100) % 10; paint(); return true; }; v.pick = () => { snd.click(1.5); snd.hap(8); if (i < 3) { i++; paint(); } else check(); }; v.digit = (n) => { if (n === '<') { i = Math.max(0, i - 1); c[i] = 0; return paint(); } c[i] = +n; if (i < 3) { i++; paint(); } else { paint(); setTimeout(check, 120); } }; v.back = () => { if (i) { i--; paint(); } }; paint(); return v;
  }
  const head = () => { if (!root) return; const t = root.querySelector('.jhd'); t.replaceChildren(h('i.jq', null, song ? I(song.on ? 'play' : 'pause') : ''), h('b', null, stack.at(-1)?.t0 || 'Warbler'), h('i.jbat', { style: `--b:${power(id)}%` })); };

  /* ---- the wheel. How far a thumb has gone round is all that matters ---- */
  function wheel() {
    const w = h('div.wheel', { role: 'slider', 'aria-label': 'Click wheel. Turn to scroll, press the middle to choose', 'aria-valuenow': '0', tabindex: '0' }), mid = h('button.wmid', { 'aria-label': 'Choose', onclick: () => { hint(1); stack.at(-1).pick(); } }); let a0 = null, sum = 0, moved = 0, p0 = null;
    const ang = (e) => { const r = w.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
    const step = (d) => { if (stack.at(-1).turn?.(d) !== false) { snd.tick(); snd.hap(4); } hint(1); };
    w.addEventListener('pointerdown', (e) => { if (e.target.closest('.wmid')) return; w.setPointerCapture(e.pointerId); a0 = ang(e); sum = moved = 0; p0 = [e.clientX, e.clientY]; });
    w.addEventListener('pointermove', (e) => { if (a0 == null) return; const a = ang(e); let d = a - a0; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; a0 = a; sum += d; moved += Math.abs(d); const by1 = .40; while (Math.abs(sum) >= by1) { step(Math.sign(sum)); sum -= Math.sign(sum) * by1; } });
    w.addEventListener('pointerup', (e) => { if (a0 == null) return; const a = ang(e); a0 = null; if (moved > .16) return; snd.click(1.3); snd.hap(8); const q = Math.round(a / (Math.PI / 2)); if (q === -1) { if (stack[0]?.digit) stack[0].back(); else pop(); } else if (q === 1) pause(); else if (q === 0) stack[0]?.digit ? step(1) : skip(1); else stack[0]?.digit ? step(-1) : skip(-1); });
    w.addEventListener('pointercancel', () => { a0 = null; }); w.append(mid); return w;
  }
  const hint = (ok) => { if (ok) { S.flags.jwheel = 1; root?.querySelector('.jtip')?.remove(); } };
  const over = () => { turned = !turned; root.classList.toggle('turned', turned); snd.put?.(); snd.hap(10); };
  on('minute', () => { if (alive()) { stack.at(-1)?.t0 === 'Clock' && stack.at(-1).again(); head(); } });
  on('bag', () => { if (root) root.querySelectorAll('[data-id]').forEach((e) => e.classList.toggle('bagd', isBagged(e.dataset.id))); });
  addEventListener('visibilitychange', () => { if (document.hidden && song?.on) pause(); });
  return {
    build() {
      stack = []; turned = false; views = h('div.jviews'); const dir = `phones/${D.model}/`;
      root = h('div.phone.warbler', null, h('div.jcard', null, h('div.jf', null, h('img', { src: dir + 'front.webp', alt: '', draggable: 'false' }), h('div.jlcd', null, h('header.jhd'), views, h('i.jg')), wheel()), h('div.jr0', null, h('img', { src: dir + 'back.webp', alt: `The back. Engraved: ${D.engraved || ''}`, draggable: 'false' }))), !S.flags.jwheel && h('p.jtip.strip', null, 'slide your thumb around the wheel'), h('button.strip.jturn', { onclick: over }, 'turn it over'));
      if (S.open[id] || !D.code) push(main()); else push(lock()); return root;
    },
    leave() { if (song?.on) pause(); }, fresh() { stack.at(-1)?.again?.(); head(); }, back: () => { if (turned) { over(); return true; } return pop(); }, unlocked: () => !stack[0]?.digit, reading: () => '',
    keyboard(e) { const v = stack.at(-1); if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); v.turn(1); snd.tick(); } if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); v.turn(-1); snd.tick(); } if (e.key === 'Enter' && !e.target.closest?.('button')) v.pick(); if (e.key === ' ') { e.preventDefault(); pause(); } if (e.key === 'Escape') pop(); if (v.digit && /^\d$/.test(e.key)) v.digit(e.key); if (v.digit && e.key === 'Backspace') v.digit('<'); },
  };
}
