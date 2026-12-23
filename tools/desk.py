"""Clears everything off the desk photo and leaves the bare, worn wood. Usage: python3 tools/desk.py desk.png out.webp
The light is taken out, the holes are filled with wood from other parts of the same desk, and a soft light is put back."""
import sys, cv2, numpy as np
src = cv2.imread(sys.argv[1]).astype(np.float32); H, W = src.shape[:2]; k = W / 618.0
def P(*a): return [int(round(v * k)) for v in a]
rng = np.random.default_rng(7)
# what has to go, in 618 x 1100 units: lamp, clips, pencil, mug with its shadow, crumbs
gone = np.zeros((H, W), np.uint8)
def poly(*p): cv2.fillPoly(gone, [np.int32([P(*q) for q in p])], 255)
poly((0, 0), (150, 0), (140, 70), (112, 110), (104, 175), (56, 245), (0, 268)); poly((0, 630), (32, 640), (48, 720), (0, 830))
poly((66, 655), (92, 660), (90, 720), (30, 950), (0, 960), (0, 860)); poly((0, 850), (90, 822), (180, 812), (300, 835), (300, 960), (300, 1010), (350, 1100), (0, 1100))
poly((72, 725), (146, 735), (146, 812), (72, 812)); poly((366, 925), (426, 925), (426, 972), (366, 972))
# take the light out
free = (gone == 0).astype(np.float32); sm = lambda a, s: cv2.resize(cv2.GaussianBlur(cv2.resize(a, (W // 8, H // 8), interpolation=cv2.INTER_AREA), (0, 0), s * k / 8), (W, H), interpolation=cv2.INTER_CUBIC)
w = sm(free, 34) + 1e-3; light = np.dstack([sm(src[..., c] * free, 34) / w for c in range(3)]); flat = np.clip(src / np.maximum(light, 3), 0, 2.4); flat[gone > 0] = 1
# fill each hole: (hole x, y, w, h) <- (from x, y), mirrored or not. Soft, uneven edges
out = flat.copy(); noise = cv2.resize(rng.random((H // 40, W // 40)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) - .5
for (x, y, ww, hh), (sx, sy), fx, fy in [((0, 0, 240, 300), (190, 395), 1, 0), ((0, 600, 190, 300), (200, 330), 0, 1), ((0, 780, 230, 320), (100, 90), 1, 0), ((160, 780, 230, 320), (215, 440), 0, 1), ((340, 900, 110, 100), (240, 640), 0, 0)]:
    x, y, ww, hh, sx, sy = P(x, y, ww, hh, sx, sy); hh = min(hh, H - y); d = flat[sy:sy + hh, sx:sx + ww].copy(); m0 = gone[sy:sy + hh, sx:sx + ww]
    if m0.any(): print('donor touches an object', x / k, y / k, float((m0 > 0).mean()))
    if fx: d = d[:, ::-1]
    if fy: d = d[::-1]
    m = np.zeros((H, W), np.uint8); m[y:y + hh, x:x + ww] = gone[y:y + hh, x:x + ww]
    m = cv2.dilate(m, np.ones((3, 3), np.uint8), iterations=int(5 * k)); soft = 16 if y == 0 else 6; m = cv2.dilate(m, np.ones((3, 3), np.uint8), iterations=int((soft - 5) * k)); e = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), soft * k)
    e = np.clip((e - .5 + noise * .35) * 2.2 + .55, 0, 1); e = np.maximum(e, (cv2.dilate(gone, np.ones((3, 3), np.uint8), iterations=2) > 0) * 1.0 * (m > 0))
    lim = np.zeros((H, W), np.float32); q = int(16 * k); lim[(0 if y == 0 else y + q):(H if y + hh >= H else y + hh - q), (0 if x == 0 else x + q):x + ww - q] = 1; lim = np.clip((cv2.GaussianBlur(lim, (0, 0), 9 * k) - .5) * (1.6 + noise) + .5, 0, 1); e = (e * lim)[y:y + hh, x:x + ww, None]
    out[y:y + hh, x:x + ww] = out[y:y + hh, x:x + ww] * (1 - e) + d * e
# the corners were almost black, so lifting them lifts the noise too. Smooth those along the grain and take the odd colours out
dark = np.clip(1.25 - light.max(2) / 46, 0, 1); dark = cv2.GaussianBlur(dark, (0, 0), 12 * k)[..., None]
calm = cv2.blur(cv2.GaussianBlur(out, (0, 0), .9 * k), (int(9 * k) | 1, 1)); calm = calm.mean(2, keepdims=True) * .85 + calm * .15
out = out * (1 - dark) + calm * dark
# the light comes from off the top left. Nothing in the picture casts it
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); xx /= W; yy /= H
glow = np.exp(-(((xx - .36) / .62) ** 2 + ((yy - .36) / .48) ** 2)); lum = .13 + 1.02 * glow
tone = np.dstack([37 + 0 * xx, 72 + 0 * xx, 124 + 0 * xx]) * lum[..., None] * 1.12
out = 1 + (out - 1) * 1.12; img = np.clip(out * tone, 0, 255); img = np.clip((img / 255) ** .97 * 255, 0, 255).astype(np.uint8)
from PIL import Image
Image.fromarray(img[..., ::-1]).resize((1512, 2688), Image.LANCZOS).save(sys.argv[2], quality=76, method=6)
