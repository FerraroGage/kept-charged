// Batteries. A phone runs down while it is in your hand and fills up again while it is not: every phone in a folder is on a charger.
// How fast depends on how much help you asked for: a whole charge takes 2:30 with a lot, 2:50 with some and 3:15 with none, and a battery
// goes a little quicker in your hand the less help you have. A phone that dies in your hand is plugged in for you, and wakes up after a few seconds.
import { S, OPT, h, save, on, emit, BENCH, PHONES } from './state.js';
import * as snd from './sound.js';

/* how many seconds a full battery lasts in your hand, by the kind of phone. The wall panel has no battery */
const LIFE = { kestrel: 640, orrin: 340, pico: 400, vela: 470, finch: 520 }, FULL = [195, 170, 150], DRAIN = [1.2, 1.1, 1], WAKE = 9;
const hard = () => Math.max(0, Math.min(2, OPT.help ?? 2));
const skin = (k) => PHONES[BENCH[k]?.model]?.skin, life = (k) => PHONES[BENCH[k].model].battery || LIFE[skin(k)];
export const has = (k) => k !== 'me' && !!BENCH[k] && !!life(k);
const cell = (k) => ((S.batt ||= {})[k] ||= { v: Math.max(84, BENCH[k].device?.batt || 0), low: 0 });
/* your own phone shows the real battery of the phone in your hand, where the browser will say. Where it will not, it goes down while you
   are on it and up again when you put it away, and it never dies on you */
let real = 0, meUp = false; const FLOOR = 11; on('mine', (x) => { meUp = !!x; });
try { navigator.getBattery?.().then((b) => { const go = () => { real = b.level > 0 ? b.level * 100 : 0; emit('power', 'me'); }; go(); b.addEventListener('levelchange', go); }).catch(() => {}); } catch {}
const mineNow = () => ((S.batt ||= {}).me ||= { v: BENCH.me?.device?.batt ?? 71, low: 0 });
function mineTick(dt) { if (real) return; const c = mineNow(), was = Math.floor(c.v); c.v = meUp ? Math.max(FLOOR, c.v - dt * 100 / 560 * DRAIN[hard()]) : Math.min(100, c.v + dt * 100 / FULL[hard()]); if (Math.floor(c.v) !== was) emit('power', 'me'); }
export const level = (k) => (has(k) ? Math.max(cell(k).v > 0 ? 1 : 0, Math.floor(cell(k).v)) : Math.max(1, Math.round(k !== 'me' ? BENCH[k]?.device?.batt ?? 71 : real || Math.floor(mineNow().v))));
export const dead = (k) => has(k) && !!cell(k).dead;
let held = '', last = 0, load = 1, seen = {};
export const charging = (k) => has(k) && (held !== k || dead(k)) && cell(k).v < 100;
/* what is on the screen decides how fast it goes: a game or a video costs more than reading */
export const using = (n) => { load = n; };
const saver = (k) => (S.tog?.[k + '.low'] ? .6 : 1) * ((S.bri || 1) < .65 ? .8 : 1) * (S.airplane && k === 'wh' ? .9 : 1) * (OPT.calm ? .5 : 1);

/* the pill beside a phone in a folder: how full it is, and whether it is filling */
export const pill = (k) => { if (!has(k)) return null; const el = h('span.pwr', { 'data-pw': k }, h('i.pwb', null, h('u')), h('b')); fill(el, k); return el; };
function fill(el, k) { const n = level(k); el.style.setProperty('--b', `${Math.max(4, n)}%`); el.classList.toggle('chg', charging(k)); el.classList.toggle('lo', n <= 20); el.lastChild.textContent = `${n}%`; }

/* busy is true while something is happening on that phone that must not be cut off */
export function tick(k, { busy = false, idle = false } = {}) {
  const n = performance.now(), dt = Math.min(3, (n - last) / 1000 || 0); last = n; held = has(k) ? k : ''; if (!S.started) return; mineTick(dt);
  for (const d in BENCH) {
    if (!has(d) || (!S.batt?.[d] && d !== held)) continue; const c = cell(d), was = level(d);
    if (d === held && !c.dead) { c.v = Math.max(busy ? 4 : 0, c.v - dt * 100 / life(d) * DRAIN[hard()] * saver(d) * (idle ? .3 : load)); warn(d, c, was); if (c.v <= 0 && !window.__fast) die(d, c); }
    else if (c.v < 100) { c.v = Math.min(100, c.v + dt * 100 / FULL[hard()]); if (c.v > 30) c.low = 0; if (c.dead && c.v >= WAKE) { c.dead = 0; emit('wake', d); } }
    if (level(d) !== was || !seen[d]) { seen[d] = 1; emit('power', d); }
  }
  document.querySelectorAll('[data-pw]').forEach((el) => fill(el, el.dataset.pw)); if (Math.random() < .1) save();
}
function warn(d, c, was) { const n = level(d); if (n === was) return; for (const [i, at] of [20, 10, 5].entries()) if (n <= at && c.low <= i) { c.low = i + 1; snd.lowbatt(); snd.hap([30, 60, 30]); emit('lowbatt', [d, at]); return; } }
function die(d, c) { c.dead = 1; c.low = 0; c.v = 0; save(); snd.died(); snd.hap([80, 40, 160]); emit('died', d); }

/* what a dead phone shows: the empty battery, then the same battery filling */
export function screen(k) {
  const el = h('div.flat', { role: 'status' }, h('div.fbat', null, h('u'), h('i', { html: '<svg viewBox="0 0 20 30"><path d="M12 1 L3 17 H9 L7 29 L17 12 H11 Z" fill="currentColor"/></svg>' })), h('p'));
  const paint = () => { if (!el.isConnected && el.was) return; el.was = 1; const n = level(k); el.style.setProperty('--b', `${Math.max(3, n)}%`); el.lastChild.textContent = n < 3 ? '' : `${n}%`; }; paint(); on('power', (d) => { if (d === k) paint(); }); return el;
}
