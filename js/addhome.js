// "Put it on your home screen." Asked once, after the warm-up, with the steps for the phone and the browser it is being played in.
import { APP, h, OPT, saveOpt } from './state.js';
import * as snd from './sound.js';
const UA = navigator.userAgent, D = document, mq = (q) => matchMedia(q).matches;
export const installed = () => APP || mq('(display-mode: fullscreen)') && !D.fullscreenElement || mq('(display-mode: standalone)') || !!navigator.standalone;
/* Chrome, Edge and Samsung can do it with one button, if they say so in time. This has to listen from the start */
let ask = window.__inst || null; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; }); addEventListener('appinstalled', () => { ask = null; OPT.added = 1; saveOpt(); });

const svg = (d, vb = '0 0 24 24') => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const PIC = { share: svg('<path d="M8 10H4V26H20V10H16M12 18V2M7 7L12 2L17 7"/>', '0 0 24 28'), plus: svg('<rect x="2" y="2" width="20" height="20" rx="5"/><path d="M12 7V17M7 12H17"/>'), dots: svg('<path d="M12 5v.01M12 12v.01M12 19v.01" stroke-width="4"/>'), lines: svg('<path d="M4 6H20M4 12H20M4 18H20"/>'), down: svg('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 7V13M9 10.500L12 13.500L15 10.500M8 21H16"/>') };
const pic = (k) => h('i.fsi', { html: PIC[k] });

/* which phone, and which browser on it. An iPad says it is a Mac, but no Mac has a touch screen */
export function device() {
  const ipad = /iPad/.test(UA) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1, ios = ipad || /iPhone|iPod/.test(UA), android = /Android/.test(UA);
  const inside = /FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly|Discord|Line\/|GSA\/|; wv\)/.test(UA);
  if (ios) return { os: 'ios', name: ipad ? 'iPad' : 'iPhone', br: inside ? 'inside' : /CriOS/.test(UA) ? 'chrome' : /FxiOS/.test(UA) ? 'firefox' : /EdgiOS/.test(UA) ? 'edge' : 'safari' };
  if (android) return { os: 'android', name: 'phone', br: inside ? 'inside' : /SamsungBrowser/.test(UA) ? 'samsung' : /Firefox/.test(UA) ? 'firefox' : /EdgA/.test(UA) ? 'edge' : /OPR/.test(UA) ? 'opera' : 'chrome' };
  const mac = /Mac/.test(navigator.platform); return { os: 'desk', name: mac ? 'Mac' : 'computer', br: /Edg\//.test(UA) ? 'edge' : /Firefox/.test(UA) ? 'firefox' : /Chrome/.test(UA) ? 'chrome' : mac ? 'safari' : 'other' };
}
export function steps(d = device()) {
  const li = (...x) => h('li', null, ...x), small = (t) => h('small', null, t);
  if (d.br === 'inside') return [li('tap ', pic(d.os === 'ios' ? 'share' : 'dots'), ' and open this page in ', d.os === 'ios' ? 'Safari' : 'Chrome', small('this app\u2019s own browser can\u2019t do it'))];
  if (d.os === 'ios') return [
    d.br === 'safari' ? li('tap ', pic('share'), ' Share', small(d.name === 'iPad' ? 'at the top of the screen' : 'at the bottom. No Share button? Tap \u2022\u2022\u2022 first')) : li('tap ', pic('share'), ' Share', small(d.br === 'chrome' ? 'at the end of the address bar' : 'in the menu')),
    li('scroll down and tap ', pic('plus'), ' Add to Home Screen'), li('tap Add')];
  if (d.os === 'android') return {
    samsung: [li('tap ', pic('lines'), ' in the bottom corner'), li('tap ', pic('plus'), ' Add page to'), li('tap Home screen')],
    firefox: [li('tap ', pic('dots'), ' in the corner'), li('tap Add app to Home screen', small('it may just say Install'))],
    edge: [li('tap ', pic('lines'), ' at the bottom'), li('tap Add to phone')], opera: [li('tap ', pic('dots'), ' in the corner'), li('tap Add to, then Home screen')],
  }[d.br] || [li('tap ', pic('dots'), ' in the top corner'), li('tap Add to Home screen'), li('tap Install')];
  return { edge: [li('click \u2022\u2022\u2022, then Apps'), li('click Install this site as an app')], chrome: [li('click ', pic('down'), ' at the end of the address bar'), li('click Install')], safari: [li('open the File menu'), li('click Add to Dock')] }[d.br] || null;
}
export const canAdd = () => !installed() && !!(ask || steps());
/* the note itself */
export function addNote(stage) {
  const d = device(), list = steps(d); if (!list && !ask || stage.querySelector('.options')) return false; const off = () => { card.classList.add('off'); setTimeout(() => card.remove(), 230); };
  const where = d.os === 'desk' ? (d.br === 'safari' ? 'your Dock' : `your ${d.name}`) : 'your home screen', one = !!ask;
  const go = async () => { const a = ask; ask = null; off(); try { a.prompt(); const r = await a.userChoice; if (r.outcome === 'accepted') { OPT.added = 1; saveOpt(); } } catch {} };
  const card = h('div.options.full.addh', { role: 'dialog', 'aria-label': `Add the game to ${where}` }, h('div.sticky', null, h('h2', null, 'keep it handy?'),
    h('p', null, `put Unlocked on ${where}. It opens like an app, with nothing else on the screen.`), !one && h('ol.fsl', null, list), !one && d.os === 'ios' && d.br !== 'inside' && h('p.fsn', null, 'it starts a new save there, so do it now, before you get far.'),
    h('div.two', null, h('button.pen', { onclick: () => { snd.click(.8); off(); } }, one ? 'not now' : 'no thanks'), h('button.pen.ok', { onclick: () => { snd.click(1.1); one ? go() : off(); } }, one ? 'add it' : 'ok'))));
  stage.append(card); snd.put?.(); return true;
}
/* once, and only when nothing else is going on */
export function offerAdd(stage, calm) {
  if (OPT.askadd || OPT.added || !canAdd()) return; let n = 0;
  const iv = setInterval(() => { if (++n > 240) return clearInterval(iv); if (OPT.askadd) return clearInterval(iv); if (!calm() || document.hidden) return; clearInterval(iv); if (addNote(stage)) { OPT.askadd = 1; saveOpt(); } }, 1000 * (window.__fast || 1));
}
