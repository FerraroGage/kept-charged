// The parts of a phone you have to dig in: saved web pages, profiles, accounts behind a password, and voicemail.
import { S, OPT, save, h, emit, when, START, photo, thumb, nameOf, isBagged } from './state.js';
import { icon } from './icons.js';
import * as snd from './sound.js';

const lower = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
/* the phone's own keyboard, so the real one never slides up over the game */
function keyboard(on) {
  const row = (ks) => h('div.kr2', null, [...ks].map((k) => h('button', { onclick: () => { snd.click(1.5); snd.hap(5); on(k); } }, k)));
  return h('div.kbd', null, row('1234567890'), row('qwertyuiop'), row('asdfghjkl'), h('div.kr2', null, [...'zxcvbnm'].map((k) => h('button', { onclick: () => { snd.click(1.5); snd.hap(5); on(k); } }, k)), h('button.w', { 'aria-label': 'Delete', onclick: () => { snd.click(1.1); on('<'); }, html: icon('f:backspace') })), h('div.kr2', null, h('button.go', { onclick: () => { snd.click(.9); on('go'); } }, 'Sign in')));
}
/* an account. L = { name, user, hint, code, wrong } */
function signin(dev, id, L, { app, open }) {
  let t = '', bad = 0; const f = h('p.pw'), m = h('p.pwm', null, ''), paint = () => { f.replaceChildren(t ? t : h('i', null, 'Password')); f.classList.toggle('has', !!t); };
  const on = (k) => { m.textContent = ''; if (k === '<') t = t.slice(0, -1); else if (k === 'go') { if (!t) return; if ([].concat(L.code).map(lower).includes(lower(t))) { S.open[`${dev}.${id}`] = 1; save(); snd.kudos(); snd.hap([20, 40, 30]); emit('unlock', `${dev}.${id}`); emit('redraw'); return open(); } bad++; emit('badcode'); snd.bad(); snd.hap([40, 40, 40]); f.classList.remove('shake'); f.getBoundingClientRect(); f.classList.add('shake'); m.textContent = 'That password isn\u2019t right'; hint.classList.add('on'); t = ''; } else if (t.length < 22) t += k; paint(); };
  const hint = h('p.hintp', null, h('b', null, 'Your hint'), L.hint); paint(); return app('signin', L.name, h('div.sg', null, h('span.sgi', { html: icon(L.icon || 'f:cloud') }), h('b', null, L.name), h('small', null, L.user), f, m, hint, h('p.gnote', null, L.note || '')), keyboard(on));
}
/* four numbers, for voicemail */
function pin(dev, L, { app, open }) {
  let t = ''; const d = h('div.dots'), m = h('p.pwm'), paint = () => d.replaceChildren(...Array.from({ length: L.pin.length }, (_, i) => h('i' + (i < t.length ? '.on' : '')))); paint();
  const tap = (n) => { snd.key(); snd.hap(6); m.textContent = ''; t = n === '<' ? t.slice(0, -1) : t + n; paint(); if (t.length < L.pin.length) return; setTimeout(() => { if (t === L.pin) { S.open[`${dev}.vm`] = 1; save(); emit('unlock', `${dev}.vm`); emit('redraw'); snd.hap([20, 40, 30]); return open(); } t = ''; paint(); emit('badcode'); snd.bad(); snd.hap([40, 40, 40]); m.textContent = 'Not that one'; }, 160); };
  return app('vmpin', 'Voicemail', h('div.vp', null, h('p', null, 'Enter your voicemail PIN'), d, m, h('div.pad', null, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '<'].map((n) => (n ? h('button', { onclick: () => tap(n), 'aria-label': n === '<' ? 'Delete' : n }, n === '<' ? 'Delete' : n) : h('span'))))));
}
export function voicemail({ D, dev, app, player, swap }) {
  const L = D.voicemail; if (!S.open[`${dev}.vm`]) return pin(dev, L, { app, open: () => swap(voicemail({ D, dev, app, player, swap })) });
  return app('sounds', 'Voicemail', h('div.rows', null, player(L.msgs)));
}
export function attic({ D, dev, app, push, cell, doc, tagd, swap }) {
  const L = D.attic; if (!S.open[`${dev}.attic`]) return signin(dev, 'attic', L, { app, open: () => swap(attic({ D, dev, app, push, cell, doc, tagd, swap })) });
  return app('attic', L.name, h('p.gnote', null, L.log), h('h3', null, 'Photos'), h('div.pg', null, cell(L.photos)), L.files?.length ? h('h3', null, 'Files') : null, h('div.rows', null, (L.files || []).map(([id, t, title, body]) => h('button.row', { onclick: () => push(doc('note', id, t, title, body)) }, h('span.rt', null, h('b', null, title), h('small', null, body.split('\n').slice(2).join(' ').trim())), h('time', null, `${when(t).mon} ${when(t).d}`)))));
}

