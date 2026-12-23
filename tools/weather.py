"""Dirt, uneven light and film grain on the rendered cabinet."""
import cv2, numpy as np
r = np.random.default_rng(5)
def low(h, w, s): return cv2.resize(r.normal(0, 1, (h // s + 2, w // s + 2)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
for n, lightx in (("drawer", .42), ("drawer2", .42)):
    im = cv2.imread(f"/tmp/{n}.png", -1).astype(np.float32); a = im[..., 3:] ; f = im[..., :3]; h, w = f.shape[:2]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    f = 255 * (f / 255) ** 1.35
    d = np.hypot((xx / w - lightx) * 1.0, (yy / w - .30) * .9); f *= (1.12 * np.exp(-(d / .62) ** 2) + .20)[..., None]
    m = low(h, w, 150) * .045 + low(h, w, 40) * .024 + low(h, w, 9) * .02 + low(h, w, 2) * .018; f *= (1 + m)[..., None]
    streak = cv2.GaussianBlur(cv2.resize(r.normal(0, 1, (1, w // 5)).astype(np.float32), (w, h)), (0, 0), 2); f *= (1 - .06 * np.clip(streak - .4, 0, 2) * (yy / h))[..., None]
    edge = np.minimum.reduce([xx, w - xx, yy, h - yy]) + low(h, w, 14) * 9; rust = np.clip(1 - (edge - 8) / 16, 0, 1) * np.clip(low(h, w, 24) * .9 - .15, 0, 1); f = f * (1 - rust[..., None] * .75) + rust[..., None] * .75 * np.array([26, 42, 74])
    f *= np.array([.92, 1.0, 1.06]); f += r.normal(0, 3.2, (h, w, 1))
    cv2.imwrite(f"../img/bodies/{n}.webp", np.dstack([f.clip(0, 255), a]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 84])
