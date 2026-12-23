"""The front of a used case folder, and the metal fastener inside it."""
import os, cv2, numpy as np
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../img/bodies/"); r = np.random.default_rng(8)
low = lambda h, w, sy, sx=None: cv2.resize(r.normal(0, 1, (h // sy + 3, w // (sx or sy) + 3)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
h, w = 2000, 900; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
fib = np.zeros((h, w), np.float32)
for _ in range(5200):
    x, y, t, l = r.integers(0, w), r.integers(0, h), r.uniform(0, 6.3), r.integers(6, 26); cv2.line(fib, (int(x), int(y)), (int(x + np.cos(t) * l), int(y + np.sin(t) * l)), float(r.choice([-1, 1])), 1, cv2.LINE_AA)
m = 1 + .010 * low(h, w, 300) + .008 * low(h, w, 60) + .012 * low(h, w, 3) + cv2.GaussianBlur(fib, (0, 0), .6) * .055
f = np.ones((h, w, 3), np.float32) * (128, 178, 208) * m[..., None]
core, grime = np.array([196, 224, 238], np.float32), np.array([44, 66, 84], np.float32)
def mix(a, c):
    global f; a = a.clip(0, 1)[..., None]; f = f * (1 - a) + c * a
# score lines: the card is pressed so it can fold round a thick file
for x, d in ((34, 1), (52, .8), (70, .55)): l = np.exp(-((xx - x - low(h, w, 400) * .4) / 1.5) ** 2); f *= (1 - .17 * d * l)[..., None]; f *= (1 + .11 * d * np.exp(-((xx - x - 3.2) / 1.4) ** 2))[..., None]
# creases and soft bends
for _ in range(15):
    p = np.array([r.uniform(0, w), r.uniform(0, h)]); a, L = r.uniform(0, 3.14), r.uniform(60, 380); n = np.array([-np.sin(a), np.cos(a)]); u = (xx - p[0]) * np.cos(a) + (yy - p[1]) * np.sin(a); v = (xx - p[0]) * n[0] + (yy - p[1]) * n[1] + 5 * np.sin(u / 70); k = np.clip(1 - np.abs(u) / L, 0, 1) ** .7 * r.uniform(.4, 1)
    f *= (1 - .09 * k * np.exp(-(v / 1.3) ** 2) + .07 * k * np.exp(-((v - 2.4) / 1.6) ** 2) - .022 * k * np.exp(-(np.maximum(v, 0) / 26) ** 2) * (v > 0))[..., None]
# a dog-eared corner
v = (w - xx) + yy * .9 - 118; f *= (1 - .15 * np.exp(-(v / 1.6) ** 2) + .10 * np.exp(-((v - 3) / 2) ** 2) - .055 * (v < 0) * np.clip(1 + v / 130, 0, 1))[..., None]
# handled edges: dirt first, then the colour rubbed off
edge = np.minimum.reduce([w - xx, yy, h - yy, xx + 14]); n = low(h, w, 26) * .55 + low(h, w, 8) * .3
mix(np.exp(-edge / 30) * (.13 + .08 * low(h, w, 80)), grime); mix((np.exp(-edge / 3.2) * 1.1 + n * .16 - .16) * (edge < 14), core)
for _ in range(26):                                                                                  # smudges
    x, y, s = r.uniform(0, w), r.uniform(0, h) ** 1.0, r.uniform(16, 60); mix(np.exp(-(((xx - x) / s) ** 2 + ((yy - y) / (s * r.uniform(.5, 1.4))) ** 2)) * r.uniform(.02, .07), grime)
d = np.hypot(xx - 700, yy - 1130); th = np.arctan2(yy - 1130, xx - 700)                                # where somebody put a mug
mix((np.exp(-((d - 118) / 3.4) ** 2) * (.5 + low(h, w, 22) * .25) + np.exp(-((d - 112) / 9) ** 2) * .12) * np.clip(np.cos(th - 2.1) + .9, 0, 1), np.array([40, 72, 104], np.float32))
cv2.imwrite(B + "folder.webp", f.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 72])
# the fastener: a strip of tin with two bent prongs
H, W, S = 96, 480, 4; a = np.zeros((H * S, W * S), np.uint8); t = lambda *p: tuple(int(q * S) for q in p)
def bar(im, x0, x1, y0, y1): R = int((y1 - y0) / 2 * S); cv2.rectangle(im, (int(x0 * S) + R, int(y0 * S)), (int(x1 * S) - R, int(y1 * S)), 255, -1); cv2.circle(im, (int(x0 * S) + R, int((y0 + y1) / 2 * S)), R, 255, -1); cv2.circle(im, (int(x1 * S) - R, int((y0 + y1) / 2 * S)), R, 255, -1)
def metal(mask, k):
    e = cv2.distanceTransform(mask, cv2.DIST_L2, 5) / S; hgt = np.clip(e / 5, 0, 1); gx, gy = np.gradient(cv2.GaussianBlur(hgt, (0, 0), 3))[::-1]; br = cv2.resize(r.normal(0, 1, (H * S // 3, 5)).astype(np.float32), (W * S, H * S)); return (150 * k + br * 6 - (gx * .5 + gy) * 1500).clip(20, 250)
base = a.copy(); bar(base, 40, 440, 30, 66); pr = a.copy(); bar(pr, 62, 212, 38, 58); bar(pr, 268, 418, 38, 58)
c = metal(base, .92); sh = cv2.GaussianBlur(np.roll(pr, (4 * S, 2 * S), (0, 1)), (0, 0), 7).astype(np.float32) / 255; c *= 1 - sh * .5; q = metal(pr, 1.14); c = np.where(pr > 0, q, c)
al = base.astype(np.float32) / 255; ds = cv2.GaussianBlur(np.roll(base, (5 * S, 2 * S), (0, 1)), (0, 0), 14).astype(np.float32) / 255 * .5; A = al + ds * (1 - al); C = np.where(A[..., None] > 0, (c[..., None] * np.array([.93, .99, 1.0])) * (al / np.maximum(A, 1e-4))[..., None], 0)
cv2.imwrite(B + "prong.webp", cv2.resize(np.dstack([C, A * 255]).clip(0, 255).astype(np.uint8), (W, H), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 88])
