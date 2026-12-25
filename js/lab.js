// The door to the test menu. The menu is in lab.bin, and that file is scrambled: without the code there is nothing in it to read.
// Testing has its own save, so trying things out never touches a real game. tools/lab.mjs packs and opens the file.
import { h, LAB } from './state.js';
import * as snd from './sound.js';
export const LAB1 = !!LAB;
const base = new URL('../', import.meta.url).href, KEY = 'kc-lab-key', b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))), raw = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
const keep = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} }, sess = (v) => { try { v ? sessionStorage.setItem('kc-lab', '1') : sessionStorage.removeItem('kc-lab'); } catch {} };
export const tidy = (t) => t.toLowerCase().replace(/[^a-z0-9]/g, '');
const file = async () => new Uint8Array(await (await fetch(base + 'js/lab.bin')).arrayBuffer());
/* lab.bin: 16 bytes of salt, 12 of nonce, then the menu, zipped and encrypted */
async function read(key) { const f = await file(), k = await crypto.subtle.importKey('raw', key, 'AES-GCM', false, ['decrypt']), z = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: f.slice(16, 28) }, k, f.slice(28)); return new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }
async function derive(code) { const f = await file(), k = await crypto.subtle.importKey('raw', new TextEncoder().encode(tidy(code)), 'PBKDF2', false, ['deriveBits']); return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: f.slice(0, 16), iterations: 600000 }, k, 256); }
export const enter = () => { sess(1); location.replace(location.pathname + location.hash); };
export const exit = (forget) => { sess(0); if (forget) keep(KEY, null); location.reload(); };

/* five taps on the word "credits", or ?dev at the end of the address */
let n = 0, last = 0;
export function tap(stage) { const t = Date.now(); n = t - last < 900 ? n + 1 : 1; last = t; if (n < 5) return; n = 0; if (!LAB) ask(stage); }
export async function ask(stage) {
  let k = null; try { k = localStorage.getItem(KEY); } catch {} if (k) try { await read(raw(k)); return enter(); } catch { keep(KEY, null); }
  stage.querySelectorAll('.options').forEach((x) => x.remove()); const say = h('p.warn', { role: 'status' }), box = h('input.labc', { type: 'text', autocapitalize: 'none', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'Code' });
  const go = async (e) => { e.preventDefault(); if (!tidy(box.value)) return; say.textContent = 'checking'; try { const key = await derive(box.value); await read(key); keep(KEY, b64(key)); enter(); } catch { say.textContent = 'that\u2019s not it'; box.select(); snd.bad(); } };
  const m = h('div.options', { role: 'dialog', 'aria-label': 'Code' }, h('form.sticky', { onsubmit: go }, h('h2', null, 'code?'), box, say, h('div.two', null, h('button.pen', { type: 'button', onclick: () => m.remove() }, 'never mind'), h('button.pen.ok', null, 'ok')))); stage.append(m); box.focus();
}
/* called once the game is up */
export async function wake(stage) {
  if (/[?&]dev\b/.test(location.search) && !LAB) return setTimeout(() => ask(stage), 900); if (!LAB) return;
  try { const u = URL.createObjectURL(new Blob([await read(raw(localStorage.getItem(KEY)))], { type: 'text/javascript' })); (await import(u)).default({ base, stage, exit }); URL.revokeObjectURL(u); } catch (e) { console.warn('The test menu did not open.', e); exit(1); }
}
