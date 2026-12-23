import { S, OPT, save, saveOpt, wipe, h, on, emit, now, bag, isBagged, ITEMS, addLive, PACK, BENCH, PHONES, FLIP } from './state.js';
import { LIVE } from './case.js';
import * as snd from './sound.js';
import * as flip from './flip.js';
import { make } from './smart.js';
import { menu } from './menu.js';
import { holdScreen } from './hold.js';
import { icon } from './icons.js';
import { build as buildFile, judge } from './casefile.js';

const stage = document.getElementById('stage'), $ = (q) => stage.querySelector(q);
// One of these per phone on the bench. A phone with its own module builds itself.
const kit = { S, h, on, emit, snd, bag: (id) => doBag(id), isBagged, ITEMS };
const PH = Object.fromEntries(Object.entries(BENCH).map(([k, d]) => [k, k === FLIP ? flip : PHONES[d.model]?.make ? PHONES[d.model].make({ ...kit, id: k, data: d }) : make(k)]));
const vela = PH.wh;
let where = '', ringing = null, busy = false;
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000 * (window.__fast || 1)));

/* ---------------------------------------------------------- desk line --- */
const lines = []; let line = null, lt = 0;
function next() { clearTimeout(lt); line?.remove(); line = null; const n = lines.shift(); if (!n) return; const [who, text] = n; line = h('button.line' + (who ? '' : '.cap'), { onclick: next, 'aria-live': 'polite' }, who && h('b', null, who), h('span', null, text)); document.getElementById('lines').append(line); lt = setTimeout(next, (1300 + text.length * 50) * (window.__fast || 1)); }
export function say(who, text) { if (!who && !OPT.captions) return; if (who) { S.log.push([who, text]); save(); } lines.push([who, text]); if (!line) next(); }
const ok = (t) => say('Okafor', t);

