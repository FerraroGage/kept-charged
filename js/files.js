// The folders: what happened, what is needed, what is inside, and the boxes to fill.
import { S, OPT, save, h, on, emit, when, ITEMS, FILES, PAPERS, PHONES, BENCH, FLIP, PACK, want, nameOf, bag, isBagged, thumb, photo, preload } from './state.js';
import { icon } from './icons.js';
import { paper } from './papers.js';
import * as tools from './tools.js';
import * as snd from './sound.js';

export const current = () => FILES[Math.min(S.file, FILES.length - 1)];
export const helpLevel = () => (current().easy ? 2 : OPT.help);
/* every id that would be accepted in a box */
export const okIds = (q) => (q.style ? Object.values(ITEMS).filter((i) => i.author === 'pryce' && i.tic && !i.forged).map((i) => i.id) : q.ok || []);
const locked = (f) => FILES.indexOf(f) > S.file;
export const done = (f) => f.sections.every((q) => q.extra || S.solved[q.id]);
/* a part is a slot for evidence, a name to pick, or a job to do by hand */
export const key = (x) => x.slot || x.pick || x.do;
export const filled = (x) => (x.do ? (x.tool === 'state' ? !!S.open[x.open] : S.form[x.do] != null) : !!S.form[key(x)]);
export const right = (x) => (x.do ? tools.good(x) : x.pick ? S.form[x.pick] === x.ok : okIds(x).some((id) => (ITEMS[id]?.id2 || id) === S.form[x.slot]));
/* the question being worked on in the current folder */
export function todo() { const f = current(); const q = f.sections.find((x) => !S.solved[x.id] && !x.extra) || f.sections.find((x) => !S.solved[x.id]); return q ? { f, q, parts: q.parts } : null; }
export const found = (x) => okIds(x).some((id) => isBagged(id));
/* yellow rings. Always in the practice file. After that only on "lots", and only once T. has given a proper hint */
export function pointers() { want.ids = new Set(); const t = todo(); if (!t || helpLevel() < 2) return; for (const x of t.parts) if (x.slot && !found(x) && (t.f.easy || (S.lvl[x.slot] || 0) > 1)) okIds(x).forEach((i) => want.ids.add(ITEMS[i]?.id2 || i)); }

/* ---- what a saved thing is for ---- */
const parts = () => FILES.flatMap((f) => f.sections.flatMap((q) => q.parts.filter((x) => x.slot).map((x) => ({ f, q, x }))));
const real = (id) => ITEMS[id]?.id2 || id;
/* where it was used, whether it is any use now, and whether it will be later. Less help says less */
export function use(id) {
  const H = helpLevel(), all = parts(), put = all.find(({ x }) => real(S.form[x.slot]) === id);
  if (put && (S.solved[put.q.id] || S.okd[put.x.slot])) return ['used', `Used: ${put.x.label}`];
  if (put) return ['put', `In a box: ${put.x.label}`];
  if (H < 1) return null; const fits = (p) => !S.okd[p.x.slot] && !S.solved[p.q.id] && okIds(p.x).some((o) => real(o) === id), n = current();
  if (H > 1) return all.some((p) => p.f === n && fits(p)) ? ['now', 'Useful in this folder'] : all.some((p) => FILES.indexOf(p.f) > S.file && fits(p)) ? ['later', 'Keep it. You\u2019ll need it later'] : ['no', 'Not needed here'];
  return Object.values(S.tried || {}).some((l) => l.includes(id)) ? ['no', 'Tried it. Didn\u2019t work'] : ['new', 'Not used yet'];
}
export const source = (it) => { if (it.kind === 'paper') { const f = FILES.find((x) => x.papers.includes(it.paper)); return `Paper, ${f?.tab || 'folder'}`; } const d = BENCH[it.dev]?.called || 'phone'; return `${d[0].toUpperCase() + d.slice(1)}${it.app ? ', ' + it.app : ''}`; };

