// Keeps the player in the game: no swiping back, no pull to refresh, no turning, no screen going dark.
// A website can not stop the swipe up that leaves the app. The phone keeps that one for itself.
import { APP, h } from './state.js';
const touch = matchMedia('(pointer: coarse)').matches;
let wl = null, on = false;
const awake = async () => { try { if (on && document.visibilityState === 'visible') wl = await navigator.wakeLock?.request('screen'); } catch {} };
document.addEventListener('visibilitychange', awake);

/* ---- full screen: ask when the game is not in it. "Not now" is remembered until the tab is closed ---- */
const D = document, E = D.documentElement, alone = () => APP || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;
/* iPads call themselves Macs. Older ones only know the names that start with webkit */
const apple = /iPhone|iPod|iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1), now1 = () => D.fullscreenElement || D.webkitFullscreenElement;
/* on Android nothing else is drawn beside the camera in full screen, so the phones in the game can use that strip. Apple keeps its own clock there */
const strip = () => E.classList.toggle('fullon', !apple && (APP || !!now1() || matchMedia('(display-mode: fullscreen)').matches)); strip(); for (const t of ['fullscreenchange', 'webkitfullscreenchange', 'resize']) addEventListener(t, strip, true);
export const canFull = () => !APP && !!(D.fullscreenEnabled || D.webkitFullscreenEnabled);
/* no website can fill the screen of an iPhone. A game on the Home Screen can */
const byHand = () => apple && !canFull() && !alone(); export const offerFull = () => canFull();
let no = false, yes = false, card = null, host = null; try { no = !!sessionStorage.getItem('kc-nofull'); yes = !!sessionStorage.getItem('kc-full'); } catch {}
let since = 0; const ask = () => { since = performance.now(); try { return Promise.resolve(E.requestFullscreen ? E.requestFullscreen({ navigationUI: 'hide' }) : E.webkitRequestFullscreen?.()); } catch (e) { return Promise.reject(e); } };
const full = () => ask().then(() => { screen.orientation?.lock?.('portrait')?.catch(() => {}); navigator.keyboard?.lock?.(['Escape']).catch(() => {}); }).catch(() => {});
const never = () => { no = true; try { sessionStorage.setItem('kc-nofull', '1'); } catch {} };
export const toggleFull = (stage) => { if (byHand()) { host = stage || host; return note(); } if (now1()) { never(); (D.exitFullscreen || D.webkitExitFullscreen).call(D); } else { no = false; full(); } };
/* Safari only says yes in the same moment as the tap, so on an iPad it is asked before the drawer has even moved */
export const tapFull = () => { if (apple && canFull() && !no && !alone() && !now1()) full(); };
const SHARE = '<svg viewBox="0 0 24 28" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M8 10 H4 V26 H20 V10 H16 M12 18 V2 M7 7 L12 2 L17 7"/></svg>', PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M12 7 V17 M7 12 H17"/></svg>';
function note() {
  if (card || !host) return; const shut = () => { card?.remove(); card = null; }, hand = byHand(), pic = (s) => h('i.fsi', { html: s });
  card = h('div.options.full', { role: 'dialog', 'aria-label': 'Play full screen' }, h('div.sticky', null, h('h2', null, 'full screen?'), hand ? [h('p', null, 'iPhones only do this from the Home Screen:'), h('ol.fsl', null, h('li', null, 'tap ', pic(SHARE), ' Share', h('small', null, 'no Share button? tap \u2022\u2022\u2022 first')), h('li', null, 'tap ', pic(PLUS), ' Add to Home Screen'), h('li', null, 'open the game from there')), h('p.fsn', null, 'it keeps its own save, so do it before you start.')] : h('p', null, 'it\u2019s better with nothing else on the screen.'),
    h('div.two', null, h('button.pen', { onclick: () => { never(); shut(); } }, hand ? 'just play here' : 'not now'), !hand && h('button.pen.ok', { onclick: () => { full(); shut(); } }, 'yes'))));
  host.append(card);
}
export function askFull(stage) { host = stage || host; if (yes && stage) return; /* already said yes once: the next tap that starts something does it */ if (no || card || alone() || now1() || !offerFull()) return; note(); }
for (const t of ['fullscreenchange', 'webkitfullscreenchange']) D.addEventListener(t, () => { if (now1()) { try { sessionStorage.setItem('kc-full', '1'); } catch {} card?.remove(); card = null; } else setTimeout(() => { if (!D.hidden) askFull(); }, 500); });

/* resolves when the screen has stopped changing size, or at once if nobody asked for that */
export const settled = () => new Promise((ok) => { if (!since || performance.now() - since > 1200) return ok(); let t = 0, end = setTimeout(done, 1100); const quiet = () => { clearTimeout(t); t = setTimeout(done, 170); }; function done() { since = 0; clearTimeout(t); clearTimeout(end); removeEventListener('resize', quiet); for (const e of ['fullscreenchange', 'fullscreenerror', 'webkitfullscreenchange']) D.removeEventListener(e, quiet); requestAnimationFrame(() => ok()); }
  addEventListener('resize', quiet); for (const e of ['fullscreenchange', 'fullscreenerror', 'webkitfullscreenchange']) D.addEventListener(e, quiet); if (now1()) quiet(); });
/* call from a tap, or the browser says no */
export function holdScreen(onBack) {
  if (on) return; on = true; awake(); if (!touch) return;
  const standalone = alone();
  const turn = () => screen.orientation?.lock?.('portrait')?.catch(() => {});
  if (!standalone && !no && !now1() && canFull()) ask().then(turn).catch(() => {}); else turn();
  /* the back gesture and the back button land here instead of leaving, and work as the phone's own back */
  try { history.pushState({ hold: 1 }, ''); addEventListener('popstate', () => { history.pushState({ hold: 1 }, ''); onBack?.(); }); } catch {}
}

/* iPhones start "go back" from the very edge of the glass. Buttons and sliders there still work. */
document.addEventListener('touchstart', (e) => { const t = e.touches[0]; if (e.touches.length > 1 || !t || t.target.closest?.('button,input,select,a')) return; if (t.clientX < 22 || t.clientX > innerWidth - 22) e.preventDefault(); }, { passive: false });
/* two fingers must never zoom the page itself, not even a little: it pushes the clock and the edges off the glass. Photos do their own zooming */
const VP = document.querySelector('meta[name=viewport]'), vv = window.visualViewport, VP0 = VP?.content; let flat = 0;
/* some phones zoom anyway, if that is switched on in their settings. Then it is put straight back when the fingers are up */
const unzoom = () => { if (!vv || !VP || vv.scale < 1.005 || flat) return; flat = 1; const was = VP0; VP.content = was.replace('width=device-width', `width=${innerWidth + 1}`) + ', maximum-scale=1'; setTimeout(() => { VP.content = was + ', maximum-scale=1'; scrollTo(0, 0); setTimeout(() => { flat = 0; }, 400); }, 100); };
let zt = 0; vv?.addEventListener('resize', () => { clearTimeout(zt); zt = setTimeout(unzoom, 180); }); document.addEventListener('touchend', (e) => { if (!e.touches.length) setTimeout(unzoom, 80); }, { passive: true });
/* nothing outside a scrolling list may drag the page */
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) { if (e.cancelable) e.preventDefault(); return; } let n = e.target; for (; n && n !== document.body; n = n.parentElement) { if (n.type === 'range') return; if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return; } if (e.cancelable) e.preventDefault(); }, { passive: false });
document.addEventListener('gesturestart', (e) => e.preventDefault());
