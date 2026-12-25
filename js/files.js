// The folders: what happened, what is needed, what is inside, and the boxes to fill.
import { S, OPT, save, h, on, emit, when, ITEMS, FILES, FAIR, PAPERS, PHONES, BENCH, FLIP, PACK, want, nameOf, bag, isBagged, thumb, photo, preload } from './state.js';
import { icon } from './icons.js';
import { paper } from './papers.js';
import { glass, readPaper, big, bigPhoto, read } from './look.js';
import * as G_ from './grade.js';
import { plain as noEmo } from './emoji.js';
import * as tools from './tools.js';
import { pill } from './power.js';
import * as snd from './sound.js';

/* several folders can be open at once. The one you opened last is the one you are working on */
export const done = (f) => f.sections.every((q) => q.extra || S.solved[q.id]);
const free = (f) => f.after.every((id) => { const a = FILES.find((x) => x.id === id); return !a || done(a); });
export const isOpen = (f) => done(f) || ((!f.after.length || !!S.landed?.[f.id]) && free(f));
/* finished waiting, but not on the bench yet */
export const ready = () => FILES.filter((f) => !done(f) && !S.landed?.[f.id] && free(f));
export const working = () => FILES.filter((f) => isOpen(f) && !done(f));
export const current = () => { const f = FILES.find((x) => x.id === (S.redo?.f || S.cur)), L = working(); return f && L.includes(f) ? f : L[0] || f || FILES.at(-1); };
export const short = (f) => { const t = f.tab.split(',')[0]; return t[0] + t.slice(1).toLowerCase(); };
export const helpLevel = () => (current().easy ? 2 : OPT.help);
/* the best answers for a box. Others may count too, see grade.js */
export const okIds = G_.okIds;
/* a part is a slot for evidence, a name to pick, or a job to do by hand */
export const key = (x) => x.slot || x.pick || x.do;
export const filled = (x) => (x.do ? (x.tool === 'state' ? !!S.open[x.open] : S.form[x.do] != null) : !!S.form[key(x)]);
export const right = (x) => (x.do ? tools.good(x) : x.pick ? S.form[x.pick] === x.ok : !!S.form[x.slot] && G_.weigh(x, S.form[x.slot]) === 'ok');
const must = (x, q) => G_.must(x, q, G_.fileOf(q.id));
/* a question can lean on something from another folder */
export const waits = (q) => (q.hold && !S.solved[q.hold] && !S.redo ? { f: G_.fileOf(q.hold), q: G_.fileOf(q.hold).sections.find((x) => x.id === q.hold) } : null);
/* is it any use to a question that is open right now, and in which folder */
export const wanted = (id) => [current(), ...working()].find((f) => { const q = f.sections.find((x) => !S.solved[x.id] && !x.extra); return q && q.parts.some((x) => x.slot && !S.okd[x.slot] && G_.weigh(x, id) === 'ok'); });
/* the question being worked on in the current folder */
export function todo() { const f = current(); const q = f.sections.find((x) => !S.solved[x.id] && !x.extra) || f.sections.find((x) => !S.solved[x.id]); return q ? { f, q, parts: q.parts } : null; }
export const found = (x) => S.bag.some((id) => G_.weigh(x, id) === 'ok');
/* yellow rings. Always in the practice file. After that only on "lots", and only once T. has given a proper hint */
export function pointers() { want.ids = new Set(); const t = todo(); if (!t || helpLevel() < 2) return; for (const x of t.parts) if (x.slot && !found(x) && (t.f.easy || (S.lvl[x.slot] || 0) > 1)) okIds(x).forEach((i) => want.ids.add(ITEMS[i]?.id2 || i)); }

