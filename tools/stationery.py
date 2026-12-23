"""Masking tape and sticky notes."""
import cv2, numpy as np, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../img/bodies/"); r = np.random.default_rng(9)
low = lambda h, w, sy, sx: cv2.resize(r.normal(0, 1, (h // sy + 2, w // sx + 2)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
# tape: crepe ridges across, torn ends, slightly see-through
h, w = 132, 400; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
f = np.ones((h, w, 3), np.float32) * (138, 186, 212); m = 1 + .035 * low(h, w, 30, 3) + .02 * low(h, w, 8, 2) + .045 * low(h, w, 40, 60); f *= m[..., None]; f *= (1 - .10 * np.exp(-(yy / 7) ** 2) - .14 * np.exp(-((h - yy) / 8) ** 2))[..., None]
def torn(): return cv2.GaussianBlur(np.interp(np.arange(h), np.arange(0, h + 9, 9), 11 + r.uniform(-8, 8, h // 9 + 2)[:len(np.arange(0, h + 9, 9))]).astype(np.float32).reshape(-1, 1), (0, 0), .8)
a = np.clip((xx - torn()) / 1.6, 0, 1) * np.clip((w - xx - torn()) / 1.6, 0, 1) * np.clip((yy - 2) / 1.4, 0, 1) * np.clip((h - 2 - yy) / 1.4, 0, 1) * 240
cv2.imwrite(OUT + "tape.webp", np.dstack([f.clip(0, 255), a]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 84])
# sticky note: gummed top lies flat, bottom edge lifts and catches light
h, w = 1000, 760; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); y = yy / h; x = xx / w
f = np.ones((h, w, 3), np.float32) * (112, 222, 246); s = 1 - .03 * np.exp(-((y - .13) / .02) ** 2) + .05 * np.clip((y - .72) / .28, 0, 1) - .14 * np.clip((y - .93) / .07, 0, 1) ** 2 - .05 * x; s += .008 * low(h, w, 120, 160) + .007 * low(h, w, 2, 2); f *= s[..., None]
cv2.imwrite(OUT + "note.webp", f.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 80])
