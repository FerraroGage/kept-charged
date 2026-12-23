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
def stain(im, quad, seed, spots=9, dark=.8):
    g = np.random.default_rng(seed); n = 420; yy, xx = np.mgrid[0:n, 0:n].astype(np.float32); L = lambda s: cv2.resize(g.normal(0, 1, (n // s + 3, n // s + 3)).astype(np.float32), (n, n), interpolation=cv2.INTER_CUBIC)
    a = np.clip((1 - np.hypot((xx - 210) / 118, (yy - 210) / 92) + L(70) * .2 + L(22) * .08) * 7, 0, 1)
    for _ in range(spots): x, y, q = g.uniform(30, 390), g.uniform(30, 390), g.uniform(3, 11); a = np.maximum(a, np.clip((1 - np.hypot(xx - x, (yy - y) * 1.2) / q) * 4, 0, 1))
    a = cv2.GaussianBlur(a, (0, 0), 1.6); rim = np.clip(a - cv2.GaussianBlur(a, (0, 0), 9), 0, 1); M = cv2.getPerspectiveTransform(np.float32([[0, 0], [n, 0], [n, n], [0, n]]), quad); sz = im.shape[1::-1]
    A = cv2.warpPerspective(np.clip(a * (.72 + L(30) * .1) + rim * .5, 0, 1), M, sz)[..., None] * dark; f = im.astype(np.float32); return f * (1 - A) + f * np.float32([.13, .13, .30]) * A
def tent(im, x, y, s, n):
    f = im.astype(np.float32); p = np.array([[x - s * .5, y], [x - s * .36, y - s * .98], [x + s * .36, y - s], [x + s * .5, y - s * .03]], np.int32); sh = np.zeros(im.shape[:2], np.float32); cv2.fillPoly(sh, [p + [int(s * .22), int(s * .08)]], 1.); f *= (1 - .5 * cv2.GaussianBlur(sh, (0, 0), s * .06))[..., None]
    o = f.clip(0, 255).astype(np.uint8); cv2.fillPoly(o, [p], (30, 190, 232), cv2.LINE_AA); t = str(n); (tw, th), _ = cv2.getTextSize(t, 2, s / 42, int(s / 14)); cv2.putText(o, t, (int(x - tw / 2), int(y - s * .5 + th / 2)), 2, s / 42, (22, 22, 24), max(2, int(s / 14)), cv2.LINE_AA); return o
def bar(im, x0, y0, x1, y1): cv2.rectangle(im, (x0, y0), (x1, y1), (12, 12, 12), -1); return im
def flash(im, cx=.5, cy=.62, k=.62):
    h, w = im.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; d = np.hypot((xx / w - cx) * 1.1, (yy / h - cy) * .9); return im.astype(np.float32) * (k * 1.55 * np.exp(-(d / .5) ** 2) + .16)[..., None]
def save(n, im): cv2.imwrite(OUT + n + ".webp", im, [cv2.IMWRITE_WEBP_QUALITY, 78])
W, H = 1200, 900
def base(p, yaw, pitch, fov, ev, wb=(1.04, 1, .9)): v = enlarge(view(p, yaw, pitch, 0, fov, ev=ev, wb=wb)); return cv2.resize(v, (W, H), interpolation=cv2.INTER_AREA), W / 2 / np.tan(np.radians(fov) / 2)
cam = lambda im, s: camera(im.clip(0, 255).astype(np.uint8), (W, H), big=False, noise=4, chroma=3, seed=s, contrast=1.06, q=80)
# the blower room floor, this week
im, f = base("shop", -58, -34, 62, -.5); im = stain(im, ground([(-.95, 2.35), (.35, 2.35), (.35, 1.45), (-.95, 1.45)], (W, H), f, -34), 5); im = flash(im); im = tent(im, 770, 610, 120, 4); im = cam(im, 3); save("sc_floor", bar(im, 60, 250, 520, 520))
# drops on the way to the back stairs
im, f = base("shop", 30, -30, 66, -.6)
for i, (x, z) in enumerate([(-.5, 1.5), (-.15, 1.95), (.2, 2.5), (.42, 3.2)]): s = .11 + .02 * (i % 2); im = stain(im, ground([(x - s, z + s), (x + s, z + s), (x + s, z - s), (x - s, z - s)], (W, H), f, -30), 40 + i, 3, .86)
im = flash(im, .45, .7); im = tent(im, 330, 700, 128, 5); im = tent(im, 742, 470, 74, 6); save("sc_drops", cam(im, 5))
# the third step, 2026: a hand reached for the wall
im, f = base("house", -132, 2, 58, -1.3, (1, 1, .96)); sm = cv2.imread(OUT + "../bodies/smear.webp", -1).astype(np.float32); sm = cv2.warpAffine(sm, cv2.getRotationMatrix2D((310, 210), 24, .62), (620, 420)); y0, x0 = 330, 640; a = sm[..., 3:] / 255 * .82; im = im.astype(np.float32); reg = im[y0:y0 + 420, x0:x0 + 560]; im[y0:y0 + 420, x0:x0 + 560] = reg * (1 - a[:, :560]) + (reg / 255 * sm[:, :560, :3] * 1.5) * a[:, :560]
im = flash(im, .66, .58, .7); im = tent(im, 610, 770, 105, 2); im = cam(im, 8); save("sc_wall", bar(im, 905, 300, 1160, 640))