/* ---- what a saved thing is for ---- */
const parts = () => FILES.flatMap((f) => f.sections.flatMap((q) => q.parts.filter((x) => x.slot).map((x) => ({ f, q, x }))));
const real = (id) => ITEMS[id]?.id2 || id;
/* where it was used, whether it is any use now, and whether it will be later. Less help says less */
export function use(id) {
  const H = helpLevel(), all = parts(), put = all.find(({ x }) => real(S.form[x.slot]) === id);
  if (put && (S.solved[put.q.id] || S.okd[put.x.slot])) return ['used', `Used: ${put.x.label}`];
  if (put) return ['put', `In a box: ${put.x.label}`]; const ex = Object.entries(S.extra || {}).find(([, L]) => L.includes(id)); if (ex) return S.solved[ex[0]] ? ['used', 'Used: extra evidence'] : ['put', 'In the extra evidence'];
  if (H < 1) return null; const fits = (p) => !S.okd[p.x.slot] && !S.solved[p.q.id] && G_.weigh(p.x, id) === 'ok', n = current(), backs = (f) => f.sections.some((q) => !S.solved[q.id] && G_.backs(q, id)), other = (t) => all.find((p) => p.f !== n && isOpen(p.f) && !done(p.f) && t(p))?.f;
  if (H > 1) return all.some((p) => p.f === n && fits(p)) ? ['now', 'Useful in this folder'] : other(fits) ? ['later', `Goes in the ${short(other(fits))} folder`] : all.some((p) => p.f !== n && !done(p.f) && fits(p)) ? ['later', 'Keep it. You\u2019ll need it later'] : backs(n) ? ['more', 'Good as extra evidence in this folder'] : FILES.some((f) => f !== n && !done(f) && backs(f)) ? ['later', 'Could help in another folder'] : ['no', 'Not needed here'];
  return Object.values(S.tried || {}).some((l) => l.includes(id)) ? ['no', 'Tried it. Didn\u2019t work'] : ['new', 'Not used yet'];
}
export const source = (it) => { if (it.kind === 'paper') { const f = FILES.find((x) => x.papers.includes(it.paper)); return `Paper, ${f?.tab || 'folder'}`; } const d = BENCH[it.dev]?.called || 'phone'; return `${d[0].toUpperCase() + d.slice(1)}${it.app ? ', ' + it.app : ''}`; };

/* the same, for T.: [how good, the question it belongs to] */
export function worth(id) {
  const f = current(), open = f.sections.filter((q) => !S.solved[q.id]); for (const q of open) for (const x of q.parts) if (x.slot && !S.okd[x.slot]) { const w = G_.weigh(x, id); if (w !== 'no') return [w, x.label]; }
  const m = open.find((q) => G_.backs(q, id)); if (m) return ['more', m.title || f.tab]; return FILES.some((g) => g !== f && !done(g) && g.sections.some((q) => !S.solved[q.id] && G_.backs(q, id))) ? ['later'] : ['no'];
}
const APPID = { Messages: 'messages', Photos: 'photos', 'Recently Deleted': 'photos', Screenshots: 'photos', Notes: 'notes', Recordings: 'sounds', Mail: 'mail', Phone: 'calls', Voicemail: 'calls', Glance: 'social', Browser: 'browser', Inbox: 'Messages', Sent: 'Messages', Drafts: 'Messages', Pictures: 'Pictures', 'Voice notes': 'Voice notes', Calendar: 'Calendar' };
/* everything in this folder that has not been opened yet, in plain words */
export function unseen() {
  const f = current(), out = f.papers.filter((k) => !S.read['d.' + k] && !inBits(k)).map((k) => `the ${PAPERS[k].name.replace(/^The /, '')} paper`.replace(/ (sheet|report|sign-in|bill|receipt|form|log|card|notice|times?|roster|timetable|deposits) paper$/i, ' $1'));
  for (const k of f.phones) {
    const d = BENCH[k], n = d.called; if (d.code && !S.open[k]) { out.push(S.read[k] ? `the ${n}, it\u2019s still locked` : `the ${n}`); continue; } if (!S.read[k]) { out.push(`the ${n}`); continue; }
    const M = PHONES[d.model], names = [...(d.apps || M.apps || []), ...(M.dock || [])], ids = new Set(Object.values(ITEMS).filter((i) => i.dev === k && !i.live).map((i) => (i.app === d.attic?.name ? 'attic' : APPID[(i.app || '').split(',')[0]])).filter(Boolean));
    for (const a of ids) if (!S.apps?.[k]?.[a]) out.push(`${(names.find((x) => x[0] === a) || [a, a])[1]} on the ${n}`);
  }
  return out;
}
/* T. reads the boxes over: how many are wrong, and how many are empty */
export function proof() { const t = todo(); if (!t) return null; let bad = 0, in1 = 0, gaps = 0; const L = []; for (const x of t.parts) { if (!filled(x)) { gaps++; continue; } in1++; const v = S.form[key(x)]; if (S.okd[key(x)]) continue; if (!right(x) || (x.slot && L.includes(G_.twin(v)))) bad++; if (x.slot) L.push(G_.twin(v)); } return { bad, in1, gaps, need: t.parts.some((x) => !filled(x) && must(x, t.q)), extra: (S.extra?.[t.q.id] || []).length, q: t.q }; }
on('app', ([dev, id]) => { ((S.apps ||= {})[dev] ||= {})[id] = 1; save(); });

