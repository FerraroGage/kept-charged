// Draws the papers in a folder. What they say is in the case files.
import { h, photo, thumb, PAPERS } from './state.js';
import { GAMES, stub } from './stubs.js';
import * as snd from './sound.js';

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
  if (l.table) return h('table', null, h('tbody', null, l.table.map((r, i) => h('tr', null, r.map((c) => h(i ? 'td' : 'th', null, ink(String(c))))))));
  if (l.bars) { const top = Math.max(...l.bars.map((b) => b[1])); return h('div.bars', null, l.bars.map(([n, v]) => h('div', null, h('span', null, n), h('i', { style: `width:${(v / top) * 62}%` }), h('b', null, `${v} kWh`)))); }
  if (l.cal) { const [y, m] = l.cal.split('-').map(Number), first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), n = new Date(Date.UTC(y, m, 0)).getUTCDate(), x = Object.fromEntries(l.x || []); const cells = [...Array(first).fill(0), ...Array.from({ length: n }, (_, i) => i + 1)]; while (cells.length % 7) cells.push(0);
    return h('div.calg', null, ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => h('b', null, d)), cells.map((d) => h('span', null, d || '', x[d] && h('i', null, x[d]), l.ring?.includes(d) && h('u', { html: '<svg viewBox="0 0 60 50" fill="none" stroke="#b3202a" stroke-width="2.600" stroke-linecap="round"><path d="M30 5C12 4 4 15 5 27S20 46 35 44S57 33 54 20S36 3 22 8"/><path d="M33 3C15 2 3 13 4 28S19 48 36 46S59 31 55 17S38 4 26 6" stroke-width="1.900"/><path d="M27 7C11 9 6 18 8 30S24 45 39 42S56 28 51 16S40 6 31 5" stroke-width="1.500"/></svg>' })))); }
  return null;
}
export function paper(id, small, bare) {
  const p = PAPERS[id], src = small ? thumb : photo;
  if (p.look === 'photo') return h('article.pp.photo', null, h('img', { src: src(p.img), alt: p.name, draggable: 'false' }), p.cap && h('p.hand', null, p.cap));
  if (p.look === 'stubs') return h('article.pp.stubs', null, GAMES.map((g) => h('button', { 'aria-label': 'A ticket. Tap to turn it over', onclick: (e) => { e.stopPropagation(); snd.page(); e.currentTarget.firstChild.classList.toggle('turn'); } }, stub(g))));
  return h('article.pp.' + p.look, null,
    p.fold && h('i.crease'), p.mug && h('i.cup', { style: `left:${p.mug[0]}%;top:${p.mug[1]}%;rotate:${p.mug[2] || 0}deg` }), p.clip && h('span.clip'), h('header', null, p.org && h('small', null, p.org), h('h2', null, p.title), p.sub && h('p', null, p.sub), p.no && h('em', null, p.no)),
    p.face && h('span.mug', null, h('img', { src: src(p.face), alt: 'Photo of the missing person', draggable: 'false' })),
    p.photo && h('figure', null, h('img', { src: src(p.photo), alt: 'Scene photo', draggable: 'false' }), p.cap && h('figcaption', null, p.cap)),
    p.lines.map((l) => line(l, p.look)), p.below && !bare && h('p.below', null, p.below), p.stamp && h('span.rub.' + p.stamp.toLowerCase(), null, p.stamp), p.blood && h('span.bl.' + p.blood));
}
