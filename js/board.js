// The corkboard behind the desk: every case you have, how far along it is, the grades, and the stars you have earned.
// Everything pinned to it can be tapped, and takes you to the real thing.
import * as V from '../cases/memorial/index.js';
import { LAB, S, h, on, CASES, PACK, PHONES } from './state.js';
import { LIST, has, count, day } from './kudos.js';
import { LETTERS } from './grade.js';
import * as snd from './sound.js';
import * as stubs from './stubs.js';
import { left } from './home.js';

const here = PACK?.id || '', KEY = (id) => (id ? `kept-charged-case-${id}` : 'kept-charged-3') + LAB;
/* every case: the folders in it, the phones in them, and the save it belongs to */
const norm = (L) => L.map((f, i) => ({ ...f, phones: f.phones || (f.phone ? [f.phone] : []), after: f.after || (i ? [L[i - 1].id] : []), secs: (f.sections || f.report || [{ id: f.id }]).map((q, j) => ({ id: q.id || `${f.id}.${j}`, extra: q.extra })) }));
/* the last case is not on the board until its drawer is open */
const book = () => [{ id: '', title: 'Don\u2019t Wait Up', files: norm(V.FILES), phones: V.PHONES_IN, wanted: V.WANTED }, ...CASES.filter((x) => !x.c.top || stubs.opened() || x.id === here).map(({ id, title, c }) => ({ id, title, files: norm(c.folders || [{ id: 'case', tab: c.title, year: c.date, phones: c.phones.map((p) => p.id), sections: c.report, photo: c.photo }]), phones: Object.fromEntries(c.phones.map((p) => [p.id, p])), wanted: c.wanted, small: c.small }))];
const saved = (id) => { if (id === here) return S; try { return JSON.parse(localStorage.getItem(KEY(id)) || 'null') || {}; } catch { return {}; } };
const pic = (b, n) => (/\.\w+$/.test(n) ? `cases/${b.id}/${b.small ? 's/' : ''}${n}` : `img/photos/s/${n}.webp`);
const shut = (b, st, f) => { const i = b.files.indexOf(f); return (!st.v && i < (st.file || 0)) || (!!f.secs.length && f.secs.every((q) => q.extra || st.solved?.[q.id])); };
const landed = (b, st, f) => shut(b, st, f) || (!!st.started && (!f.after.length || !!st.landed?.[f.id]) && f.after.every((a) => { const g = b.files.find((x) => x.id === a); return !g || shut(b, st, g); }));
/* which phone a bagged photo came off */
const from = (b, id) => { const n = id.slice(2); return Object.entries(b.phones).find(([k, p]) => k !== 'me' && [p.photos, p.deleted, p.shots, p.pics, p.attic?.photos, ...(p.threads || []).map((t) => t.msgs.filter((m) => m[3]?.img).map((m) => [m[3].img]))].some((L) => (L || []).some((x) => x[0] === n)))?.[0]; };
const nice = (t) => { const [a, b] = t.split(', '); const c = (x) => (x === x.toUpperCase() ? x.toLowerCase().replace(/(^|\s)\S/g, (l) => l.toUpperCase()) : x); return b ? `${b} ${c(a)}` : c(a); };
const tilt = (n) => ((Math.sin(n * 12.9898) * 43758.5453) % 1) * 5 - 0; const COLS = ['red', 'yellow', 'blue', 'white', 'green'];

