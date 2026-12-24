// What happens while you work: the old alarm, the man on Claire's phone, and the end of the night.
import { S, OPT, save, h, on, emit, now, addLive, BENCH, PACK } from './state.js';
import { LIVE } from '../cases/memorial/index.js';
import * as snd from './sound.js';
import { flick } from './flick.js';
import * as flip from './flip.js';
import { nowOk as ok, nowT as T_, quiet, lower, clearBanners, whenStill } from './mine.js';

export const wait = (s) => new Promise((r) => setTimeout(r, s * 1000 * (window.__fast || 1)));
let A = null, ringing = null, busy = false; export const isBusy = () => busy; export const ringNow = () => ringing;
/* A is the shell: go(place), where(), vela, cap(text), clock(), ending() */
export const setup = (api) => { A = api; };

/* ---- the unknown number ---- */
if (BENCH.wh && !PACK) BENCH.wh.live = [{ id: 'live', live: 1, unknown: 1, name: LIVE.number, msgs: () => S.live, quick: () => (S.flags.ask && !S.airplane ? LIVE[S.flags.ask] : []), pick: (i) => answer(i), typing: () => S.flags.typing }];
function deliver(m) { const o = { id: `live.${S.live.length}`, t: now().iso, text: m.text || '', img: m.img, me: m.me ? 1 : 0, seen: 0 }; addLive(o); S.live.push(o); save(); emit('live'); if (!o.me && !A.vela?.reading()) whenStill(() => { if (o.seen || A.vela?.reading()) return; snd.buzz(2); snd.hap([240, 160, 240]); toast(o); }); mark(); }
function toast(o) {
  const t = h('button.toast', null, h('b', null, `On Claire\u2019s phone: ${LIVE.number}`), h('span', null, o.text || 'Sent a photo'));
  document.getElementById('lines').append(t); flick(t, { tap: () => { t.remove(); lower(); if (A.where() !== 'wh') A.go('wh'); A.vela.openLive('live'); } }); setTimeout(() => t.remove(), 9000 * (window.__fast || 1));
}
async function they(list, ask) { S.queue ||= []; if (ask) list = [...list, { ask }]; S.queue.push(...list); save(); if (!S.pumping) pump(); }
export async function pump() { S.pumping = 1; while (S.queue?.length) { if (S.airplane) { await wait(1); continue; } const m = S.queue[0]; if (m.ask) { S.flags.ask = m.ask; } else { S.flags.typing = 1; emit('live'); await wait(2.4 + (m.length || 20) * 0.03); S.flags.typing = 0; if (S.airplane) continue; deliver(typeof m === 'string' ? { text: m } : m); } S.queue.shift(); save(); emit('live'); await wait(0.8); } S.pumping = 0; save(); }
function answer(i) { const a = S.flags.ask; if (!a) return; S.flags.ask = ''; deliver({ text: LIVE[a][i], me: 1 }); const n = a.slice(-1); they([LIVE['reply' + n][i]], n === '1' ? 'ask2' : null); if (a === 'ask1') setTimeout(() => ok('Careful what you tell him. He knows somebody has that phone now.'), 5000); }
on('air', () => { if (S.airplane) ok(S.live.length ? 'Ok, he can\u2019t get through now. Neither can anybody else, so keep that in mind.' : 'That\u2019s fine, but if anybody tries to contact her we won\u2019t see it.'); });
export const mark = () => { document.body.classList.toggle('ringing', !!ringing); document.body.classList.toggle('unread', S.live.some((m) => !m.me && !m.seen)); };

/* ---- the red phone's alarms ---- */
let rb = null;
function ring(id) { ringing = id; snd.alarm(); snd.hap([300, 200, 300, 200, 300]); flip.ring(id); mark(); if (A.where() !== 'jo') { rb = h('button.toast.ringb', { onclick: () => { lower(); A.go('jo'); } }, h('b', null, 'The red phone is ringing'), h('span', null, 'Pick it up and press the red button')); document.getElementById('lines').append(rb); } }
export function hush() { if (!ringing) return; ringing = null; rb?.remove(); snd.stopAlarm(); flip.ring(null); mark(); emit('hushed'); }
export const picked = () => rb?.remove();
on('hush', hush);
const hushed = () => new Promise((r) => { if (!ringing) r('ok'); else on('hushed', () => r('ok')); });

