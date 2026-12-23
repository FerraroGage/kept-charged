"""Manila folders, paper, smears and the redacted scene photos."""
import os, sys, cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../img/bodies/"); r = np.random.default_rng(21)
low = lambda h, w, sy, sx=None: cv2.resize(r.normal(0, 1, (h // sy + 3, w // (sx or sy) + 3)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
q = lambda v: [cv2.IMWRITE_WEBP_QUALITY, v]
def fibres(h, w, n, a):
    m = np.zeros((h, w), np.float32)
    for _ in range(n):
        x, y = r.integers(0, w), r.integers(0, h); t = r.uniform(0, 6.3); l = r.integers(6, 26)
        cv2.line(m, (int(x), int(y)), (int(x + np.cos(t) * l), int(y + np.sin(t) * l)), float(r.choice([-1, 1])), 1, cv2.LINE_AA)
    return cv2.GaussianBlur(m, (0, 0), .6) * a
# manila
h, w = 900, 900; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
f = np.ones((h, w, 3), np.float32) * (132, 184, 214); m = 1 + .022 * low(h, w, 220) + .016 * low(h, w, 50) + .012 * low(h, w, 3) + fibres(h, w, 2600, .06); f *= m[..., None]
cv2.imwrite(B + "manila.webp", f.clip(0, 255).astype(np.uint8), q(72))
# office paper
f = np.ones((h, w, 3), np.float32) * (226, 235, 238); m = 1 + .012 * low(h, w, 260) + .008 * low(h, w, 30) + .007 * low(h, w, 2) + fibres(h, w, 700, .03); f *= m[..., None]
cv2.imwrite(B + "paper.webp", f.clip(0, 255).astype(np.uint8), q(70))
# dried smears: a dragged one and a thumb
def blood(name, h, w, mask, dens):
    a = np.clip(mask, 0, 1); edge = np.clip(a - cv2.GaussianBlur(a, (0, 0), 5), 0, 1) * 2.2; tone = np.clip(.55 + dens * .5 + edge, 0, 1.25)
    c = np.dstack([17 + 22 * (1 - tone), 23 + 32 * (1 - tone), 62 + 58 * (1 - tone)]); al = a * np.clip(.36 + .5 * tone, 0, .9)
    cv2.imwrite(B + name, np.dstack([c, al * 255]).clip(0, 255).astype(np.uint8), q(82)); return c, al
h, w = 420, 620; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
u = (xx - 90) / 470; body = np.exp(-(((yy - 210 - 34 * np.sin(u * 2.4)) / (64 * np.clip(1.25 - u, .2, 1.2))) ** 4)) * np.clip((u + .1 + low(h, w, 40) * .05) * 7, 0, 1) * np.clip(1.25 - u * 1.15, 0, 1)
streak = cv2.resize(r.uniform(0, 1, (h // 5, 7)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC); n = low(h, w, 26) * .22 + low(h, w, 7) * .13
smear = np.clip((body * (.45 + .9 * streak) + n * body - .34) * 5, 0, 1); smear = cv2.GaussianBlur(smear, (0, 0), 1.1); blood("smear.webp", h, w, smear, streak - .5)
h, w = 300, 240; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); e = ((xx - 118) / 74) ** 2 + ((yy - 150) / 104) ** 2
rr = np.hypot((xx - 120) * 1.12, (yy - 176) * .8 + 8 * np.sin(xx / 26)); ridge = .5 + .5 * np.sin(rr / 1.75 + low(h, w, 46) * 2.6 + xx / 60); th = np.clip((1.02 - e) * 5, 0, 1) * np.clip((ridge - .38) * 3.2, 0, 1) * np.clip(.5 + low(h, w, 30) * .75 - np.clip((yy - 190) / 120, 0, 1) * .5, 0, 1)
blood("thumb.webp", h, w, cv2.GaussianBlur(th, (0, 0), .8), ridge - .5)
