// Marks. Evidence is optional, but a report with more proof in it gets a better grade, and wrong guesses pull it down.
//   an answer worked out by hand or picked   4, less 2 for every wrong one sent
//   a box of evidence                        3, half for something that only nearly fits, less 1 for every wrong thing sent
//   the right thing in the bag, but never sent       half of that box, unless the bag is full of junk
//   anything extra that backs it up         +1, two a question at most. Extra that has nothing to do with it is -1
//   anything T. had to spell out is worth less
import { S, FILES, FAIR, ITEMS, h } from './state.js';

export const LETTERS = ['D', 'C', 'B', 'A', 'A+'];
const real = (id) => ITEMS[id]?.id2 || id, key = (x) => x.slot || x.pick || x.do, told = (x) => (S.lvl[key(x)] || 0) > 2;
export const fileOf = (qid) => FILES.find((f) => f.sections.some((q) => q.id === qid));
export const sheet = (f) => ((S.gr ||= {})[f.id] ||= { secs: {} });
export const sec = (qid) => (sheet(fileOf(qid)).secs[qid] ||= { miss: 0, off: {} });
/* what a box takes: 'ok' proves it, 'near' is close enough to deserve an explanation, 'no' is wrong */
const style = (i) => i.author === 'pryce' && i.tic && !i.forged;
export const okIds = (x) => (x.style ? Object.values(ITEMS).filter(style).map((i) => i.id) : x.ok || []);
export function weigh(x, id) {
  const r = real(id), f = FAIR.slots?.[x.slot] || {}, it = ITEMS[r]; if (!it) return 'no';
  if ([...okIds(x), ...(f.also || [])].some((o) => real(o) === r)) return 'ok'; if (f.text && it.live && it.author !== 'you' && f.text.some((t) => (it.text || '').includes(t))) return 'ok';
  return f.near && Object.keys(f.near).some((o) => real(o) === r) ? 'near' : 'no';
}
export const why = (x, id) => { const n = FAIR.slots?.[x.slot]?.near || {}, k = Object.keys(n).find((o) => real(o) === real(id)); return n[k]; };
/* two things that say the same thing count as one */
export const twin = (id) => { const i = (FAIR.same || []).findIndex((g) => g.some((o) => real(o) === real(id))); return i < 0 ? real(id) : 'same' + i; };
/* what has to be filled in before Okafor will take it: whatever the question is really asking. The rest is proof */
export const must = (x, q, f) => !!f.easy || !x.slot || !!x.must || (q.parts.every((y) => y.slot) && q.parts[0] === x);
export const backs = (q, id) => (FAIR.more?.[q.id] || []).some((o) => real(o) === real(id)) || q.parts.some((x) => x.slot && weigh(x, id) === 'ok');

/* somebody who bags every single thing has not found anything. More than ten that fit no question at all, and more of those than good ones */
export function stuffed() { const Q = FILES.flatMap((f) => f.sections), good = S.bag.filter((id) => Q.some((q) => backs(q, id) || q.parts.some((x) => x.slot && weigh(x, id) !== 'no'))).length, junk = S.bag.length - good; return junk > 10 && junk > good; }

