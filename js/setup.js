// Things you do to a phone, not with it: moving the apps, changing the wallpaper, and everything in Settings.
import { S, save, h, on, emit, when, now, photo as src, thumb, nameOf } from './state.js';
import { icon } from './icons.js';
import { level, has } from './power.js';
import * as snd from './sound.js';

/* ---- the wallpaper ---- */
const PLAIN = ['#1d2b3a', '#3b2a35', '#24382f', '#4a3a26'];
export const wallOf = (dev, D) => S.wall?.[dev] || D.wall || PLAIN[0];
export const wallCss = (w) => (w[0] === '#' ? `linear-gradient(${w},${w})` : `url("${new URL(src(w), location.href)}")`);

/* ---- moving apps: hold one down until they wobble, then drag. Works the way it does on a real phone ---- */
export const orderOf = (dev, L, where) => { const o = S.homes?.[dev]?.[where]; if (!o) return L[where]; const all = [...L.grid, ...L.dock], got = o.map((id) => all.find((a) => a[4] === id)).filter(Boolean); const both = [...(S.homes[dev].grid || []), ...(S.homes[dev].dock || [])]; return where === 'grid' ? [...got, ...all.filter((a) => !both.includes(a[4]))] : got; };
export function arrange(v, dev, { L, refresh }) {
  let el = null, id = '', tm = 0, x0 = 0, y0 = 0, pid = null, last = 0; const edit = () => v.classList.contains('edit');
  const lists = () => ({ grid: orderOf(dev, L, 'grid').map((a) => a[4]), dock: orderOf(dev, L, 'dock').map((a) => a[4]) });
  const spots = () => [...v.querySelectorAll('.appi')].filter((b) => b.dataset.k !== id).map((b) => { const r = b.getBoundingClientRect(); return { k: b.dataset.k, dock: !!b.closest('.dock'), x: r.left + r.width / 2, y: r.top + r.height / 2, r }; });
  const done = () => { if (!edit()) return; v.classList.remove('edit'); snd.click(.8); refresh(); };
  const lift = () => { const b = v.querySelector(`.appi[data-k="${id}"]`); if (!b) return; el = b; b.classList.add('lift'); };
  const start = (e, b) => { if (!edit()) { v.classList.add('edit'); snd.hap(28); snd.click(1.5); if (!S.flags.moved) { S.flags.moved = 1; save(); emit('moved', dev); } } id = b.dataset.k; lift(); };
  const settle = (n) => { /* everything glides to its new place */ const was = Object.fromEntries([...v.querySelectorAll('.appi')].map((b) => [b.dataset.k, b.getBoundingClientRect()])); (S.homes ||= {})[dev] = n; save(); refresh(); v.classList.add('edit'); lift(); v.querySelectorAll('.appi').forEach((b) => { const a = was[b.dataset.k], r = b.getBoundingClientRect(); if (a && b.dataset.k !== id && (a.left !== r.left || a.top !== r.top)) b.animate([{ translate: `${a.left - r.left}px ${a.top - r.top}px` }, { translate: '0 0' }], { duration: 190, easing: 'cubic-bezier(.2,.8,.3,1)' }); }); };
  const drag = (e) => {
    if (!el) return; el.style.translate = ''; const r = el.getBoundingClientRect(); el.style.translate = `${e.clientX - r.left - r.width / 2}px ${e.clientY - r.top - r.height / 2 - 14}px`; const t = performance.now(); if (t - last < 170) return;
    const P = spots(); if (!P.length) return; const dk = v.querySelector('.dock')?.getBoundingClientRect(), inDock = dk && e.clientY > dk.top - 6; const near = P.filter((p) => p.dock === !!inDock).map((p) => [Math.hypot(p.x - e.clientX, p.y - e.clientY + 8), p]).sort((a, b) => a[0] - b[0])[0]; const n = lists(), from = n.dock.includes(id) ? 'dock' : 'grid', to = inDock ? 'dock' : 'grid';
    if (from !== to) { if (to === 'dock' && n.dock.length >= 4) { if (!near) return; const j = n.dock.indexOf(near[1].k), i = n.grid.indexOf(id); n.dock[j] = id; n.grid[i] = near[1].k; } else { n[from] = n[from].filter((k) => k !== id); n[to].splice(near ? n[to].indexOf(near[1].k) + (e.clientX > near[1].x ? 1 : 0) : n[to].length, 0, id); } last = t; return settle(n), drag0(e); }
    if (!near || near[0] > near[1].r.width * .55) return; const L1 = n[to], i = L1.indexOf(id), j = L1.indexOf(near[1].k); if (i === j) return; L1.splice(i, 1); L1.splice(j, 0, id); last = t; settle(n); drag0(e);
  };
  const drag0 = (e) => { if (!el) return; const r = el.getBoundingClientRect(); el.style.translate = `${e.clientX - r.left - r.width / 2}px ${e.clientY - r.top - r.height / 2 - 14}px`; };
  v.addEventListener('pointerdown', (e) => { const b = e.target.closest('.appi'); if (e.target.closest('.donew')) return; if (!b) { if (edit()) done(); return; } if (pid !== null) return; pid = e.pointerId; x0 = e.clientX; y0 = e.clientY; clearTimeout(tm); if (edit()) { try { v.setPointerCapture(pid); } catch {} start(e, b); } else tm = setTimeout(() => { try { v.setPointerCapture(pid); } catch {} start(e, b); }, 460); });
  v.addEventListener('pointermove', (e) => { if (e.pointerId !== pid) return; if (!el) { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 9) clearTimeout(tm); return; } e.stopPropagation(); drag(e); });
  const up = (e) => { if (e.pointerId !== pid) return; pid = null; clearTimeout(tm); if (el) { const b = el; el = null; id = ''; b.classList.remove('lift'); b.style.translate = ''; } };
  v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
  /* while they wobble, a tap must not open anything. Nor may the tap that ended the hold */
  v.addEventListener('click', (e) => { if (edit() && !e.target.closest('.donew')) { e.stopPropagation(); e.preventDefault(); } }, true); v.addEventListener('contextmenu', (e) => e.preventDefault());
  return { edit, done };
}

