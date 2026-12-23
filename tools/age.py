"""Eighteen years in a drawer. Takes a clean render of a phone and gives it grime in the seams, worn keys, chips, scratches and lamp light.
python3 tools/age.py clean.webp out.webp [how much, 0-1] [keys]     the clean renders come from bodies.py"""
import sys, json, os, cv2, numpy as np
src, out = sys.argv[1:3]; K = float(sys.argv[3]) if len(sys.argv) > 3 else 1; keys = len(sys.argv) > 4; r = np.random.default_rng(12)
im = cv2.imread(src, -1).astype(np.float32); h, w = im.shape[:2]; a = im[..., 3:] / 255; f = im[..., :3]; s = w / 1040; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); B = lambda x, q: cv2.GaussianBlur(x.astype(np.float32), (0, 0), max(.3, q * s))
def low(n): return cv2.resize(r.normal(0, 1, (max(2, int(h / (n * s))) + 1, max(2, int(w / (n * s))) + 1)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
g = f.mean(2); e = np.abs(cv2.Sobel(g, cv2.CV_32F, 1, 0)) + np.abs(cv2.Sobel(g, cv2.CV_32F, 0, 1)); e = np.clip(B(e, 1.2) / 90, 0, 1); scr = g < 14
# dirt settles beside every edge, more in some places than others
dirt = np.clip(B(e, 3.2) * 1.1 + B(e, 9) * .5, 0, 1) * np.clip(.62 + .30 * low(120) + .10 * low(24), .15, 1.1) * ~scr; f = f * (1 - (dirt * .34 * K)[..., None] * np.float32([1.12, 1.0, .9]))
blot = np.clip(low(150) * .5 + low(60) * .3, -1, 1); f *= (1 + .05 * K * blot)[..., None]                               # skin oil and fading
if keys:                                                                                                                 # the numbers that were pressed most are nearly gone
    L = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "flip-layout.json"))); sx, sy = w / L["w"], h / L["h"]; use = {"2": .85, "6": .8, "5": .6, "4": .35, "3": .3, "7": .3, "8": .45, "9": .2, "1": .15, "0": .4, "send": .4, "softL": .5, "end": .3, "clr": .35}
    for k in L["keys"]:
        q = use.get(str(k["id"]), 0); 
        if not q: continue
        d = np.hypot((xx - k["x"] * sx) / (k["w"] * sx * .52), (yy - k["y"] * sy) / (k["h"] * sy * .62)); m = np.clip(1.25 - d, 0, 1) ** .8 * np.clip(.75 + .35 * low(14), 0, 1) * q * K; base = cv2.GaussianBlur(f, (0, 0), 15 * s); x0, x1, y0, y1 = [int(v) for v in ((k["x"] - k["w"] / 2) * sx, (k["x"] + k["w"] / 2) * sx, (k["y"] - k["h"] / 2) * sy, (k["y"] + k["h"] / 2) * sy)]; col = np.percentile(f[max(0, y0):y1, max(0, x0):x1].reshape(-1, 3), 72, axis=0); f = f * (1 - m[..., None] * .78) + col * 1.05 * m[..., None] * .78
# paint gone from the corners and the rim, down to the grey plastic
al = (a[..., 0] > .5).astype(np.uint8); dist = cv2.distanceTransform(al, cv2.DIST_L2, 5) / s; red = np.clip((f[..., 2] - f[..., 1] * 1.6) / 40, 0, 1); n = low(11) + .7 * low(28) + .4 * low(4); corner = np.clip(1 - np.minimum(np.minimum(np.hypot(xx, yy), np.hypot(w - xx, yy)), np.minimum(np.hypot(xx, h - yy), np.hypot(w - xx, h - yy))) / (150 * s), 0, 1)
ch = np.clip((n - 4.3 + 2.0 * np.exp(-(dist / 6) ** 2) + 2.2 * corner * np.exp(-(dist / 22) ** 2)) * 6, 0, 1) * red * K; f = f * (1 - ch[..., None]) + (np.float32([112, 108, 106]) * (1 + .08 * low(3))[..., None]) * ch[..., None]; lip = np.clip(np.roll(ch, (int(2 * s) or 1, int(2 * s) or 1), (0, 1)) - ch, 0, 1); f *= (1 - .45 * lip)[..., None]
sc = np.zeros((h, w), np.float32)
for _ in range(int(80 * K)): x, y, t, l = r.uniform(0, w), r.uniform(0, h), r.normal(.9, .8), r.uniform(10, 120) * s; c = r.uniform(-.25, .25); p = np.array([[x + np.cos(t + c * u) * l * u, y + np.sin(t + c * u) * l * u] for u in np.linspace(0, 1, 9)], np.float32); cv2.polylines(sc, [np.int32(p * 8)], False, float(r.uniform(.08, .36)), 1, cv2.LINE_AA, 3)
f += (B(sc, .5) * 46 * K)[..., None] * (~scr)[..., None]
light = 1.10 - .30 * (xx / w * .55 + yy / h * .6); f *= light[..., None] * np.float32([.95, 1.0, 1.045]); f += r.normal(0, 2.2 * K, (h, w, 1)) * (~scr)[..., None]
cv2.imwrite(out, np.dstack([f.clip(0, 255), im[..., 3]]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])