/* ------------------------------------------------------------- places --- */
function table() {
  const obj = (id, cls, label, tag, extra) => { const m = PHONES[BENCH[id].model]; return h('button.obj.' + cls, { onclick: () => go(id), 'aria-label': label, 'data-dev': id }, m.body ? h('img', { src: m.dir + m.body, alt: '', draggable: 'false' }) : h('span.plain', { style: `--case:${m.case || '#3b6ea5'}` }), extra, h('span.tag', null, tag.map((t) => h('span', null, t)))); };
  const top = h('div.top', null, h('span.clock', null, h('b', null, now().time), ' ' + now().ap), h('button.opt.strip', { onclick: options }, 'options'));
  const paper = (sub, n) => h('button.obj.o-file', { onclick: () => go('file'), 'aria-label': 'Report' }, h('span.sheet', null, h('b', null, 'Harrow County Evidence Lab'), h('span', null, sub), S.stage === 'first' ? h('u', null, h('s', null, 'I QUIT??')) : null, h('i'), h('i'), h('i'), h('em', null, n)));
  if (PACK) return h('div.table' + (PACK.phones.length === 1 ? '.t1' : ''), null, top, PACK.phones.map((p, i) => obj(p.id, 's' + (i + 1) + (S.flags['f_' + p.id] || i ? '' : '.call') + (PACK.phones.length === 1 ? '.solo' : ''), p.called, p.tag || [p.called], p.id === FLIP ? h('span.win', null, now().time) : h('span.glow'))), paper(PACK.title, S.bag.length ? `${S.bag.length} bagged` : ''));
  if (S.stage === 'first') return h('div.table.t1', null, top, S.flags.gone88 ? '' : obj('mt', 'o-mt' + (S.flags.f_mt ? '' : '.call'), 'Blue phone, Marcus Tull', ['item 88. Marcus Tull', '(509) 555-0417'], h('span.glow')), S.flags.gone88 ? '' : paper('Found property, item 88', S.bag.length > 1 ? `+ ${S.bag.length - 1}` : 'finish this pls'));
  return h('div.table', null,
    top,
    obj('jo', 'o-jo', 'Red flip phone, Jo Pruitt', ['Jo Pruitt', 'Nov 2008'], h('span.win', null, now().time)),
    obj('cb', 'o-cb', 'Taped phone, Curtis Bell', ['Curtis Bell', 'Nov 2014']),
    obj('wh', 'o-wh', 'Orange phone, Wren Halloway', ['Wren Halloway', '9 days ago'], h('span.glow')),
    paper('Night bench report', S.bag.length ? `${S.bag.length} bagged` : ''),
  );
}
function go(w) {
  if (where === w) return; snd.click(0.8); if (PH[where]) PH[where].leave?.(); if (where === FLIP || w === FLIP) snd.flip(); where = w; stage.dataset.at = w === FLIP ? 'jo' : PH[w] ? { orrin: 'cb', pico: 'mt', vela: 'wh' }[PHONES[BENCH[w].model].skin] : w; const live = w === 'wh' && S.live.some((m) => !m.me && !m.seen);
  let v; if (w === 'table') v = table(); else if (w === 'file') v = buildFile(() => go('table')); else v = h('div.held', null, PH[w].build(), h('button.edge.strip', { onclick: () => go('table'), 'aria-label': 'Put it down, back to the bench' }, 'bench'), h('button.stub', { onclick: options, 'aria-label': 'Options' }, 'opts'));
  document.getElementById('here').replaceChildren(v); if (w === FLIP) flip.ring(ringing); if (PACK && PH[w]) { S.flags['f_' + w] = 1; save(); } else if (w === 'jo') { S.flags.jo = 1; first('jo'); } if (!PACK && (w === 'cb' || w === 'mt')) first(w); if (w === 'wh' && !PACK) { first('wh'); if (live && S.open.wh) vela.openLive(); } mark();
}
const mark = () => { document.body.classList.toggle('ringing', !!ringing); document.body.classList.toggle('unread', S.live.some((m) => !m.me && !m.seen)); };
function first(k) {
  if (S.flags['f_' + k]) return; S.flags['f_' + k] = 1; save();
  if (k === 'mt') return;
  if (k === 'jo') { ok('That one hasn\u2019t had a signal in years. It only listens to its buttons.'); }
  if (k === 'cb') ok('Her sister\u2019s messages are right there on the lock screen. His sister, sorry. It\u2019s late.');
  if (k === 'wh') ok('Hers is still online. I left it that way. Anyone who wants to reach her still can.');
}

/* ---------------------------------------------------- hold to bag it --- */
let hold = null;
stage.addEventListener('pointerdown', (e) => { const el = e.target.closest('[data-id]'); if (!el || !ITEMS[el.dataset.id]) return; const x = e.clientX, y = e.clientY; el.classList.add('hold'); const t = setTimeout(() => { hold = null; el.classList.remove('hold'); doBag(el.dataset.id); const eat = (ev) => { ev.stopPropagation(); ev.preventDefault(); }; el.addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => el.removeEventListener('click', eat, true), 500); }, 430); hold = { t, x, y, el }; }, true);
const drop = (e) => { if (hold) { const q = hold.el; if (e?.type === 'pointerup' && !q.classList.contains('bagd')) { q.classList.add('peel'); setTimeout(() => q.classList.remove('peel'), 420); } clearTimeout(hold.t); hold.el.classList.remove('hold'); hold = null; } };
stage.addEventListener('pointermove', (e) => { if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 9) drop(); }, true);
['pointerup', 'pointercancel', 'scroll'].forEach((t) => stage.addEventListener(t, drop, true)); stage.addEventListener('contextmenu', (e) => e.preventDefault());
function doBag(id) { const inb = bag(id); snd.bagged(); snd.hap(inb ? [18, 40, 28] : 12); const b = h('div.bagnote', null, inb ? 'Bagged' : 'Taken out'); document.getElementById('lines').append(b); setTimeout(() => b.remove(), 1100); }
on('dobag', doBag);
let pokes = 0; on('poke', () => { if (++pokes === 2) ok('Buttons. It\u2019s from 2008.'); });

