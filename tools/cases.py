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
def school(save, name, base, colours, hair):
    """a school photo. The face comes from one person and the colouring from another"""
    from faces import img, aged, mix; from portrait import studio
    im = studio(img(mix(aged(*base), aged(*colours), range(8, 16)), 4), hair=hair); im = tone(fit(im, 464, 464)[:, 32:432], .86); save("id_" + name, camera(im, (400, 464), big=False, noise=3, chroma=2, vign=.12, sharpen=.25, contrast=1.0), 82)
def staff(save, **who):
    """name=(face, how far from average, steps older or younger)"""
    from faces import img, aged
    for n, (seed, psi, *k) in who.items():
        k = k[0] if k else 0; young = k < 0; im = tone(fit(img(aged(seed, psi, k), 4), 464, 464)[:, 32:432], .8 if young else .72)
        save("id_" + n, camera(im, (400, 464), big=False, noise=3 if young else 4, chroma=2, vign=.12, **(dict(sharpen=.25, contrast=1.0) if young else {})), 82)
P = (900, 1200)
if "quarry" in only:
    s = out("quarry"); m = cv2.imread(G + "marcus.png"); s("us_marcus", m, 80); s("id_marcus", print_of(m, 8, 440, 340, sat=.8), 80)
    night = dict(noise=9, chroma=7, smooth=18)
    shot(s, "road_day", "road", 54, 6, 0, 74, ev=-.4); shot(s, "road_dusk", "road", 54, 2, 0, 70, size=P, ev=-2.1, wb=(.8, .88, 1.18), cam=dict(noise=6, chroma=4))
    r = cv2.imread(G + "quarry_road.jpg"); r = camera(tone(r, .82, .86), (1200, 900), big=False, noise=6, chroma=4, vign=.3); k = 1200 / 1152; cv2.rectangle(r, (round(350 * k), round(372 * k)), (round(646 * k), round(556 * k)), (10, 10, 10), -1); s("scene_road", r)
    shot(s, "quarry_day", "quarry", 10, 4, 0, 82, ev=-.3); shot(s, "quarry_set", "quarry", 78, -2, 0, 70, size=P, ev=-.9, cam=dict(noise=3))
    shot(s, "tracks", "quarry", -20, -20, 2, 62, ev=-.9, wb=(.92, .97, 1.06), after=lambda im: stand(im, "tracks"))
    shot(s, "shop_night", "shop", 128, 4, -2, 74, ev=-2.3, wb=(1.08, 1, .8), cam=night); shot(s, "shop_day", "shop", -10, 4, 0, 82, ev=-.3)
    shot(s, "field", "field", -60, 2, 0, 78, ev=-.4); shot(s, "home_quarry", "quarry", 78, -14, 0, 56, size=(780, 1560), ev=-1.4)
    flip(s, "tb_shelter", "shelter", 60, 0, 3, 74, ev=-1.6, wb=(1.05, 1, .85)); flip(s, "tb_bench", "shelter", -160, 14, -4, 60, ev=-1.4, wb=(1.05, 1, .85)); flip(s, "tb_quarry", "quarry", 150, 2, 0, 70); flip(s, "tb_wall", "road", -50, -6, 0, 64, ev=-.3)
    staff(s, ray=(269, .76, .5), neil=(307, .76, 1.6), troy=(263, .76), denise=(220, .74, 3))
if "margaret" in only:
    s = out("margaret"); m = cv2.imread(G + "margaret.png"); s("us_margaret", m, 80); s("id_margaret", print_of(m, 66, 560, 350, sat=.8), 80); c = cv2.imread(G + "captain.png"); s("captain", camera(c, (1000, 750), big=False, noise=2, chroma=1), 80)
    shot(s, "canal", "canal", -88, 4, 0, 74, ev=-.4); shot(s, "canal2", "canal", -88, 4, 0, 74, ev=-.2, cam=dict(noise=2, chroma=1), after=lambda im: tone(im, 1.12)); shot(s, "lagoon", "lagoon", 96, -4, 0, 72, ev=-.8); shot(s, "alley", "alley", 150, -8, 0, 76, size=P, ev=-.4)
    shot(s, "beach_day", "beach", 0, 0, 0, 82, ev=-.4); shot(s, "beach_towers", "beach", -112, -3, 0, 46, ev=-.9, wb=(.95, .98, 1.05), cam=dict(noise=5, chroma=4)); shot(s, "beach_dark", "beach", -100, 0, -4, 74, ev=-3.1, wb=(.75, .88, 1.2), cam=dict(noise=11, chroma=8, smooth=22, motion=(7, 12)))
    shot(s, "hall", "hall", 0, -4, 0, 84, ev=-.5); r = cv2.imread(G + "roses.png"); s("garden", fit(r, 756, round(756 * r.shape[0] / r.shape[1])), 80); shot(s, "choir_home", "hall", 0, -16, 0, 60, size=(780, 1380), ev=-1.2)
    staff(s, paul=(237, .78, 1.6), kyle=(290, .76), joanne=(219, .76), victor=(223, .76, 2.4))