/* ---- Settings ---- */
const GB = (n) => `${n} GB`;
export function settings({ D, M, dev, app, push, tagd, old, neu, airSw, setWall, dim }) {
  const V = { batt: 71, health: 91, size: old ? 16 : 128, used: old ? 9.4 : 61, soft: old ? '7.1.2' : neu ? '19.4' : '9.0', ring: old ? 'Marimba' : 'Clearwater', lock: '2 minutes', ...D.device, ...(has(dev) ? { batt: level(dev) } : {}) }, w = (iso) => when(iso), tog = (k, d = 1) => S.tog?.[dev + '.' + k] ?? d, name = dev === 'me' ? 'Evidence Lab, nights' : nameOf(D.owner_id);
  const I = (n) => h('i.ic', { html: icon((old ? 'l:' : 'f:') + n) }), row = (ic, t, val, go, sub) => h(go ? 'button.row.set' : 'div.row.set', go ? { onclick: () => { snd.click(1); push(go()); } } : null, ic && I(ic), h('span.rt', null, h('b', null, t), sub && h('small', null, sub)), val && h('time', null, val), go && h('i.chev', { html: icon('caret-right') }));
  const sw = (ic, t, k, d, sub) => { const b = h('button.sw', { role: 'switch', 'aria-checked': tog(k, d) ? 'true' : 'false', 'aria-label': t, onclick: () => { (S.tog ||= {})[dev + '.' + k] = tog(k, d) ? 0 : 1; save(); snd.click(1); b.setAttribute('aria-checked', tog(k, d) ? 'true' : 'false'); } }, h('i')); return h('div.row.set', null, ic && I(ic), h('span.rt', null, h('b', null, t), sub && h('small', null, sub)), b); };
  const G = (...x) => h('div.rows', null, ...x.filter(Boolean)), H = (t) => h('h3', null, t), page = (t, ...x) => app('sett', t, ...x.filter(Boolean)), note = (t) => h('p.hint', null, t), held = 'This phone is evidence. Changes are logged by the lab.';
  const nets = (D.wifi || []).map(([n, d], i) => tagd(h('div.row', null, I(D.wifiName ? 'bluetooth' : 'wifi-high'), h('span.rt', null, h('b', null, n), h('small', null, d))), `${dev}.wifi.${i}`));
  const wifi = () => page('Wi-Fi', G(sw('wifi-high', 'Wi-Fi', 'wifi')), H('Connected'), G(row('wifi-high', 'HCSO-EVIDENCE', '', null, 'Restricted. No internet')), !D.wifiName && nets.length && H('Networks this phone remembers'), !D.wifiName && nets.length && G(...nets));
  const blue = () => page('Bluetooth', G(sw('bluetooth', 'Bluetooth', 'bt', old ? 0 : 1)), H(`${D.wifiName || 'Bluetooth'} devices this phone remembers`), D.wifiName ? G(...nets) : V.bt?.length ? G(...V.bt.map(([n, d]) => row('bluetooth', n, '', null, d))) : note('None.'));
  const cell = () => page('Mobile network', G(row('', 'SIM card', dev === 'me' ? 'County plan' : 'Removed'), row('', 'Network', dev === 'me' ? 'Northline' : 'No service'), row('', 'Roaming', 'Off')), dev !== 'me' && note('The SIM was taken out when the phone came in.'));
  const sound = () => page('Sounds', G(row('', 'Ringtone', V.ring), row('', 'Text tone', V.tone || (old ? 'Tri-tone' : 'Drop')), sw('', 'Vibrate on ring', 'vib'), sw('', 'Keyboard clicks', 'keys', old ? 1 : 0)), H('Volume'), h('div.row.slid', null, h('input.bri', { type: 'range', min: 0, max: 10, value: tog('vol', 7), 'aria-label': 'Ringer volume', oninput: (e) => { (S.tog ||= {})[dev + '.vol'] = +e.target.value; save(); }, onchange: () => snd.ping() })));
  const bright = () => h('div.row.slid', null, h('input.bri', { type: 'range', min: .35, max: 1, step: .01, value: S.bri || 1, 'aria-label': 'Brightness', oninput: (e) => { S.bri = +e.target.value; save(); dim(); } }));
  const show = () => page('Display', H('Brightness'), bright(), G(sw('', 'Adjust automatically', 'auto'), !old && sw('', 'Dark mode', 'dark', neu && M.os !== 'tern' ? 1 : 0), row('', 'Turn off after', V.lock), row('', 'Text size', M.os === 'tern' ? 'Large' : 'Default')));
  const wall = () => {
    const cur = () => wallOf(dev, D), v = page('Wallpaper'), body = v.querySelector('.body'); const opts = [...new Set([D.wall, ...(M.walls || []), ...(D.photos || []).map((p) => p[0]), ...PLAIN].filter(Boolean))];
    const pv = h('div.wpv', null, h('time', null, now().time), h('p', null, `${now().wd}, ${now().month} ${now().d}`)); const draw = () => { pv.style.backgroundImage = wallCss(cur()); body.replaceChildren(pv, H('Choose a picture'), h('div.pg.wpg', null, opts.map((o) => h('button.ph' + (o === cur() ? '.on' : ''), { 'aria-label': o === D.wall ? 'The one it came with' : 'Use this one', onclick: () => { (S.wall ||= {})[dev] = o; save(); snd.click(1.4); setWall(); draw(); if (dev !== 'me') emit('moved', dev); } }, o[0] === '#' ? h('i', { style: `background:${o}` }) : h('img', { src: thumb(o), alt: '', draggable: 'false' })))), D.wall && cur() !== D.wall && h('button.row.set.redo', { onclick: () => { delete S.wall[dev]; save(); setWall(); draw(); } }, h('b', null, 'Put the original back'))); }; draw(); return v;
  };
  const batt = () => { const L = V.day || [92, 88, 85, 80, 80, 78, 76, 75, 74, 73, 72, V.batt]; return page('Battery', G(row('', 'Level', `${V.batt}%`), row('', 'Maximum capacity', `${V.health}%`), sw('', 'Low power mode', 'low', 0)), H('Last 24 hours'), h('div.bch', { role: 'img', 'aria-label': `Battery over the last day, now ${V.batt} percent` }, L.map((n) => h('i', { style: `height:${n}%` }))), V.use && H('Used most by'), V.use && G(...V.use.map(([a, b]) => row('', a, b)))); };
  const store = () => { const n = (k) => (D[k] || []).length, parts = [['Photos', .34], ['Apps', .29], ['System', .23], ['Messages', .08], ['Other', .06]]; return page('Storage', h('div.stb', null, parts.map(([, p], i) => h('i.s' + i, { style: `width:${p * V.used / V.size * 100}%` }))), note(`${GB(V.used)} of ${GB(V.size)} used`), G(...parts.map(([a, p]) => row('', a, GB(Math.max(.1, V.used * p).toFixed(1)), null, a === 'Photos' ? `${n('photos')} on this phone` : '')))); };
  const time = () => page('Screen time', G(row('', 'Daily average', V.avg || '3h 12m')), H(V.week || 'The last week it was used'), G(...V.screen.map(([a, b, c]) => row('', a, b, null, c))));
  const lock = () => page('Passcode and security', G(row('', 'Passcode', D.code ? 'On' : 'Off'), row('', 'Change passcode', 'Not allowed'), sw('', 'Show texts on the lock screen', 'prev'), sw('', 'Find my phone', 'find', dev === 'me' ? 1 : 0)), note(held));
  const about = () => page('About', G(...(D.about || [['Name', dev === 'me' ? 'Lab phone 3' : `${name.split(' ')[0]}\u2019s ${M.name}`], ['Model', `${M.name} (${M.year})`], ['Software', V.soft], ['Serial', V.serial || 'HC' + String(dev.charCodeAt(0) * 7919 % 99991).padStart(5, '0') + 'QX']]).map(([a, b]) => row('', a, b)), dev !== 'me' && V.item && row('', 'Evidence item', V.item)));
  const acct = () => page(name, G(row('', 'Name', name), row('', 'Email', V.mail || `${name.toLowerCase().replace(/[^a-z ]/g, '').replace(/ +/g, '.')}@mail.example`), V.birth && row('', 'Birthday', V.birth)), H('Signed in on'), G(row('', `${M.name}, this phone`, '', null, 'Now'), ...(V.also || []).map(([a, b]) => row('', a, '', null, b))));
  const v = page('Settings',
    (!old || D.owner_id) && G(h('button.row.set.acct', { onclick: () => push(acct()) }, h('span.av', null, name[0]), h('span.rt', null, h('b', null, name), h('small', null, 'Account and devices')), h('i.chev', { html: icon('caret-right') }))),
    G(airSw ? h('div.row.set', null, I('airplane-tilt'), h('span.rt', null, h('b', null, 'Airplane mode')), airSw()) : sw('airplane-tilt', 'Airplane mode', 'air', 0), row('wifi-high', 'Wi-Fi', 'HCSO-EVIDENCE', wifi), row('bluetooth', 'Bluetooth', tog('bt', old ? 0 : 1) ? 'On' : 'Off', blue), row('cell-signal-full', 'Mobile network', dev === 'me' ? 'Northline' : 'No SIM', cell)),
    G(row('speaker-high', 'Sounds', '', sound), row('sun', 'Display', '', show), row('image', 'Wallpaper', '', wall)),
    G(row('battery-high', 'Battery', `${V.batt}%`, batt), row('hard-drives', 'Storage', `${Math.round(V.used / V.size * 100)}% used`, store), V.screen && row('hourglass', 'Screen time', '', time)),
    G(row('lock', 'Passcode and security', '', lock), row('info', 'About', '', about)));
  return v;
}