/* ------------------------------------------------------------ options --- */
// Options are written on a sticky note, stuck over whatever is in front of you.
function options() {
  if (panel) { panel.remove(); panel = null; return; } if ($('.sticky')) return; snd.peel(); snd.hap(10);
  const tick = '<svg viewBox="0 0 40 34" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8 L29 6.500 L30 29 L6.500 30 Z" stroke-width="2.200"/><path class="ck" d="M10 17 L17 25.500 L37 2" stroke-width="3.400"/></svg>';
  const sw = (k, t, d) => { const b = h('button.or', { role: 'switch', 'aria-checked': OPT[k] ? 'true' : 'false', onclick: () => { OPT[k] = OPT[k] ? 0 : 1; saveOpt(); snd.scratch(); b.setAttribute('aria-checked', OPT[k] ? 'true' : 'false'); document.body.classList.toggle('calm', !!OPT.calm); } }, h('i', { html: tick }), h('span', null, t, d && h('small', null, d))); return b; };
  const off = () => { snd.peel(); m.classList.add('off'); setTimeout(() => m.remove(), 240); };
  const act = (t, f, cls = '') => h('button.pen' + cls, { onclick: f }, t);
  const m = h('div.options', { role: 'dialog', 'aria-label': 'Options', onclick: (e) => { if (e.target === m) off(); } }, h('div.sticky', null, h('h2', null, 'options'),
    h('label.vol', null, h('span', null, 'sound'), h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: OPT.sound, oninput: (e) => { OPT.sound = +e.target.value; saveOpt(); snd.level(); }, onchange: () => snd.click() })),
    sw('captions', 'write down what I hear'), sw('buzz', 'buzz', 'Android only'), sw('calm', 'go easier on me', 'no flashing, more time'),
    document.documentElement.requestFullscreen && act('full screen', () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }),
    S.stage === 'first' && S.started && !S.solved.first && act('skip the first phone', () => { off(); S.solved.first = 1; save(); handover(); }),
    S.started && act('start over', (e) => { const b = e.target; if (b.dataset.sure) wipe(); b.dataset.sure = 1; b.textContent = 'sure? erases all of it'; }), act('ok', off, '.ok')));
  stage.append(m);
}

/* --------------------------------------------------- the other sender --- */
function deliver(m) { const o = { id: `live.${S.live.length}`, t: now().iso, text: m.text || '', img: m.img, me: m.me ? 1 : 0, seen: 0 }; addLive(o); S.live.push(o); save(); emit('live'); if (!o.me && !vela.reading()) { snd.buzz(2); snd.hap([240, 160, 240]); toast(o); } mark(); }
function toast(o) { if (where !== 'wh' || !S.open.wh) return; const t = h('button.toast', { onclick: () => { t.remove(); vela.openLive(); } }, h('b', null, LIVE.number), h('span', null, o.text || 'Sent a photo')); $('.vela .screen')?.append(t); setTimeout(() => t.remove(), 6000); }
async function they(list, ask) { S.queue ||= []; if (ask) list = [...list, { ask }]; S.queue.push(...list); save(); if (!S.pumping) pump(); }
async function pump() { S.pumping = 1; while (S.queue?.length) { if (S.airplane) { await wait(1); continue; } const m = S.queue[0]; if (m.ask) { S.flags.ask = m.ask; } else { S.flags.typing = 1; emit('live'); await wait(2.4 + (m.length || 20) * 0.03); S.flags.typing = 0; if (S.airplane) continue; deliver(typeof m === 'string' ? { text: m } : m); } S.queue.shift(); save(); emit('live'); await wait(0.8); } S.pumping = 0; save(); }
on('reply', (i) => { const a = S.flags.ask; if (!a) return; S.flags.ask = ''; deliver({ text: LIVE[a][i], me: 1 }); const n = a.slice(-1); they([LIVE['reply' + n][i]], n === '1' ? 'ask2' : null); if (a === 'ask1') setTimeout(() => ok('Careful. Every answer tells him you are still sitting there.'), 5000); });
on('air', () => { if (S.airplane) ok(S.live.length ? 'All right, he is deaf now. So are we.' : 'Fine by me. But if anyone is trying to reach her, we will not know.'); });

