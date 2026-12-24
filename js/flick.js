// Pop-ups you can flick away. A tap opens them. Swipe up, left or right and they are gone.
//   flick(el, { tap, gone })  gone runs after a swipe has thrown it off the screen
export function flick(el, { tap, gone }) {
  let p = null, x = 0, y = 0, t = 0, moved = 0; const put = (a, b, o = 1) => { el.style.translate = `${a}px ${b}px`; el.style.opacity = o; };
  el.classList.add('flick'); el.addEventListener('dragstart', (e) => e.preventDefault());
  el.addEventListener('pointerdown', (e) => { if (p !== null) return; p = e.pointerId; x = e.clientX; y = e.clientY; t = performance.now(); moved = 0; el.held = 1; try { el.setPointerCapture(p); } catch {} e.stopPropagation(); });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== p) return; let a = e.clientX - x, b = e.clientY - y; if (!moved) { if (Math.hypot(a, b) < 9) return; moved = Math.abs(a) > Math.abs(b) ? 'x' : 'y'; el.style.animation = 'none'; el.style.transition = 'none'; }
    if (moved === 'x') put(a, 0, Math.max(.25, 1 - Math.abs(a) / 340)); else put(0, b < 0 ? b : Math.sqrt(b) * 2, b < 0 ? Math.max(.25, 1 + b / 150) : 1);
  });
  const end = (e) => {
    if (e.pointerId !== p) return; p = null; el.held = 0; if (!moved) return; const a = e.clientX - x, b = e.clientY - y, ms = Math.max(1, performance.now() - t), d = moved === 'x' ? Math.abs(a) : -b, fast = d / ms > .45 && d > 18;
    el.style.transition = 'translate .2s ease-out, opacity .2s'; if (e.type !== 'pointercancel' && (d > (moved === 'x' ? 80 : 34) || fast)) { el.style.pointerEvents = 'none'; moved === 'x' ? put(Math.sign(a) * innerWidth, 0, 0) : put(0, -220, 0); setTimeout(() => { el.remove(); gone?.(); }, 190); } else put(0, 0);
  };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  el.addEventListener('click', (e) => { if (moved) { moved = 0; e.preventDefault(); return; } tap?.(e); }); return el;
}