/* ---- something you bagged, as a row ---- */
const who = (it) => (it.author === 'you' ? 'You' : it.draft ? 'Unsigned draft' : it.live ? 'Unknown number' : nameOf(it.author));
const label = (it) => (it.kind === 'photo' ? `Photo. ${it.text || ''}` : it.kind === 'sound' ? `Recording: ${it.text}` : it.kind === 'paper' ? it.text : it.text);
export function card(it, onclick, extra, bare) {
  const d = it.when && when(it.when), u = bare ? null : use(real(it.id));
  return h('button.ev' + (it.kind === 'paper' ? '.ispaper' : '') + (u ? '.u-' + u[0] : ''), { onclick }, it.img && h('img', { src: thumb(it.img), alt: '', class: it.img === 'jo_dark' ? 'dk' : null }), h('span.et', null, h('span.from1', null, source(it)), h('span.eq', null, label(it)), it.body && h('span.eb', null, it.body), it.kind !== 'paper' && h('small', null, [who(it), `${d.mon} ${d.d}, ${d.y}`, it.kind === 'note' && !it.body ? '' : `${d.time} ${d.ap}`].filter(Boolean).join(', ')), u && h('span.uz', null, u[1])), extra);
}

/* ---- the bench: one folder per person ---- */
export function shelf(go) {
  preload(['img/bodies/sheet.webp', 'img/bodies/card.webp', 'img/bodies/note.webp', 'img/bodies/tag.webp', 'img/bodies/bag.webp', 'img/bodies/folder.webp', 'img/bodies/manila.webp', 'img/bodies/paper.webp', 'img/bodies/prong.webp', 'img/bodies/smear.webp', 'img/bodies/thumb.webp', ...current().papers.flatMap((k) => [PAPERS[k].face, PAPERS[k].photo, PAPERS[k].img]).filter(Boolean).map(thumb), current().photo && thumb(current().photo)]);
  const todoM = current().papers.filter((k) => !minis[k]), idle = self.requestIdleCallback || ((f) => setTimeout(f, 60)); const one = () => { const k = todoM.shift(); if (k) { mini(k); idle(one); } }; idle(one);
  return h('div.shelf', { style: `--n:${FILES.length}` }, FILES.filter((f, i) => i <= S.file || (i === S.file + 1 && S.file > 0)).map((f, i) => {
    const lock = locked(f), ok = done(f), cur = i === S.file && !ok;
    return h('button.fold' + (lock ? '.later' : ok ? '.ok' : cur ? '.cur' : ''), { style: `--i:${i}`, disabled: lock, 'data-f': f.id, onclick: () => go('f:' + f.id), 'aria-label': `${f.tab}, ${lock ? 'not here yet' : ok ? 'solved' : 'open'}` },
      h('span.fback'), h('span.tab', null, h('b', null, f.tab), h('i', null, f.year)), h('span.peek', null, h('i'), h('i')), cur && h('span.now', null, 'open'), h('span.fface', null, h('span.lab', null, f.job && !lock && h('span.job', null, f.job), h('span.gl', null, lock ? 'after this one' : f.goal)), ok && h('span.rub.solved', null, 'SOLVED')));
  }));
}

