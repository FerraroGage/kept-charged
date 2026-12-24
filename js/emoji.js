// Emoji are pictures here, because every kind of phone draws its own. a: the Vela, g: Androids, b: Androids in 2014.
import { h } from './state.js';
const ONE = /[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u2B50]/u, ALL = /([\u{1F300}-\u{1FAFF}\u2600-\u27BF\u2B50])\uFE0F?/gu;
const src = (c, set) => `img/emoji/${set}/${c.codePointAt(0).toString(16)}.webp`;
export const emo = (c, set) => h('img.emo', { src: src(c, set), alt: c, draggable: 'false', onerror: (e) => e.target.replaceWith(c) });
function swap(n, set) { const t = n.nodeValue, out = []; let i = 0; for (const m of t.matchAll(ALL)) { out.push(t.slice(i, m.index), emo(m[1], set)); i = m.index + m[0].length; } if (out.length) { out.push(t.slice(i)); n.replaceWith(...out.filter((x) => x !== '')); } }
function walk(n, set) { if (n.nodeType === 3) return ONE.test(n.nodeValue) && !n.parentElement?.closest('.cd1') && swap(n, set); if (n.nodeType !== 1 || !ONE.test(n.textContent)) return; const w = document.createTreeWalker(n, 4), L = []; while (w.nextNode()) L.push(w.currentNode); L.forEach((x) => walk(x, set)); }
/* everything that shows up on this phone from now on */
export function emojify(root, set) { walk(root, set); new MutationObserver((L) => { for (const m of L) for (const n of m.addedNodes) walk(n, set); }).observe(root, { childList: true, subtree: true }); }
export const plain = (t) => String(t ?? '').replace(ALL, '').replace(/ {2,}/g, ' ').trim();