/* ---- something you bagged, as a row ---- */
const who = (it) => (it.author === 'you' ? 'You' : it.draft ? 'Unsigned draft' : it.live ? 'Unknown number' : nameOf(it.author));
const label = (it) => noEmo(it.kind === 'photo' ? `Photo. ${it.text || ''}` : it.kind === 'sound' ? `Recording: ${it.text}` : it.kind === 'paper' ? it.text : it.text);
export function card(it, onclick, extra, bare) {
  const d = it.when && when(it.when), u = bare ? null : use(real(it.id));
  return h('button.ev' + (it.kind === 'paper' ? '.ispaper' : '') + (u ? '.u-' + u[0] : ''), { onclick }, it.img && h('img', { src: thumb(it.img), alt: '', class: it.img === 'jo_dark' ? 'dk' : null }), h('span.et', null, h('span.from1', null, source(it)), h('span.eq', null, label(it)), it.body && h('span.eb', null, it.body), it.kind !== 'paper' && h('small', null, [who(it), `${d.mon} ${d.d}, ${d.y}`, it.kind === 'note' && !it.body ? '' : `${d.time} ${d.ap}`].filter(Boolean).join(', ')), u && h('span.uz', null, u[1])), extra);
}

/* ---- the bench: one folder per person ---- */
export function shelf(go) {
  preload(['img/bodies/sheet.webp', 'img/bodies/card.webp', 'img/bodies/note.webp', 'img/bodies/tag.webp', 'img/bodies/bag.webp', 'img/bodies/folder.webp', 'img/bodies/manila.webp', 'img/bodies/paper.webp', 'img/bodies/prong.webp', 'img/bodies/smear.webp', 'img/bodies/thumb.webp', ...current().papers.flatMap((k) => [PAPERS[k].face, PAPERS[k].photo, PAPERS[k].img]).filter(Boolean).map(thumb), current().photo && thumb(current().photo)]);
  const todoM = current().papers.filter((k) => !minis[k]), idle = self.requestIdleCallback || ((f) => setTimeout(f, 60)); const one = () => { const k = todoM.shift(); if (k) { mini(k); idle(one); } }; idle(one);
  const nxt = !S.redo && done(FILES[0]) && FILES.find((f) => !isOpen(f)), now1 = current();
  const L = FILES.filter((f) => (S.redo ? done(f) || f.id === S.redo.f : isOpen(f) || f === nxt) && !(f.easy && f !== now1 && working().length));
  return h('div.shelf', { style: `--n:${L.length}` }, L.map((f, i) => {
    const lock = !isOpen(f), ok = done(f), cur = !lock && !ok, main = f.sections.filter((q) => !q.extra), n = main.filter((q) => S.solved[q.id]).length, left = f.after.filter((id) => !done(FILES.find((x) => x.id === id))).length;
    return h('button.fold' + (lock ? '.later' : ok ? '.ok' : cur ? '.cur' : ''), { style: `--i:${i}`, disabled: lock, 'data-f': f.id, onclick: () => go('f:' + f.id), 'aria-label': `${f.tab}, ${lock ? 'not here yet' : ok ? 'solved' : 'open'}` },
      h('span.fback'), h('span.tab', null, h('b', null, f.tab), h('i', null, f.year)), h('span.peek', null, h('i'), h('i')), cur && h('span.now' + (f === now1 && S.flags['s_' + f.id] ? '.on' : ''), null, n ? `${n} of ${main.length} done` : S.flags['s_' + f.id] ? 'open' : 'new'), h('span.fface', null, h('span.lab', null, f.job && !lock && h('span.job', null, f.job), h('span.gl', null, lock ? (left > 1 ? `after the other ${['', 'one', 'two', 'three', 'four'][left] || left}` : L.length > 2 && f.after.length > 1 ? 'one more to go' : 'after this one') : f.goal)), ok && h('span.rub.solved', null, 'SOLVED'), ok && G_.best(f) && h('span.gr1', null, G_.best(f))));
  }));
}