/* ---- one folder, open ---- */
let root = null, F = null, G = null;
export function open(id, go) {
  F = FILES.find((x) => x.id === id); G = go; root = h('div.filev', null); draw(); for (const k of F.phones) { const d = BENCH[k]; preload([k === FLIP && 'phones/kestrel/open.webp', d.wall && photo(d.wall), ...(d.pics || []).map((x) => photo(x[0])), ...(d.photos || []).map((x) => thumb(x[0]))]); } return root;
}
/* a small copy of a paper is drawn once and kept */
const minis = {}; const mini = (k) => (minis[k] ||= paper(k, 1));
let asked = 0; const later = () => { if (!asked && root?.isConnected) asked = requestAnimationFrame(() => { asked = 0; if (root.isConnected) draw(); }); };
/* a torn paper is a job until it is whole. It can only be mended when its question comes up */
const inBits = (k) => { const d = PAPERS[k].torn; if (!d || S.form[d]) return null; const x = FILES.flatMap((f) => f.sections).flatMap((q) => q.parts).find((x) => x.do === d); return x; };
const isNew = (k) => !S.read[k];
function draw() {
  if (!root) return; const f = F, y = root.querySelector('.fbody')?.scrollTop || 0; pointers();
  const phones = f.phones.map((k) => { const m = PHONES[BENCH[k].model]; return h('button.thing.ph1' + (hotPhone(k) ? '.hot' : ''), { 'data-go': k, onclick: () => G(k) }, h('span.bagp', null, m.body ? h('img', { src: m.dir + m.body, alt: '', draggable: 'false' }) : h('span.plain', { style: `--case:${m.case}` })), h('b', null, isNew(k) ? h('em') : null, BENCH[k].called), f.phoneNote && h('small', null, f.phoneNote)); });
  const papers = f.papers.map((k, i) => h('button.thing' + (want.ids.has('d.' + k) && !isBagged('d.' + k) ? '.hot' : ''), { 'data-go': 'd:' + k, onclick: () => (inBits(k) ? tools.open(root, inBits(k), () => draw()) : G('d:' + k)) }, h('span.mini' + (inBits(k) ? '.bits' : ''), { style: `rotate:${[-2.2, 1.6, -1, 2.4][i % 4]}deg` }, h('span.mi', null, inBits(k) ? tools.scraps(k) : mini(k)), isBagged('d.' + k) && h('i.got')), h('b', null, isNew('d.' + k) ? h('em') : null, PAPERS[k].name + (inBits(k) ? ', in pieces' : ''))));
  const mine = S.bag.map((i) => ITEMS[i]).filter(Boolean);
  const all = done(f);
  root.replaceChildren(
    h('header.fh', null, h('span.tab', null, h('b', null, f.tab), h('i', null, f.year)), h('button.strip.x', { onclick: () => G('table') }, 'bench')),
    h('div.fbody', null,
      h('section.pp.brief' + (all ? '.fin' : ''), null, h('span.prong'), f.photo && h('span.snap' + (/^id_/.test(f.photo) ? '.who' : ''), null, h('img', { src: thumb(f.photo), alt: '', draggable: 'false' })), f.job && h('span.job', null, f.job), h('h2', null, 'What happened'), h('p', null, f.story), f.goal && h('p.goal', null, h('b', null, 'What we need: '), f.goal), all && f.learned && h('p.hand', null, f.learned), all && (S.flags['st_' + f.id] || FILES.indexOf(f) < S.file) && h('span.bigmark.in', null, h('b', null, 'SOLVED'), h('i', null, 'HARROW CO. EVIDENCE LAB'))),
      h('h3', null, 'In this folder'), h('div.things', null, phones, papers),
      sections(f),
      mine.length ? evidence(mine) : ''));
  root.querySelector('.fbody').scrollTop = y;
}
/* everything saved so far: what still matters first, then what has been used, by the place it came from */
let shutBag = false;
function evidence(mine) {
  const rank = { put: 0, now: 1, new: 2, later: 3, no: 4, used: 5 }, L = mine.map((it) => [it, use(real(it.id))?.[0]]).sort((a, b) => (rank[a[1]] ?? 2) - (rank[b[1]] ?? 2)), live = L.filter((x) => x[1] !== 'used'), used = L.filter((x) => x[1] === 'used');
  const row = ([it]) => card(it, null, use(real(it.id))?.[0] === 'used' ? null : h('button.un', { onclick: (e) => { e.stopPropagation(); bag(it.id); }, 'aria-label': 'Take out of the bag', html: icon('x') }));
  const d = h('details.bin', { open: !shutBag, ontoggle: () => { shutBag = !d.open; } }, h('summary', null, `Evidence bag (${mine.length})`), live.map(row), used.length ? h('p.usedh', null, 'Already used') : null, used.map(row)); return d;
}
const hotPhone = (k) => [...want.ids].some((i) => !isBagged(i) && (ITEMS[i]?.dev === k));

