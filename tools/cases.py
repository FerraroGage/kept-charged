"""Photos for the cases in cases/. Run: python3 cases.py [quarry] [margaret]. Faces as in people.py, places from Poly Haven."""
import os, sys, cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from camera import *
HERE = os.path.dirname(os.path.abspath(__file__)); G = os.path.join(os.environ.get("PANO_DIR", "../src/"), "gem/"); only = sys.argv[1:] or ["quarry", "margaret"]
fit = lambda im, W, H: cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA if im.shape[1] > W else cv2.INTER_CUBIC)
def tone(im, sat=.86, ev=1., warm=0, lift=0):
    f = im.astype(np.float32); g = f.mean(2, keepdims=True); f = (g + (f - g) * sat) * ev + lift; f[..., 0] -= warm; f[..., 2] += warm; return f.clip(0, 255).astype(np.uint8)
def out(case):
    d = os.path.join(HERE, "../cases", case, ""); os.makedirs(d + "s", exist_ok=True)
    def save(n, im, q=78):
        cv2.imwrite(d + n + ".webp", im, [cv2.IMWRITE_WEBP_QUALITY, q]); k = min(1, 340 / min(im.shape[:2])); cv2.imwrite(d + "s/" + n + ".webp", cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA) if k < 1 else im, [cv2.IMWRITE_WEBP_QUALITY, 74])
    return save
def shot(save, n, *a, size=(1200, 900), cam={}, after=None, **k):
    im = view(*a, aspect=size[0] / size[1], **k); im = camera(im, size, **{**dict(noise=4, chroma=3, q=82), **cam}); save(n, after(im) if after else im)
def flip(save, n, *a, cam={}, **k): save(n, camera(view(*a, native=320, **k), (320, 240), **{**dict(noise=7, chroma=7, contrast=1.12, sat=.8, vign=.35, q=38, sharpen=.9, big=False), **cam}), 82)
def print_of(im, x, y, w, **k): h = int(w * 1.16); return camera(tone(fit(im[y:y + h, x:x + w], 400, 464), **k), (400, 464), big=False, noise=4, chroma=2, vign=.1)
def staff(save, **who):
    from faces import w, img
    for n, (seed, psi) in who.items(): save("id_" + n, camera(tone(fit(img(w(seed, psi), 4), 464, 464)[:, 32:432], .72), (400, 464), big=False, noise=4, chroma=2, vign=.12), 80)