/* ------------------------------------------------------------ ringing --- */
function ring(id) { ringing = id; snd.alarm(); snd.hap([300, 200, 300, 200, 300]); say('', '[the red phone is ringing]'); flip.ring(id); mark(); }
function hush() { if (!ringing) return; ringing = null; snd.stopAlarm(); flip.ring(null); mark(); emit('hushed'); }
on('hush', hush);

/* ------------------------------------------------------------- report --- */
on('submit', (id) => { const [good, words, cost] = judge(id); if (good) { S.solved[id] = 1; if (id === 'first') setTimeout(handover, 2600 * (window.__fast || 1)); if (PACK && PACK.report.every((_, i) => S.solved['r' + i])) setTimeout(closePack, 3200 * (window.__fast || 1)); snd.thud(); snd.hap(40); } else { snd.bad(); snd.hap([30, 50, 30]); if (cost) S.wrong++; } save(); ok(words); emit('drawform'); });

/* -------------------------------------------------------- the evening --- */
const AT = [18, 47, 92, 118, 149];   // 11:10, 11:39, 12:24, 12:50, 1:21
const all = () => S.solved.msgs && S.solved.who && S.solved.place;
const BEATS = [
  [() => S.open.cb && S.since > 40, async () => { if (!S.alarms.a1) return; ring('a1'); await wait(4); if (ringing) ok('What\u2019s that? Is that one of them?'); const t = setTimeout(hush, 45000); on('hushed', () => clearTimeout(t)); await new Promise((r) => { if (!ringing) r(); on('hushed', r); }); await wait(1.5); ok('She set that so she wouldn\u2019t forget to call home. It has gone off every night for eighteen years.'); }],
  [() => S.open.wh && S.since > 60, async () => { they(LIVE.first, 'ask1'); await wait(9); ok('Something just came in on hers. Do you see it?'); await wait(6); ok('If you want him deaf, airplane mode is in her settings. Your call.'); }],
  [() => S.since > (all() ? 25 : S.solved.msgs ? 40 : 230), async () => { they(LIVE.garage); await wait(8); if (!S.airplane) { ok('That\u2019s our garage. That\u2019s under your feet.'); ok('Stay in the lab. I\u2019m sending someone round. Keep working.'); } else ok('Front desk says a man in a hat asked what floor the lab is on. Do you know why?'); }],
  [() => S.since > (all() ? 25 : (S.solved.who || S.solved.place) ? 45 : 400), async () => { they(LIVE.last); await wait(8); if (!S.airplane) ok('My car is stuck behind a jackknifed truck on Route 9. Give me a name and an address and I can move everyone else.'); else ok('The stairwell alarm on your floor just reset itself. Give me a name and an address.'); }],
  [() => all() && S.since > 12, finale],
];
async function beat() { if (busy || !S.started || S.ended || document.hidden) return; if (PACK) return packTick(); if (S.stage === 'first') return; const n = S.beat; if (!BEATS[n]) return; S.since = (S.since || 0) + 1; const m = Math.floor(S.t); S.t = Math.min(S.t + 1 / 22, AT[n] - 0.02); if (Math.floor(S.t) !== m) { emit('minute'); clock(); } if (S.since % 5 === 0) save(); if (BEATS[n][0]()) { busy = true; S.t = AT[n]; S.since = 0; if (n < 4) S.beat++; save(); emit('minute'); clock(); await BEATS[n][1](); busy = false; } }
const clock = () => { const c = $('.clock'); if (c) c.replaceChildren(h('b', null, now().time), ' ' + now().ap); const w = $('.win'); if (w) w.textContent = now().time; };
setInterval(beat, 1000);