/* one question at a time: the solved ones, folded away, then the one you are on */
function sections(f) {
  const main = f.sections.filter((q) => !q.extra), n = main.findIndex((q) => !S.solved[q.id]), show = main.filter((q, i) => n < 0 || i <= n), left = main.length - show.length;
  return [...show.map((q) => section(q, main.length > 1 ? `${main.indexOf(q) + 1} of ${main.length}` : '')), left > 0 && h('p.more', null, left === 1 ? 'One more question after this' : `${left} more questions after this`), ...f.sections.filter((q) => q.extra).map((q) => section(q, 'extra'))];
}
function section(q, no) {
  const ok = S.solved[q.id], hard = helpLevel() === 0;
  if (ok) return h('section.need.ok', { 'data-q': q.id }, h('h3', null, q.title || 'What we need', no && h('i', null, no)), h('p.stamp', null, 'Accepted'), h('p.rt', null, q.right));
  const row = (x) => {
    const k = key(x), fine = S.okd[k];
    if (x.do) {
      const sum = tools.summary(x), wait = x.after && !S.form[x.after] && !S.okd[x.after]; if (x.tool === 'state') return h('div.box.state' + (sum ? '.fine' : ''), { 'data-k': k }, h('span.bl1', null, x.label), h('p.st1', null, sum || (hard ? 'not yet' : x.look)));
      return h('div.box.tool' + (fine ? '.fine' : ''), { 'data-k': k }, h('span.bl1', null, x.label), h('button.toolb.i-' + x.tool, { disabled: !!fine || wait, onclick: () => tools.open(root, x, () => draw()) }, h('i'), h('span', null, wait ? x.wait || 'Find the thing above first' : sum || (hard ? x.go || 'Start' : x.look))));
    }
    if (x.pick) return h('label.box.sel' + (fine ? '.fine' : ''), null, h('span.bl1', null, x.label), h('span.sw1', null, h('select', { 'data-k': x.pick, disabled: !!fine, 'aria-label': x.label, onchange: (e) => { S.form[x.pick] = e.target.value; save(); snd.click(1.4); draw(); } }, h('option', { value: '' }, 'choose'), x.options.map((o) => (Array.isArray(o) ? o : [o, nameOf(o)])).map(([v, t]) => h('option', { value: v, selected: S.form[x.pick] === v }, t))), h('i', { html: icon('caret-right') })));
    const it = ITEMS[S.form[x.slot]];
    return h('div.box' + (fine ? '.fine' : ''), { 'data-k': x.slot }, h('span.bl1', null, x.label), it ? card(it, fine ? null : () => choose(x)) : h('button.slot', { onclick: () => choose(x) }, hard ? 'empty' : x.look || 'empty'));
  };
  const full = q.parts.every(filled);
  return h('section.need', { 'data-q': q.id }, h('h3', null, q.title || 'What we need', no && h('i', null, no)), q.ask && h('p.ask', null, q.ask), q.parts.map(row), h('button.send', { disabled: !full, onclick: () => emit('submit', q.id) }, full ? 'Send to Okafor' : 'Fill every box first'));
}
function choose(x) {
  /* only offer what could possibly go here, unless the player asked for no help */
  const kinds = new Set(okIds(x).map((i) => ITEMS[i]?.kind)); const all = S.bag.map((i) => ITEMS[i]).filter(Boolean).reverse(), tried = S.tried?.[x.slot] || [], sc = (i) => ({ now: 0, new: 1, put: 2, later: 3, no: 4, used: 5 }[use(real(i.id))?.[0]] ?? 1) + (tried.includes(real(i.id)) ? 9 : 0), list = (helpLevel() ? all.filter((i) => kinds.has(i.kind)) : all).sort((a, b) => sc(a) - sc(b));
  const sh = h('div.chooser', { role: 'dialog', 'aria-label': x.label }, h('header', null, h('b', null, x.label), h('button.x', { onclick: () => sh.remove(), 'aria-label': 'Close', html: icon('x') })), h('div.cl', null, helpLevel() ? h('p.none', null, x.look) : null,
    list.length ? list.map((it) => { const c = card(it, () => { S.form[x.slot] = it.id; save(); sh.remove(); snd.click(1.4); draw(); }); if (helpLevel() && tried.includes(real(it.id))) { c.classList.add('tried'); (c.querySelector('.uz') || c.querySelector('.et').appendChild(h('span.uz'))).textContent = 'Already tried here'; } return c; }) : h('p.none', null, h('b', null, 'You haven\u2019t bagged anything that fits yet.'), h('br'), 'Open something, tap it, then tap \u201cbag it\u201d.')));
  root.append(sh);
}
on('bag', () => { for (const k in S.form) if (ITEMS[S.form[k]] && !S.bag.includes(S.form[k]) && !S.okd[k]) delete S.form[k]; later(); });
on('redraw', () => { pointers(); later(); });

