"""Masking tape and evidence bags. Notes and paper are in sheets.html."""
import cv2, numpy as np, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../img/bodies/"); r = np.random.default_rng(9)
low = lambda h, w, sy, sx: cv2.resize(r.normal(0, 1, (h // sy + 2, w // sx + 2)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
# tape: crepe ridges across, torn ends, slightly see-through
h, w = 132, 400; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
f = np.ones((h, w, 3), np.float32) * (138, 186, 212); m = 1 + .035 * low(h, w, 30, 3) + .02 * low(h, w, 8, 2) + .045 * low(h, w, 40, 60); f *= m[..., None]; f *= (1 - .10 * np.exp(-(yy / 7) ** 2) - .14 * np.exp(-((h - yy) / 8) ** 2))[..., None]
def torn(): return cv2.GaussianBlur(np.interp(np.arange(h), np.arange(0, h + 9, 9), 11 + r.uniform(-8, 8, h // 9 + 2)[:len(np.arange(0, h + 9, 9))]).astype(np.float32).reshape(-1, 1), (0, 0), .8)
a = np.clip((xx - torn()) / 1.6, 0, 1) * np.clip((w - xx - torn()) / 1.6, 0, 1) * np.clip((yy - 2) / 1.4, 0, 1) * np.clip((h - 2 - yy) / 1.4, 0, 1) * 240
cv2.imwrite(OUT + "tape.webp", np.dstack([f.clip(0, 255), a]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 84])
# a clear evidence bag: creases that catch the lamp, a red seal along the top, a printed label
h, w = 760, 640; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); acc = np.zeros((h, w), np.float32); dk = np.zeros((h, w), np.float32)
for _ in range(46):                                                     # each crease is a straight fold: bright on the side that faces the lamp, dark on the other
    x0, y0, t = r.uniform(-40, w + 40), r.uniform(90, h + 20), r.choice([1.15, 1.15, -.5, .35, 1.9]) + r.normal(0, .32); Ln, wd, g = r.uniform(60, 300), r.uniform(3, 17), r.uniform(.15, .85)
    d = -(xx - x0) * np.sin(t) + (yy - y0) * np.cos(t); u = ((xx - x0) * np.cos(t) + (yy - y0) * np.sin(t)) / Ln; m = np.clip(1 - np.abs(u) ** 2.2, 0, 1); k = wd * (.35 + .65 * m); acc = np.maximum(acc, g * m * np.where(d > 0, np.exp(-d / k), np.exp(d / 1.3))); dk = np.maximum(dk, g * m * np.where(d < 0, np.exp(d / k), np.exp(-d / 1.1)) * .8)
acc = cv2.GaussianBlur(acc, (0, 0), .9); film = .10 + .05 * low(h, w, 260, 200) + .05 * np.exp(-((xx - yy * .55 + 60) / 90) ** 2)
edge = np.minimum.reduce([xx, w - 1 - xx, h - 1 - yy]); weld = .30 * np.exp(-((edge - 15) / 4) ** 2) + .22 * np.exp(-(edge / 3) ** 2); L = np.clip(film + acc * .62 + weld, 0, .95); D = np.clip(dk * .22, 0, .3) * (1 - L); a = L + D; rgb = np.dstack([np.full((h, w), 246.), np.full((h, w), 250.), np.full((h, w), 252.)]) * (L / np.maximum(a, 1e-3))[..., None]
seal = 92; s = np.clip((seal - yy + 3 * np.sin(xx / 60)) / 1.5, 0, 1); red = np.float32([44, 34, 172]) * (1 + .05 * low(h, w, 30, 200))[..., None]; red = red.clip(0, 255).astype(np.uint8).copy()
for x0 in range(-60, w, 210): cv2.putText(red, "EVIDENCE", (x0, 64), cv2.FONT_HERSHEY_DUPLEX, 1.22, (232, 238, 244), 2, cv2.LINE_AA)
red = red * (1 + .35 * acc)[..., None]; rgb = rgb * (1 - s[..., None]) + red * s[..., None]; a = a * (1 - s) + .97 * s; cv2.imwrite(OUT + "bag.webp", np.dstack([rgb.clip(0, 255), a * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 84])
# where somebody put a mug down: dark at the rim where it dried last, broken, with a run off one side
n = 520; yy, xx = np.mgrid[0:n, 0:n].astype(np.float32); dx, dy = xx - 250, yy - 250; an = np.arctan2(dy, dx); wob = sum(r.uniform(.4, 1.6) * np.sin(k * an + r.uniform(0, 6)) for k in range(2, 9)); rr = np.hypot(dx, dy * 1.03) - 178 - wob * 1.6; low1 = low(n, n, 60, 60)
gap = np.clip(.75 + .55 * np.sin(an * 1 + 1.1) + .35 * np.sin(an * 3 + .4) + .25 * low1, .05, 1.15); ring = np.exp(-(rr / 2.6) ** 2) * .9 + np.exp(-((rr + 11) / 2.2) ** 2) * .55 + np.clip(1 - np.abs(rr + 5.5) / 9, 0, 1) * .33; wash = np.clip(-rr / 40, 0, 1) * np.exp(rr.clip(None, 0) / 70) * .07
a = np.clip(ring * gap + wash, 0, 1); 
for _ in range(9): q, w1, R0 = r.uniform(0, 6.3), r.uniform(190, 244), r.uniform(2, 8); d = np.hypot(xx - 250 - w1 * np.cos(q), yy - 250 - w1 * np.sin(q)); a = np.maximum(a, np.exp(-((d - R0) / 1.3) ** 2) * .6 + (d < R0) * .22)
a = cv2.GaussianBlur((a * (1 + .18 * low(n, n, 5, 5))).astype(np.float32), (0, 0), .8).clip(0, 1) * .62; cv2.imwrite(OUT + "ring.webp", np.dstack([np.full((n, n), 22.), np.full((n, n), 56.), np.full((n, n), 98.), a * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82])