/* ---- one folder, open. Coming back from a phone or a paper puts you where you were. Coming from the bench starts at the top ---- */
export const forget = (id) => { delete spot[id]; };
let root = null, F = null, G = null; const spot = {};
export function open(id, go) {
  F = FILES.find((x) => x.id === id); G = go; root = h('div.filev', null); draw(); const back = spot[id], me = root; if (back) requestAnimationFrame(() => { const b = me.querySelector('.fbody'); if (b && me.isConnected) b.scrollTop = back; }); for (const k of F.phones) { const d = BENCH[k]; preload([k === FLIP && PHONES[d.model].dir + (PHONES[d.model].open || 'open.webp'), d.wall && photo(d.wall), ...(d.pics || []).map((x) => photo(x[0])), ...(d.photos || []).map((x) => thumb(x[0]))]); } return root;
}
/* a small copy of a paper is drawn once and kept */
const minis = {}; const mini = (k) => (minis[k] ||= paper(k, 1));
let asked = 0; const later = () => { if (!asked && root?.isConnected) asked = requestAnimationFrame(() => { asked = 0; if (root.isConnected) draw(); }); };
/* a torn paper is a job until it is whole. It can only be mended when its question comes up */
const inBits = (k) => { const d = PAPERS[k].torn; if (!d || S.form[d]) return null; const x = FILES.flatMap((f) => f.sections).flatMap((q) => q.parts).find((x) => x.do === d); return x; };
const isNew = (k) => !S.read[k];
/* something you have just put in a box is dropped onto it */
const settle = (el, k) => { if (just === k) { just = ''; el.classList.add('just'); snd.put(); } return el; };
/* the charger goes in under the bag and off the edge of the folder */
const cord = (k) => pill(k) && h('span.cordp', { html: '<svg viewBox="0 0 128 60" preserveAspectRatio="none"><path class="a" d="M66 -14 C66 26 52 34 30 36 C6 38 -4 44 -30 46"/><path class="b" d="M66 -14 C66 26 52 34 30 36 C6 38 -4 44 -30 46"/></svg>' });
let just = '';
function draw() {
  if (!root) return; const f = F, y = root.querySelector('.fbody')?.scrollTop || 0; pointers();
  const phones = f.phones.map((k) => { const m = PHONES[BENCH[k].model]; return h('button.thing.ph1' + (hotPhone(k) ? '.hot' : ''), { 'data-go': k, onclick: () => G(k) }, cord(k), h('span.bagp', null, m.body ? h('img', { src: m.dir + m.body, alt: '', draggable: 'false' }) : h('span.plain', { style: `--case:${m.case}` })), h('b', null, isNew(k) ? h('em') : null, BENCH[k].called), pill(k), (BENCH[k].bagnote || f.phoneNote) && h('small', null, BENCH[k].bagnote || f.phoneNote)); });
  const papers = f.papers.map((k, i) => h('button.thing' + (want.ids.has('d.' + k) && !isBagged('d.' + k) ? '.hot' : ''), { 'data-go': 'd:' + k, onclick: () => (inBits(k) ? tools.open(root, inBits(k), () => draw()) : G('d:' + k)) }, h('span.mini' + (inBits(k) ? '.bits' : ''), { style: `rotate:${[-2.2, 1.6, -1, 2.4][i % 4]}deg` }, h('span.mi', null, inBits(k) ? tools.scraps(k) : mini(k)), isBagged('d.' + k) && h('i.got')), h('b', null, isNew('d.' + k) ? h('em') : null, PAPERS[k].name + (inBits(k) ? ', in pieces' : ''))));
  const mine = S.bag.map((i) => ITEMS[i]).filter(Boolean);
  const all = done(f);
  root.replaceChildren(
    h('header.fh', null, h('span.tab', null, h('b', null, f.tab), h('i', null, f.year)), h('button.strip.x', { onclick: () => G('table') }, 'bench')),
    h('div.fbody', null,
      h('section.pp.brief' + (all ? '.fin' : ''), null, h('span.prong'), f.photo && h('span.snap' + (/^id_/.test(f.photo) ? '.who' : ''), null, h('img', { src: thumb(f.photo), alt: '', draggable: 'false' })), f.job && h('span.job', null, f.job), h('h2', null, 'What happened'), h('p', null, f.story), f.goal && h('p.goal', null, h('b', null, 'What we need: '), f.goal), all && f.learned && h('p.hand', null, f.learned), all && !document.querySelector('.busy') && h('span.bigmark.in', null, h('b', null, 'SOLVED'), h('i', null, 'HARROW CO. EVIDENCE LAB')), all && !document.querySelector('.busy') && G_.report(f)),
      others(f),
      again(f, all),
      h('h3', null, 'In this folder'), h('div.things', null, phones, papers), !!phones.length && !f.easy && h('p.cust', null, f.cust || PACK?.cust || 'Bay 14, shelf C. Logged in by C. Baird.'),
      sections(f),
      mine.length ? evidence(mine) : ''));
  const body = root.querySelector('.fbody'); body.scrollTop = y; const id = f.id; body.addEventListener('scroll', () => { if (body.isConnected) spot[id] = body.scrollTop; }, { passive: true });
}
/* everything saved so far: what still matters first, then what has been used, by the place it came from */
let shutBag = false, sift = '';
function evidence(mine) {
  const rank = { put: 0, now: 1, more: 1.5, new: 2, later: 3, no: 4, used: 5 }, L = mine.map((it) => [it, use(real(it.id))?.[0]]).sort((a, b) => (rank[a[1]] ?? 2) - (rank[b[1]] ?? 2)), live = L.filter((x) => x[1] !== 'used'), used = L.filter((x) => x[1] === 'used');
  const src = (it) => (it.dev === 'paper' ? 'papers' : BENCH[it.dev]?.called || 'other'), from = [...new Set(mine.map(src))]; if (from.length < 2 || !from.includes(sift)) sift = '';
  const see = (L) => L.filter(([it]) => !sift || src(it) === sift);
  const row = ([it]) => card(it, () => closer(it), use(real(it.id))?.[0] === 'used' ? null : h('button.un', { onclick: (e) => { e.stopPropagation(); bag(it.id); }, 'aria-label': 'Take out of the bag', html: icon('x') }));
  const d = h('details.bin', { open: !shutBag, ontoggle: () => { shutBag = !d.open; } }, h('summary', null, `Evidence bag (${mine.length})`), from.length > 1 && h('div.sift', null, ['', ...from].map((k) => h('button', { 'aria-pressed': sift === k ? 'true' : 'false', onclick: () => { sift = k; snd.click(1.3); draw(); } }, k || 'all'))), see(live).map(row), see(used).length ? h('p.usedh', null, 'Already used') : null, see(used).map(row)); return d;
}
const hotPhone = (k) => [...want.ids].some((i) => !isBagged(i) && (ITEMS[i]?.dev === k));

