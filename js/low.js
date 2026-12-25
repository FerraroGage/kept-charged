// A phone that was not in any log.
import { LAB, OPT, S, BENCH, PEOPLE, PHONES, h, on, emit, save, preload } from './state.js';
import { make } from './smart.js';
import { award } from './kudos.js';
import * as cut from './cut.js';
import { cleared } from './home.js';
import * as snd from './sound.js';

const ID = 'nk', NIGHT = '2020-10-30T22:40', KEY = 'kept-charged-low' + LAB, pic = (n) => new URL(`../img/photos/${n}.webp`, import.meta.url).href, art = (n) => `img/bodies/${n}.webp`;
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000 * (window.__fast || 1))), calm = () => OPT.calm || matchMedia('(prefers-reduced-motion:reduce)').matches, any = (a, b) => a + Math.random() * (b - a);
const fresh = () => ({ st: 0, m: [], q: [], ask: '', done: {}, miss: 0, hall: 1, mom: [], out: 0, d: { place: '', floor: '', room: '' } });
let G = fresh(); try { G = { ...G, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch {} };
export const over = () => !!G.out;

/* ---- what is on it ---- */
const T0 = '2020-10-30T';
const MOM = [['2020-10-27T18:30', 'mom', 'Are you eating'], ['2020-10-27T18:41', 'me', 'yes mother'], ['2020-10-27T18:42', 'mom', 'Soup Sunday. Bring your laundry'], [T0 + '17:48', 'mom', 'Where are you off to tonight'], [T0 + '17:51', 'me', 'filming. ill text u when im out'], [T0 + '17:52', 'mom', 'You always say that'], [T0 + '17:52', 'me', 'and i always do']];
const PAIGE = [['2020-10-11T19:20', 'paige', 'why is the graffiti backwards in the window pic'], ['2020-10-11T19:22', 'me', 'its painted on the outside. everythings backwards from in there lol'], ['2020-10-11T19:23', 'paige', 'creepy'], ['2020-10-11T19:24', 'me', 'same w the room numbers. theyre on the door glass, hall side. took me forever to find my way out'], ['2020-10-17T21:02', 'paige', 'THE DOLL'], ['2020-10-17T21:03', 'paige', '4k views omg'], ['2020-10-28T20:11', 'paige', 'pls tell me ur done w the hospital'], ['2020-10-28T20:14', 'me', 'im doing the tire plant again friday. need b roll'], ['2020-10-28T20:15', 'paige', 'alone??'], ['2020-10-28T20:15', 'me', 'its a parking lot with a roof'], [T0 + '21:50', 'me', 'ok dont be mad'], [T0 + '22:02', 'paige', 'NORA. dont be mad about WHAT']];
const FRANK = [['2020-10-26T14:05', 'me', 'hi is this frank? my names nora, i film old buildings. could i get in the hall for an hour'], ['2020-10-26T16:30', 'frank', 'were shut til who knows'], ['2020-10-26T16:32', 'me', 'its just me and a flashlight. i heard about seat 14C'], ['2020-10-26T16:41', 'frank', 'she dont like visitors'], ['2020-10-26T16:42', 'me', 'who is she'], ['2020-10-26T17:10', 'frank', 'sat 10.30. side door. bring a coat']];
/* everything that was sent to this phone after that night. It all gets here at once */
const LATE = {
  mom: [[T0 + '23:30', 'mom', 'Are you out yet?'], ['2020-10-31T00:52', 'mom', 'Nora?'], ['2020-10-31T07:15', 'mom', 'I called Paige. She doesn\u2019t know where you are either'], ['2020-10-31T16:40', 'mom', 'The police were here. Please just call me'], ['2020-11-04T18:20', 'mom', 'They looked all through the tire plant today'], ['2020-11-26T15:05', 'mom', 'I made your plate anyway'], ['2021-10-30T22:40', 'mom', 'One year. I still have your laundry'], ['2022-10-30T22:41', 'mom', 'They told me to turn this phone off. I\u2019m not going to'], ['2023-10-30T22:40', 'mom', 'I like to see your name'], ['2024-10-30T22:40', 'mom', 'Four years, baby'], ['2025-10-30T22:39', 'mom', 'I drove out to the tire plant and sat there a while'], ['2026-10-30T22:40', 'mom', 'Six years. There\u2019s soup if you want it']],
  paige: [[T0 + '22:48', 'paige', 'nora pick up'], ['2020-10-31T01:15', 'paige', 'this isnt funny anymore'], ['2020-10-31T08:02', 'paige', 'im at the tire plant. ur not here'], ['2020-11-02T12:30', 'paige', 'i told them u said the tire plant. its the only place theyre looking'], ['2021-02-11T23:10', 'paige', 'did u lie to me'], ['2023-05-06T02:14', 'paige', 'i still watch the doll one']],
  frank: [['2020-10-31T23:20', 'frank', 'waited til 11.15. u coming or not'], ['2020-11-01T09:12', 'frank', 'theres a phone in 14C. this yours'], ['2020-11-01T09:13', 'frank', 'it buzzes every time i text u'], ['2020-11-01T09:20', 'frank', 'put it in lost n found. come get it']],
};
const STEPS = [.9, 1.5, 2.12, 2.74, 3.38, 4.03, 4.66, 5.31, 5.94, 6.6, 7.21, 7.93, 8.57, 9.19, 9.82, 10.47, 11.05, 11.7, 12.36, 12.97, 13.57, 14.18];
const RAW = [[.4, 'ok. second floor, the far end'], [3, '...hello?'], [3.7, 'paige? is that you'], [4.6, '249. 250.'], [7, '251'], [8.7, 'theres somebody in th']];
const D = BENCH[ID] = {
  id: ID, own: 1, model: 'low', called: 'broken phone', owner_id: 'nora', code: '4173', hint: 'look behind me', wall: 'low_a', at: NIGHT, play: 'none', pct: () => Math.max(0, 4 - G.miss - (G.drain || 0)), signal: () => G.st >= 3,
  lock: [['nk_paige', 'NORA. dont be mad about WHAT', T0 + '22:02'], ['missed', 'Mom', T0 + '22:31']],
  threads: [{ id: 'mom', name: 'Mom', msgs: [...MOM], draft: () => (G.st === 2 ? draft() : null) }, { id: 'paige', name: 'Paige', msgs: [...PAIGE] }, { id: 'frank', name: 'Frank (hall)', msgs: [...FRANK] }],
  photos: [], calls: [[T0 + '22:31', 'in', 'Mom', 'Missed'], [T0 + '17:40', 'out', 'Paige', '4 min'], ['2020-10-29T20:12', 'in', 'Mom', '11 min'], ['2020-10-27T12:01', 'out', 'County records office', '3 min'], ['2020-10-25T16:44', 'in', 'Mom', '26 min']],
  cal: [['2020-10-31T22:30', 'memorial hall, seat 14C'], ['2020-11-01T17:00', 'soup, moms'], ['2020-11-07T19:00', 'paige bday']],
  notes: [
    ['nk.n1', '2020-10-12T23:18', 'how the hospital works', 'how the hospital works\n\n1 is kitchens and the old ward. rooms in the 100s\n2 is more wards. rooms in the 200s\n3 is just the attic. she lives up there\n\nevery floor is laid out the same. 201 is right on top of 101, 202 is on top of 102, all the way down the hall\n\nfloors soft past 240. stay by the walls'],
    ['nk.n2', '2020-10-12T23:02', 'ways in', 'ways in\n\ntire plant. hole in the fence by the tracks. metal stairs, 16\nstillwater school. gym door doesnt latch. cement stairs, 12\ncounty hospital. laundry window. back stairs are wood, 22\nmemorial hall. ask frank. side door'],
    ['nk.n3', '2020-08-14T01:30', 'rules', 'rules\n\n1. text mom when im out\n2. count the stairs. if the number changes go home\n3. stay by the walls. the middle of a floor goes first\n4. if a door is shut leave it shut'],
  ],
  memos: [['nk.m2', T0 + '22:36', 'room tone, 2nd floor', 17, 'f:low_room', [[.4, '[water dripping]'], [6.6, '[breathing]'], [11.4, '[breathing, closer]'], [15.2, '[a floorboard]']]], ['nk.m1', T0 + '22:29', 'back stairs', 20, 'f:low_steps', [...STEPS.map((t, i) => [t, '| '.repeat(i + 1).trim()]), [15, '[she stops]'], [17.1, '[one more step]']]]],
  videos: [
    { id: 'nk.v3', vid: 'low_r1', by: 'Closed Since', title: 'county hospital pt 2, raw', len: 10, views: 'Not posted', t: '2020-10-30', subs: '1.9K followers', lines: RAW, bad: 'The rest of this video is damaged.' },
    { id: 'nk.v2', vid: 'low_h', by: 'Closed Since', title: 'Closed Since 1974: The County Hospital', len: 14, views: '4.2K views', t: '2020-10-17', subs: '1.9K followers', lines: [[.3, 'county hospital. closed since 1974'], [2, 'this hall goes on forever'], [4.7, 'two staircases. i use the one in back'], [7.4, 'still paper everywhere'], [9.8, 'and then theres her'], [12.1, 'ok bye']], says: [['paige.linden', 'THE DOLL', '2020-10-17', 44], ['oldbones_mike', 'who is that at the end of the hall at 0:04', '2020-10-18', 31], ['paige.linden', 'nobody. she goes alone', '2020-10-18', 6], ['oldbones_mike', 'then who is it', '2020-10-18', 19]] },
    { id: 'nk.v1', vid: 'low_f', by: 'Closed Since', title: 'Closed Since 1988: The Tire Plant', len: 11, views: '1.1K views', t: '2020-09-19', subs: '1.9K followers', lines: [[.4, 'the old tire plant. closed since 1988'], [4, 'watch the pits. theyre deeper than they look'], [8.2, 'ok my arms are tired. bye']], says: [['paige.linden', 'pls dont fall in', '2020-09-19', 12], ['closed.since', 'i never fall in', '2020-09-19', 20, 1]] },
  ],
  about: [['Phone', 'Pico'], ['Owner', 'Nora']],
};
Object.assign(PEOPLE, { nora: 'Nora Kessler', nk_mom: 'Mom', nk_paige: 'Paige', mom: PEOPLE.mom || 'Mom', paige: 'Paige', frank: PEOPLE.frank || 'Frank Voss' });
PHONES.low ||= { ...PHONES.pico, id: 'low', apps: [['photos', 'Photos', 'images-square', 'c2'], ['video', 'VidTube', 'play', 'c6'], ['sounds', 'Recorder', 'microphone', 'c7'], ['notes', 'Notes', 'note', 'c4'], ['calendar', 'Calendar', 'calendar-dots', 'c6']], dock: [['calls', 'Phone', 'phone', 'c3'], ['messages', 'Messages', 'chat-circle-dots', 'c1']] };
/* one more of these every time somebody looks. They were all taken in the same minute */
const HALL = ['low_halla', 'low_hallb', 'low_hallc', 'low_halld'];
function shelve() {
  const L = D.threads; D.photos = [...HALL.slice(0, G.hall).reverse().map((n) => [n, NIGHT, 'No location']), ['low_windows', '2020-10-10T14:31', 'County hospital'], ['low_doll', '2020-10-10T14:20', 'County hospital'], ['low_tiles', '2020-10-10T14:02', 'County hospital'], ['low_lobby', '2020-10-10T13:47', 'County hospital'], ['low_a', '2020-10-10T13:40', 'County hospital'], ['low_corridor', '2020-10-10T13:38', 'County hospital'], ['low_wing', '2020-10-10T13:20', 'County hospital'], ['low_plant', '2020-09-12T15:20', 'Tire plant']];
  L.find((t) => t.id === 'paige').msgs = [...PAIGE, ...(G.st >= 3 ? LATE.paige : [])]; L.find((t) => t.id === 'frank').msgs = [...FRANK, ...(G.st >= 3 ? LATE.frank : [])]; const i = L.findIndex((t) => t.id === 'mom');
  if (G.st >= 3 && i >= 0) L.splice(i, 1); if (G.st < 3 && i < 0) L.unshift({ id: 'mom', name: 'Mom', msgs: [...MOM], draft: () => (G.st === 2 ? draft() : null) });
  D.calls = D.calls.filter((c) => c[0] <= T0 + '22:31'); if (G.st >= 3) D.calls.unshift(...[[T0 + '23:31'], ['2020-10-31T00:53'], ['2020-10-31T00:54'], ['2020-10-31T07:16'], ['2020-11-01T17:05'], ['2021-10-30T22:41'], ['2026-10-30T22:41']].map(([t]) => [t, 'in', 'Mom', 'Missed']));
  if (G.st >= 2 && !D.notes.some((n) => n[0] === 'nk.n0')) D.notes.unshift(['nk.n0', NIGHT, 'dont turn around', 'dont turn around\n\n' + 'dont turn around\n'.repeat(14).trim()]); if (G.st < 2) D.notes = D.notes.filter((n) => n[0] !== 'nk.n0');
  const v2 = D.videos.find((v) => v.id === 'nk.v2'); v2.says = v2.says.filter((x) => x[0] !== 'closed.since'); if (G.st >= 2) v2.says.push(['closed.since', 'me', '2020-10-30', 0, 1]);
  const v3 = D.videos.find((v) => v.id === 'nk.v3'); if (G.st >= 4) Object.assign(v3, { vid: 'low_r2', len: 20, bad: '', lines: [...RAW.slice(0, -1), [8.7, 'theres somebody in there'], [10.5, '[wood creaking]'], [12, '[the floor breaks]'], [14.1, '[breathing]'], [17.4, '[slower]'], [19.2, '']] }); else Object.assign(v3, { vid: 'low_r1', len: 10, bad: 'The rest of this video is damaged.', lines: RAW });
  D.memos = D.memos.filter((m) => m[0] !== 'nk.m3'); if (G.st >= 4) D.memos.unshift(['nk.m3', NIGHT, '10:40', 12, 'f:low_last', [[.5, '[breathing]'], [1.6, '[wood creaking]'], [3.2, '[the floor breaks]'], [5.3, '[breathing]'], [8.5, '[slower]'], [10.7, '[nothing]']]]);
}

/* ---- she is in there ---- */
const ASK = {
  a1: ['Who is this?', 'I found your phone'], a2: ['There\u2019s no service', 'Where are you?'], see: ['What can you see?', 'What can you hear?', 'What do you remember?'],
  r1: ['It\u2019s a glitch', 'Look at the dates', 'It\u2019s only been one night'], r2: ['Somebody pushed you', 'You got lost', 'The floor gave out'], r3: ['You couldn\u2019t', 'You did get up', 'You hit your head'], z: ['You', 'I don\u2019t know'],
};
const TRUE = { r1: 1, r2: 2, r3: 0 };
const SAY = {
  hi: ['you saw it', 'on the wall', 'i didnt know if anybody would', { ask: 'a1' }],
  a1: [['its my phone', 'who is THIS'], ['no you didnt', 'i still have it']], a1x: ['its so dark in here. i dropped my flashlight', 'i can hear you tapping on the glass', { ask: 'a2' }],
  a2: [['then how are you texting me'], ['i dont know', 'i was filming and the floor made a noise']], a2x: ['i started a text to my mom', 'i cant remember the rest of it', 'its in messages. finish it for me. please', { go: 'draft' }, { ask: 'see' }],
  see: [['theres glass in the door. hang on', { img: 'low_door' }, 'it says 121', 'theres tile. yellow and blue', 'and a hole in the ceiling right over me'], ['water', 'and somebody walking around upstairs', 'they walk like me'], ['the back stairs. i always count', '249. 250. then the one i went in', 'i was upstairs. i KNOW i was upstairs']], seen: ['please hurry', 'my battery says 4. it always says 4'],
  place: ['no', 'thats not where i am'], up: ['they went up there', 'theyre standing around a hole in the floor'], wrongway: ['theres nobody in 121', 'why would the number face me'], floor: ['theres no 151 on that floor'], none: ['nobody is in there', 'nobodys been in there for a long time'],
  miss1: ['try again'], miss2: ['youre doing this on purpose'], back: ['why did you leave', 'its worse when you leave'],
  late: ['it went through', 'why are there so many', 'mom says six years', 'thats not funny', { ask: 'r1' }],
  r1: ['i was only here one night', 'my battery is still 4', 'i went in 251. then it got loud. then i was down here', 'what happened', { ask: 'r2' }], r2: ['no', 'i stayed by the walls', 'i always stay by the walls', '...', 'then why didnt i just get up', { ask: 'r3' }], r3: ['oh', 'theres a video. it wouldnt play before', 'watch it for me. i cant look', { go: 'video' }], lie: ['dont lie to me'],
  saw: ['that was me', 'on the floor', 'so who have you been talking to', { ask: 'z' }], z: ['ok', 'can i tell her myself', { go: 'tell' }], bye: ['shes coming', 'its not dark in here anymore', 'you can put me down now', 'thank you for picking up', { go: 'end' }],
};
let api = null, box = null, root = null, shut = null, typing = 0, pumping = 0, alive = 0, frozen = 0, timers = [], amb = null, bad = 0;
const iso = (t) => t, push1 = (L, o) => { L.push({ id: `nk.l.${G.m.length + G.mom.length}`, t: NIGHT, seen: 0, ...o }); keep(); emit('live'); };
const SELF = { id: 'self', live: 1, name: 'Nora', msgs: () => G.m, quick: () => (G.ask && !typing && !pumping ? choices() : []), stack: 1, pick: (i, s) => pick(s), typing: () => typing === 1 };
const HERS = { id: 'mom', live: 1, name: 'Mom', msgs: () => (G.st >= 3 ? [...[...MOM, ...LATE.mom].map(([t, who, text], i) => ({ id: `nk.mom.${i}`, t, text, me: who === 'me' ? 1 : 0, seen: 1 })), ...G.mom] : []), quick: () => [], typing: () => typing === 2 };
D.live = [SELF, HERS];
const choices = () => ASK[G.ask].filter((q, i) => !G.done[G.ask + i]);
/* her texts. They come one at a time, and they wait if the phone is put down */
async function they(L) { G.q.push(...L); keep(); if (!pumping) pump(); }
async function pump() {
  if (pumping || !alive) return; const me = alive; pumping = 1;
  while (G.q.length && alive === me) {
    while (tense && alive === me) await wait(.4); if (alive !== me) break; const x = G.q[0];
    if (x.ask) G.ask = x.ask; else if (x.go) { G.q.shift(); keep(); pumping = 0; await GO[x.go](); if (alive !== me) return; pumping = 1; continue; } else {
      typing = 1; emit('live'); await wait(1.1 + (x.length || 26) * .045); if (alive !== me) break; typing = 0; push1(G.m, typeof x === 'string' ? { text: x } : x); if (!api.reading()) { snd.buzz(1); snd.hap([120, 80, 120]); toast('Nora', typeof x === 'string' ? x : 'Photo', 'self'); } else snd.hap(20);
    }
    G.q.shift(); keep(); emit('live'); await wait(.55);
  }
  typing = 0; pumping = 0; emit('live');
}
function pick(s) {
  const k = G.ask, i = ASK[k].indexOf(s); if (i < 0) return; push1(G.m, { text: s, me: 1, seen: 1 }); snd.click(1.2);
  if (k === 'see') { G.done['see' + i] = 1; if (!choices().length) G.ask = ''; they([...SAY.see[i], ...(G.ask ? [] : SAY.seen)]); return emit('live'); }
  if (TRUE[k] != null) { if (i !== TRUE[k]) return wrong([...SAY.lie, { ask: k }]); G.ask = ''; return they(SAY[k]); }
  G.ask = ''; if (k === 'z') return they(SAY.z); they([...SAY[k][i], ...SAY[k + 'x']]);
}
/* every mistake costs one percent, and there are only four */
async function wrong(then) {
  G.miss++; G.ask = ''; keep(); blood(); api.bars(); jolt(); if (G.miss >= 3) return die(then); they([...(G.miss === 1 ? then : [...then.filter((x) => !x.ask), ...SAY['miss' + G.miss], ...then.filter((x) => x.ask)])]);
}
async function die(then) {
  const me = alive; G.q = []; await wait(1); if (alive !== me) return; box?.classList.add('dead'); snd.died?.(); snd.hap([80, 40, 160]); amb?.(0); G.miss = 0; G.code = 0; keep(); await wait(6.5); if (alive !== me) return;
  S.open[ID] = 0; blood(); put(); box?.classList.remove('dead'); snd.woke?.(); amb?.(1); G.q = []; they([...SAY.back, ...then.filter((x) => x.ask), ...(G.st === 2 && choices2() ? [{ ask: 'see' }] : [])]);
}
const choices2 = () => ASK.see.some((q, i) => !G.done['see' + i]);

/* ---- the text she never finished ---- */
const WHERE = ['tire plant', 'county hospital', 'stillwater school', 'memorial hall'], FLOOR = ['first floor', 'second floor', 'third floor'];
function draft() {
  const d = G.d, sel = (k, L, t) => h('span.dsel', null, h('select', { 'aria-label': t, onchange: (e) => { d[k] = e.target.value; keep(); snd.click(1.3); paint(); } }, h('option', { value: '' }, t), L.map((x) => h('option', { value: x, selected: d[k] === x }, x)))), room = h('b.drm'), go = h('button.dgo', { onclick: () => send1() }, 'Send');
  const paint = () => { room.textContent = (d.room + '___').slice(0, 3); go.disabled = !(d.place && d.floor && d.room.length === 3); }, key = (n) => h('button', { 'aria-label': n === '<' ? 'Delete' : n, onclick: () => { d.room = n === '<' ? d.room.slice(0, -1) : d.room.length < 3 ? d.room + n : d.room; keep(); snd.key(); snd.hap(6); paint(); } }, n === '<' ? '\u232b' : n);
  const el = h('div.dft', null, h('small', null, 'Draft, not sent'), h('p', null, 'mom im ok. im at the ', sel('place', WHERE, 'where'), ', ', sel('floor', FLOOR, 'floor'), ', room ', room), h('div.dkp', null, [...'1234567890<'].map(key)), go); paint(); return el;
}
async function send1() {
  const { place, floor, room } = G.d; if (G.busy) return; const ok = place === WHERE[1] && floor === FLOOR[0] && room === '151'; snd.click(1.1);
  if (!ok) { const L = place !== WHERE[1] ? SAY.place : room === '251' ? SAY.up : room === '121' ? SAY.wrongway : room === '151' ? SAY.floor : SAY.none; const v = root.querySelector('.dft'); v?.classList.add('no'); v?.querySelector('small').replaceChildren('Not delivered'); snd.bad(); snd.hap([40, 40, 40]); G.q = []; await wait(.9); v?.classList.remove('no'); return wrong([...L, ...(choices2() ? [{ ask: 'see' }] : [])]); }
  G.st = 3; G.ask = ''; G.q = []; G.miss = 0; G.mom = []; push1(G.mom, { text: `mom im ok. im at the ${place}, ${floor}, room ${room}`, me: 1, seen: 1 }); keep(); blood(); shelve(); api.home(); await wait(.7); api.bars(); flood();
}
/* six years of them */
async function flood() {
  const me = alive, L = [...LATE.mom.map((x) => ['Mom', ...x]), ...LATE.paige.map((x) => ['Paige', ...x]), ...LATE.frank.map((x) => ['Frank (hall)', ...x])].sort((a, b) => (a[1] < b[1] ? -1 : 1)), pile = h('div.lpile'); root.querySelector('.screen').append(pile); bad = 1;
  for (const [i, [n, t, , s]] of L.entries()) { if (alive !== me) return pile.remove(); const [y, m, d] = t.slice(0, 10).split('-'); pile.append(h('div.nt', { style: `--i:${i}` }, h('div', null, h('b', null, n), h('p', null, s)), h('small', null, `${+m}/${+d}/${y.slice(2)}`))); while (pile.children.length > 7) pile.firstChild.remove(); snd.buzz(1); snd.hap(60); await wait(Math.max(.16, 1.15 - i * .085)); }
  await wait(1.6); pile.classList.add('off'); await wait(.5); pile.remove(); bad = 0; if (alive === me) they(SAY.late);
}
const GO = {
  draft: async () => { G.st = 2; keep(); shelve(); emit('live'); },
  video: async () => { G.st = 4; keep(); shelve(); tearUp(); await wait(.6); },
  tell: async () => {
    const me = alive; await wait(1.2); if (alive !== me) return; G.st = 5; keep(); quietDown(); api.openLive('mom'); await wait(1.2); const v = root.querySelector('.thread:last-child'), t = h('span'), bar = h('div.compose.ltyp', null, t); v?.append(bar); const s = 'mom its nora. im on the first floor, under where the floor broke. im sorry i didnt text you when i got out';
    for (const c of s) { if (alive !== me) return; t.textContent += c; if (c !== ' ') snd.key(); await wait(c === '.' ? .5 : any(.045, .11)); } await wait(.9); bar.remove(); push1(G.mom, { text: s, me: 1, seen: 1 }); snd.click(1.2); await wait(2.4); if (alive !== me) return; typing = 2; emit('live'); await wait(3.2); typing = 0; push1(G.mom, { text: 'Nora?', seen: 1 }); snd.hap([60, 50, 60]); snd.ping(); await wait(1.4); typing = 2; emit('live'); await wait(2.8); typing = 0; push1(G.mom, { text: 'I\u2019m getting my coat', seen: 1 }); snd.ping(); snd.hap([60, 50, 60]); await wait(3); if (alive !== me) return; api.openLive('self'); await wait(.8); they(SAY.bye);
  },
  end: async () => {
    const me = alive; await wait(2.6); if (alive !== me) return; api.home(); await wait(1); for (let i = 1; i <= 4; i++) { G.drain = i; api.bars(); snd.hap(10); await wait(1.1); } if (alive !== me) return; box?.classList.add('dead'); snd.died?.(); amb?.(0); G.out = 1; G.drain = 0; keep(); await wait(2.6); if (box) { snd.blast('burst'); snd.hap([260, 40, 60]); root.append(h('i.lburst', { style: `background-image:url("${art('low_burst')}")` })); if (!calm()) box.classList.add('went'); await wait(3.4); }
    await cut.play(document.getElementById('stage'), [{ black: 6, text: 'They found Nora Kessler in room 151 of the old county hospital, under a hole in the ceiling. She was 24.' }, { black: 5.4, text: 'She\u2019d been there since the night of October 30, 2020.' }, { black: 6, text: 'She was supposed to sit in 14C the next night. That\u2019s where her phone turned up.' }, { black: 5, sound: 'thud', text: 'There was never a battery in it.' }]);
    award('low'); close();
  },
};
on('watched', (id) => { if (id === 'nk.v3' && G.st === 4 && alive && !G.saw) { G.saw = 1; keep(); setTimeout(() => they(SAY.saw), 1400 * (window.__fast || 1)); } });
on('open', (d) => { if (d !== ID) return; G.code = 1; keep(); if (!G.st) { G.st = 1; keep(); after(9, () => { if (!G.m.length && !G.q.length) they(SAY.hi); }); } });
on('app', ([d, id]) => { if (d === ID && id === 'photos' && G.st && G.hall < HALL.length) { G.hall++; keep(); setTimeout(shelve, 50); } });

/* the phone can be put down in the middle of anything. This is where it picks up again */
function resume() {
  if (G.q.length) return pump(); if (!G.st || G.ask || pumping || bad) return; const said = (t) => G.m.some((m) => m.text === t);
  if (!G.m.length) return they(SAY.hi); if (G.st === 2 && choices2()) return they([{ ask: 'see' }]); if (G.st === 3) return they(!said(SAY.late[0]) ? SAY.late : [{ ask: said('then why didnt i just get up') ? 'r3' : said('what happened') ? 'r2' : 'r1' }]);
  if (G.st === 4 && G.saw) return they(said('that was me') ? [{ ask: 'z' }] : SAY.saw); if (G.st === 5) { if (G.mom.length < 4) { G.mom = G.mom.slice(0, 1); return they([{ go: 'tell' }]); } return they(said('shes coming') ? [{ go: 'end' }] : SAY.bye); }
}

/* ---- what is wrong with it ---- */
const after = (s, f) => { const me = alive; timers.push(setTimeout(() => { if (alive === me) f(); }, s * 1000 * (window.__fast || 1))); };
const wall = (k) => root?.style.setProperty('--wall', `url("${pic('low_' + k)}")`);
function toast(n, t, to) { const b = h('div.ltoast', { onclick: () => { b.remove(); api.openLive(to); } }, h('b', null, n), h('span', null, t)); root.querySelectorAll('.ltoast').forEach((x) => x.remove()); root.querySelector('.screen').append(b); setTimeout(() => b.remove(), 4600 * (window.__fast || 1)); }
/* it is a nice picture nearly all of the time. Then a piece of it is the other one: an eye, a strip of the hall, what is written on the wall */
const B1 = `url("${pic('low_b')}")`, A1 = `url("${pic('low_a')}")`;
function piece([x, y, w, k], secs, { dx = 0, soft = 0, of = B1 } = {}) {
  const on1 = root?.querySelector('.views>.view:last-child .wall'); if (!on1) return; const e = h('i.lgs' + (soft ? '.soft' : ''), { style: `background-image:${of};clip-path:inset(${y}% ${100 - x - w}% ${100 - y - k}% ${x}%);translate:${dx}px 0` }); on1.append(e); if (soft) { e.getBoundingClientRect(); e.classList.add('in'); } setTimeout(() => { e.classList.remove('in'); setTimeout(() => e.remove(), soft ? 700 : 0); }, secs * 1000);
}
const FACE = [[34, 34, 17, 14], [49, 34, 20, 14], [30, 36, 42, 4], [30, 43, 42, 5]], BIT = [[36, 38, 13, 6], [51, 38, 13, 6], [34, 39, 34, 2.5], [38, 46, 24, 3]], SCRAPS = () => [any(0, 60), Math.random() < .5 ? any(6, 27) : any(54, 90), any(20, 60), any(1, 5)];
/* what is scratched on the wall, all four rows of it. It is put where it can be read, whatever shape the screen is: the photo is cut off at the sides on a tall one */
function marks(secs, soft) {
  const on1 = root?.querySelector('.views>.view:last-child .wall'); if (!on1) return; const n = root.querySelector('.view:last-child .nt'), T = on1.getBoundingClientRect().top + 60, room = n ? n.getBoundingClientRect().top - T : 999, s = Math.min(on1.clientWidth * .31 / 128, on1.clientHeight * .46 / 270, Math.max(100, room) / 262), e = h('i.lgs.lmk' + (soft ? '.soft' : ''), { style: `background-image:${B1};background-size:${768 * s}px auto;background-position:0 ${-130 * s}px;width:${128 * s}px;height:${270 * s}px` }); on1.append(e);
  if (soft) { e.getBoundingClientRect(); e.classList.add('in'); } else [60, 130, 200].forEach((t, i) => setTimeout(() => { e.style.translate = `${[7, -4, 0][i]}px 0`; }, t)); setTimeout(() => { e.classList.remove('in'); setTimeout(() => e.remove(), soft ? 700 : 0); }, secs * 1000);
}
let turn = 0, tense = 0; const hush = (s) => new Promise((r) => setTimeout(r, s * 1000));
async function twitch() {
  const me = alive; while (alive === me) {
    const lock = !S.open[ID]; await wait(lock ? any(2.4, 4.2) : any(5, 11)); if (alive !== me) return; if (G.st >= 5 || document.hidden || tense) continue;
    if (calm()) { if (lock) marks(3, 1); else piece(BIT[turn++ % 4], 2.2, { soft: 1 }); continue; }
    for (let i = 0; i < 2; i++) { piece(SCRAPS(), .08, { dx: any(-9, 9) }); piece(SCRAPS(), .08, { dx: any(-14, 14), of: A1 }); await hush(.11); } if (Math.random() < .5) snd.tick();
    /* her face only now and then, and only a scrap of it */
    turn++; if (lock) { marks(any(1.8, 2.2)); if (turn % 5 === 0) { await hush(.3); piece(BIT[turn % 4], .1); } } else { await hush(.16); if (turn % 3 === 0) piece(BIT[turn % 4], any(.12, .26), { dx: any(-3, 3) }); piece(SCRAPS(), .2, { dx: any(-8, 8) }); piece(SCRAPS(), .3, { dx: any(-5, 5) }); }
  }
}
/* twice at the most, minutes apart, and never when somebody has just sat down with it. First everything stops moving and the sound goes away. Then a few seconds of nothing. */
const MAX = 2, busy1 = () => bad || frozen || !root || box?.classList.contains('dead') || document.hidden || !!document.querySelector('.cut,.options') || !!root.querySelector('.vbox.on,.ltoast,.lpile,.ltyp,.dft,.shade') || (G.st < 1 || G.st > 4), atHome = () => api.top()?.classList.contains('home');
async function dread() {
  const me = alive; let late = 0; while (alive === me) {
    await wait(1); if (alive !== me) return; if (!document.hidden && S.open[ID]) G.up = (G.up || 0) + 1; if (G.up % 10 === 0) keep(); if ((G.sc || 0) >= MAX) return; if (G.st < 1) continue; if (!G.nx) { G.nx = G.up + Math.round(any(80, 135)); keep(); } /* the second one is the big one, and it has to come before she has said everything */
    if (G.st > 3 && G.nx > G.up) G.nx = Math.min(G.nx, Math.max(G.up + 12, (G.sa || 0) + 110)); if (G.up < G.nx || (G.sc && G.st < 2)) continue;
    late++; if (busy1() || (!atHome() && late < 80)) continue; tense = 1; amb?.(0); await wait(any(3.6, 6.8)); if (alive !== me) return; if (busy1() || (!atHome() && late < 80)) { tense = 0; amb?.(1); continue; }
    G.sc = (G.sc || 0) + 1; G.nx = G.up + Math.round(any(170, 280)); G.sa = G.up; keep(); late = 0; await (G.sc < MAX ? fit() : boo()); if (alive !== me) return; await wait(4.5); if (alive !== me) return; amb?.(1); await wait(5); tense = 0;
  }
}
/* the first: no face, or not enough of one to be sure. The phone goes to pieces in your hand, loudly, and then it is a phone again */
export async function fit() {
  if (!box || !root) return; const me = alive; if (calm()) { snd.thud(); garble(1.2, 9); piece(FACE[0], 1.4, { soft: 1 }); await hush(2); return; }
  const m = strips(6), S3 = [0, 1, 2].map(() => h('i.lgs.lbig', { style: `background-image:${B1}` })); if (!m) return; m.append(...S3); m.classList.add('bad'); snd.blast('bad'); snd.hap([300, 30, 90, 30, 90, 30, 380]); garble(1.5, 30);
  for (let i = 0; i < 17; i++) { if (alive !== me) break; m.cut(1.6); m.classList.toggle('dk', i === 6 || i === 7 || i > 14); S3.forEach((e, q) => { const on1 = i > 14 ? q < 2 : Math.random() < (q ? .5 : .8), y = [any(33, 44), any(50, 57), any(5, 80)][i > 14 ? q : q], a = [any(4, 9), any(5, 10), any(1, 6)][q]; e.style.clipPath = on1 ? `inset(${y}% 0 ${100 - y - a}% 0)` : 'inset(50%)'; e.style.transform = `translate(${any(-34, 34)}px,0) scale(${1.5 + i * .05})`; }); root?.querySelector('.views')?.style.setProperty('transform', i % 3 ? `translate(${any(-9, 9)}px,${any(-14, 14)}px)` : 'none'); await hush(.095); }
  m.replaceChildren(); m.classList.add('dk'); root?.querySelector('.views')?.style.removeProperty('transform'); await hush(.8); m.remove(); if (alive === me && !document.hidden) snd.tick();
}
/* the second. Her, all the way */
const LUNGE = [0, 1, 2].map((i) => art('low_l' + i)); let ims = null; const ready3 = () => { ims ||= LUNGE.map((u) => h('img', { src: u, alt: '' })); return Promise.all(ims.map((m) => m.decode?.().catch(() => {}))); };
export async function boo() {
  if (!box || !root) return; if (calm()) { snd.thud(); wall('b'); await hush(1.8); wall('a'); return; }
  await ready3(); if (!box) return; const e = h('div.lboo', null, ims[0]); box.append(e); snd.blast('scream'); snd.hap([420, 40, 260, 40, 120]); await hush(.075); e.replaceChildren(ims[1]); await hush(.1); e.replaceChildren(ims[2]); e.classList.add('now'); await hush(.62);
  /* and it comes apart */
  wall('b'); e.remove(); if (!root) return; root.querySelector('.views')?.classList.add('ltear'); for (let i = 0; i < 7; i++) { if (!root) return; piece(SCRAPS(), .09, { dx: any(-22, 22), of: A1 }); piece([any(0, 50), any(5, 80), any(30, 60), any(4, 14)], .1, { dx: any(-12, 12), of: A1 }); if (i === 3) wall('a'); if (i > 3) piece(FACE[i % 4], .08, { dx: any(-9, 9) }); await hush(.085); } root?.querySelector('.views')?.classList.remove('ltear'); wall('a');
}
const tearUp = (s = .42) => { if (calm()) return; const v = root?.querySelector('.views'); if (!v) return; v.classList.remove('ltear'); v.getBoundingClientRect(); v.classList.add('ltear'); snd.tear(.5); snd.hap([12, 20, 12]); setTimeout(() => v.classList.remove('ltear'), s * 1000); };
/* copies of what is on the screen, cut in strips and put back wrong */
const JUNK = '\u2588\u2593\u2592\u2591#%&\u00a7\u00a4\u00d8\u00de\u00b6|/\\_', junk = (s) => [...s].map((c) => (c === ' ' || Math.random() < .35 ? c : JUNK[Math.random() * JUNK.length | 0])).join('');
const FILT = ['none', 'none', 'hue-rotate(150deg) saturate(2)', 'invert(1) saturate(.5)', 'contrast(2.2) saturate(0)', 'brightness(.35)'];
function strips(n) {
  const v = root?.querySelector('.views>.view:last-child'), scr = root?.querySelector('.screen'); if (!v || !scr) return null; const m = h('div.lmess', { 'aria-hidden': 'true' });
  for (let i = 0; i < n; i++) { const c = v.cloneNode(true); c.querySelectorAll('video,audio,.lgs').forEach((x) => x.remove()); c.inert = true; m.append(h('div.lst', null, c)); } scr.append(m);
  m.cut = (k = 1) => { for (const s of m.querySelectorAll('.lst')) { const y = any(0, 92), a = any(1.2, 4 + 11 * k); s.style.cssText = `clip-path:inset(${y}% 0 ${Math.max(0, 100 - y - a)}% 0);transform:translate(${any(-26, 26) * k}px,${any(-30, 30) * k}px) scaleX(${1 + any(0, .3) * k});filter:${FILT[Math.random() * FILT.length | 0]}`; } }; m.cut(.5); return m;
}
/* words that are not words for a moment. Nothing you have to press or type is touched */
function garble(secs, n = 5) {
  const v = root?.querySelector('.views>.view:last-child'); if (!v) return; const w = document.createTreeWalker(v, NodeFilter.SHOW_TEXT, (x) => (x.data.trim().length > 2 && !x.parentElement.closest('.dft,.dkp,.dgo,.ltyp,.vbox,select,input,textarea') ? 1 : 2)), L = []; while (w.nextNode()) L.push(w.currentNode); const was = L.sort(() => Math.random() - .5).slice(0, n).map((x) => [x, x.data]); let k = 0;
  const go = () => { if (k++ < secs / .09) { was.forEach(([x, s]) => { x.data = junk(s); }); setTimeout(go, 90); } else was.forEach(([x, s]) => { x.data = s; }); }; go();
}
async function slip(n = 3) { const m = strips(2); if (!m) return; snd.tick(); for (let i = 0; i < n; i++) { m.cut(.5); await hush(.09); } m.remove(); }
/* it gets worse the longer it is on, and worse again once it has had a go at you */
async function drift() {
  const me = alive; while (alive === me) {
    const k = Math.max(.38, 1 - (G.up || 0) / 700 - (G.sc ? .22 : 0)); await wait(any(6, 13) * k); if (alive !== me || G.st >= 5 || tense || bad || document.hidden || root.querySelector('.vbox.on')) continue; const x = Math.random(); if (calm()) { if (x < .4) tearUp(); continue; }
    if (x < .28) tearUp(); else if (x < .52) slip(1 + any(1, 4) | 0); else if (x < .76) { garble(any(.25, .6), 2 + any(0, 5) | 0); snd.tick(); if (x > .68) slip(2); } else { frozen = 1; box?.classList.add('stuck'); if (x > .9) slip(4); await wait(any(.4, 1.2)); frozen = 0; box?.classList.remove('stuck'); }
  }
}
/* some taps take their time */
function slow(e) { if (!e.isTrusted || !S.open[ID] || G.st >= 5) return; const b = e.target.closest('button,[data-app]'); if (!b || b.closest('.vbox,.dkp')) return; if (frozen) { e.stopPropagation(); e.preventDefault(); return; } if (tense || Math.random() > .3) return; e.stopPropagation(); e.preventDefault(); frozen = 1; box?.classList.add('stuck'); setTimeout(() => { frozen = 0; box?.classList.remove('stuck'); if (b.isConnected) b.click(); }, any(180, 760)); }
const blood = () => box?.style.setProperty('--run', `${[0, 34, 58, 100][Math.min(3, G.miss)]}%`);
/* a wrong answer makes the glass act up. Her face is kept for something else */
function jolt() { tearUp(); snd.thud(); snd.hap([200, 60, 260]); if (calm()) return; for (let i = 0; i < 4; i++) setTimeout(() => piece(i === 1 ? BIT[2] : SCRAPS(), .12, { dx: any(-10, 10) }), i * 90); }
function quietDown() { box?.classList.add('still'); wall('a'); amb?.(.35); }

/* ---- picking it up and putting it back ---- */
function put() { const old = root; root = api.build(); root.classList.add('os-low'); root.append(h('i.lsmear', { style: `background-image:url("${art('low_smear')}")` }), h('i.lruns', { style: `background-image:url("${art('low_runs')}")` }), h('i.lcorner', { style: `background-image:url("${art('low_corner')}")` })); root.addEventListener('click', slow, true); if (old?.isConnected) old.replaceWith(root); return root; }
on('lowback', () => back());
export const back = () => { if (!box) return false; if (!alive) { close(); return true; } if (!api.back()) close(); return true; };
export function close() { if (!box) return; alive = 0; timers.forEach(clearTimeout); timers = []; amb?.(-1); amb = null; api?.leave(); snd.stopRec(); delete S.open[ID]; if (S.apps) delete S.apps[ID]; save(); typing = pumping = frozen = bad = tense = 0; const b = box; box = null; b.classList.remove('in'); setTimeout(() => b.remove(), 420); shut?.(); shut = null; }
/* once she has gone there is no phone left, only what it was in. It stays that way until the rest of it is over: the top drawer, or all the others */
const dark = () => !!G.out && !cleared();
export const art1 = () => art(dark() ? 'low_body2' : 'low_body');
export const warm = () => preload(dark() ? [art('low_in2'), art('low_body2')] : [art('low_in'), art('low_corner'), art('low_smear'), art('low_runs'), art('low_burst'), art('low_in2'), pic('low_a'), pic('low_b')]);
/* it lies at the bottom of the drawer. The first tap is on the phone itself */
export function open(stage, done) {
  if (box) return; shut = done; warm(); const off = dark(), say = h('p.lsay', { role: 'status' }), tell = (s) => { say.textContent = s; say.classList.add('on'); }; let n = 0;
  if (G.out && !off) { G = fresh(); keep(); setTimeout(() => { if (!alive) tell('This was in pieces.'); }, 1100 * (window.__fast || 1)); }
  const up = async () => { if (off) { snd.click(.5); snd.hap(8); tell(['There\u2019s nothing left of it.', 'It\u2019s burnt right through.', 'It won\u2019t come on again.'][Math.min(2, n++)]); return; } if (alive) return; alive = performance.now(); snd.wake(); snd.hap(18); say.remove(); (S.open ||= {})[ID] = G.code ? 1 : 0; shelve(); api ||= make(ID); const held = h('div.held', null, h('div.inhand', null, put()), h('button.edge.strip', { onclick: () => { snd.put(); close(); }, 'aria-label': 'Put it back in the drawer' }, 'put back')); blood(); box.append(held); box?.classList.add('up'); setTimeout(() => { snd.woke?.(); }, 500); amb = snd.tape('audio/low_room.mp3', .20); ['scream', 'bad', 'burst'].forEach((x) => snd.fetch1(`audio/low_${x}.mp3`)); ready3(); wall('a'); twitch(); drift(); dread(); if (G.st === 5) quietDown(); after(G.st >= 5 ? 1.5 : 3, resume); };
  box = h('div.lowv' + (off ? '.burnt' : ''), { role: 'dialog', 'aria-label': off ? 'What is left of the phone. The glass has burst and the board is burnt' : 'A broken phone. The tag says found 14C, not in any log, turn it off' }, h('img.lin', { src: art(off ? 'low_in2' : 'low_in'), alt: '', draggable: 'false', onclick: up }), say, h('button.edge.strip.lx', { onclick: () => { snd.put(); close(); } }, off ? 'put back' : 'close'));
  stage.append(box); box.getBoundingClientRect(); box.classList.add('in'); snd.put();
}
/* for testing */
export const peek = () => G, set = (o) => { Object.assign(G, o); keep(); shelve(); emit('live'); }, wipe = () => { G = fresh(); keep(); };