/* ---- the browser: what she looked up, and the pages her phone kept ---- */
export function browser({ D, dev, app, push, bar, tagd }) {
  const P = D.pages || {}; let q = '';
  function page(id) {
    const p = P[id], link = (t, to) => (P[to] ? h('button.lk', { onclick: () => { snd.click(1.2); push(page(to)); } }, t) : h('span.lk.no', null, t));
    const el = (b) => { const [k, a, c] = b; if (k === 'p') return h('p', null, a); if (k === 'h') return h('h2', null, a); if (k === 'img') return h('img', { src: photo(a), alt: c || '', loading: 'lazy' }); if (k === 'a') return h('p', null, link(a, c)); if (k === 'q') return h('blockquote', null, a); if (k === 't') return h('table', null, h('tbody', null, a.map((r, i) => h('tr', null, r.map((x) => h(i ? 'td' : 'th', null, x)))))); if (k === 'who') return h('div.wbio', null, a && h('img', { src: thumb(a), alt: '' }), h('p', null, h('b', null, c[0]), h('br'), c[1])); return null; };
    const v = h('section.app.web', null, bar(''), h('div.body', null, h('div.url', null, h('i', { html: icon('f:lock-simple') }), h('span', null, p.site), h('em', null, 'saved copy')), tagd(h('article.w-' + (p.look || 'plain'), null, p.brand && h('p.brand', null, p.brand), h('h1', null, p.title), p.sub && h('p.sub', null, p.sub), p.body.map(el)), `${dev}.web.${id}`))); emit('seen', `${dev}.web.${id}`); return v;
  }
  const rows = h('div.rows'), draw = () => rows.replaceChildren(...D.history.filter((r) => (r[1] + r[2]).toLowerCase().includes(q)).map(([t, a, b, id]) => h((P[id] ? 'button' : 'div') + '.row' + (P[id] ? '' : '.dead'), P[id] ? { onclick: () => push(page(id)) } : {}, h('i.ic', { html: icon(P[id] ? 'f:globe' : 'f:magnifying-glass') }), h('span.rt', null, h('b.wrap', null, a), h('small', null, b)), h('time', null, `${when(t).mon} ${when(t).d}`)))); draw();
  return app('calls.webh', 'Browser', h('p.gnote', null, 'No connection. Pages with a globe were saved on the phone.'), rows);
}

/* ---- Glance: posts, and the people behind them ---- */
const FACE = { claire: 'id_claire', curtis: 'id_curtis', pryce: 'id_pryce', ruth: 'id_ruth', frank: 'id_frank', martin: 'id_martin', jo: 'id_jo' };
export const face = (k, at, big) => h('span.gav' + (big ? '.big' : ''), null, FACE[k] ? h('img', { src: thumb(FACE[k]), alt: '' }) : (at || nameOf(k) || '?')[0].toUpperCase());
export function glance({ D, dev, app, push, tagd }) {
  const P = D.people || {}, all = [...D.feed, ...(D.more || [])]; const at = (t, cls = '') => h('button.gat' + cls, { onclick: (e) => { e.stopPropagation(); if (P[t]) { snd.click(1.3); push(profile(t)); } } }, t);
  const rich = (t) => t.split(/(@[a-z0-9._]+)/).map((w) => (w[0] === '@' ? at(w.slice(1)) : w));
  function post(p) {
    const w = when(p.t); let on = !!S.hearts?.[p.id]; const n = h('b', null, `${p.likes + (on ? 1 : 0)} likes`);
    const heart = h('button.gh' + (on ? '.on' : ''), { 'aria-label': 'Like', onclick: () => { on = !on; (S.hearts ||= {})[p.id] = on ? 1 : 0; save(); heart.classList.toggle('on', on); n.textContent = `${p.likes + (on ? 1 : 0)} likes`; snd.click(1.6); snd.hap(8); if (on) emit('heart'); }, html: icon('f:heart') });
    const words = tagd(h('p.gt', null, p.img && at(p.at, '.b'), p.img && ' ', rich(p.text)), `${dev}.post.${p.id}`);
    return h('article.gp' + (p.img ? '' : '.wordy'), null, h('header', null, face(p.who, p.at), at(p.at, '.b'), h('time', null, `${w.mon} ${w.d}${w.y === +START.slice(0, 4) || dev === 'cb' ? '' : ', ' + w.y}`)), p.img && h('img.gi', { src: photo(p.img), alt: 'Posted photo', loading: 'lazy', draggable: 'false' }), p.img ? null : words, h('div.gr', null, heart, n), p.img ? words : null,
      (p.says || []).map(([id, k, a, t]) => tagd(h('p.gc', null, at(a, '.b'), ' ', t), id)));
  }
  function profile(t) {
    const p = P[t], mine = all.filter((x) => x.at === t).sort((a, b) => (a.t < b.t ? 1 : -1)); emit('seen', `${dev}.at.${t}`);
    return app('glance', t, h('div.ghd', null, face(p.who, t, 1), h('div', null, h('b', null, p.name), h('small', null, `${p.posts ?? mine.length} ${(p.posts ?? mine.length) === 1 ? 'post' : 'posts'}   ${p.fans} followers`), h('p', null, rich(p.bio)))), mine.length ? mine.map(post) : h('p.gnote', null, 'Posts from this account were not saved on the phone.'));
  }
  return app('glance', 'Glance', h('p.gnote', null, 'Saved posts. No connection.'), D.feed.map(post));
}