/* one line for the front of a drawer */
export function progress(id) { const b = book().find((x) => x.id === id); if (!b) return { done: 0, of: 0 }; const st = saved(id), L = b.files.filter((f) => !f.easy), g = L.map((f) => LETTERS.indexOf(st.best?.[f.id] || '')).filter((i) => i >= 0); return { started: !!st.started, ended: !!st.ended, done: L.filter((f) => shut(b, st, f)).length, of: L.length, grade: g.length ? LETTERS[Math.round(g.reduce((a, x) => a + x, 0) / g.length)] : '' }; }
let root = null; export const isUp = () => !!root?.isConnected;
export function close() { if (!isUp()) return false; document.body.classList.remove('under'); const r = root; root = null; snd.put(); r.classList.remove('in'); setTimeout(() => r.remove(), 260); return true; }
/* jump(case, place): '' is just the case, 'f:<folder>' a folder, anything else a phone */
export function open(stage, jump, label = 'bench', goHome) {
  if (isUp()) return; snd.page(); const B = book().map((b) => ({ ...b, st: saved(b.id) })); let pin = 0;
  const P = (c) => h('i.pin', { style: `background-image:url(img/board/pin_${c || COLS[pin++ % 5]}.webp)` });
  const slip = (t, d, act) => { if (!root) return; root.querySelector('.bslip')?.remove(); const s = h('div.bslip', { role: 'status' }, h('b', null, t), d && h('p', null, d), act && h('button', { onclick: act[1] }, act[0])); root.append(s); clearTimeout(slip.t); slip.t = setTimeout(() => s.remove(), 6500); };
  const no = (el, t, d) => { snd.click(.6); el.classList.remove('nope'); el.getBoundingClientRect(); el.classList.add('nope'); slip(t, d); };
  const togo = (b, to) => { snd.click(1.2); jump(b.id, to); };

  let n = 0, all = 0, shutF = 0, shutC = 0; const marks = [];
  const cases = B.map((b) => {
    const L = b.files.filter((f) => !f.easy), over = !!b.st.ended, fin = L.filter((f) => shut(b, b.st, f)); all += L.length; shutF += fin.length; if (over) shutC++; const used = new Set();
    const cells = L.map((f) => {
      n++; const on1 = landed(b, b.st, f), ok = shut(b, b.st, f), g = b.st.best?.[f.id] || ''; if (g) marks.push(LETTERS.indexOf(g)); const [who, yr] = [nice(f.tab), f.year]; const r = tilt(n) * .8;
      const go1 = (e) => (on1 ? togo(b, 'f:' + f.id) : b.st.started ? no(e.currentTarget, 'Not open yet', f.after.length > 1 ? 'Finish the other folders in this case first.' : 'Finish the folder before it first.') : togo(b, ''));
      const finds = on1 ? (b.st.bag || []).filter((x) => x.startsWith('p.') && !used.has(x)).map((x) => [x, from(b, x)]).filter(([, d]) => f.phones.includes(d)).slice(-2) : []; finds.forEach(([x]) => used.add(x));
      return h('div.bcell' + (on1 ? '' : '.dim'), { 'data-ok': ok ? '1' : '', 'data-on': on1 ? '1' : '' },
        h('button.bpol', { style: `rotate:${r}deg`, onclick: go1, 'aria-label': `${who}. ${ok ? `Closed${g ? ', grade ' + g : ''}` : on1 ? 'Open' : 'Not open yet'}` }, P(ok ? 'red' : 'white'), on1 && f.photo ? h('img', { src: pic(b, f.photo), alt: '', draggable: 'false' }) : h('span.bq', null, '?'), h('span.bn', null, on1 ? who : '', h('small', null, on1 ? yr : 'not open yet')), g && h('span.circ', null, g), ok && !g && h('span.bdone', null, 'closed')),
        on1 && f.phones.map((k, i) => { const d = b.phones[k], m = PHONES[d.model] || {}; return h('button.bph', { style: `rotate:${-r * 1.4 + 3 + i * 4}deg`, onclick: () => togo(b, k), 'aria-label': `Pick up the ${d.called}` }, P(), h('span.bpi', null, m.body ? h('img', { src: m.dir + m.body, alt: '', draggable: 'false' }) : h('span.plain', { style: `--case:${m.case || '#445'}` })), h('span.bn', null, h('small', null, d.called))); }),
        finds.map(([x, d], i) => h('button.bfind', { style: `rotate:${tilt(n + i * 3) * 1.5 - 2}deg`, onclick: () => togo(b, d), 'aria-label': 'A photo from the ' + b.phones[d].called }, P(), h('img', { src: pic(b, x.slice(2)), alt: '', draggable: 'false', class: x === 'p.jo_dark' ? 'dk' : null}))));
    });
    const W = b.wanted, sus = h('button.bwho' + (over ? '.caught' : ''), { style: `rotate:${tilt(n + 7) * .5}deg`, onclick: (e) => (over ? togo(b, '') : b.st.started ? no(e.currentTarget, 'Nobody yet', 'Finish the case and the name goes here.') : togo(b, '')) }, P('red'), over && W ? h('img', { src: pic(b, W.photo), alt: '', draggable: 'false' }) : h('span.bq', null, '?'), h('span.bn', null, over && W ? W.name : 'who did it?', h('small', null, over ? 'arrested' : `${fin.length} of ${L.length} folders closed`)));
    return h('section.bcase', { 'data-case': b.id || 'main' }, h('button.bhead', { style: `rotate:${tilt(n + 3) * .35}deg`, onclick: () => togo(b, '') }, P('blue'), h('b', null, b.title), h('small', null, over ? '' : b.st.started ? (b.id === here ? 'you\u2019re on this one' : 'not finished') : 'not started'), over && h('span.rub.solved', null, 'CLOSED')), h('div.bgrid', null, cells, sus));
  });
  const avg = marks.length ? LETTERS[Math.round(marks.reduce((a, x) => a + x, 0) / marks.length)] : '', K = Object.entries(LIST).filter(([k]) => k !== 'low' || has('low')), got = count();
  const stars = h('section.bstars', null, P('yellow'), P('yellow'), h('small', null, 'HARROW COUNTY EMPLOYEE RECOGNITION'), h('h3', null, 'Night shift'), h('p', null, `${got} of ${K.length}. Tap one to read it.`), h('div.bsg', null, K.map(([id, [t, d, hint]], i) => { const y = has(id); return h('button.bstar' + (y ? '.on' : ''), { 'aria-label': y || hint ? t : 'A secret one', onclick: () => { snd.click(1.3); slip(y || hint ? t : 'A secret one', y ? `${d} ${day(id)}` : hint || 'Nobody will say what this one is for.'); } }, h('i', { style: `rotate:${tilt(i) * 4}deg` }), h('span', null, y || hint ? t : '?')); })));
  /* the tickets, and after the last case, what is still left to do */
  const T = stubs.count(), tix = h('section.btix', null, P('green'), h('h3', null, stubs.opened() ? 'Eight tickets' : `${T} of 8 tickets`), h('p', null, stubs.opened() ? 'They opened the top drawer.' : '404 leaves one at every house. Take #1 from him at a phone game and you get one too.'), h('div.btr', null, stubs.GAMES.map((g, i) => h('button' + (stubs.has(g) ? '.on' : ''), { style: `rotate:${tilt(i + 40) * .9}deg`, 'aria-label': stubs.has(g) ? `${stubs.NAMES[g]} ticket` : `${stubs.NAMES[g]}, not yet`, onclick: () => { snd.click(1.2); stubs.album(root); } }, stubs.has(g) ? stubs.stub(g) : h('span', null, stubs.NAMES[g])))));
  const L8 = stubs.caught() && left(B), all8 = L8 && L8.every(([, a, b]) => a >= b), rest = L8 && h('section.brest', null, P('red'), h('h3', null, all8 ? 'Everybody\u2019s here' : 'Before they can go home'), h('ul', null, L8.map(([t, a, b]) => h('li' + (a >= b ? '.ok' : ''), null, h('i'), h('span', null, t), h('b', null, `${a} of ${b}`)))), h('p', null, all8 ? 'The families are downstairs.' : 'When all of this is done, the families can come and get their phones.'), all8 && h('button.strip', { onclick: () => { snd.click(); goHome?.(); } }, stubs.isHome() ? 'see it again' : 'let them in'));
  root = h('div.board', { role: 'dialog', 'aria-label': 'The corkboard' }, h('div.bscroll', null, h('div.bcork', null, h('div.bsum', { style: 'rotate:-1.2deg' }, P('red'), h('h2', null, 'the board'), h('dl', null, [['cases closed', `${shutC} of ${B.length}`], ['folders closed', `${shutF} of ${all}`], ['average grade', avg || 'none yet'], ['gold stars', `${got} of ${K.length}`]].map(([a, b]) => h('div', null, h('dt', null, a), h('dd', null, b))))), cases, tix, rest, stars)), h('i.bframe'), h('button.strip.bback', { onclick: close }, label));
  stage.append(root); root.getBoundingClientRect(); root.classList.add('in'); setTimeout(() => isUp() && document.body.classList.add('under'), 340); const cur = root.querySelector(`[data-case="${here || 'main'}"]`); string(); setTimeout(string, 700); root.querySelectorAll('img').forEach((i) => { if (!i.complete) i.addEventListener('load', string, { once: true }); }); if (here && cur) root.querySelector('.bscroll').scrollTop = cur.offsetTop - 60;
}
/* red string: from the case card to every folder that is open, and from every closed one to whoever did it */
let due = 0; function string() { if (due) return; due = requestAnimationFrame(() => { due = 0; if (!isUp()) return; root.querySelectorAll('.bcase').forEach((c) => {
  c.querySelectorAll('svg.bstr').forEach((x) => x.remove()); const o = c.getBoundingClientRect(), at = (el) => { const r = el.querySelector(':scope>.pin').getBoundingClientRect(); return [r.left - o.left + r.width * .47, r.top - o.top + r.height * .45]; }, head = at(c.querySelector('.bhead')), who = at(c.querySelector('.bwho')), L = [], U = []; const put = (T, [a, b], [x, y], k) => { const d = Math.hypot(x - a, y - b), s = Math.min(26, d * .07) + k; T.push(`M${a.toFixed(1)} ${b.toFixed(1)}Q${((a + x) / 2 + k).toFixed(1)} ${((b + y) / 2 + s).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`); };
  c.querySelectorAll('.bcell').forEach((e, i) => { const p = at(e.querySelector('.bpol')); if (e.dataset.on) put(i < 2 ? L : U, head, p, i % 2 ? 4 : -3); if (e.dataset.ok) put(U, p, who, i % 2 ? -5 : 6); });
  for (const [T, k] of [[U, '.lowr'], [L, '']]) { if (!T.length) continue; const d = T.join(''), NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'bstr' + (k ? ' lowr' : '')); s.setAttribute('width', o.width); s.setAttribute('height', o.height); s.innerHTML = `<path d="${d}" transform="translate(2.5 5)" stroke="#1c0d04" stroke-opacity=".38" stroke-width="2.6"/><path d="${d}" stroke="#8e1a20" stroke-width="2.5"/><path d="${d}" stroke="#d8565a" stroke-width="1" stroke-dasharray="2.2 2.6"/>`; c.append(s); }
}); }); }
addEventListener('resize', () => isUp() && string());
