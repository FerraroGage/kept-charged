// The panel on somebody's hallway wall. It arms the alarm, and it writes down every door, every tap and every room that moved.
import { icon } from '../../js/icons.js';

export default function ({ id, data: D, h, snd, clue, on, emit, isBagged, S, save, want, when, now, bars }) {
  let root = null, views = null, stack = [];
  const TILES = [['Rooms', 'footprints'], ['Locks', 'lock-key'], ['Door', 'video-camera'], ['Water', 'drop'], ['Heat', 'sun-horizon'], ['Settings', 'gear-six']];
  const I = (n) => h('i.ri', { html: icon('f:' + n) }), tag = (el, k) => { el.dataset.id = k; if (isBagged(k)) el.classList.add('bagd'); return el; };
  const rows = (n) => (n === 'Rooms' ? (D.nights || []).map((p) => [p.id, `${p.day}T${p.from}`, p.name, p]) : n === 'Water' ? (D.water || []).map((p) => [p.id, `${p.day}T00:00`, p.name, p]) : (D.log || []).filter((x) => x[2] === n).map((x) => [x[0], x[1], x[3], x])).sort((a, b) => (a[1] < b[1] ? 1 : -1));
  const push = (v) => { snd.click(1.1); snd.hap(8); stack.at(-1)?.classList.add('under'); v.classList.add('view', 'rv'); views.append(v); stack.push(v); v.getBoundingClientRect(); v.classList.add('in'); };
  const pop = () => { if (stack.length < 2) return false; const v = stack.pop(); snd.click(.9); snd.hap(6); v.classList.remove('in'); stack.at(-1).classList.remove('under'); stack.at(-1).again?.(); setTimeout(() => v.remove(), 180); return true; };
  const dayOf = (t) => { const w = when(t); return `${w.wd.slice(0, 3)}, ${w.mon} ${w.d}`; }, short = (m) => { const x = Math.round(m) % 1440, H = Math.floor(x / 60); return `${H % 12 || 12}:${String(x % 60).padStart(2, '0')} ${H < 12 ? 'AM' : 'PM'}`; };
  const head = (t) => h('header.rh', null, h('button', { onclick: pop, 'aria-label': 'Back', html: icon('caret-left') }), h('h3', null, t));

  function home() {
    const v = h('section.rhome'), draw = () => { const n = now(), P = S.pings?.[id] || []; v.replaceChildren(h('div.rclock', null, h('b', null, n.time), h('span', null, `${n.wd}, ${n.mon} ${n.d}`)), h('p.rstate', null, h('i'), D.home?.state || 'Ready', h('span', null, D.home?.temp || '')), P.length ? h('p.rping', null, h('b', null, P.at(-1)[1]), h('span', null, when(P.at(-1)[0]).time)) : h('p.rnote', null, D.home?.note || ''), h('div.rtiles', null, TILES.filter(([n]) => rows(n).length).map(([n, i]) => h('button', { 'data-app': n, onclick: () => { emit('app', [id, n, TILES.map((a) => a[0])]); push(inside(n)); } }, I(i), h('b', null, n))))); };
    v.again = draw; draw(); return v;
  }
  function inside(n) {
    let d0 = ''; const out = []; for (const [k, t, title, x] of rows(n)) { const d = t.slice(0, 10); if (d !== d0 && n !== 'Rooms' && n !== 'Water') { out.push(h('p.rday', null, dayOf(t))); d0 = d; } const w = when(t), tall = n === 'Rooms' || n === 'Water', body = tall ? x.sub : (x[4] || '').split('\n')[0]; out.push(tag(h('button.rrow' + (want.ids.has(k) && !isBagged(k) ? '.hot' : ''), { onclick: () => push(n === 'Rooms' ? night(x) : n === 'Water' ? water(x) : item(x, n)) }, h('span', null, h('b', null, title), body && h('small', null, body)), !tall && h('time', null, `${w.time} ${w.ap}`)), k)); }
    return h('section.rlist', { 'data-in': n }, head(n === 'Rooms' ? 'Movement at night' : n), h('div.rsc', null, out));
  }
  const item = ([k, t, , title, body], n) => { const w = when(t); emit('seen', k); return h('section.rpage', null, head(n), h('div.rsc', null, tag(h('article', null, h('h4', null, title), h('p.rt', null, `${dayOf(t)}, ${w.time} ${w.ap}`), (body || '').split('\n').map((l) => h('p', null, l))), k))); };
  function water(p) { const n = h('b'), t = h('span'); emit('seen', p.id); return h('section.rpage', null, head('Water'), h('div.rsc', null, tag(h('article', null, h('h4', null, p.name), h('div.rnum', null, n, ' gal', t), bars(p.vals, { from: p.from || 0, start: p.at, hh: 150, say: (v, c) => { n.textContent = v; t.textContent = c; } }), p.note && h('p', null, p.note)), p.id))); }

  /* the plan of the house. Slide along the night and the rooms light up as something walks through them */
  function night(p) {
    emit('seen', p.id); const M = (t) => { const a = +p.from.slice(0, 2) * 60 + +p.from.slice(3), m = +t.slice(0, 2) * 60 + +t.slice(3); return m < a ? m + 1440 : m; }, a = M(p.from), b = M(p.to), V = p.mv.map(([x, y, r]) => [M(x), M(y), r]).sort((q, w) => q[0] - w[0]); let m = a;
    const P = D.plan, plan = h('div.rplan', { html: `<svg viewBox="-3 -3 ${P.w + 6} ${P.h + 6}">${P.rooms.map(([k, n, x, y, w, q]) => `<g data-r="${k}"><rect x="${x}" y="${y}" width="${w}" height="${q}"/><text x="${x + w / 2}" y="${y + q / 2 + 3.5}">${n}</text></g>`).join('')}${(P.lines || []).map((d) => `<path d="${d}"/>`).join('')}</svg>` }), clock = h('b'), what = h('span'), strip = h('div.rstrip', null, V.map(([x, y]) => h('i', { style: `left:${(x - a) / (b - a) * 100}%;width:max(3px,${(y - x) / (b - a) * 100}%)` })), h('u')), cur = strip.lastChild;
    const at = (v, q) => { m = Math.min(b, Math.max(a, v)); cur.style.left = `${(m - a) / (b - a) * 100}%`; clock.textContent = short(m); const L = V.filter(([x, y]) => m >= x - .5 && m <= y + .5).map((x) => x[2]), near = V.filter(([, y]) => m > y && m - y < 7).map((x) => x[2]); plan.querySelectorAll('g').forEach((g) => { g.classList.toggle('on', L.includes(g.dataset.r)); g.classList.toggle('was', near.includes(g.dataset.r)); }); what.textContent = L.length ? L.map((k) => P.rooms.find((r) => r[0] === k)[1]).join(', ') : 'nothing moving'; what.className = L.length ? 'on' : ''; if (L.length && !q) snd.hap(5); };
    const step = (d) => { const L = d > 0 ? V.find(([x]) => x > m + .4) : V.findLast(([x]) => x < m - .4); if (L) { snd.click(1.4); at(L[0]); } };
    strip.addEventListener('pointerdown', (e) => { e.stopPropagation(); strip.setPointerCapture(e.pointerId); strip.drag = 1; go(e); }); const go = (e) => { const r = strip.getBoundingClientRect(); at(a + (e.clientX - r.left) / r.width * (b - a)); }; strip.addEventListener('pointermove', (e) => strip.drag && go(e)); for (const k of ['pointerup', 'pointercancel']) strip.addEventListener(k, () => { strip.drag = 0; });
    at(p.at ? M(p.at) : a, 1); return h('section.rpage.rnight', null, head(p.name), h('div.rsc', null, tag(h('article', null, plan, h('div.rnow', null, clock, what)), p.id), h('div.rjog', null, h('button', { onclick: () => step(-1), 'aria-label': 'Movement before this', html: icon('caret-left') }), strip, h('button', { onclick: () => step(1), 'aria-label': 'Next movement', html: icon('caret-right') })), h('p.rends', null, h('span', null, short(a)), h('span', null, short(b))), p.note && h('p.rt', null, p.note)));
  }
  function lock() {
    let code = ''; const tip = clue(D.hint), dots = h('div.rdots'), paint = () => dots.replaceChildren(...[0, 1, 2, 3].map((i) => h('i' + (i < code.length ? '.on' : '')))); const tap = (n) => { snd.click(1.2); snd.hap(6); code = n === '<' ? code.slice(0, -1) : (code + n).slice(0, 4); paint(); if (code.length === 4) setTimeout(() => { if (code === D.code) { S.open[id] = 1; save(); emit('open', id); stack = []; views.replaceChildren(); push(home()); } else { emit('badcode', id, code); tip?.miss(); code = ''; paint(); snd.hap([40, 40, 40]); dots.classList.remove('shake'); dots.getBoundingClientRect(); dots.classList.add('shake'); } }, 140); };
    paint(); const v = h('section.rlock.view.in', null, h('p', null, D.home?.ask || 'Enter your code'), dots, tip, h('div.rpad', null, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '<'].map((n) => (n ? h('button', { onclick: () => tap(n), 'aria-label': n === '<' ? 'Delete' : n }, n === '<' ? '\u2190' : n) : h('span'))))); v.digit = tap; return v;
  }
  /* the sensors are still in the house, and they still report to the panel */
  on('ping', ([k, text]) => { if (k !== id) return; ((S.pings ||= {})[id] ||= []).push([now().iso, text]); save(); snd.buzz(1); snd.hap([120, 60, 120]); if (alive()) { if (stack.length === 1) stack[0].again?.(); return; } const t = h('button.toast.wring', { onclick: () => { t.remove(); emit('goto', id); } }, h('b', null, `On the ${D.called}`), h('span', null, text)); document.getElementById('lines').append(t); setTimeout(() => t.remove(), 9000); });
  const alive = () => !!root?.isConnected && !root.closest('.off');
  on('minute', () => { if (alive() && stack.length === 1) stack[0].again?.(); });
  on('bag', () => { if (!root) return; root.querySelectorAll('[data-id]').forEach((e) => e.classList.toggle('bagd', isBagged(e.dataset.id))); });
  return {
    build() { stack = []; views = h('div.views'); root = h('div.phone.rook', null, h('div.rbox', null, h('img.rbody', { src: `phones/${D.model}/worn.webp`, alt: '', draggable: 'false' }), h('div.rscr', null, views, h('i.rgl')))); if (S.open[id] || !D.code) push(home()); else { const l = lock(); views.append(l); stack.push(l); } return root; },
    leave() {}, fresh() { if (stack.length === 1) stack[0].again?.(); }, back: () => pop(), unlocked: () => !stack[0]?.digit, reading: () => '', keyboard(e) { if (e.key === 'Escape') pop(); const l = stack[0]; if (l?.digit) { if (/^\d$/.test(e.key)) l.digit(e.key); if (e.key === 'Backspace') l.digit('<'); } },
  };
}
