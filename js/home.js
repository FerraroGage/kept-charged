// The other ending. When every case is closed with an A, every scoreboard is yours and there is nothing left to earn, the families come and get the phones.
import { LAB, CASES, FILES, S, PACK, PHONES, on } from './state.js';
import { LIST, has, award } from './kudos.js';
import { LETTERS } from './grade.js';
import * as stubs from './stubs.js';

/* these can only be had by starting over, by playing at some hour, or by getting it wrong, so nobody has to */
const EXTRA = ['d0', 'd1', 'd2', 'quiet', 'heard', 'late', 'wrongseat', 'everybody', 'low'];
const KEY = (id) => (id ? `kept-charged-case-${id}` : 'kept-charged-3') + LAB, SAVE = 'kept-charged-record' + LAB; let R = {}; try { R = JSON.parse(localStorage.getItem(SAVE) || '{}'); } catch {}
/* the best anybody has done in a case is kept here too, so starting a case over does not take an A away */
function note(id, st) { const r = (R[id || 'main'] ||= { best: {} }); if (st.ended) r.ended = 1; for (const f in st.best || {}) if (LETTERS.indexOf(st.best[f]) > LETTERS.indexOf(r.best[f] || '')) r.best[f] = st.best[f]; }
const put = () => { try { localStorage.setItem(SAVE, JSON.stringify(R)); } catch {} };
export function record() { note(PACK?.id || '', S); for (const id of ['', ...CASES.map((c) => c.id)]) if (id !== (PACK?.id || '')) try { note(id, JSON.parse(localStorage.getItem(KEY(id)) || '{}')); } catch {} put(); }
/* the top drawer closed, or every one of the others, however well it went */
export const cleared = () => { record(); const ok = (id) => !!R[id || 'main']?.ended, top = CASES.filter((c) => c.c.top); return top.some((c) => ok(c.id)) || ['', ...CASES.filter((c) => !c.c.top).map((c) => c.id)].every(ok); };
/* what is under the last drawer makes no noise once it has burnt out */
export const still = () => { try { return !!JSON.parse(localStorage.getItem('kept-charged-low' + LAB) || '{}').out && !cleared(); } catch { return false; } };
on('graded', () => record()); on('ended', () => record());

/* what is left to do: [what, how many, out of how many]. books is every case and its folders, from the board */
export function left(books) {
  record(); const all = books.flatMap((b) => b.files.filter((f) => !f.easy).map((f) => R[b.id || 'main']?.best[f.id] || '')), K = Object.keys(LIST).filter((k) => !EXTRA.includes(k));
  return [['cases closed', books.filter((b) => R[b.id || 'main']?.ended).length, books.length], ['folders with an A', all.filter((l) => /^A/.test(l)).length, all.length], ['scoreboards that are yours', Math.min(stubs.boards(), stubs.BOARDS), stubs.BOARDS], ['gold stars that count', K.filter(has).length, K.length]];
}
export const finished = (books) => left(books).every(([, a, b]) => a >= b);

const body = (...L) => L.map((k) => PHONES[k]).filter(Boolean).map((m) => (m.body ? m.dir + m.body : m.case || '#445566'));
export async function home(stage, play) {
  await play(stage, [
    { black: 2.6, text: 'It took nine days to get everybody in.' },
    { phones: body('kestrel', 'orrin', 'vela'), secs: 7.5, text: 'Lorraine Pruitt signed first. Then Deb Bell. Claire Halloway came in and got hers herself.' },
    { phones: body('tern', 'tern'), secs: 6.5, text: 'Margaret Dunn signed for two. Hers, and a friend\u2019s.' },
    { phones: body('pico', 'kestrel-gray'), secs: 7.5, text: 'Andre Hale knows the whole song now. Troy Becker put his in his shirt pocket and buttoned it.' },
    { phones: body('vela-lilac', 'finch'), secs: 7, text: 'Lorlie\u2019s mom had the watch on before she got to the elevator.' },
    { phones: body('dune-mint'), secs: 7, text: 'Tess Marlow doesn\u2019t like the third floor, so somebody brought it down to her. The cat was in the car.' },
    { phones: body('kestrel-gray', 'magpie', 'warbler'), secs: 8, text: 'Hal Nyberg asked if June\u2019s had been turned off at all. It hadn\u2019t. Not once.' },
    { black: 3.4, sound: 'latch', text: 'That\u2019s all of them.' },
    { chat: ['yo i just walked by the evidence room', 'its EMPTY', 'ive never seen it empty', 'go home. seriously. we got it'], from: 'Dev' },
    { black: 3.4, sound: 'lights', text: 'Nobody else is missing.' }, { black: 3, text: 'You can go home.' },
  ]);
  stubs.setHome(); award('everybody');
}