async function finale() {
  go('table'); ok('Units are on the road to Alder Court. Nine minutes.'); await wait(5); ok('I\u2019m calling your front desk. Nobody is picking up.'); await wait(6);
  snd.thud(); snd.lights(false); document.body.classList.add('dark'); snd.hap(200); await wait(3); ok('Your line just clicked. Did you lose the lights?'); await wait(4); ok('Lock the door. Stay in the room. Don\u2019t make a sound.'); await wait(5);
  they(LIVE.end); snd.steps(8, 0.35); say('', '[footsteps in the corridor, slow]'); await wait(7); S.t = 153; emit('minute'); clock();
  if (S.alarms.a2) { ring('a2'); const r = await Promise.race([new Promise((q) => on('hushed', () => q('ok'))), wait(OPT.calm ? 30 : 15).then(() => 'late')]); if (r === 'late') { S.flags.heard = 1; hush(); } }
  else say('', '[the red phone stays dark. You switched that one off]');
  await wait(2); snd.steps(S.flags.heard ? 9 : 5, S.flags.heard ? 0.9 : 0.6); say('', S.flags.heard ? '[footsteps, quicker, toward your door]' : '[footsteps. They stop]'); await wait(S.flags.heard ? 6.5 : 5.5);
  snd.knock(3); snd.hap([60, 360, 60, 360, 60]); say('', '[three knocks]'); await wait(2.5); they(LIVE.end2); await wait(7);
  if (S.flags.heard) { snd.knock(6); snd.hap([90, 90, 90, 90, 90]); say('', '[the door handle]'); await wait(4); }
  snd.steps(5, 0.3); await wait(3.5); document.body.classList.remove('dark'); snd.lights(true); snd.thud();
  ok(S.flags.heard ? 'He ran when they hit the lobby. You can open the door. It\u2019s us.' : 'We\u2019ve got him. He was standing outside your door with his hat in his hands. You can open it. It\u2019s us.'); await wait(6);
  ok('Alder Court just called in. Upstairs, at the back.'); await wait(4); ok('She\u2019s alive. She asked them what day it is.'); await wait(6);
  S.ended = S.flags.heard ? 'heard' : 'clean'; save(); ending();
}
function ending() {
  if (PACK) return pages(PACK.ending || ['Case closed.'], () => [h('h1', null, PACK.title), h('p.sm', null, PACK.credit || ''), h('button', { onclick: () => leave('') }, 'Back to the cabinet'), h('button', { onclick: wipe }, 'Play it again')]);
  const P = [
    S.ended === 'clean' ? 'Alan Pryce, 71, was arrested on the third floor of the county building at 1:29 in the morning. He asked if somebody could lock up the organ.' : 'They found Alan Pryce at ten past four in the morning, in the empty hall. He was at the organ. He finished the hymn before he stood up.',
    `Wren Halloway had been in the back bedroom at 41 Alder Court for nine days. She asked for water, then for Pip.${S.wrong ? ' One car had gone to the wrong place first. The medic said not to dwell on it.' : ''}`,
    'On Thursday the county took up the floor of the blower room. Lorraine Pruitt and Deb Bell waited in row F, together.',
    'The restoration fund was short by $212,400. He had been taking it a thousand at a time.',
    S.solved.keeper ? 'Ruth Amberley was asked why she had charged two phones every Sunday for so many years, and then a third. She said somebody had to.' : 'Nobody ever said who had kept the phones charged.',
  ];
  pages(P, () => [h('h1', null, 'Kept Charged'), h('p.sm', null, 'There is another drawer under this one. More cases and more phones are on the way.'), h('p.sm', null, 'Real photos by Poly Haven contributors, CC0. Everyone in this story is made up.'), h('button', { onclick: wipe }, 'Start a new shift'), h('button', { onclick: () => { $('.end').remove(); where = ''; go('table'); } }, 'Look through the phones again')], 'There is a new voice note on the red phone. It was recorded at 1:26 this morning. It is four seconds long.');
}
function pages(P, last, note) {
  let i = 0; const box = h('div.end'); const show = () => {
    if (i < P.length) box.replaceChildren(h('p', null, P[i]), h('button', { onclick: () => { i++; snd.click(0.7); show(); } }, 'Go on'));
    else if (note && i === P.length) box.replaceChildren(h('p', null, note), h('button', { onclick: (e) => { e.target.remove(); i++; snd.play('last', 4); say('', '[one low organ note]'); setTimeout(show, 4600); } }, 'Listen'));
    else box.replaceChildren(...last());
  };
  show(); stage.append(box);
}
/* opens another case, or the built-in one, by starting the page again on it */
export function leave(id) { history.replaceState(null, '', id ? '#case-' + id : location.pathname + location.search); location.reload(); }

