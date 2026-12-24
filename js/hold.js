// Keeps the player in the game: no swiping back, no pull to refresh, no turning, no screen going dark.
// A website can not stop the swipe up that leaves the app. The phone keeps that one for itself.
import { h } from './state.js';
const touch = matchMedia('(pointer: coarse)').matches;
let wl = null, on = false;
const awake = async () => { try { if (on && document.visibilityState === 'visible') wl = await navigator.wakeLock?.request('screen'); } catch {} };
document.addEventListener('visibilitychange', awake);

/* ---- full screen: ask when the game is not in it. "Not now" is remembered until the tab is closed ---- */
const alone = () => matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;
const iphone = /iPhone|iPod/.test(navigator.userAgent);
let no = false, yes = false, card = null, host = null; try { no = !!sessionStorage.getItem('kc-nofull'); yes = !!sessionStorage.getItem('kc-full'); } catch {}
export const canFull = () => !!document.fullscreenEnabled;
const full = () => document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => { screen.orientation?.lock?.('portrait').catch(() => {}); navigator.keyboard?.lock?.(['Escape']).catch(() => {}); }).catch(() => {});
const never = () => { no = true; try { sessionStorage.setItem('kc-nofull', '1'); } catch {} };
export const toggleFull = () => { if (document.fullscreenElement) { never(); document.exitFullscreen(); } else { no = false; full(); } };
export function askFull(stage) {
  host = stage || host; if (yes && stage) return; /* already said yes once: the next tap that starts something does it */ if (no || card || alone() || document.fullscreenElement || !host || !(canFull() || iphone)) return;
  const shut = () => { card?.remove(); card = null; };
  card = h('div.options.full', { role: 'dialog', 'aria-label': 'Play full screen' }, h('div.sticky', null, h('h2', null, 'full screen?'), h('p', null, iphone ? 'tap Share, then \u201cAdd to Home Screen\u201d. open it from there and nothing gets in the way.' : 'it\u2019s better with nothing else on the screen.'),
    h('div.two', null, h('button.pen', { onclick: () => { never(); shut(); } }, iphone ? 'just play' : 'not now'), !iphone && h('button.pen.ok', { onclick: () => { full(); shut(); } }, 'yes'))));
  host.append(card);
}
document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement) { try { sessionStorage.setItem('kc-full', '1'); } catch {} card?.remove(); card = null; } else setTimeout(() => { if (!document.hidden) askFull(); }, 500); });

/* call from a tap, or the browser says no */
export function holdScreen(onBack) {
  if (on) return; on = true; awake(); if (!touch) return;
  const el = document.documentElement, standalone = alone();
  const turn = () => screen.orientation?.lock?.('portrait').catch(() => {});
  if (!standalone && !no && !document.fullscreenElement && el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).then(turn).catch(() => {}); else turn();
  /* the back gesture and the back button land here instead of leaving, and work as the phone's own back */
  try { history.pushState({ hold: 1 }, ''); addEventListener('popstate', () => { history.pushState({ hold: 1 }, ''); onBack?.(); }); } catch {}
}

/* iPhones start "go back" from the very edge of the glass. Buttons and sliders there still work. */
document.addEventListener('touchstart', (e) => { const t = e.touches[0]; if (e.touches.length > 1 || !t || t.target.closest?.('button,input,select,a')) return; if (t.clientX < 22 || t.clientX > innerWidth - 22) e.preventDefault(); }, { passive: false });
/* nothing outside a scrolling list may drag the page */
document.addEventListener('touchmove', (e) => { let n = e.target; for (; n && n !== document.body; n = n.parentElement) { if (n.type === 'range') return; if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return; } if (e.cancelable) e.preventDefault(); }, { passive: false });
document.addEventListener('gesturestart', (e) => e.preventDefault());