/* the question has been accepted: work out what it was worth, and what to say about it */
export function mark(q) {
  const g = sec(q.id), used = [], notes = []; let p = 0, max = 0; const T = q.parts.filter((x) => !x.slot), many = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
  if (T.length) { const h1 = T.filter(told); max += 4; p += Math.max(0, (h1.length ? 2 : 4) - 2 * g.miss); if (h1.length) notes.push([0, 'T. gave you the answer']); }
  const none = [], half = []; let off = 0, spelled = 0;
  for (const x of q.parts) if (x.slot) { max += 3; const v = S.form[x.slot], o = g.off[x.slot] || 0; off += o; if (!v) { none.push(x); continue; } used.push(twin(v)); const n = g.half?.[x.slot] ? 1.5 : 3; if (n < 3) half.push(x.label); if (told(x)) spelled++; p += Math.max(0, (told(x) ? 1 : n) - o); }
  /* what was found but left in the bag, counted after everything that was sent */
  const kept = [], junk = none.length && stuffed(); for (const x of [...none]) { const id = junk ? null : S.bag.find((b) => weigh(x, b) === 'ok' && !used.includes(twin(b))); if (!id) continue; used.push(twin(id)); none.splice(none.indexOf(x), 1); kept.push(x.label); p += Math.max(0, (told(x) ? .5 : 1.5) - (g.off[x.slot] || 0)); }
  let up = 0, dn = 0; for (const id of S.extra?.[q.id] || []) { const t = twin(id); if (used.includes(t)) continue; used.push(t); if (!backs(q, id)) dn++; else if (!(sheet(fileOf(q.id)).old || []).includes(real(id))) up++; } up = Math.min(2, up); p += up - dn;
  if (g.miss + off) notes.push([0, `sent something wrong ${many(g.miss + off)}`]); if (none.length) notes.push([0, `no proof for \u201c${none.map((x) => x.label).join('\u201d or \u201c')}\u201d`]); if (kept.length) notes.push([0, `the proof for \u201c${kept.join('\u201d and \u201c')}\u201d was in your bag, but you never sent it. Half credit`]); if (junk && none.length) notes.push([0, 'too much junk in the bag to count any of it']); if (half.length) notes.push([0, 'weak proof']); if (spelled) notes.push([0, 'T. told you which one to use']);
  if (up) notes.push([1, up > 1 ? 'good extra evidence' : 'one good extra']); if (dn) notes.push([0, dn > 1 ? 'some of the extras have nothing to do with it' : 'one extra has nothing to do with it']);
  Object.assign(g, { p, max: q.extra ? 0 : max, notes, done: 1 }); if (q.extra) g.p = Math.min(2, Math.max(0, p / 2)); return g;
}
/* the letter for a whole folder. Folders finished before there were grades do not have one */
export function letter(f) {
  if (f.easy) return ''; const L = Object.values(S.gr?.[f.id]?.secs || {}).filter((g) => g.done), max = L.reduce((a, g) => a + g.max, 0); if (!max || f.sections.some((q) => !q.extra && !S.gr[f.id].secs[q.id]?.done)) return '';
  const r = L.reduce((a, g) => a + g.p, 0) / max, clean = L.every((g) => !g.notes.some((n) => !n[0])); const i = r >= 1.08 && clean ? 4 : r >= .92 ? 3 : r >= .78 ? 2 : r >= .6 ? 1 : 0;
  const c = S.gr[f.id].cap; return LETTERS[c == null ? i : Math.min(i, c)];
}
export const best = (f) => S.best?.[f.id] || '';
export const SAYS = { 'A+': 'I don\u2019t have a single question about this report. That never happens.', A: 'Good report. I wouldn\u2019t change anything.', B: 'This is solid. There are a couple of things I would\u2019ve liked more proof for.', C: 'This\u2019ll do, but a lawyer is going to pick at it.', D: 'You got there, but there\u2019s a lot in here I can\u2019t prove. You can redo the report if you want to.' };
/* the graded report, clipped to the front of a finished folder */
export function report(f) {
  const l = best(f), R = S.gr?.[f.id]?.secs || {}; if (!l) return null; const rows = f.sections.filter((q) => R[q.id]?.done && !(q.extra && !S.solved[q.id])).map((q) => { const g = R[q.id], n = g.notes; return h('li', null, h('b', null, q.title || 'The report'), n.length ? n.map(([ok, t]) => h('span' + (ok ? '.up' : '.dn'), null, t)) : h('span.up', null, 'good')); });
  return h('div.graded', null, h('span.circ', null, l), h('ul', null, rows));
}
/* every folder in this case, for the end */
export function card() {
  const L = FILES.filter((f) => !f.easy && best(f)); if (!L.length) return null; const avg = L.reduce((a, f) => a + LETTERS.indexOf(best(f)), 0) / L.length;
  return h('div.rcard', null, h('h2', null, 'Your reports'), L.map((f) => h('div', null, h('span', null, f.tab), h('b', null, best(f)))), h('p', null, avg >= 3 ? 'Okafor asked if you want to stay on nights for good.' : avg >= 2 ? 'Okafor says she\u2019d work with you again.' : 'Open a folder to do its report again and get a better grade.'));
}