def marker(im, x, y, n, s=1.):
    """a yellow evidence marker, standing on the ground"""
    H, W = im.shape[:2]; f = im.astype(np.float32); a = np.zeros((H, W), np.uint8); w, h = int(.034 * W * s), int(.052 * W * s); X, Y = int(x * W), int(y * H); sh = np.zeros((H, W), np.uint8); cv2.ellipse(sh, (X + w // 2, Y), (int(w * 1.3), max(2, h // 7)), 0, 0, 360, 255, -1); f *= 1 - .5 * cv2.GaussianBlur(sh, (0, 0), w / 7).astype(np.float32)[..., None] / 255
    p = np.array([[X - w // 2, Y], [X - w // 2 + w // 9, Y - h], [X + w // 2 - w // 9, Y - h], [X + w // 2, Y]]); cv2.fillPoly(a, [p], 255, cv2.LINE_AA); lum = np.clip(f[max(0, Y - h):Y, max(0, X - w):X + w].mean() / 128, .28, 1.1); c = np.zeros_like(f) + np.array([28, 176, 226]) * lum
    t = c.clip(0, 255).astype(np.uint8).copy(); cv2.putText(t, str(n), (X - int(w * .27), Y - int(h * .26)), cv2.FONT_HERSHEY_DUPLEX, w / 38, (18, 18, 18), max(1, w // 13), cv2.LINE_AA); m = cv2.GaussianBlur(a, (0, 0), .8).astype(np.float32)[..., None] / 255; return (f * (1 - m) + t * m).clip(0, 255).astype(np.uint8)
def stain(im, x, y, w, h, k=.55, seed=3):
    H, W = im.shape[:2]; r = np.random.default_rng(seed); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); n = cv2.resize(r.normal(0, 1, (H // 14 + 2, W // 14 + 2)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC); d = 1 - np.hypot((xx / W - x) / w, (yy / H - y) / h) + n * .16; m = np.clip(d * 3, 0, 1)[..., None] * k; return (im * (1 - m) + im * np.array([.20, .16, .42]) * m).astype(np.uint8)
def bar(im, x, y, w, h): H, W = im.shape[:2]; im = im.copy(); im[int(y * H):int((y + h) * H), int(x * W):int((x + w) * W)] = 8; return im
P = (900, 1200)
if "quarry" in only:
    s = out("quarry"); m = cv2.imread(G + "marcus.png"); s("us_marcus", m, 80); s("id_marcus", print_of(m, 8, 440, 340, sat=.8), 80)
    night = dict(noise=9, chroma=7, smooth=18)
    shot(s, "road_day", "road", 54, 6, 0, 74, ev=-.4); shot(s, "road_dusk", "road", 54, 2, 0, 70, size=P, ev=-2.1, wb=(.8, .88, 1.18), cam=dict(noise=6, chroma=4))
    shot(s, "scene_road", "road", 54, -17, 0, 66, ev=-1.9, wb=(.86, .95, 1.1), cam=dict(noise=6, chroma=4), after=lambda im: bar(marker(marker(stain(im, .47, .66, .09, .04), .60, .70, 2), .36, .50, 1, .7), .15, .60, .25, .19))
    shot(s, "quarry_day", "quarry", 10, 4, 0, 82, ev=-.3); shot(s, "quarry_set", "quarry", 78, -2, 0, 70, size=P, ev=-.9, cam=dict(noise=3))
    shot(s, "tracks", "quarry", -20, -20, 2, 62, ev=-.9, wb=(.92, .97, 1.06), after=lambda im: marker(im, .62, .56, 7, 1.1))
    shot(s, "shop_night", "shop", 128, 4, -2, 74, ev=-2.3, wb=(1.08, 1, .8), cam=night); shot(s, "shop_day", "shop", -10, 4, 0, 82, ev=-.3)
    shot(s, "field", "field", -60, 2, 0, 78, ev=-.4); shot(s, "home_quarry", "quarry", 78, -14, 0, 56, size=(780, 1560), ev=-1.4)
    flip(s, "tb_shelter", "shelter", 60, 0, 3, 74, ev=-1.6, wb=(1.05, 1, .85)); flip(s, "tb_bench", "shelter", -160, 14, -4, 60, ev=-1.4, wb=(1.05, 1, .85)); flip(s, "tb_quarry", "quarry", 150, 2, 0, 70); flip(s, "tb_wall", "road", -50, -6, 0, 64, ev=-.3)
    staff(s, ray=(269, .76), neil=(307, .76), troy=(263, .76), denise=(220, .74))
if "margaret" in only:
    s = out("margaret"); m = cv2.imread(G + "margaret.png"); s("us_margaret", m, 80); s("id_margaret", print_of(m, 66, 560, 350, sat=.8), 80); c = cv2.imread(G + "captain.png"); s("captain", camera(c, (1000, 750), big=False, noise=2, chroma=1), 80)
    shot(s, "canal", "canal", -88, 4, 0, 74, ev=-.4); shot(s, "canal2", "canal", -88, 4, 0, 74, ev=-.2, cam=dict(noise=2, chroma=1), after=lambda im: tone(im, 1.12)); shot(s, "lagoon", "lagoon", 96, -4, 0, 72, ev=-.8); shot(s, "alley", "alley", 150, -8, 0, 76, size=P, ev=-.4)
    shot(s, "beach_day", "beach", 0, 0, 0, 82, ev=-.4); shot(s, "beach_towers", "beach", -112, -3, 0, 46, ev=-.9, wb=(.95, .98, 1.05), cam=dict(noise=5, chroma=4)); shot(s, "beach_dark", "beach", -100, 0, -4, 74, ev=-3.1, wb=(.75, .88, 1.2), cam=dict(noise=11, chroma=8, smooth=22, motion=(7, 12)))
    shot(s, "hall", "hall", 0, -4, 0, 84, ev=-.5); shot(s, "garden", "meadow", -100, 2, 0, 76, ev=-.3); shot(s, "choir_home", "hall", 0, -16, 0, 60, size=(780, 1380), ev=-1.2)
    staff(s, paul=(237, .78), kyle=(290, .76), joanne=(219, .76), victor=(223, .76))