/* ------------------------------------------ cases from the cases/ folder --- */
const talk = (l) => l.forEach((x) => (Array.isArray(x) ? say(x[0], x[1]) : ok(x)));
function packTick() {
  S.t += 1 / 22; const m = Math.floor(S.t); if (m !== S.m) { S.m = m; emit('minute'); clock(); } S.at ||= {}; S.at.start ||= 1; for (const k in S.open) S.at['open:' + k] ||= 1; for (const k of S.bag) S.at['bag:' + k] ||= 1; PACK.report.forEach((_, i) => { if (S.solved['r' + i]) S.at['solved:' + (i + 1)] ||= 1; }); for (const k in S.at) S.at[k]++;
  (PACK.events || []).forEach((e, i) => { if (S.flags['e' + i] || !(S.at[e.after || 'start'] > (e.wait || 0))) return; S.flags['e' + i] = 1; save(); if (e.sound === 'knock') snd.knock(3); if (e.sound === 'steps') snd.steps(6, 0.5); if (e.sound === 'thud') snd.thud(); if (e.sound === 'buzz') { snd.buzz(2); snd.hap([240, 160, 240]); } if (e.lights) { document.body.classList.toggle('dark', e.lights === 'off'); snd.lights(e.lights !== 'off'); } if (e.say) talk(e.say); }); if (S.at.start % 5 === 0) save();
}
async function closePack() { go('table'); document.body.classList.remove('dark'); if (PACK.outro) talk(PACK.outro); await wait(1.5 + (PACK.outro || []).length * 3.2); S.ended = 'clean'; save(); ending(); }

