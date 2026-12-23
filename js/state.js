// Saved progress, the item registry, and small helpers everything uses.
import { MT, JO, CB, WH, PEOPLE as PEOPLE0 } from './case.js';
import { loadPhones, loadCase, listCases } from './packs.js';

/* Every phone model, from phones/, and the case folder being played, if it is not the built-in one. */
export const PHONES = await loadPhones();
export const CASES = await listCases();
const wanted = (location.hash.match(/^#case-([a-z0-9-]+)$/) || [])[1];
export const PACK = wanted ? await loadCase(wanted, PHONES) : null;
export const PEOPLE = PACK?.people || PEOPLE0;
/* which phones are on the bench: an id, the model it is, and what is on it */
export const BENCH = PACK && !PACK.broken ? Object.fromEntries(PACK.phones.map((p) => [p.id, p])) : { mt: { ...MT, model: 'pico', wall: 'mt_wall' }, jo: { ...JO, model: 'kestrel', wall: 'jo_stage' }, cb: { ...CB, model: 'orrin', wall: 'home_shop' }, wh: { ...WH, model: 'vela', wall: 'home_hall' } };
export const photo = (n) => (PACK ? `cases/${PACK.id}/${n}` : `img/photos/${n}.webp`);
export const FLIP = Object.keys(BENCH).find((k) => PHONES[BENCH[k].model]?.skin === 'kestrel');

const KEY = PACK ? `kept-charged-case-${PACK.id}` : 'kept-charged-2';
const fresh = () => ({ started: 0, stage: PACK ? 'pack' : 'first', t: 0, beat: 0, open: {}, bag: PACK ? [...(PACK.given || [])] : ['mt.gina.3'], solved: {}, form: PACK ? {} : { t0: 'mt.gina.3' }, flags: {}, live: [], airplane: 0, wrong: 0, log: [], alarms: { a1: 1, a2: 1 }, ended: '' });
const load = (k, d) => { try { return Object.assign(d, JSON.parse(localStorage.getItem(k) || '{}')); } catch { return d; } };
export let S = load(KEY, fresh());
export const OPT = load('kept-charged-opt', { sound: 0.8, captions: 1, buzz: 1, calm: 0 });
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
export const saveOpt = () => { try { localStorage.setItem('kept-charged-opt', JSON.stringify(OPT)); } catch {} };
export const wipe = () => { try { localStorage.removeItem(KEY); } catch {} location.reload(); };

/* tiny event bus */
const subs = {};
export const on = (e, f) => { (subs[e] ||= []).push(f); };
export const emit = (e, x) => { (subs[e] || []).forEach((f) => f(x)); };

/* dom */
export function h(tag, attrs, ...kids) {
  const [t, ...cls] = tag.split('.');
  const el = document.createElement(t || 'div');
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
/* the lab clock starts at 10:52 pm on Tuesday, November 17, 2026 */
export function now() {
  const n = 22 * 60 + 52 + Math.floor(S.t); const H = Math.floor(n / 60) % 24; const M = n % 60; const late = n >= 1440;
  return { time: `${H % 12 || 12}:${String(M).padStart(2, '0')}`, ap: H < 12 ? 'AM' : 'PM', wd: late ? 'Wednesday' : 'Tuesday', d: late ? 18 : 17, iso: `2026-11-${late ? 18 : 17}T${String(H).padStart(2, '0')}:${String(M).padStart(2, '0')}` };
}

/* every thing that can be bagged, by id */
export const ITEMS = {};
const add = (o) => { ITEMS[o.id] = o; return o; };
const msg = (dev, id, [t, from, text, x = {}], owner, to) => add({ id, dev, kind: x.img ? 'photo' : 'text', img: x.img, when: t, text, author: from === 'me' ? owner : from, to, forged: x.forged, tic: x.tic });
const flipItems = (k, J, owner) => {
  (J.inbox || []).forEach((m, i) => msg(k, `${k}.in.${i}`, m));
  (J.sent || []).forEach(([t, to, text, x], i) => msg(k, `${k}.out.${i}`, [t, 'me', text, x], owner, to));
  (J.drafts || []).forEach((m, i) => { const o = msg(k, `${k}.dr.${i}`, m); o.draft = 1; o.author = ''; });
  (J.pics || []).forEach(([img, t, name]) => add({ id: `p.${img}`, dev: k, kind: 'photo', img, when: t, text: name }));
  (J.notes || []).forEach(([id, t, name]) => add({ id, dev: k, kind: 'sound', when: t, text: name }));
  (J.cal || []).forEach(([t, text], i) => add({ id: `${k}.cal.${i}`, dev: k, kind: 'note', when: t + 'T00:00', text }));
};
const slabItems = (dev, D, owner) => {
  (D.threads || []).forEach((th) => th.msgs.forEach((m, i) => { const o = msg(dev, `${dev}.${th.id}.${i}`, m, owner, th.name); if (o.img) o.id2 = `p.${o.img}`; }));
  (D.photos || []).concat(D.deleted || []).forEach(([img, t, place]) => add({ id: `p.${img}`, dev, kind: 'photo', img, when: t, text: place }));
  (D.notes || []).forEach(([id, t, title, body]) => add({ id, dev, kind: 'note', when: t, text: title, body }));
  (D.memos || []).forEach(([id, t, name]) => add({ id, dev, kind: 'sound', when: t, text: name }));
  (D.mail || []).forEach(([id, t, from, subj, body, x = {}]) => add({ id, dev, kind: 'mail', when: t, author: from, text: subj, body, tic: x.tic }));
};
const OWNER = { mt: 'marcus', jo: 'jo', cb: 'curtis', wh: 'wren' };
for (const k in BENCH) (k === FLIP ? flipItems : slabItems)(k, BENCH[k], BENCH[k].owner_id || OWNER[k]);
/* photos that only turn up inside a message still need a home */
Object.values(ITEMS).forEach((i) => { if (i.id2 && !ITEMS[i.id2]) add({ ...i, id: i.id2, id2: null }); });
if (!PACK) WH.wifi.forEach(([n, d], i) => add({ id: `wh.wifi.${i}`, dev: 'wh', kind: 'note', when: '2026-11-09T07:02', text: `Wi-Fi: ${n}. ${d}` }));
/* messages that arrive tonight are saved whole and registered on load */
export const addLive = (m) => add({ id: m.id, dev: 'wh', kind: m.img ? 'photo' : 'text', img: m.img, when: m.t, text: m.text || '', author: m.me ? 'you' : 'pryce', live: 1, tic: /untill|\d\.\d/.test(m.text || '') });
S.live.forEach(addLive);

export const DEV = PACK && !PACK.broken ? Object.fromEntries(PACK.phones.map((p) => [p.id, p.called])) : { mt: 'blue phone', jo: 'red flip phone', cb: 'taped phone', wh: 'orange phone' };
export const isBagged = (id) => S.bag.includes(ITEMS[id]?.id2 || id);
export function bag(id) {
  const it = ITEMS[id]; if (!it) return false;
  const real = it.id2 || id;
  if (S.bag.includes(real)) { S.bag = S.bag.filter((x) => x !== real); save(); emit('bag', real); return false; }
  S.bag.push(real); save(); emit('bag', real); return true;
}
export const nameOf = (k) => PEOPLE[k] || '';