/* one question at a time: the solved ones, folded away, then the one you are on */
function sections(f) {
  const main = f.sections.filter((q) => !q.extra), n = main.findIndex((q) => !S.solved[q.id]), show = main.filter((q, i) => n < 0 || i <= n), left = main.length - show.length;
  return [...show.map((q) => section(q, main.length > 1 ? `${main.indexOf(q) + 1} of ${main.length}` : '')), left > 0 && h('p.more', null, left === 1 ? 'One more question after this' : `${left} more questions after this`), ...f.sections.filter((q) => q.extra).map((q) => section(q, 'extra'))];
}
/* the other folders you have going, one tap away */
function others(f) { const L = S.redo ? [] : working().filter((x) => x !== f); return L.length ? h('div.others', null, h('span', null, 'also open'), L.map((x) => h('button', { onclick: () => G('f:' + x.id) }, h('b', null, short(x)), h('i', null, x.year)))) : ''; }
/* doing a finished report over, or giving up on that */
function again(f, all) {
  if (S.redo) return f.id === S.redo.f ? h('p.redo', null, `You\u2019re doing this report again. Your old grade${S.redo.was ? `, ${S.redo.was},` : ''} is safe.`, h('button', { onclick: () => emit('unredo') }, 'stop and go back')) : '';
  if (!all || f.easy || (f === FILES.at(-1) && !S.ended)) return ''; let sure = 0;
  const b = G_.best(f), i = G_.LETTERS.indexOf(b), t = h('p', null, i >= 3 ? 'You can go through this folder again. An A is as good as it gets the second time.' : b ? `You can do this report again. A better one moves your grade up one letter, so ${G_.LETTERS[i + 1]} at most this time.` : 'You can do this report again, and this time it gets a grade.');
  return h('div.redo', null, t, h('button', { onclick: (e) => { if (sure++) return emit('redo', f.id); e.target.textContent = 'yes, start this folder over'; t.textContent = 'The bag gets emptied and you find everything again. The rest of the case stays how it is.'; } }, 'do it again'));
}
/* a proper look at something in the bag */
function closer(it) { if (it.kind === 'paper') return G('d:' + it.paper); if (it.img && it.img !== 'jo_dark') return bigPhoto(it.img); const d = it.when && when(it.when); read(source(it), [h('p', null, it.text), it.body && h('p', null, it.body), h('p.rdim', null, [who(it), d && (/T00:00$/.test(it.when) ? `${d.mon} ${d.d}, ${d.y}` : d.full)].filter(Boolean).join(', '))]); }
/* things that back an answer up. They are not needed, but they are what a good grade is made of */
function extras(q) {
  const L = (S.extra ||= {})[q.id] || [], put = (v) => { S.extra[q.id] = v; save(); draw(); }; const n = L.length;
  return h('div.box.xtra', { 'data-x': q.id }, h('span.bl1', null, 'Extra evidence', h('small', null, 'optional, up to 3')), L.map((id) => ITEMS[id] && card(ITEMS[id], () => closer(ITEMS[id]), h('button.un', { onclick: (e) => { e.stopPropagation(); put(L.filter((x) => x !== id)); }, 'aria-label': 'Take it off', html: icon('x') }), 1)), n < 3 && h('button.addx', { onclick: () => choose({ slot: 'x:' + q.id, label: 'Extra evidence', look: 'Anything that backs up your answer. Things that have nothing to do with it count against you.' }, (it) => put([...L, real(it.id)]), [...L, ...q.parts.map((x) => S.form[x.slot]).filter(Boolean)]) }, n ? 'add another' : 'add something that backs this up'));
}
function section(q, no) {
  const ok = S.solved[q.id], hard = helpLevel() === 0;
  if (ok) return h('section.need.ok', { 'data-q': q.id }, h('h3', null, q.title || 'What we need', no && h('i', null, no)), h('p.stamp', null, 'Accepted'), h('p.rt', null, q.right));
  const w8 = waits(q); if (w8) return h('section.need.held8', { 'data-q': q.id }, h('h3', null, q.title, no && h('i', null, no)), h('p.ask', null, `You need something from the ${short(w8.f)} folder for this one. Finish \u201c${w8.q.title}\u201d first.`), h('button.send', { onclick: () => G('f:' + w8.f.id) }, `Open the ${short(w8.f)} folder`));
  const row = (x) => {
    const k = key(x), fine = S.okd[k];
    if (x.do) {
      const sum = tools.summary(x), wait = x.after && !S.form[x.after] && !S.okd[x.after]; if (x.tool === 'state') return h('div.box.state' + (sum ? '.fine' : ''), { 'data-k': k }, h('span.bl1', null, x.label), h('p.st1', null, sum || (hard ? 'not yet' : x.look)));
      return h('div.box.tool' + (fine ? '.fine' : ''), { 'data-k': k }, h('span.bl1', null, x.label), h('button.toolb.i-' + x.tool, { disabled: !!fine || wait, onclick: () => tools.open(root, x, () => draw()) }, h('i'), h('span', null, wait ? x.wait || 'Find the thing above first' : sum || (hard ? x.go || 'Start' : x.look))));
    }
    if (x.pick) return h('label.box.sel' + (fine ? '.fine' : ''), null, h('span.bl1', null, x.label), h('span.sw1', null, h('select', { 'data-k': x.pick, disabled: !!fine, 'aria-label': x.label, onchange: (e) => { S.form[x.pick] = e.target.value; save(); snd.click(1.4); draw(); } }, h('option', { value: '' }, 'choose'), x.options.map((o) => (Array.isArray(o) ? o : [o, nameOf(o)])).map(([v, t]) => h('option', { value: v, selected: S.form[x.pick] === v }, t))), h('i', { html: icon('caret-right') })));
    const it = ITEMS[S.form[x.slot]];
    return h('div.box' + (fine ? '.fine' : ''), { 'data-k': x.slot }, h('span.bl1', null, x.label, !must(x, q) && !it && h('small', null, 'optional')), it ? settle(card(it, fine ? null : () => choose(x)), x.slot) : h('button.slot', { onclick: () => choose(x) }, hard ? 'empty' : x.look || 'empty'));
  };
  const ready = q.parts.every((x) => filled(x) || !must(x, q)), gaps = q.parts.filter((x) => !filled(x)), easy = G_.fileOf(q.id).easy;
  const send = () => (gaps.length ? thin(q, gaps) : emit('submit', q.id));
  return h('section.need', { 'data-q': q.id }, h('h3', null, q.title || 'What we need', no && h('i', null, no)), q.ask && h('p.ask', null, q.ask), q.parts.map(row), !easy && extras(q), h('button.send', { disabled: !ready, onclick: send }, ready ? 'Send to Okafor' : easy ? 'Fill every box first' : 'Answer the question first'), !easy && !S.solved.f1a && !PACK && h('p.gradeh', null, 'Okafor grades every report. The more you can prove, the better. Wrong answers cost you, so be sure before you send it.'));
}
/* sending it with empty boxes is allowed, but only on purpose */
function thin(q, gaps) {
  const off = () => m.remove(), m = h('div.thin', { role: 'dialog', 'aria-label': 'Send it like this?', onclick: (e) => { if (e.target === m) off(); } }, h('div.sticky', null, h('h2', null, 'send it like this?'), h('p', null, `You haven\u2019t backed up ${gaps.length === 1 ? 'this' : 'these'}:`), h('ul', null, gaps.map((x) => h('li', null, x.label))), h('p', null, 'She\u2019ll take it if you\u2019re right, but it hurts your grade, and you can\u2019t add to it later.'), h('div.two', null, h('button.pen', { onclick: () => { snd.click(); off(); } }, 'not yet'), h('button.pen.ok', { onclick: () => { off(); emit('submit', q.id); } }, 'send it')))); snd.peel(); root.append(m);
}
/* put is for the extra evidence, which takes anything that is not already in use */
function choose(x, put, taken = []) {
  /* only offer what could possibly go here, unless the player asked for no help */
  const fr = FAIR.slots?.[x.slot] || {}, kinds = new Set([...okIds(x), ...(fr.also || []), ...Object.keys(fr.near || {}), ...(fr.text ? ['live.0'] : [])].map((i) => ITEMS[i]?.kind)); const all = S.bag.map((i) => ITEMS[i]).filter((i) => i && !taken.includes(real(i.id))).reverse(), tried = S.tried?.[x.slot] || [], sc = (i) => ({ now: put ? 1 : 0, more: put ? 0 : 2, new: 1, put: 2, later: 3, no: 4, used: 5 }[use(real(i.id))?.[0]] ?? 1) + (tried.includes(real(i.id)) ? 9 : 0), list = (helpLevel() && !put ? all.filter((i) => kinds.has(i.kind)) : all).sort((a, b) => sc(a) - sc(b));
  const sh = h('div.chooser', { role: 'dialog', 'aria-label': x.label }, h('header', null, h('b', null, x.label), h('button.x', { onclick: () => sh.remove(), 'aria-label': 'Close', html: icon('x') })), h('div.cl', null, helpLevel() || put ? h('p.none', null, x.look) : null,
    list.length ? list.map((it) => { const c = card(it, () => { if (put) { sh.remove(); snd.click(1.4); return put(it); } S.form[x.slot] = it.id; just = x.slot; for (const k in S.extra) if (!S.solved[k]) S.extra[k] = S.extra[k].filter((o) => o !== real(it.id)); save(); sh.remove(); snd.click(1.4); draw(); }); if (helpLevel() && tried.includes(real(it.id))) { c.classList.add('tried'); (c.querySelector('.uz') || c.querySelector('.et').appendChild(h('span.uz'))).textContent = 'Already tried here'; } return c; }) : h('p.none', null, h('b', null, put ? 'There\u2019s nothing else in the bag.' : 'You haven\u2019t bagged anything that fits yet.'), h('br'), 'Open something, tap it, then tap \u201cbag it\u201d.')));
  root.append(sh);
}
on('bag', () => { for (const k in S.form) if (ITEMS[S.form[k]] && !S.bag.includes(S.form[k]) && !S.okd[k]) delete S.form[k]; for (const k in S.extra || {}) if (!S.solved[k]) S.extra[k] = S.extra[k].filter((o) => S.bag.includes(o)); later(); });
on('redraw', () => { pointers(); later(); });

