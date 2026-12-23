// Keeps the player in the game: no swiping back, no pull to refresh, no turning, no screen going dark.
// A website can not stop the swipe up that leaves the app. The phone keeps that one for itself.
const touch = matchMedia('(pointer: coarse)').matches;
let wl = null, on = false;
const awake = async () => { try { if (on && document.visibilityState === 'visible') wl = await navigator.wakeLock?.request('screen'); } catch {} };
document.addEventListener('visibilitychange', awake);

/* call from a tap, or the browser says no */
export function holdScreen(onBack) {
  if (on) return; on = true; awake(); if (!touch) return;
  const el = document.documentElement, standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;
  const turn = () => screen.orientation?.lock?.('portrait').catch(() => {});
  if (!standalone && el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).then(turn).catch(() => {}); else turn();
  /* the back gesture and the back button land here instead of leaving, and work as the phone's own back */
  try { history.pushState({ hold: 1 }, ''); addEventListener('popstate', () => { history.pushState({ hold: 1 }, ''); onBack?.(); }); } catch {}
}

/* iPhones start "go back" from the very edge of the glass. Buttons and sliders there still work. */
document.addEventListener('touchstart', (e) => { const t = e.touches[0]; if (e.touches.length > 1 || !t || t.target.closest?.('button,input,select,a')) return; if (t.clientX < 22 || t.clientX > innerWidth - 22) e.preventDefault(); }, { passive: false });
/* nothing outside a scrolling list may drag the page */
document.addEventListener('touchmove', (e) => { let n = e.target; for (; n && n !== document.body; n = n.parentElement) { if (n.type === 'range') return; if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return; } if (e.cancelable) e.preventDefault(); }, { passive: false });
document.addEventListener('gesturestart', (e) => e.preventDefault());