/* ---- one paper, full size ---- */
export function view(id, go, fid) {
  const f = FILES.find((x) => x.id === fid) || FILES.find((x) => x.papers.includes(id)), i = f.papers.indexOf(id), k = 'd.' + id; S.read[k] = 1; save(); emit('read');
  const b = h('button.bagbtn', { onclick: () => { emit('dobag', k); paint(); } }); const paint = () => { b.textContent = isBagged(k) ? 'take it out' : 'bag it'; b.classList.toggle('in', isBagged(k)); }; paint(); on('bag', paint);
  const p = paper(id); p.dataset.id = k; if (isBagged(k)) p.classList.add('bagd');
  const nav = (d, n) => { const t = f.papers.filter((q) => !inBits(q))[f.papers.filter((q) => !inBits(q)).indexOf(id) + d]; return h('button.nx' + (d > 0 ? '.r' : ''), { disabled: !t, onclick: () => go('d:' + t), 'aria-label': n, html: icon(d > 0 ? 'caret-right' : 'caret-left') }); };
  return h('div.paperv', null, h('div.pscroll', null, p), h('div.pbar', null, nav(-1, 'Paper before'), b, nav(1, 'Next paper')), h('button.strip.edge2', { onclick: () => go('f:' + f.id) }, 'file'));
}

/* ---- what Okafor makes of it: [accepted, her words] ---- */
export function judge(qid) {
  const q = FILES.flatMap((f) => f.sections).find((x) => x.id === qid), bad = [], used = [];
  for (const x of q.parts) {
    const k = key(x), v = S.form[k]; if (x.pick) (S.lastPick ||= {})[k] = v; let good = right(x); if (x.slot && used.includes(v)) good = false; if (x.slot) used.push(v);
    if (good) { if (helpLevel()) S.okd[k] = 1; } else { if (x.slot && v) ((S.tried ||= {})[k] ||= []).push(v); bad.push(x); if (x.cost && helpLevel() < 2) S.wrong++; }
  }
  if (!bad.length) { S.solved[q.id] = 1; return [1, q.right]; } S.miss = (S.miss || 0) + 1;
  const x = bad[0], many = q.parts.length;
  if (!helpLevel()) return [0, bad.length === many && many > 1 ? 'None of that holds up. Look again.' : bad.length === 1 && many > 1 ? 'You\u2019re close. One of those is wrong.' : many > 1 ? `${bad.length} of those are wrong.` : 'That\u2019s wrong. Look again.'];
  const w = x.do ? [x.wrong, tools.near(x)].filter(Boolean).join(' ') : typeof x.wrong === 'string' ? x.wrong : x.wrong?.[S.lastPick?.[x.pick]] || x.wrong?.['*'] || 'Not that one.';
  for (const y of bad) if (!y.do) delete S.form[key(y)];
  return [0, w + (many > 1 && !/[.?!]$/.test(w) ? '.' : '') + (bad.length > 1 ? ' And another box is off too.' : many > 1 ? ' The rest is good.' : '')];
}