/* ---- one paper, full size ---- */
export function view(id, go, fid) {
  const f = FILES.find((x) => x.id === fid) || FILES.find((x) => x.papers.includes(id)), i = f.papers.indexOf(id), k = 'd.' + id; S.read[k] = 1; save(); emit('read');
  const p = paper(id); p.dataset.id = k; if (isBagged(k)) p.classList.add('bagd');
  const nav = (d, n) => { const t = f.papers.filter((q) => !inBits(q))[f.papers.filter((q) => !inBits(q)).indexOf(id) + d]; return h('button.nx' + (d > 0 ? '.r' : ''), { disabled: !t, onclick: () => go('d:' + t), 'aria-label': n, html: icon(d > 0 ? 'caret-right' : 'caret-left') }); };
  p.querySelectorAll('img').forEach((im) => { im.classList.add('zoomy'); im.addEventListener('click', (e) => { e.stopPropagation(); big(im.src, { img: PAPERS[id].img, alt: PAPERS[id].name }); }); });
  return h('div.paperv', null, h('div.pscroll', null, p), glass(() => readPaper(id)), h('div.pbar', null, nav(-1, 'Paper before'), nav(1, 'Next paper')), h('button.strip.edge2', { onclick: () => go('f:' + f.id) }, 'file'));
}

