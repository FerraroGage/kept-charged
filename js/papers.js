// Draws the papers in a folder. What they say is in the case files.
import { h, photo, thumb, PAPERS } from './state.js';

/* **bold**, __underlined__ and [[blacked out]] inside a line */
function ink(t) {
  const out = []; let i = 0;
  for (const m of t.matchAll(/\*\*(.+?)\*\*|__(.+?)__|\[\[(.+?)\]\]/g)) {
    if (m.index > i) out.push(t.slice(i, m.index)); i = m.index + m[0].length;
    if (m[1]) out.push(h('b', null, m[1])); else if (m[2]) out.push(h('u', null, m[2]));
    else out.push(h('span.blk', { role: 'img', 'aria-label': 'blacked out' }, ...m[3].split(' ').flatMap((w) => [h('i', { style: `width:${(w.length * 0.58).toFixed(1)}em` }), ' '])));
  }
  if (i < t.length) out.push(t.slice(i)); return out;
}
function line(l, look) {
  if (typeof l === 'string') return h('p', null, ink(l));
  if (Array.isArray(l)) return h('div.kv', null, h('span', null, l[0]), h('b', null, ink(l[1])));
  if (l.hand) return h('p.hand', null, l.hand);
  if (l.who) return h('div.whois' + (l.face ? '.pic' : ''), null, l.face && h('img', { src: thumb(l.face), alt: '', draggable: 'false' }), h('b', null, l.who), h('p', null, l.t));
  if (l.table) return h('table', null, h('tbody', null, l.table.map((r, i) => h('tr', null, r.map((c) => h(i ? 'td' : 'th', null, c))))));
  if (l.bars) { const top = Math.max(...l.bars.map((b) => b[1])); return h('div.bars', null, l.bars.map(([n, v]) => h('div', null, h('span', null, n), h('i', { style: `width:${(v / top) * 62}%` }), h('b', null, `${v} kWh`)))); }
  return null;
}
export function paper(id, small) {
  const p = PAPERS[id], src = small ? thumb : photo;
  if (p.look === 'photo') return h('article.pp.photo', null, h('img', { src: src(p.img), alt: p.name, draggable: 'false' }), p.cap && h('p.hand', null, p.cap));
  return h('article.pp.' + p.look, null,
    p.clip && h('span.clip'), h('header', null, p.org && h('small', null, p.org), h('h2', null, p.title), p.sub && h('p', null, p.sub), p.no && h('em', null, p.no)),
    p.face && h('span.mug', null, h('img', { src: src(p.face), alt: 'Photo of the missing person', draggable: 'false' })),
    p.photo && h('figure', null, h('img', { src: src(p.photo), alt: 'Scene photo', draggable: 'false' }), p.cap && h('figcaption', null, p.cap)),
    p.lines.map((l) => line(l, p.look)), p.stamp && h('span.rub.' + p.stamp.toLowerCase(), null, p.stamp), p.blood && h('span.bl.' + p.blood));
}