/* ---- the evening ---- */
const AT = [18, 47, 92, 118, 149];   // 11:10, 11:39, 12:24, 12:50, 1:21
const all = () => S.solved.who && S.solved.place, late = () => S.solved.f1c && S.solved.f2c && S.solved.f3c;
const BEATS = [
  [() => (S.open.cb || S.open.wh || S.solved.f1c) && S.since > 40, async () => { if (!S.alarms.a1) return; ring('a1'); await wait(5); if (ringing) ok('What\u2019s that noise? Is that one of the phones?'); const t = setTimeout(hush, 60000); await hushed(); clearTimeout(t); await wait(1.5); ok('That\u2019s her alarm to call home. Nobody ever turned it off.'); }],
  [() => S.open.wh && S.since > 50, async () => { they(LIVE.first, 'ask1'); await wait(9); ok('I\u2019m seeing a new message on Claire\u2019s phone. Do you have it?'); await wait(9); ok('You can answer him or not, it\u2019s up to you. If you want to cut him off, swipe down on her home screen and turn on airplane mode.'); }],
  [() => late() && S.since > (all() ? 20 : 35), async () => { they(LIVE.garage); await wait(8); if (!S.airplane) { ok('That\u2019s our garage. He\u2019s in the building.'); ok('Stay in the lab and lock the door. I\u2019m sending a deputy. If you can keep working, keep working.'); } else ok('Front desk says an older man in a hat just asked what floor the lab is on. Did you talk to somebody?'); }],
  [() => S.since > (all() ? 20 : (S.solved.who || S.solved.place) ? 40 : 300), async () => { they(LIVE.last); await wait(8); if (!S.airplane) ok('I\u2019m stuck on Route 9, there\u2019s a truck across both lanes. If you get me a name and an address I can send everybody else.'); else ok('Somebody just opened the stairwell door on your floor. I really need that name and address.'); }],
  [() => all() && S.since > 10, finale],
];
export async function beat() {
  if (busy || !S.started || S.ended || document.hidden || PACK || S.redo || S.stage === 'first') return; const n = S.beat; if (!BEATS[n]) return; S.since = (S.since || 0) + 1;
  const m = Math.floor(S.t); S.t = Math.min(S.t + 1 / 22, AT[n] - 0.02); if (Math.floor(S.t) !== m) { emit('minute'); A.clock(); } if (S.since % 5 === 0) save();
  if (BEATS[n][0]()) { busy = true; S.t = AT[n]; S.since = 0; if (n < 4) S.beat++; save(); emit('minute'); A.clock(); await BEATS[n][1](); busy = false; }
}
async function finale() {
  lower(); A.go('table'); ok('Units are on the way to Alder Court. About nine minutes.'); await wait(6); ok('I\u2019m trying your front desk and nobody\u2019s picking up. Is your door locked?'); await wait(6);
  snd.thud(); snd.lights(false); document.body.classList.add('dark'); snd.hap(200); await wait(3); quiet.on = true; ok('Building power just went out. Are you ok?'); await wait(5); ok('Stay where you are and stay quiet. Don\u2019t open that door for anybody.'); await wait(5.5);
  they(LIVE.end); snd.steps(8, 0.35); A.cap('[footsteps in the hallway, slow]'); await wait(7); S.t = 153; emit('minute'); A.clock();
  const secs = OPT.help === 2 || OPT.calm ? 60 : OPT.help ? 24 : 13;
  if (S.alarms.a2) { clearBanners(); ring('a2'); const r = await Promise.race([hushed(), wait(secs).then(() => 'late')]); if (r === 'late') { S.flags.heard = 1; hush(); } } else A.cap('[the red phone stays dark. You switched that one off]');
  const heard = S.flags.heard; await wait(2); snd.steps(heard ? 9 : 5, heard ? 0.9 : 0.6); A.cap(heard ? '[footsteps, quicker, toward your door]' : '[footsteps. They stop]'); await wait(heard ? 6.5 : 5.5);
  snd.knock(3); snd.hap([60, 360, 60, 360, 60]); A.cap('[three knocks]'); await wait(2.5); they(LIVE.end2); await wait(7);
  if (heard) { snd.handle(); snd.hap([90, 90, 90, 90, 90]); A.cap('[the door handle]'); await wait(4); }
  snd.steps(5, 0.3); await wait(3.5); document.body.classList.remove('dark'); snd.lights(true); snd.thud(); quiet.on = false;
  ok(heard ? 'He ran when he heard them in the lobby. They got him on the stairs. You can open the door now, that\u2019s a deputy outside.' : 'We\u2019ve got him. He was standing right outside your door. You can open it now, that\u2019s a deputy.'); await wait(7);
  ok('Alder Court just called. Claire\u2019s alive. She was in the upstairs bedroom. She\u2019s dehydrated but she\u2019s talking.'); await wait(5); T_('Oh thank god. You ok? Go home and sleep, I\u2019ll cover for you tomorrow'); await wait(5);
  S.ended = heard ? 'heard' : 'clean'; save(); emit('ended', S.ended); A.ending();
}
