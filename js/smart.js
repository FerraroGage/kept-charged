// The touch phones: 2014, 2018 and 2026. Same bones, different skins (see css/phones.css).
import { S, OPT, save, h, on, emit, when, now, isToday, isYesterday, isBagged, nameOf, photo as src, thumb, BENCH, PHONES, want } from './state.js';
import { icon } from './icons.js';
import { vidtube, moth } from './apps.js';
import { glance, browser as web, attic, voicemail } from './web.js';
import { kudosApp } from './kudos.js';
import * as snd from './sound.js';

const I = (n) => h('i.ic', { html: icon(n) });

export function make(dev) {
  const D = BENCH[dev], M = PHONES[D.model], old = M.skin === 'orrin', mid = M.skin === 'pico', neu = M.skin === 'vela', w8 = old ? 'l:' : 'f:', air0 = dev === 'wh';
  const live = () => D.live || [];
  const hot = (ids) => ids.some((id) => want.ids.has(id) && !isBagged(id));
  let root, views, stack = [], sb, playing = null;
  const tagd = (el, id) => { el.dataset.id = id; if (isBagged(id)) el.classList.add('bagd'); return el; };

  /* navigation */
  const push = (v, kind = 'slide') => { v.classList.add('view', kind); stack.at(-1)?.classList.add('under'); views.append(v); stack.push(v); v.getBoundingClientRect(); v.classList.add('in'); v.dispatchEvent(new Event('shown')); };
  const pop = () => { if (stack.length < 2) return; const v = stack.pop(); stop(); v.classList.remove('in'); stack.at(-1).classList.remove('under'); stack.at(-1).refresh?.(); setTimeout(() => v.remove(), 260); };
  /* put one screen where another was, without the slide */
  const swap = (v) => { const o = stack.pop(); v.classList.add('view', 'slide', 'in'); views.append(v); stack.push(v); setTimeout(() => o.remove(), 60); };
  const home = () => { while (stack.length > 2) stack.pop().remove(); pop(); };
  const bar = (t, sub) => h('header.bar', null, h('button.back', { onclick: pop, 'aria-label': 'Back' }, I(old ? 'l:caret-left' : 'caret-left')), h('div.tt', null, h('b', null, t), sub && h('small', null, sub)));
  const app = (cls, t, ...body) => h('section.app.' + cls, null, bar(t), h('div.body', null, ...body));

  /* lock screen */
  function lock() {
    const v = h('section.view.lock.in'); let code = '', bad = 0, wait = 0;
    const dots = h('div.dots'), need = (D.code || '').length; const msg = h('p.pm', null, old ? 'Enter Passcode' : 'Enter passcode');
    const paint = () => dots.replaceChildren(...Array.from({ length: need }, (_, i) => h('i' + (i < code.length ? '.on' : ''))));
    const tap = (n) => { if (wait) return; snd.click(1.2); snd.hap(6); if (n === '<') code = code.slice(0, -1); else if (code.length < need) code += n; paint(); if (code.length === need) setTimeout(check, 130); };
    const check = () => { if (code === D.code) { S.open[dev] = 1; save(); v.classList.add('gone'); setTimeout(() => { v.remove(); }, 320); stack = []; push(homeScreen(), 'zoom'); emit('open', dev); return; }
      code = ''; paint(); bad++; emit('badcode'); snd.hap([40, 40, 40]); dots.classList.remove('shake'); dots.getBoundingClientRect(); dots.classList.add('shake'); if (bad % 5 === 0) { wait = 15; const t = setInterval(() => { wait--; msg.textContent = wait ? `Try again in ${wait}` : 'Enter passcode'; if (!wait) clearInterval(t); }, 1000); } };
    v.digit = tap; paint();
    const pad = h('div.pad', null, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '<'].map((n) => n ? h('button', { onclick: () => tap(n), 'aria-label': n === '<' ? 'Delete' : n }, n === '<' ? 'Delete' : n) : h('span')));
    const face = h('div.face', null, ...(old ? [h('time.big', null, now().time), h('p.date', null, `${now().wd}, ${now().month} ${now().d}`)] : [h('p.date', null, `${now().wd}, ${now().month} ${now().d}`), h('time.big', null, now().time)]), h('div.notes', null, (D.lock || []).map(([k, t, d]) => h('div.nt', null, h('span.ni', { html: icon(w8 + (k === 'missed' ? 'phone' : old ? 'chat-text' : 'chat-circle-dots')) }), h('div', null, h('b', null, k === 'missed' ? 'Missed call' : nameOf(k).split(' ')[0]), h('p', null, t)), h('small', null, isToday(d) ? when(d).time : isYesterday(d) ? 'Yesterday' : `${when(d).mon} ${when(d).d}`)))), h('button.unlock', { onclick: () => v.classList.add('ask') }, old ? 'slide up to unlock' : neu ? 'Swipe up to open' : ''), neu && h('div.corner', null, h('span', { html: icon('f:flashlight') }), h('span', { html: icon('f:camera') })));
    let y0 = null; face.addEventListener('pointerdown', (e) => { y0 = e.clientY; }); face.addEventListener('pointerup', (e) => { if (y0 != null && y0 - e.clientY > 40) v.classList.add('ask'); y0 = null; });
    v.append(h('div.wall'), face, h('div.code', null, msg, dots, pad, h('button.cancel', { onclick: () => { v.classList.remove('ask'); code = ''; paint(); } }, 'Cancel')));
    v.tickClock = () => { face.querySelector('time.big').textContent = now().time; }; return v;
  }

  /* home screen */
  const offline = (t) => () => { const v = app('off', t, h('div.offl', null, h('b', null, 'No connection'), h('p', null, 'This phone is on HCSO-EVIDENCE, a restricted network.'))); return v; };
  function homeScreen() {
    const F = { messages, photos, calls, notes, sounds, settings, mail, calendar, maps, browser, camera: offline('Camera'), weather: offline('Weather'), social: () => glance({ D, dev, app, push, tagd }), attic: () => attic({ D, dev, app, push, cell: (a) => a.map((p, i) => cell(a, p, i)), doc, tagd, swap }), kudos: () => kudosApp({ app }), video: () => vidtube({ D, app, push, bar }), game: () => moth({ D, dev, app }) };
    const has = { messages: 'threads', photos: 'photos', calls: 'calls', notes: 'notes', sounds: 'memos', mail: 'mail', calendar: 'cal', maps: 'places', browser: 'history', social: 'feed', video: 'videos', attic: 'attic' };
    const A = [M.apps, M.dock || []].map((a) => a.filter((x) => x[0] !== 'attic' || D.attic).map(([id, label, ic, c]) => [label, ic, has[id] && !D[has[id]] ? offline(label) : F[id] || offline(label), c, id]));
    const v = h('section.home');
    v.refresh = () => {
      const un = live().reduce((n, t) => n + t.msgs().filter((m) => !m.me && !m.seen).length, 0);
      const HOT = { messages: () => (D.threads || []).some((t) => hot(idsOf(t))), photos: () => hot([...(D.photos || []), ...(D.deleted || [])].map((p) => 'p.' + p[0])), mail: () => hot((D.mail || []).map((m) => m[0])), notes: () => hot((D.notes || []).map((m) => m[0])), social: () => false };
      const btn = ([n, i, f, c, k]) => h('button.appi' + (HOT[k]?.() ? '.hot' : ''), { 'data-app': n, onclick: () => { snd.click(1); push(f(), 'zoom'); emit('app', [dev, k, A.flat().map((a) => a[4])]); } }, h('span.sq.' + c, { html: icon(w8 + i) }), k === 'messages' && un ? h('em', null, String(un)) : null, h('span.lb', null, n));
      v.replaceChildren(...[h('div.wall'), !old && h('div.hero', null, h('time', null, now().time), h('p', null, `${now().wd}, ${now().month} ${now().d}`)), neu && D.cal?.length && h('button.wid', { onclick: () => push(calendar(), 'zoom') }, h('small', null, `${when(D.cal[0][0]).wd}, ${when(D.cal[0][0]).mon} ${when(D.cal[0][0]).d}`), h('b', null, D.cal[0][1])), h('div.grid', null, A[0].map(btn)), A[1].length ? h('div.dock', null, A[1].map(btn)) : ''].filter(Boolean));
    };
    v.refresh(); return v;
  }
  const calendar = () => app('calls', `${when(D.cal[0][0]).mon} ${when(D.cal[0][0]).y}`, h('div.rows', null, D.cal.map(([t, x]) => { const w = when(t); return h('div.row', null, h('span.cd', null, h('small', null, w.wd.slice(0, 3)), h('b', null, String(w.d))), h('span.rt', null, h('b', null, x))); })));
  const maps = () => app('calls', 'Saved places', h('p.hint', null, 'Map tiles can\u2019t load on this network.'), h('div.rows', null, D.places.map(([a, b]) => h('div.row', null, I('f:map-trifold'), h('span.rt', null, h('b', null, a), h('small', null, b))))));
  const browser = () => web({ D, dev, app, push, bar, tagd });

  /* messages */
  const lastOf = (t) => { if (t.live) { const m = t.msgs().at(-1); return { t: m.t, s: m.text || 'Photo', n: t.msgs().some((x) => !x.me && !x.seen) }; } const m = t.msgs.at(-1); return { t: m[0], s: m[2] || 'Photo' }; };
  const idsOf = (t) => (t.live ? [] : t.msgs.map((m, i) => (m[3]?.img ? 'p.' + m[3].img : `${dev}.${t.id}.${i}`)));
  function messages() {
    const v = app('msgs', 'Messages', h('div.rows'));
    v.refresh = () => { const T = [...live().filter((t) => t.msgs().length), ...[...(D.threads || [])].sort((a, b) => (a.msgs.at(-1)[0] < b.msgs.at(-1)[0] ? 1 : -1))]; v.querySelector('.rows').replaceChildren(...T.map((t) => { const l = lastOf(t), d = when(l.t); return h('button.row' + (l.n ? '.new' : '') + (hot(idsOf(t)) ? '.hot' : ''), { 'data-th': t.id, onclick: () => push(thread(t)) }, h('span.av', t.unknown ? { html: icon('f:user') } : null, t.unknown ? '' : t.name[0]), h('span.rt', null, h('b', null, t.name), h('small', null, l.s)), h('time', null, t.live ? d.time : `${d.mon} ${d.d}`)); })); };
    v.refresh(); return v;
  }
  function thread(t) {
    const list = h('div.chat'); const hd = bar(t.name, t.unknown ? 'Not in contacts' : null); if (neu) hd.querySelector('.tt').prepend(h('span.av', t.unknown ? { html: icon('f:user') } : null, t.unknown ? '' : t.name[0])); const v = h('section.app.thread', null, hd, h('div.body', null, list));
    const draw = () => {
      let day = '', prev = 0, pf = ''; const out = [];
      const ms = t.live ? t.msgs().map((m) => [m.t, m.me ? 'me' : 'them', m.text, { img: m.img }, m.id]) : t.msgs.map((m, i) => [...m.slice(0, 3), m[3] || {}, `${dev}.${t.id}.${i}`]);
      for (const [iso, from, text, x = {}, id] of ms) {
        const w = when(iso), mine = from === 'me' || (from === D.owner_id), stampd = Date.parse(iso + 'Z'); const dkey = iso.slice(0, 10);
        if (dkey !== day || stampd - prev > 36e5) out.push(h('p.ds', null, h('b', null, isToday(dkey) ? 'Today' : `${w.wd.slice(0, 3)}, ${w.mon} ${w.d}${dkey === day ? '' : ', ' + w.y}`), ` ${w.time} ${w.ap}`));
        if (t.with === 'group' && !mine && (from !== pf || dkey !== day)) out.push(h('p.from', null, nameOf(from).split(' ')[0]));
        const b = x.img ? h('div.bub.pic', { onclick: () => push(viewer([[x.img, iso, '']], 0, id), 'zoom') }, h('img', { src: src(x.img), alt: 'Photo', draggable: 'false' })) : h('div.bub', null, text);
        out.push(h('div.m' + (mine ? '.me' : '') + (from === pf && dkey === day ? '.join' : ''), null, tagd(b, id)));
        if (x.read) out.push(h('p.read', null, 'Read ' + x.read)); day = dkey; prev = stampd; pf = from;
      }
      list.replaceChildren(...out);
      if (t.live) { t.msgs().forEach((m) => { m.seen = 1; }); save(); const q = t.quick?.() || []; if (q.length) list.append(h('div.quick' + (t.stack ? '.stack' : ''), null, q.map((s, i) => h('button', { onclick: () => t.pick(i, s) }, s)))); if (t.typing?.()) list.append(h('div.m', null, h('div.bub.dots3', null, h('i'), h('i'), h('i')))); }
      else v.querySelector('.compose')?.remove(), v.append(h('div.compose', null, !old && I('plus'), h('span', null, (air0 && S.airplane) || old ? 'No service' : mid ? 'Text message' : 'Message')));
      const b = v.querySelector('.body'); b.scrollTop = b.scrollHeight; requestAnimationFrame(() => { b.scrollTop = b.scrollHeight; });
    };
    v.live = t.live ? t.id : ''; v.redraw = draw; v.addEventListener('shown', draw); draw(); if (!t.live) emit('seen', `${dev}.${t.id}`); return v;
  }

  /* photos */
  const cell = (arr, [p, t], i) => tagd(h('button.ph', { onclick: () => push(viewer(arr, i), 'zoom'), 'aria-label': when(t).full }, h('img', { src: thumb(p), alt: '', loading: 'lazy', draggable: 'false' })), 'p.' + p);
  function photos() {
    const cells = (arr) => arr.map((p, i) => cell(arr, p, i));
    const groups = {}; D.photos.forEach((p) => { const w = when(p[1]); (groups[old ? `${w.mon} ${w.y}` : `${w.mon} ${w.d}`] ||= []).push(p); });
    const parts = Object.entries(groups).flatMap(([k, a]) => [h('h3', null, k), h('div.pg', null, cells(D.photos).filter((_, i) => a.includes(D.photos[i])))]);
    const album = (t, ic, L, note) => h('button.del' + (hot(L.map((p) => 'p.' + p[0])) ? '.hot' : ''), { onclick: () => push(app('photos', t, note && h('p.hint', null, note), h('div.pg' + (t === 'Screenshots' ? '.tall' : ''), null, cells(L)))) }, I(ic), h('span', null, t), h('small', null, String(L.length)));
    const v = app('photos', 'Photos', D.shots && album('Screenshots', 'f:image', D.shots), ...parts, D.wiped && h('button.del', { onclick: () => { emit('seen', 'deleted'); push(app('photos', 'Recently Deleted', h('p.wiped', null, D.wiped))); } }, I('f:trash'), h('span', null, 'Recently Deleted'), h('small', null, '0')), D.deleted && h('button.del' + (hot(D.deleted.map((p) => 'p.' + p[0])) ? '.hot' : ''), { onclick: () => { emit('seen', 'deleted'); push(app('photos', 'Recently Deleted', h('p.hint', null, 'Kept for 30 days. 21 days left.'), h('div.pg', null, cells(D.deleted)))); } }, I('f:trash'), h('span', null, 'Recently Deleted'), h('small', null, String(D.deleted.length))));
    return v;
  }
  function viewer(arr, i0, id0) {
    let i = i0, z = 1, x = 0, y = 0; const im = h('img', { alt: 'Photo', draggable: 'false' }), cap = h('div.cap'), stage = h('div.stage', null, im);
    const v = h('section.viewer', null, stage, h('button.x', { onclick: pop, 'aria-label': 'Close photo' }, I(old ? 'l:caret-left' : 'x')), cap); stage.lb = 1;
    const place = () => { im.style.transform = `translate(${x}px,${y}px) scale(${z})`; };
    const show = () => { const [p, t, loc] = arr[i]; im.src = src(p); z = 1; x = y = 0; place(); const w = when(t); cap.replaceChildren(h('b', null, `${w.wd}, ${w.mon} ${w.d}, ${w.y}`), h('span', null, `${w.time} ${w.ap}${loc ? '  ' + loc : ''}`)); stage.dataset.id = id0 || 'p.' + p; stage.classList.toggle('bagd', isBagged('p.' + p)); if (!S.flags.zoomed) { im.classList.remove('breathe'); im.getBoundingClientRect(); im.classList.add('breathe'); } emit('seen', 'p.' + p); };
    const P = new Map(); let d0 = 0, z0 = 1, sx = 0, sy = 0, moved = 0, lt = 0;
    stage.addEventListener('pointerdown', (e) => { stage.setPointerCapture(e.pointerId); P.set(e.pointerId, e); sx = e.clientX; sy = e.clientY; moved = 0; if (P.size === 2) { const [a, b] = [...P.values()]; d0 = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); z0 = z; } });
    stage.addEventListener('pointermove', (e) => { const o = P.get(e.pointerId); if (!o) return; const dx = e.clientX - o.clientX, dy = e.clientY - o.clientY; P.set(e.pointerId, e); if (P.size === 2) { const [a, b] = [...P.values()]; z = Math.min(5, Math.max(1, z0 * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / d0)); moved = 1; S.flags.zoomed = 1; } else if (z > 1) { x += dx; y += dy; } const r = stage.getBoundingClientRect(), mx = r.width * (z - 1) / 2, my = r.height * (z - 1) / 2; x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y)); place(); });
    const end = (e) => { if (!P.delete(e.pointerId) || e.type !== 'pointerup') return; const dx = e.clientX - sx, dy = e.clientY - sy; if (moved) return; if (z === 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { const n = i + (dx < 0 ? 1 : -1); if (arr[n]) { i = n; show(); } return; } if (Math.hypot(dx, dy) < 8) { if (e.timeStamp - lt < 320) { z = z > 1 ? 1 : 2.6; const r = stage.getBoundingClientRect(); x = z > 1 ? (r.width / 2 - (e.clientX - r.left)) * 1.6 : 0; y = z > 1 ? (r.height / 2 - (e.clientY - r.top)) * 1.6 : 0; place(); S.flags.zoomed = 1; lt = 0; } else lt = e.timeStamp; } };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end); v.redraw = () => stage.classList.toggle('bagd', isBagged('p.' + arr[i][0])); show(); return v;
  }

  /* everything else */
  const calls = () => app('calls', 'Recents', D.voicemail && h('button.row.vmr', { onclick: () => push(voicemail({ D, dev, app, player: memoRows, swap })) }, I(old ? 'l:phone' : 'f:voicemail'), h('span.rt', null, h('b', null, 'Voicemail'), h('small', null, `${D.voicemail.msgs.length} saved`))), h('div.rows', null, D.calls.map(([t, d, n, x], i) => { const w = when(t); return tagd(h('div.row' + (/Missed/.test(x) ? '.miss' : ''), null, h('span.rt', null, h('b', null, n), h('small', null, (d === 'out' ? 'Outgoing. ' : '') + x)), h('time', null, `${w.mon} ${w.d}`, h('br'), `${w.time} ${w.ap}`)), `${dev}.call.${i}`); })));
  const doc = (cls, id, t, title, body, from) => { const w = when(t); const a = h('article', null, from && h('p.fr', null, h('b', null, from), h('br'), 'to me'), h('p.dt', null, w.full), body.split('\n').map((l, i) => h(i === 0 && !from ? 'h2' : 'p', null, l || '\u00a0'))); const v = h('section.app.' + cls, null, bar(from ? title : ''), h('div.body', null, tagd(a, id))); return v; };
  const notes = () => app('notes', 'Notes', h('div.rows', null, D.notes.map(([id, t, title, body]) => h('button.row', { onclick: () => push(doc('note', id, t, title, body)) }, h('span.rt', null, h('b', null, title), h('small', null, body.split('\n').slice(2).join(' ').trim())), h('time', null, `${when(t).mon} ${when(t).d}`)))));
  const mail = () => app('mail', 'Inbox', h('div.rows', null, D.mail.map(([id, t, f, s, b]) => h('button.row', { onclick: () => push(doc('letter', id, t, s, b, nameOf(f))) }, h('span.rt', null, h('b', null, nameOf(f)), h('span', null, s), h('small', null, b.split('\n').slice(2).join(' ').trim())), h('time', null, `${when(t).mon} ${when(t).d}`)))));
  function stop() { if (playing) { clearInterval(playing.i); playing.off(); playing = null; } snd.stopRec(); }
  const sounds = () => app('sounds', [...M.apps, ...(M.dock || [])].find((a) => a[0] === 'sounds')?.[1] || 'Recordings', h('div.rows', null, memoRows(D.memos || [])));
  const memoRows = (L) => L.map(([id, t, n, len, kind, caps, x]) => {
    const w = when(t), line = h('p.cc'), pg = h('i'), btn = h('button.pl', { 'aria-label': 'Play ' + n }, I(w8 + 'play'));
    const wave = h('div.wv', null, Array.from({ length: 48 }, (_, k) => h('u', { style: `height:${10 + Math.abs(Math.sin(k * 1.3 + len) * Math.cos(k * 0.5)) * 88}%` })), pg);
    btn.onclick = () => { const was = playing?.id === id; stop(); if (was) return; snd.play(kind, len); const t0 = performance.now(); btn.innerHTML = icon(w8 + 'stop'); playing = { id, off: () => { btn.innerHTML = icon(w8 + 'play'); pg.style.width = 0; line.textContent = ''; }, i: setInterval(() => { const s = (performance.now() - t0) / 1000; pg.style.width = `${Math.min(100, s / len * 100)}%`; if (OPT.captions) line.textContent = caps.filter((c) => c[0] <= s).at(-1)?.[1] || ''; if (s > len) { stop(); emit('seen', id); } }, 120) }; };
    return tagd(h('div.rec', null, btn, h('div.rb', null, h('b', null, n), h('small', null, `${w.mon} ${w.d}, ${w.time} ${w.ap}, 0:${String(len).padStart(2, '0')}`), x?.wip && h('span.wip', null, x.wip), wave, line)), id);
  });
  const air = () => { S.airplane = S.airplane ? 0 : 1; save(); snd.click(1); bars(); root.querySelectorAll('[data-air]').forEach((x) => { x.setAttribute(x.classList.contains('sw') ? 'aria-checked' : 'aria-pressed', S.airplane ? 'true' : 'false'); }); emit('air'); };
  const airSw = () => h('button.sw', { role: 'switch', 'aria-checked': S.airplane ? 'true' : 'false', 'aria-label': 'Airplane mode', 'data-air': '1', onclick: air }, h('i'));
  /* quick settings, pulled down from the top edge */
  function shade() {
    if (root.querySelector('.shade')) return; const scr = root.querySelector('.screen'); const off = () => { sh.classList.remove('in'); setTimeout(() => sh.remove(), 260); };
    const tile = (i, t, sub, on, f, x = {}) => { const b = h('button.tile', { 'aria-pressed': on ? 'true' : 'false', ...x, onclick: f || (() => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); snd.click(1); }) }, h('i', { html: icon('f:' + i) }), h('span', null, h('b', null, t), h('small', null, sub))); return b; };
    const nt = live().flatMap((t) => t.msgs().filter((m) => !m.me).slice(-1).map((m) => [t, m])).map(([t, m]) => h('button.nt', { onclick: () => { off(); api.openLive(t.id); } }, h('span.ni', { html: icon('f:chat-circle-dots') }), h('div', null, h('b', null, t.name), h('p', null, m.text || 'Sent a photo')), h('small', null, when(m.t).time)));
    const sh = h('div.shade', null, h('div.sbk', { onclick: off }), h('div.spn', null, h('p.st', null, h('b', null, now().time), ` ${now().wd.slice(0, 3)}, ${now().mon} ${now().d}`), h('div.tiles', null, tile('wifi-high', 'Wi-Fi', 'HCSO-EVIDENCE', 1, () => {}), tile('airplane-tilt', 'Airplane', 'mode', air0 && S.airplane, air0 ? air : null, air0 ? { 'data-air': '1' } : {}), tile('bluetooth', 'Bluetooth', 'No devices', 0), tile('flashlight', 'Flashlight', 'Off', 0)), h('input.bri', { type: 'range', min: 0.35, max: 1, step: 0.01, value: S.bri || 1, 'aria-label': 'Brightness', oninput: (e) => { S.bri = +e.target.value; dim(); } }), nt.length ? nt : h('p.nn', null, 'No notifications')));
    let y0 = 0; sh.addEventListener('pointerdown', (e) => { y0 = e.clientY; }); sh.addEventListener('pointerup', (e) => { if (y0 - e.clientY > 50) off(); }); scr.append(sh); sh.getBoundingClientRect(); sh.classList.add('in');
  }
  const dim = () => { const v = root.querySelector('.views'); v.style.filter = S.bri && S.bri < 1 ? `brightness(${S.bri})` : ''; };
  function settings() {
    if (old) return app('sett', 'Settings', h('div.rows', null, (D.about || [['Phone', M.name]]).map(([a, b]) => h('div.row', null, h('span.rt', null, h('b', null, a)), h('time', null, b)))));
    const sw = airSw();
    return app('sett', 'Settings', h('div.rows', null, h('div.row', null, I('f:airplane-tilt'), h('span.rt', null, h('b', null, 'Airplane mode')), sw)), h('h3', null, D.wifiName ? `${D.wifiName} devices this phone remembers` : 'Wi-Fi networks this phone remembers'), h('div.rows', null, (D.wifi || []).map(([n, d], i) => tagd(h('div.row', null, I(D.wifiName ? 'f:bluetooth' : 'f:wifi-high'), h('span.rt', null, h('b', null, n), h('small', null, d))), `${dev}.wifi.${i}`))));
  }

  /* shell */
  const bars = () => sb?.replaceChildren(h('span', null, old ? 'No SIM' : now().time), ...(old ? [h('span', null, `${now().time} ${now().ap}`)] : []), h('span.r', null, !old && I(air0 && S.airplane ? 'f:airplane-tilt' : 'f:wifi-high'), '100%', h('i.bat')));
  function build() {
    stack = []; sb = h('div.sb'); views = h('div.views'); const scr = h('div.screen', null, views, sb, old && h('i.crack', { style: `background-image:url("${new URL(D.crack ? src(D.crack) : M.crack ? M.dir + M.crack : 'img/bodies/crack.webp', location.href)}")` }), h('i.wear'));
    if (mid) root = h('div.phone.pico', null, scr, h('div.soft', null, h('button', { onclick: pop, 'aria-label': 'Back' }, I('caret-left')), h('button', { onclick: () => home(), 'aria-label': 'Home' }, I('circle')), h('span', null, I('square'))));
    else root = old ? h('div.phone.orrin', null, h('div.ear'), scr, h('button.hk', { onclick: () => { snd.click(0.6); snd.hap(12); home(); }, 'aria-label': 'Home button' }), h('div.gaffer')) : h('div.phone.vela', null, scr, h('button.gest', { 'aria-label': 'Home', onclick: () => home() }, h('i')));
    if (!old) { const edge = h('div.eb'); let x0 = null; edge.addEventListener('pointerdown', (e) => { x0 = e.clientX; edge.setPointerCapture(e.pointerId); }); edge.addEventListener('pointerup', (e) => { if (x0 != null && e.clientX - x0 > 46) pop(); x0 = null; }); scr.append(edge); }
    if (neu) { const pull = h('button.pull', { 'aria-label': 'Quick settings', onclick: shade }); /* a tap on the status bar, or a swipe down anywhere on the home screen. The very top edge belongs to the real phone */
      let y1 = null, x1 = 0; views.addEventListener('pointerdown', (e) => { y1 = stack.length === 1 && stack[0].classList.contains('home') && e.clientY > 60 ? e.clientY : null; x1 = e.clientX; }); views.addEventListener('pointermove', (e) => { if (y1 != null && e.clientY - y1 > 60 && Math.abs(e.clientX - x1) < 50) { y1 = null; const eat = (ev) => { ev.stopPropagation(); ev.preventDefault(); }; views.addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => views.removeEventListener('click', eat, true), 400); shade(); } }); views.addEventListener('pointerup', () => { y1 = null; }); scr.append(pull); dim(); }
    const g = root.querySelector('.gest'); if (g) { let y0 = null; g.addEventListener('pointerdown', (e) => { y0 = e.clientY; g.setPointerCapture(e.pointerId); }); g.addEventListener('pointerup', (e) => { if (y0 != null && y0 - e.clientY > 24) home(); y0 = null; }); }
    bars(); root.dataset.dev = dev; root.style.setProperty('--wall', D.wall ? `url("${new URL(src(D.wall), location.href)}")` : 'none'); const look = { ...M.look, ...D.look }; for (const [k, v] of Object.entries({ accent: look.accent, soft: look.soft, face: look.font })) if (v) root.style.setProperty('--' + k, v);
    if (S.open[dev] || !D.code) push(homeScreen(), 'zoom'); else { const l = lock(); views.append(l); stack.push(l); } return root;
  }
  const alive = () => root?.isConnected;
  on('minute', () => { if (alive()) { bars(); stack[0]?.tickClock?.(); if (stack.length === 1) stack[0]?.refresh?.(); } });
  on('bag', (id) => { if (!alive()) return; root.querySelectorAll('[data-id]').forEach((e) => { const k = e.dataset.id; e.classList.toggle('bagd', isBagged(k) || (e.querySelector?.('img') && isBagged(id) && e.querySelector('img').src.includes(id.replace('p.', '') + '.webp'))); }); });
  on('live', () => { if (!alive() || !D.live) return; const v = stack.at(-1); if (v?.live) v.redraw(); else v?.refresh?.(); });
  const api = { build, leave: stop, openApp: (id) => { if (stack[0]?.digit) return; home(); setTimeout(() => root.querySelector(`[data-app="${[...M.apps, ...(M.dock || [])].find((a) => a[0] === id)?.[1]}"]`)?.click(), 40); }, back: () => { if (root.querySelector('.shade')) { root.querySelector('.sbk').click(); return true; } if (stack.length < 2) return false; pop(); return true; }, reading: () => alive() && stack.at(-1)?.live, openLive: (id) => { const t = live().find((x) => !id || x.id === id); if (!t || stack.at(-1)?.live === t.id || !stack.at(-1)?.classList) return; if (stack[0]?.digit) return; home(); setTimeout(() => push(thread(t)), 10); }, fresh: () => { if (stack.length === 1) stack[0]?.refresh?.(); else stack.at(-1)?.refresh?.(); }, unlocked: () => !stack[0]?.digit, keyboard(e) { if (e.key === 'Escape') pop(); const l = stack[0]; if (l?.digit) { l.classList.add('ask'); if (/^\d$/.test(e.key)) l.digit(e.key); if (e.key === 'Backspace') l.digit('<'); } } };
  return api;
}
