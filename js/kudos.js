// Kudos: the county's employee recognition app, on your own phone. These are the achievements.
// They are kept apart from the save, so starting a new shift does not lose them.
import { LAB, S, OPT, h, on, emit, save, FILES, PACK, PAPERS, ITEMS } from './state.js';
import { icon } from './icons.js';
import { flick } from './flick.js';
import * as snd from './sound.js';

/* id: [name, what HR says about it, hint while it is locked ('' keeps it a secret)] */
export const LIST = {
  practice: ['Orientation', 'Completed the practice file. Your lanyard is in the mail.', 'Finish the practice file.'],
  f1: ['Exact Change', 'Counted a dead account. Out by nothing.', 'Close Jo\u2019s folder.'],
  f2: ['Loose Screw', 'Noticed one screw out of four.', 'Close Curtis\u2019s folder.'],
  f3: ['Still Warm', 'Found out where the signal went.', 'Close Claire\u2019s folder.'],
  end: ['Overtime Approved', 'Closed the Memorial Hall case. Overtime was not, in fact, approved.', 'Finish the first case.'],
  d2: ['Asked for Directions', 'Finished the case with lots of help, and never changed your mind.', 'Finish the first case on \u201clots\u201d without changing it.'],
  d1: ['Meets Expectations', 'Finished the case with some help, and never changed your mind.', 'Finish the first case on \u201csome\u201d without changing it.'],
  d0: ['Unsupervised', 'Finished the case with no help at all. HR has questions.', 'Finish the first case on \u201cnone\u201d without changing it.'],
  flat: ['Kept Charged?', 'Let a phone die in your hands. It happens to everybody once.', ''],
  juice: ['Good Battery Hygiene', 'Closed a folder and never let a phone go under 20%.', 'Close a folder without letting a phone go under 20%.'],
  genz: ['Too Gen Z for This', 'Tapped the screen of a 2008 flip phone and waited.', ''],
  clean1: ['Measure Twice', 'Closed a folder without one wrong answer.', 'Close a real folder with no wrong answers.'],
  aplus: ['Laminated', 'Got an A+ on a report. Somebody put it up by the microwave.', 'Get an A+ on a folder. It only counts the first time through.'],
  straight: ['Honor Roll', 'Finished a whole case with nothing under an A.', 'Get an A or better on every folder in a case.'],
  noask: ['I\u2019ve Got It, Thanks', 'Closed a folder without asking T. what to do.', 'Close a real folder without asking \u201cWhat now?\u201d'],
  called: ['Called It', 'Told T. who did it before Okafor asked.', 'Tell T. your theory. Be right.'],
  goldfish: ['In Memory of Gerald', 'Guessed a password from a goldfish.', ''],
  locked: ['Have You Tried 1234', 'Got a passcode wrong five times on one phone.', ''],
  tamper: ['Evidence Tampering', 'Liked a post on somebody else\u2019s phone.', ''],
  nosy: ['Thorough', 'Opened every app on Claire\u2019s phone.', 'Open every app on Claire\u2019s phone.'],
  paperwork: ['Paper Trail', 'Read every sheet of paper in the first case.', 'Read every paper in the first case.'],
  seat2: ['This Seat\u2019s Taken', 'Looked at seat 14C twice, eighteen years apart.', ''],
  chatty: ['Water Cooler', 'Asked T. ten things that were not about work.', 'Talk to T. about something else.'],
  show: ['Show and Tell', 'Showed T. ten pieces of evidence.', 'Show T. some evidence.'],
  hoard: ['Evidence Room', 'Had thirty things in the bag at once.', 'Bag a lot of things.'],
  s_moth: ['Porch Light', 'Took #1 at Moth from 404.', 'Get the top score at Moth. It is on your own phone.'],
  s_worm: ['Early Bird', 'Took #1 at Worm.', 'Get the top score at Worm.'],
  s_paddle: ['Return to Sender', 'Took #1 at Paddle.', 'Get the top score at Paddle.'],
  s_blackout: ['Lights Out', 'Took #1 at Blackout.', 'Get the top score at Blackout.'],
  s_hunch: ['Spelling Counts', 'Took #1 at Hunch.', 'Get the top score at Hunch.'],
  s_patience: ['A Virtue', 'Took #1 at Patience.', 'Get the top score at Patience.'],
  s_orders: ['Employee of the Month', 'Took #1 at Order Up. Different building, same mug.', 'Get the top score at Order Up.'],
  s_jacks: ['House Money', 'Took #1 at Jacks.', 'Get the top score at Jacks.'],
  stubs: ['Season Ticket', 'Has all eight stubs. HR does not remember giving these out.', 'Collect all eight ticket stubs.'],
  boards: ['No Vacancy', 'Took 404 off every scoreboard on every phone.', 'Beat 404 on every single phone.'],
  seat: ['Not Found', 'Caught 404. HR would like you to take a week off.', 'Finish what is in the top drawer.'],
  wrongseat: ['Walked Home', 'Said the wrong name out loud.', ''],
  everybody: ['Everybody Goes Home', 'There is nothing left in the evidence room. HR would like the lights turned off.', 'Close every case, get an A on every folder, take every scoreboard, and earn all the rest.'],
  moth: ['Paid Break', 'Beat Dev\u2019s score at Moth. On the clock.', 'Beat Dev at Moth on your own phone.'],
  worm: ['Cousin of the Moth', 'Scored 90 at Worm.', 'Score 90 at Worm on the red phone.'],
  arcade: ['Productivity Report', 'Played five different games on other people\u2019s phones.', 'Everybody\u2019s phone has a different game on it.'],
  late: ['Night Shift', 'Worked between midnight and four, in real life.', ''],
  air: ['Gone Dark', 'Put Claire\u2019s phone in airplane mode before he found you.', ''],
  keeper: ['Every Sunday', 'Worked out who kept the phones charged.', 'There is one more question in the last folder.'],
  quiet: ['Indoor Voice', 'Turned the alarm off in time.', ''],
  heard: ['Heard From Down the Hall', 'Did not turn the alarm off in time.', ''],
  margaret: ['Last Stop', 'Closed the Dunn case.', 'Finish \u201cLast Stop\u201d.'],
  fall: ['Are You OK?', 'Closed the Ames case. Your resting pulse was 94.', 'Finish \u201cAre You OK?\u201d.'],
  home: ['Only the Cat', 'Found Tess Marlow alive. You counted the feet twice.', 'Finish \u201cOnly the Cat\u201d.'],
  ticket: ['Same Six Numbers', 'Closed the Nyberg case. Nobody stole the ticket.', 'Finish \u201cSame Six Numbers\u201d.'],
  okay: ['I\u2019m OK', 'Answered a question that was not meant for you.', ''],
  low: ['No Longer in Service', 'Went back for the one nobody counted.', ''],
  quarry: ['Keep Driving', 'Closed the Quarry Road case.', 'Finish \u201cKeep Driving\u201d.'],
};
/* one pin each, all on one sheet, nine across, in the order they are listed */
const ORDER = Object.keys(LIST); export const pin = (id) => { const i = ORDER.indexOf(id); return h('i.kpin', { style: `--x:${i % 9};--y:${Math.floor(i / 9)}` }); };
const KEY = 'kept-charged-kudos' + LAB; let got = {}; try { got = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch {}
/* one of them had to change its name to make room */
if (got.seat && !got.v2) { got.seat2 = got.seat; delete got.seat; } got.v2 = 1;
export const has = (id) => !!got[id]; export const day = (id) => (got[id] ? new Date(got[id] + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + '.' : ''); export const count = () => Object.keys(got).filter((k) => LIST[k]).length;
const q = []; let showing = 0;
export function award(id) {
  if (!LIST[id] || got[id]) return; got[id] = new Date().toISOString().slice(0, 10); try { localStorage.setItem(KEY, JSON.stringify(got)); } catch {} q.push(id); emit('kudos', id); if (!showing) next();
}
function next() {
  const id = q.shift(); if (!id) { showing = 0; return; } showing = 1; const b = h('button.kdb', { 'aria-live': 'polite' }, h('span.kdi', null, pin(id)), h('span', null, h('small', null, 'Kudos'), h('b', null, LIST[id][0]), h('i', null, LIST[id][1]))); flick(b, { tap: () => { b.remove(); emit('openkudos'); }, gone: () => {} });
  const free = () => { if (document.querySelector('.busy')) return setTimeout(free, 300); document.getElementById('lines').append(b); snd.kudos(); snd.hap([20, 50, 20, 50, 40]); setTimeout(() => { b.classList.add('off'); setTimeout(() => { b.remove(); next(); }, 300); }, 4600 * (window.__fast || 1)); }; setTimeout(free, 500 * (window.__fast || 1));
}
/* the app itself */
export function kudosApp({ app }) {
  const all = Object.entries(LIST).filter(([k]) => k !== 'low' || got.low), n = count();
  return app('kud', 'Kudos', h('div.kh', null, h('small', null, 'Harrow County Employee Recognition'), h('b', null, `${n} of ${all.length}`), h('div.kbar', null, h('i', { style: `width:${n / all.length * 100}%` })), h('p', null, n < 5 ? 'Your supervisor believes in you.' : n < 15 ? 'You are trending toward a mug.' : n < all.length ? 'You have qualified for a mug. Mugs are out of stock.' : 'There is nothing left to recognize.')),
    h('div.kl', null, all.sort((a, b) => !!got[b[0]] - !!got[a[0]]).map(([id, [t, d, hint]]) => h('div.kr' + (got[id] ? '.on' : ''), null, got[id] || hint ? h('span.kdi', null, pin(id)) : h('span.kdi.shut', { html: icon('f:lock-simple') }), h('span', null, h('b', null, got[id] || hint ? t : '???'), h('small', null, got[id] ? d : hint || 'Ask around.')))))) ;
}

/* ---- what counts ---- */
const C = (k, n = 1) => { S.tally ||= {}; S.tally[k] = (S.tally[k] || 0) + n; save(); return S.tally[k]; };
export const tally = C;
on('poke', () => award('genz'));
on('died', () => award('flat'));
on('lowbatt', () => { S.sagged = 1; }); on('solvedfile', (f) => { if (!f.easy && f.phones.length && !S.sagged) award('juice'); S.sagged = 0; });
on('badcode', () => { if (C('bad') >= 5) award('locked'); });
on('heart', () => award('tamper'));
on('score', ([dev, n]) => { if (dev === 'me' && n > 24) award('moth'); if (dev === 'jo' && n >= 90) award('worm'); });
on('bag', () => { if (S.bag.length >= 30) award('hoard'); });
on('played', (n) => { if (n >= 5) award('arcade'); });
on('seen', (id) => { if (id === 'p.jo_seat' || id === 'p.wr_seats') { (S.tally ||= {})[id] = 1; if (S.tally['p.jo_seat'] && S.tally['p.wr_seats']) award('seat2'); } });
on('app', ([dev, id, all]) => { if (dev !== 'wh') return; ((S.tally ||= {}).apps ||= {})[id] = 1; if (all.every((k) => S.tally.apps[k])) award('nosy'); });
on('unlock', (k) => { if (k === 'wh.attic') award('goldfish'); });
on('air', () => { if (S.airplane && S.live.length && S.beat < 3) award('air'); });
on('read', () => { if (!PACK && FILES.every((f) => f.papers.every((p) => S.read['d.' + p]))) award('paperwork'); });
on('solvedfile', (f) => {
  if (PACK) return; if (f.easy) award('practice'); else award({ f1: 'f1', f2: 'f2', f3: 'f3' }[f.id]); if (f.easy) return;
  if (!Object.values(S.gr?.[f.id]?.secs || {}).some((g) => g.miss || Object.values(g.off || {}).some(Boolean))) award('clean1'); if (!S.tally?.['now.' + f.id]) award('noask');
});
on('graded', ([, l]) => { if (l === 'A+' && !S.redo) award('aplus'); const L = FILES.filter((f) => !f.easy); if (L.length > 1 && L.every((f) => /^A/.test(S.best?.[f.id] || ''))) award('straight'); });
on('solved', (id) => { if (id === 'keeper') award('keeper'); });
on('ended', (how) => { if (PACK) return award(PACK.id); award('end'); award(how === 'clean' ? 'quiet' : 'heard'); if (!S.mixed && S.diff != null) award('d' + S.diff); });
/* the difficulty of this run. Changing it part way means the run no longer counts for one */
export function audit() {
  if (!S.started || S.flags.askhelp || (!PACK && !S.flags.met)) return; if (S.diff == null) { S.diff = OPT.help; save(); } if (S.diff !== OPT.help && !S.mixed) { S.mixed = 1; save(); }
  const hr = new Date().getHours(); if (hr < 4) award('late');
}