/* ---- what Okafor makes of it: [accepted, her words] ---- */
export function judge(qid, dry) {
  const f = G_.fileOf(qid), q = f.sections.find((x) => x.id === qid), g = G_.sec(qid), H = f.easy ? 2 : OPT.help, bad = [], close = [], used = [];
  for (const x of q.parts) {
    const k = key(x), v = S.form[k]; if (dry && x.pick) { if (!v) bad.push([x]); continue; } if (x.pick) (S.lastPick ||= {})[k] = v; if (!filled(x)) { if (must(x, q)) bad.push([x]); continue; }
    if (!x.slot) { if (right(x)) { if (H) S.okd[k] = 1; } else if (x.pick && FAIR.picks?.[k]?.[v] && !(g.again?.[k] || []).includes(v)) { ((g.again ||= {})[k] ||= []).push(v); close.push([x, FAIR.picks[k][v]]); } else bad.push([x]); continue; }
    if (used.includes(G_.twin(v))) { close.push([x, 'You\u2019ve got the same thing in two boxes. I need two different ones.']); continue; } used.push(G_.twin(v));
    const w = G_.weigh(x, v), had = (g.again?.[k] || []).includes(v); (g.half ||= {})[k] = 0;
    /* a near miss is explained once and costs nothing. Sent again, she takes it, for half */
    if (w === 'ok' || (w === 'near' && had)) { if (H) S.okd[k] = 1; if (w !== 'ok') g.half[k] = 1; } else if (w === 'near') { ((g.again ||= {})[k] ||= []).push(v); close.push([x, G_.why(x, v)]); } else { ((S.tried ||= {})[k] ||= []).push(v); g.off[k] = (g.off[k] || 0) + 1; bad.push([x]); }
  }
  const off = [...bad, ...close], many = q.parts.filter(filled).length; if (dry && !off.length) return [2];
  if (!off.length) { const thin = q.parts.some((x) => !filled(x)); S.solved[q.id] = 1; if (q.title) S.did = ['q', q.title]; if (!f.easy) G_.mark(q); return [1, (thin && FAIR.bare?.[q.id]) || q.right]; }
  if (bad.length) { S.miss = (S.miss || 0) + 1; if (bad.some(([x]) => !x.slot)) g.miss++; for (const [x] of bad) if (x.cost && H < 2) S.wrong++; }
  if (!H) return [0, !bad.length ? 'You\u2019re very close. One of those is almost right, but it isn\u2019t the one I need.' : off.length === many && many > 1 ? 'None of that holds up. Look again.' : off.length === 1 && many > 1 ? 'You\u2019re close. One of those is wrong.' : many > 1 ? `${off.length} of those are wrong.` : 'That\u2019s wrong. Look again.'];
  const [x, say] = close[0] || bad[0], w = say || (x.do ? [x.wrong, tools.near(x)].filter(Boolean).join(' ') : typeof x.wrong === 'string' ? x.wrong : x.wrong?.[S.lastPick?.[x.pick]] || x.wrong?.['*'] || 'Not that one.');
  for (const [y] of off) if (!y.do) { if (y.slot && close.some((c) => c[0] === y)) continue; delete S.form[key(y)]; }
  return [0, w + (many > 1 && !/[.?!]$/.test(w) ? '.' : '') + (off.length > 1 ? ' And another box is off too.' : many > 1 ? ' The rest is good.' : '')];
}