/* ----------------------------------------------------- the first phone --- */
// T. from the day shift texts you. He says what is next once, and says more if you ask or go quiet.
// Each entry is [id, what he texts, the bigger hint].
const FORGED = 'mt.gina.4', SAMPLE = 'mt.dev.5';
function goal() {
  if (PACK || !S.started || S.ended || $('.cabinet')) return null;
  if (S.stage === 'main') return where === 'jo' ? ['old', 'one more thing. that red one is all buttons. arrows move, the middle one opens things. hold the middle one down to bag what\u2019s on the screen. ok NOW im asleep'] : null;
  if (S.solved.first) return null;
  const top = where === 'mt' ? [...stage.querySelectorAll('.view.in')].pop() : null, sees = (id) => top?.querySelector(`[data-id="${id}"]`);
  if (!S.open.mt) {
    if (where === 'mt') return ['locked', 'locked, right? his code is the last 4 of his own phone number. it\u2019s on the paper tag tied to it, back on the bench', 'swipe up and type 0417'];
    return S.flags.f_mt ? ['tag', 'yep, that tag. last 4 numbers', 'it\u2019s 0417. pick the phone up, swipe up, type it in'] : ['pickup', 'hey, T. from day shift. kid in the lobby wants that phone back. says somebody quit his job from it. pick it up?', 'the blue phone. tap it'];
  }
  if (!isBagged(FORGED)) {
    if (where !== 'mt') return ['back', 'you still need the text he didn\u2019t write. it\u2019s on the phone', 'pick the blue phone up again and open Messages'];
    return sees(FORGED) ? ['hold', 'one of those doesn\u2019t sound like Marcus. hold your thumb on it till a yellow corner sticks. that bags it', 'the I QUIT one. press it and don\u2019t let go'] : ['find', 'nice. go through his texts and find the one he didn\u2019t write', 'open Messages, then Gina. she\u2019s his boss'];
  }
  if (!isBagged(SAMPLE)) return ['who', 'got it. so who wrote it? look how they spell chili. somebody else he texts spells it like that. bag that one too', where === 'mt' ? (sees(SAMPLE) ? 'it\u2019s right there. \u201cmom made chilli\u201d. hold it' : 'go back and open Dev. he\u2019s the brother') : 'pick the phone up and open Dev. he\u2019s the brother'];
  if (where === 'mt') return ['done', 'that\u2019s everything. put the phone down', 'tap the tape that says bench'];
  if (where === 'table') return ['form', 'now the green form. that\u2019s how we tell Okafor, she\u2019s the detective', 'tap the green paper'];
  return S.form.t1 && S.form.t2 && S.form.tw ? ['send', 'looks right. send it', 'the dark button at the bottom of the form'] : ['fill', 'tap an empty box and pick a text you bagged. then say who did it', 'top box: the I QUIT text. then Dev. bottom box: his chilli text'];
}
let still = 0, hinted = '', gid = '', banner = null, bt = 0, panel = null;
S.tt ||= [];
const stub = h('button.tstub', { hidden: true, 'aria-label': 'Texts from T.', onclick: () => openTexts() }, h('i', { html: icon('f:chat-circle-dots') }), h('em')); stage.append(stub);
const shut = () => { S.tnew = 0; clearTimeout(bt); banner?.remove(); banner = null; };
function texted(text, me) {
  S.tt.push({ text, me: me ? 1 : 0, t: now().time }); save(); if (panel) return drawTexts(); if (me) return;
  snd.ping(); snd.hap([60, 50, 60]); shut(); S.tnew = 1; banner = h('button.tban', { onclick: shut, 'aria-live': 'polite' }, h('span.ta', null, 'T'), h('span.tx', null, h('b', null, 'T. (day shift)'), h('span', null, text))); document.getElementById('lines').append(banner); bt = setTimeout(shut, 4200 + text.length * 62);
}
function hint() { const g = goal(); if (!g) return; hinted = g[0]; still = 0; texted(g[2] || g[1]); }
let asked = 0;
function openTexts() {
  if (panel) return; shut(); S.tnew = 0; save(); snd.click(1); const list = h('div.tl');
  const close = () => { panel?.remove(); panel = null; };
  panel = h('div.tpanel', { role: 'dialog', 'aria-label': 'Texts from T.', onclick: (e) => { if (e.target === panel) close(); } }, h('div.tp', null, h('header', null, h('span.ta', null, 'T'), h('b', null, 'T. (day shift)'), h('button.tc', { onclick: close, 'aria-label': 'Close' , html: icon('x') })), list,
    h('div.tq', null, h('button', { onclick: () => { if (asked) return; asked = 1; texted('what now?', 1); setTimeout(() => { asked = 0; hint(); }, 900 * (window.__fast || 1)); } }, 'what now?'), h('button', { onclick: close }, 'ok'))));
  stage.append(panel); drawTexts();
}
function drawTexts() { const l = panel.querySelector('.tl'); l.replaceChildren(...S.tt.slice(-14).map((m) => h('div.tm' + (m.me ? '.me' : ''), null, m.text))); l.scrollTop = l.scrollHeight; }
function follow() {
  const g = goal(); stub.hidden = !g || S.stage === 'main'; stub.lastChild.textContent = S.tnew || ''; document.body.classList.toggle('gobench', !!g && where === 'mt' && (g[0] === 'done' || (g[0] === 'locked' && still > 6)));
  if (!g) { gid = ''; return; }
  if (g[0] !== gid) { gid = g[0]; still = 0; if (!S.flags['g_' + gid]) { S.flags['g_' + gid] = 1; texted(g[1]); } return; }
  if (still > 32 && hinted !== gid && !panel && S.stage === 'first') hint();
}
setInterval(follow, 300); setInterval(() => { if (!document.hidden) still++; }, 1000);
async function handover() {
  go('table'); S.flags.gone88 = 1; const a = $('.o-mt'), f = $('.o-file'); a?.classList.add('taken'); f?.classList.add('taken'); snd.roll(); await wait(3.4);
  texted('nice work. nobody got hurt, best kind. im going to bed, you got this'); await wait(6); snd.lights(false); document.body.classList.add('blink'); snd.thud(); await wait(1.4); document.body.classList.remove('blink'); snd.lights(true);
  ok('You still there? I\u2019ve got something else, if you\u2019re staying. Verity Hall sent it over in a box.'); await wait(5.5);
  S.stage = 'main'; S.bag = []; S.form = {}; S.since = 0; save(); where = ''; go('table'); const t = $('.table'); t.classList.add('arrive'); for (let i = 0; i < 4; i++) { await wait(i ? 1.15 : 0.35); snd.put(); snd.hap(20); } brief();
}
function brief() { ok('Jo Pruitt, gone since 2008. Curtis Bell, 2014. Wren Halloway, nine days.'); ok('All three of them texted home to say they were fine. I don\u2019t believe any of it.'); ok('The hall found the phones in one drawer in the lost and found. Here\u2019s the part I don\u2019t like. Every one of them was at a hundred percent.'); }

