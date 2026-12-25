// Saved progress, the item registry, and small helpers everything uses.
import * as V from '../cases/memorial/index.js';
import { share } from './social.js';
import { loadPhones, loadCase, listCases } from './packs.js';

/* Every phone model, from phones/, and the case folder being played, if it is not the built-in one. */
/* inside the Android app there is no browser round the game */
export const APP = /UnlockedApp/.test(globalThis.navigator?.userAgent || '');
export const [PHONES, CASES] = await Promise.all([loadPhones(), listCases()]);
const wanted = (location.hash.match(/^#case-([a-z0-9-]+)$/) || [])[1];
export const PACK = wanted ? await loadCase(wanted, PHONES) : null;
const real = PACK && !PACK.broken;
export const PEOPLE = { ...V.PEOPLE, ...(PACK?.people || {}) };
/* every phone: an id, the model it is, and what is on it. 'me' is always yours */
export const BENCH = real ? { me: { ...V.PHONES_IN.me, code: '', threads: [], ...(PACK.loaner || {}) }, ...Object.fromEntries(PACK.phones.map((p) => [p.id, p])) } : V.PHONES_IN;
/* the folders on the bench. A case from cases/ is one folder, or a list of them */
export const FILES = real ? (PACK.folders || [{ id: 'case', tab: PACK.title, year: PACK.date || '', job: PACK.job, story: PACK.story, goal: PACK.goal, phones: PACK.phones.map((p) => p.id), papers: (PACK.papers || []).map((p) => p.id), report: PACK.report }]).map((f) => ({ job: '', story: '', goal: '', year: '', ...f, sections: f.report })) : V.FILES;
for (const f of FILES) { f.phones ||= f.phone ? [f.phone] : []; f.papers ||= []; f.sections ||= [{ id: f.id, parts: f.parts, right: f.right }]; f.sections.forEach((q, i) => { q.id ||= `${f.id}.${i}`; }); }
/* a folder opens when the ones in its "after" are finished. Left out, that is the one before it */
FILES.forEach((f, i) => { f.after ||= i ? [FILES[i - 1].id] : []; });
export const PAPERS = Object.fromEntries((real ? PACK.papers || [] : V.PAPERS).map((p) => [p.id, p]));
/* what is written in a photo, for the magnifying glass */
export const READ = real ? PACK.read || {} : V.READ;
/* other answers that count, near misses, and what is worth adding as extra */
export const FAIR = (real ? PACK.fair : V.FAIR) || {};
export const HELP = real ? { ...Object.fromEntries(['open', 'back', 'fill', 'send'].map((k) => [k, V.HELP[k]])), ...PACK.help } : V.HELP;
/* a name with no ending is one of the built-in photos, such as the ones on your own phone */
const own = (n) => PACK && /\.\w+$/.test(n);
export const photo = (n) => (own(n) ? `cases/${PACK.id}/${n}` : `img/photos/${n}.webp`);
export const thumb = (n) => (own(n) ? (PACK.small ? `cases/${PACK.id}/s/${n}` : photo(n)) : `img/photos/s/${n}.webp`);
share(BENCH, (real ? PACK.blinks : V.BLINKS) || []);
export const clip = (n) => (own(n + '.mp4') && !/^(ep|ghost|low_)/.test(n) ? `cases/${PACK.id}/${n}` : `img/video/${n}`);
export const FLIP = Object.keys(BENCH).find((k) => PHONES[BENCH[k].model]?.skin === 'kestrel');

/* testing has a save of its own, so it can never touch a real one. See lab.js */
export const LAB = (() => { try { return sessionStorage.getItem('kc-lab') && localStorage.getItem('kc-lab-key') ? '-lab' : ''; } catch { return ''; } })();
const KEY = (PACK ? `kept-charged-case-${PACK.id}` : 'kept-charged-3') + LAB;
const fresh = () => ({ started: 0, stage: PACK ? 'pack' : 'first', file: 0, t: 0, beat: 0, open: {}, bag: [...(PACK?.given || [])], solved: {}, form: {}, okd: {}, read: {}, flags: {}, live: [], tt: [], ot: [], lvl: {}, airplane: 0, wrong: 0, alarms: { a1: 1, a2: 1 }, ended: '' });
const load = (k, d) => { try { return Object.assign(d, JSON.parse(localStorage.getItem(k) || '{}')); } catch { return d; } };
/* some people were renamed in December 2026. Games already started keep going */
if (!PACK) try { const o = localStorage.getItem(KEY); if (o && /wren|pip|teddy|verity/i.test(o)) localStorage.setItem(KEY, [['Verity Hall', 'Memorial Hall'], ['Philippa', 'Katherine'], ['Pip', 'Kate'], ['pip', 'kate'], ['Wren', 'Claire'], ['wren', 'claire'], ['Teddy', 'Frank'], ['teddy', 'frank']].reduce((t, [a, b]) => t.replaceAll(a, b), o)); } catch {}
export let S = load(KEY, fresh());
/* games started when folders came one at a time: the finished ones stay finished, and the ones already on the bench stay there */
if (!S.v) { for (let i = 0; i < Math.min(S.file, FILES.length); i++) FILES[i].sections.forEach((q) => { if (!q.extra) S.solved[q.id] = 1; }); if (S.started) { S.landed = Object.fromEntries(FILES.slice(0, S.file + 1).map((f) => [f.id, 1])); S.cur = FILES[Math.min(S.file, FILES.length - 1)].id; } delete S.cp; S.v = 2; }
export const OPT = load('kept-charged-opt' + LAB, { sound: 1, captions: 1, buzz: 1, calm: 0, help: 2, music: 0.5 });
/* the volume used to start at 0.8. Whoever never touched it gets the new one */
if (!OPT.vol2) { if (OPT.sound === 0.8) OPT.sound = 1; OPT.vol2 = 1; }
/* saving is put off a moment, so a burst of small changes is one write */
let due = 0, off = false; const flush = () => { clearTimeout(due); due = 0; if (!off) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
export const save = () => { due ||= setTimeout(flush, 400); };
addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
/* photos are decoded away from the main work, before they are needed */
const warm = new Set(); export const preload = (list) => { const go = () => { const u = list.find((x) => x && !warm.has(x)); if (!u) return; warm.add(u); const i = new Image(); i.src = u; (i.decode ? i.decode() : Promise.resolve()).catch(() => {}).then(() => (self.requestIdleCallback || setTimeout)(go)); }; (self.requestIdleCallback || setTimeout)(go); };
export const saveOpt = () => { try { localStorage.setItem('kept-charged-opt' + LAB, JSON.stringify(OPT)); } catch {} helped(); };
export const wipe = () => { off = true; try { localStorage.removeItem(KEY); } catch {} location.reload(); };

/* going back to one folder: the whole game is put aside, and comes back with nothing changed but the grade */
export const swap = (o) => { for (const k in S) delete S[k]; Object.assign(S, o); save(); };

/* tiny event bus */
const subs = {};
export const on = (e, f) => { (subs[e] ||= []).push(f); };
export const emit = (e, x, y) => { (subs[e] || []).forEach((f) => f(x, y)); };

/* dom */
export function h(tag, attrs, ...kids) {
  const [t, ...cls] = tag.split('.');
  const el = document.createElement(t || 'div'); if (t === 'img') { el.decoding = 'async'; /* a picture that is still on its way fades in when it gets here */ setTimeout(() => { if (el.complete || !el.isConnected) return; el.classList.add('ld'); const go = () => { el.classList.remove('ld'); el.classList.add('lded'); }; el.addEventListener('load', go, { once: true }); el.addEventListener('error', go, { once: true }); if (el.complete) go(); }, 70); }
  if (cls.length) el.className = cls.join(' ');
  for (const k in attrs || {}) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter((x) => x != null && x !== false));
  return el;
}

/* time */
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export function when(iso) {
  const [d, t = '00:00'] = iso.split('T'); const [y, m, dd] = d.split('-').map(Number); const [H, M] = t.split(':').map(Number);
  const wd = DAY[new Date(Date.UTC(y, m - 1, dd)).getUTCDay()];
  const time = `${H % 12 || 12}:${String(M).padStart(2, '0')}`;
  return { y, m, d: dd, wd, mon: MON[m - 1], time, ap: H < 12 ? 'AM' : 'PM', full: `${MON[m - 1]} ${dd}, ${y}, ${time} ${H < 12 ? 'AM' : 'PM'}`, short: `${m}/${dd}/${String(y).slice(2)}` };
}
/* the lab clock starts at 10:52 pm on Tuesday, November 17, 2026, or when the case says */
export const START = PACK?.now || '2026-11-17T22:52', MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const at = (min) => new Date(Date.parse(START + ':00Z') + min * 6e4).toISOString().slice(0, 16), Y0 = at(-1440).slice(0, 10);
export const isToday = (iso) => iso.slice(0, 10) >= START.slice(0, 10), isYesterday = (iso) => iso.slice(0, 10) === Y0;
export function now() { const iso = at(Math.floor(S.t)), w = when(iso); return { ...w, month: MONTH[w.m - 1], iso }; }

/* every thing that can be bagged, by id */
export const ITEMS = {};
const add = (o) => { ITEMS[o.id] = o; return o; };
const msg = (dev, id, [t, from, text, x = {}], owner, to, app) => add({ id, dev, app, kind: x.img ? 'photo' : 'text', img: x.img, when: t, text, author: from === 'me' ? owner : from, to, forged: x.forged, tic: x.tic });
const flipItems = (k, J, owner) => {
  (J.inbox || []).forEach((m, i) => msg(k, `${k}.in.${i}`, m, '', '', 'Inbox'));
  (J.sent || []).forEach(([t, to, text, x], i) => msg(k, `${k}.out.${i}`, [t, 'me', text, x], owner, to, 'Sent'));
  (J.drafts || []).forEach((m, i) => { const o = msg(k, `${k}.dr.${i}`, m, '', '', 'Drafts'); o.draft = 1; o.author = ''; });
  (J.pics || []).forEach(([img, t, name]) => add({ id: `p.${img}`, dev: k, app: 'Pictures', kind: 'photo', img, when: t, text: name }));
  (J.notes || []).forEach(([id, t, name]) => add({ id, dev: k, app: 'Voice notes', kind: 'sound', when: t, text: name }));
  (J.cal || []).forEach(([t, text], i) => add({ id: `${k}.cal.${i}`, dev: k, app: 'Calendar', kind: 'note', when: t + 'T00:00', text }));
};
const slabItems = (dev, D, owner) => {
  (D.threads || []).forEach((th) => th.msgs.forEach((m, i) => { const o = msg(dev, `${dev}.${th.id}.${i}`, m, owner, th.name, `Messages, ${th.name}`); if (o.img) o.id2 = `p.${o.img}`; }));
  [...(D.photos || []).map((p) => [...p.slice(0, 3), 'Photos']), ...(D.deleted || []).map((p) => [p[0], p[1], p[2], 'Recently Deleted']), ...(D.shots || []).map((p) => [p[0], p[1], p[2], 'Screenshots', p[3]]), ...(D.attic?.photos || []).map((p) => [p[0], p[1], p[2], D.attic.name, { gate: `${dev}.attic` }])].forEach(([img, t, place, app, x = {}]) => add({ id: `p.${img}`, dev, app, kind: 'photo', img, when: t, text: place, author: x.author, tic: x.tic, gate: x.gate }));
  (D.attic?.files || []).forEach(([id, t, title, body]) => add({ id, dev, app: D.attic.name, kind: 'note', when: t, text: title, body, gate: `${dev}.attic` }));
  (D.voicemail?.msgs || []).forEach(([id, t, from]) => add({ id, dev, app: 'Voicemail', kind: 'sound', when: t, text: from, gate: `${dev}.vm` }));
  Object.entries(D.pages || {}).forEach(([id, p]) => add({ id: `${dev}.web.${id}`, dev, app: 'Browser', kind: 'note', when: p.t || START, text: p.title, body: p.site }));
  [...(D.feed || []), ...(D.more || [])].forEach((p) => add({ id: `${dev}.post.${p.id}`, dev, app: 'Glance', kind: 'text', when: p.t, author: p.who, text: p.text }));
  (D.notes || []).forEach(([id, t, title, body]) => add({ id, dev, app: 'Notes', kind: 'note', when: t, text: title, body }));
  (D.log || []).forEach(([id, t, app, title, body]) => add(app === 'Messages' ? { id, dev, app, kind: 'note', when: t, text: body, body: `From ${title}` } : { id, dev, app, kind: 'note', when: t, text: title, body: (body || '').split('\n')[0] }));
  (D.pulse || []).forEach((p) => add({ id: p.id, dev, app: 'Pulse', kind: 'note', when: `${p.day}T${p.from}`, text: p.name || 'Pulse', body: p.sub }));
  (D.runs || []).forEach((r) => add({ id: r.id, dev, app: 'Runs', kind: 'note', when: r.t, text: r.name, body: (r.stats || []).slice(0, 2).map((x) => x[1]).join(', ') }));
  (D.nights || []).forEach((p) => add({ id: p.id, dev, app: 'Rooms', kind: 'note', when: `${p.day}T${p.from}`, text: p.name, body: p.sub }));
  (D.water || []).forEach((p) => add({ id: p.id, dev, app: 'Water', kind: 'note', when: `${p.day}T00:00`, text: `Water, ${p.name}`, body: p.sub }));
  (D.songs || []).forEach(([id, title, by, , , n, last]) => add({ id, dev, app: 'Music', kind: 'note', when: last, text: `\u201c${title}\u201d, played ${n} times`, body: by }));
  (D.memos || []).forEach(([id, t, name]) => add({ id, dev, app: 'Recordings', kind: 'sound', when: t, text: name }));
  (D.mail || []).forEach(([id, t, from, subj, body, x = {}]) => add({ id, dev, app: 'Mail', kind: 'mail', when: t, author: from, text: subj, body, tic: x.tic }));
  (D.calls || []).forEach(([t, d, n, x], i) => add({ id: `${dev}.call.${i}`, dev, app: 'Phone', kind: 'call', when: t, text: `${/Missed/.test(x) ? 'Missed call from' : d === 'out' ? 'Call to' : 'Call from'} ${n}${/Missed/.test(x) ? '' : ', ' + x}` }));
  [...(D.feed || []), ...(D.more || [])].forEach((p) => (p.says || []).forEach(([id, from, , text, t, tic]) => add({ id, dev, app: 'Glance', kind: 'text', when: t, author: from, text, tic })));
};
for (const k in BENCH) (k === FLIP ? flipItems : slabItems)(k, BENCH[k], BENCH[k].owner_id);
/* photos that only turn up inside a message still need a home */
Object.values(ITEMS).forEach((i) => { if (i.id2 && !ITEMS[i.id2]) add({ ...i, id: i.id2, id2: null }); });
for (const k in BENCH) if (BENCH[k].wifi) BENCH[k].wifi.forEach(([n, d, t], i) => add({ id: `${k}.wifi.${i}`, dev: k, app: 'Settings', kind: 'note', when: t || (real ? START : '2026-11-09T07:02'), text: `${BENCH[k].wifiName || 'Wi-Fi'}: ${n}. ${d}` }));
for (const p of Object.values(PAPERS)) add({ id: `d.${p.id}`, dev: 'paper', kind: 'paper', when: '', text: p.name, paper: p.id });
/* messages that arrive tonight are saved whole and registered on load */
export const addLive = (m) => add({ id: m.id, dev: 'wh', app: 'Messages, tonight', kind: m.img ? 'photo' : 'text', img: m.img, when: m.t, text: m.text || '', author: m.me ? 'you' : 'pryce', live: 1, tic: /untill|\d\.\d/.test(m.text || '') });
S.live.forEach(addLive);
/* in the last case what T. texts you can be bagged as well, because one of them is not from him */
export const addT = (m) => { if (PACK?.top && !m.me) add({ id: m.id, dev: 'me', app: 'Messages, tonight', kind: 'text', when: m.t, text: m.text || '', author: 'tee' }); };
if (PACK?.top) S.tt.forEach(addT);
/* and what the other one sends you */
export const addC = (m) => { if (PACK?.top) add({ id: m.id, dev: 'me', app: 'Messages, tonight', kind: 'text', when: m.t, text: m.text || '', author: 'c14' }); };
/* the same for a conversation inside a case from cases/ */
export const addChat = (dev, m) => add({ id: m.id, dev, app: 'Messages, tonight', kind: m.img ? 'photo' : 'text', img: m.img, when: m.t, text: m.text || '', author: m.me ? 'you' : BENCH[dev].live0?.from, live: !BENCH[dev].live0?.from, tic: m.tic });
if (real) for (const p of PACK.phones) if (p.live) { p.live0 = p.live; p.live = null; (S.chats?.[p.id]?.m || []).forEach((m) => addChat(p.id, m)); }

export const DEV = Object.fromEntries(Object.entries(BENCH).map(([k, d]) => [k, d.called || k]));
/* what still has to be found, so the easiest setting can point at it */
export const want = { ids: new Set() };
export const isBagged = (id) => S.bag.includes(ITEMS[id]?.id2 || id);
export function bag(id) {
  const it = ITEMS[id]; if (!it) return false;
  const real = it.id2 || id;
  if (S.bag.includes(real)) { S.bag = S.bag.filter((x) => x !== real); save(); emit('bag', real); return false; }
  S.bag.push(real); save(); emit('bag', real); return true;
}
export const nameOf = (k) => PEOPLE[k] || '';
/* a piece of string: three strokes over each other, a shadow, a dark edge and the string itself */
export const string = (box, ...d) => `<svg class="tie" viewBox="${box}">${['s', 'u', 'o'].map((c) => d.map((p) => `<path class="${c}" d="${p}"${c === 's' ? ' transform="translate(1.500 2.500)"' : ''}/>`).join('')).join('')}</svg>`;

/* what the owner wrote to remember a code by. With lots of help it is there from the start, with some it comes after one wrong try, and with none it never does. css/phones.css does the showing */
export function clue(t) { if (!t) return null; const e = h('p.clue', { 'aria-live': 'polite' }, h('span', null, 'Hint: '), t); e.miss = () => e.classList.add('due'); return e; }
function helped() { if (globalThis.document?.body) document.body.dataset.help = OPT.help; } helped();
