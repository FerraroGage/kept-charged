"""Scene photos. The worst part of each is covered before it is ever saved."""
import cv2, numpy as np, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from camera import *
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../img/photos/"); r = np.random.default_rng(4)
def ground(pts, size, f, pitch, h0=1.5):
    """floor metres (x right, z ahead) to pixels, for a camera h0 above the floor looking down by pitch"""
    p = np.radians(-pitch); o = []
    for x, z in pts: Y = h0; y = Y * np.cos(p) - z * np.sin(p); d = Y * np.sin(p) + z * np.cos(p); o.append((size[0] / 2 + f * x / d, size[1] / 2 + f * y / d))
    return np.float32(o)
def bar(im, x0, y0, x1, y1): cv2.rectangle(im, (x0, y0), (x1, y1), (12, 12, 12), -1); return im
def flash(im, cx=.5, cy=.62, k=.62):
    h, w = im.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; d = np.hypot((xx / w - cx) * 1.1, (yy / h - cy) * .9); return im.astype(np.float32) * (k * 1.55 * np.exp(-(d / .5) ** 2) + .16)[..., None]
def save(n, im): cv2.imwrite(OUT + n + ".webp", im, [cv2.IMWRITE_WEBP_QUALITY, 78])
W, H = 1200, 900
def base(p, yaw, pitch, fov, ev, wb=(1.04, 1, .9)): v = enlarge(view(p, yaw, pitch, 0, fov, ev=ev, wb=wb)); return cv2.resize(v, (W, H), interpolation=cv2.INTER_AREA), W / 2 / np.tan(np.radians(fov) / 2)
cam = lambda im, s: camera(im.clip(0, 255).astype(np.uint8), (W, H), big=False, noise=4, chroma=3, seed=s, contrast=1.06, q=80)
# the blower room floor. The ones with somebody in them were made whole with Gemini. Here they only go through the same bad camera and get their black bar
GEM = os.path.join(os.environ.get("PANO_DIR", "../src/"), "gem/")
def whole(src, box=None, ev=1., **k):
    im = cv2.imread(GEM + src).astype(np.float32) * ev; g = im.mean(2, keepdims=True); im = g + (im - g) * .84; im = camera(im.clip(0, 255).astype(np.uint8), (W, H), big=False, **{**dict(noise=5, chroma=3, seed=3, q=80, vign=.34), **k}); return bar(im, *[round(v * W / 1152) for v in box]) if box else im
save("sc_floor", whole("blower.jpg", (372, 96, 706, 452), .84))
# drops on the way to the back stairs
im, f = base("shop", 30, -30, 66, -.6)
def drips(im, f, pitch, at, seed):
    """drips from somebody walking: round, a centimetre or two across, a few fine dots thrown forward"""
    g = np.random.default_rng(seed); K = 4; m = np.zeros((H * K, W * K), np.float32)
    for x, z, r, n in at:
        L = [(x, z, r)] + [(x + g.normal(0, .035), z + abs(g.normal(.02, .045)), r * g.uniform(.12, .38)) for _ in range(n)]
        for X, Z, q in L: t = np.linspace(0, 6.283, 40, endpoint=False); w = 1 + .07 * np.sin(t * g.integers(5, 9) + g.uniform(0, 6)) + g.normal(0, .025, 40); P = ground(np.c_[X + np.cos(t) * q * w, Z + np.sin(t) * q * w], (W, H), f, pitch); l = np.zeros_like(m); cv2.fillPoly(l, [(P * K).astype(np.int32)], float(g.uniform(.82, 1))); m = np.maximum(m, l)
    m = cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA); m = cv2.GaussianBlur(m, (0, 0), .8); rim = np.clip(m - cv2.GaussianBlur(m, (0, 0), 3), 0, 1); a = np.clip(m * .74 + rim * .4, 0, .93)[..., None]; im = im.astype(np.float32); return im * (1 - a) + im * np.float32([.10, .10, .24]) * a
im = drips(im, f, -30, [(-.47, 1.50, .017, 5), (-.30, 1.78, .012, 3), (-.05, 1.98, .019, 6), (.07, 2.16, .009, 2), (.20, 2.44, .016, 5), (.24, 2.50, .011, 2), (.38, 2.98, .018, 5), (.47, 3.3, .013, 3)], 6)
im = stand(im.clip(0, 255), "sc_drops"); im = flash(im, .45, .7); save("sc_drops", cam(im, 5))
# the third step, 2026: somebody grabbed for the wall. She came out of this alive, so there is nobody to black out
save("sc_wall", whole("stairs.jpg", None, .80))