/* -------------------------------------------------------------- start --- */
addEventListener('keydown', (e) => { if (e.target.matches('input,select')) return; if (e.key === 'Tab') return; if (where === FLIP) return flip.keyboard(e); PH[where]?.keyboard?.(e); if (where === 'file' && e.key === 'Escape') go('table'); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { snd.stopRec(); snd.stopAlarm(); } else if (ringing) snd.alarm(); });
document.body.classList.toggle('calm', !!OPT.calm); S.pumping = 0; S.flags.typing = 0;
/* the phone's own back button: close what is on top, then step back inside the phone, then put it down */
function goBack() {
  if (panel) { panel.remove(); panel = null; return; } if ($('.sticky')) return $('.sticky .ok').click(); if ($('.chooser')) return $('.chooser').remove(); if ($('.cabinet') || $('.end') || where === 'table') return;
  if (PH[where]?.back?.()) return; go('table');
}
function start() {
  snd.wake(); snd.lights(true); if (S.queue?.length) pump(); if (S.ended) return ending(); if (PACK) { if (S.started) return; S.started = 1; save(); wait(0.9).then(() => talk(PACK.intro || [])); return; } if (S.started) { if (S.solved.first && S.stage === 'first') handover(); return; }
  S.started = 1; save(); (async () => { await wait(0.9); snd.buzz(2); snd.hap([240, 160, 240]); await wait(2.2); while (S.stage === 'first' && !S.flags.f_mt) { snd.buzz(2); snd.hap([240, 160, 240]); await wait(5); } })();
}
for (const f of ['400 16px "Source Sans 3"', '600 16px "Source Sans 3"', '16px "Reenie Beanie"', '600 16px "Barlow Condensed"', '400 16px Rubik']) document.fonts?.load(f);
if (PACK?.broken) { stage.append(h('div.broken', null, h('h2', null, 'This case won\u2019t open'), PACK.broken.map((t) => h('p', null, t)), h('button.wide', { onclick: () => leave('') }, 'Back to the cabinet'))); } else { go('table'); stage.append(menu({ start, options, leave, hold: () => holdScreen(goBack) })); }
window.__game = { S, leave, go, ITEMS, bag: doBag, flip, submit: (id) => emit('submit', id), press: flip.press, hush, isBagged };
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