if "fall" in only:
    s = out("fall"); dawn = dict(noise=4, chroma=3)
    shot(s, "trail_day", "trail", 174, -4, 0, 74, size=P, ev=-.5, wb=(1.05, 1, .9), cam=dict(noise=3)); shot(s, "trail_day2", "trail", 8, -6, 2, 78, ev=-.6, wb=(1.05, 1, .9), cam=dict(noise=3)); shot(s, "trail_day3", "trail", 178, 2, -3, 80, ev=-1., cam=dict(noise=6, chroma=5))
    shot(s, "trail_dawn", "field", 22, 6, 0, 62, size=P, ev=-1.1, cam=dawn); shot(s, "home_dawn", "field", 20, 4, 0, 50, size=(780, 1560), ev=-1.3, cam=dawn)
    shot(s, "home_beach", "beach", 14, 8, 0, 50, size=(780, 1560), ev=-.2, cam=dict(noise=2, chroma=1))
    shot(s, "field_meet", "meadow", 70, 4, 0, 78, ev=-.7); shot(s, "field_meet2", "meadow", 8, 6, -2, 70, ev=-.6); shot(s, "road_long", "road", -120, -4, 0, 70, size=P, ev=-1.7, wb=(1.12, .98, .82), cam=dict(noise=5, chroma=3))
    shot(s, "overpass_set", "overpass", 74, -2, 0, 70, ev=-1.4, cam=dawn); shot(s, "home_overpass", "overpass", 60, 2, 0, 54, size=(780, 1560), ev=-1.5, cam=dawn)
    s("sc_trail", camera(tone(cv2.imread(PROPS + "sc_trail.png"), .95, 1.35), (1200, 900), big=False, noise=6, chroma=4, vign=.28))
    staff(s, brooklie=(668, .71, -.2), mason=(532, .71, -.35), colt=(683, .71, -.9), coach=(571, .71), walt=(675, .71, 1.5)); school(s, "lorlie", (705, .6, -.9), (714, .75, 0), 1.32)
if "home" in only:
    s = out("home"); dim = dict(noise=9, chroma=7, smooth=18)
    shot(s, "hall_night", "house", -42, -3, 3, 66, size=P, ev=-3.3, wb=(1.18, .98, .74), cam=dict(noise=11, chroma=8, smooth=20, motion=(5, 80))); shot(s, "moved_in", "house", 92, -2, 0, 78, ev=-.7, cam=dict(noise=3, chroma=2))
    shot(s, "walk_day", "meadow", 168, 3, 0, 74, ev=-.7); shot(s, "walk_eve", "field", -10, 5, 0, 70, size=P, ev=-1.5, cam=dict(noise=5, chroma=4)); shot(s, "walk_eve2", "overpass", 150, 0, -2, 74, ev=-1.5, cam=dict(noise=7, chroma=5))
    shot(s, "van_lot", "garage", -84, 2, 2, 66, ev=-1.5, wb=(1, 1.02, .84), cam=dim); shot(s, "ds_wall", "lagoon", 36, 6, 0, 54, size=(780, 1560), ev=-1., cam=dict(noise=4, chroma=3))
    r = cv2.imread(PROPS + "room.png").astype(np.float32) / 255; r = np.clip(r * 1.55, 0, 1.4) ** 1.18; s("sc_room", camera((np.clip(r * [.93, 1., 1.04], 0, 1) * 255).astype(np.uint8), (1200, 900), big=False, noise=7, chroma=5, vign=.42))
    staff(s, tess=(724, .71, -.1), derek=(746, .71), vick=(712, .71), wes=(779, .71, -1))
if "ticket" in only:
    s = out("ticket")
    flip(s, "hn_bench", "meadow", 120, -4, 3, 66, ev=-.8); flip(s, "hn_road", "road", 150, -4, -3, 70, ev=-.7); shot(s, "park_day", "meadow", -60, 3, 0, 74, ev=-.7); shot(s, "walk_home", "road", 60, 2, 2, 72, ev=-1.6, cam=dict(noise=6, chroma=5))
    shot(s, "dn_wall", "sea", 28, 9, 0, 50, size=(780, 1560), ev=-1.2, cam=dict(noise=3, chroma=2)); shot(s, "dn_lake", "sea", 10, 3, 0, 76, ev=-1.2, cam=dict(noise=4, chroma=3))
    shot(s, "jn_wall", "trail", 40, 0, 0, 58, size=(780, 1380), ev=-1.9, wb=(1.05, 1, .9), cam=dict(noise=4, chroma=3)); shot(s, "jn_garden", "meadow", -140, 6, 0, 60, ev=-.6, cam=dict(noise=4, chroma=3))
    staff(s, hal=(729, .71, 3.2), dennis=(735, .71), renee=(791, .71), vic=(739, .71, 1.8))
if "seat" in only:
    s = out("seat"); s("roses_r", cv2.imread(HERE + "/../cases/margaret/garden.webp"), 80); shot(s, "t_wall", "meadow", 150, 2, 0, 56, size=(780, 1560), ev=-.5, cam=dict(noise=2, chroma=1));
    staff(s, theo=(859, .66), dev=(879, .75, .4), gina=(871, .72, 4), cole=(830, .72, .5), ros=(831, .72, 4.4))
