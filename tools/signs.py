"""Hal's signatures for "Same Six Numbers". A real one is a little different every time. A traced one is not.
Needs Mr De Haviland (SIL OFL) as a .ttf: python3 signs.py mr-de-haviland.ttf. Also draws Milo's picture of a house."""
import os, sys, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); OUT = os.path.join(HERE, "../cases/ticket/"); os.makedirs(OUT + "s", exist_ok=True)
FONT = sys.argv[1]; UI = "/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed.ttf"; HAND = os.environ.get("HAND", FONT); K = 3
def save(n, im, q=82):
    cv2.imwrite(OUT + n + ".webp", im, [cv2.IMWRITE_WEBP_QUALITY, q]); k = min(1, 340 / min(im.shape[:2])); cv2.imwrite(OUT + "s/" + n + ".webp", cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 74])
def noise(g, h, w, s): return cv2.resize(g.normal(0, 1, (max(2, int(h / s)) + 3, max(2, int(w / s)) + 3)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
def sign(seed, size=118):
    """one go at writing his name: the letters drift, the hand shakes, the line climbs"""
    g = np.random.default_rng(seed); W, H = 820 * K, 230 * K; im = Image.new("L", (W, H), 0); d = ImageDraw.Draw(im); x = 40 * K; f = ImageFont.truetype(FONT, int(size * K * g.uniform(.93, 1.07)))
    for word in ("Harold", "J.", "Nyberg"): d.text((x, H * .62 + g.uniform(-5, 5) * K), word, font=f, fill=255, anchor="ls"); x += d.textlength(word, font=f) + g.uniform(7, 24) * K
    a = np.asarray(im).astype(np.float32); y, x = np.mgrid[0:H, 0:W].astype(np.float32); sl, up, sx = g.uniform(-.17, .17), g.uniform(-.05, .075), g.uniform(.88, 1.10)
    dx = noise(g, H, W, 80 * K) * 8. * K + noise(g, H, W, 11 * K) * .95 * K + (y - H / 2) * sl; dy = noise(g, H, W, 95 * K) * 8.5 * K + noise(g, H, W, 9 * K) * 1.05 * K + (x - W / 2) * up
    return cv2.remap(a, x * sx + dx, y + dy, cv2.INTER_LINEAR)
def ink(base, sig, x, y, col, press, seed):
    g = np.random.default_rng(seed); s = cv2.resize(sig, None, fx=1 / K, fy=1 / K, interpolation=cv2.INTER_AREA) / 255; h, w = s.shape; s = cv2.GaussianBlur(s, (0, 0), .55); s = np.clip(s * press * (1 + .16 * noise(g, h, w, 26)), 0, 1)[..., None]; r = base[y:y + h, x:x + w]; hh, ww = r.shape[:2]; r[:] = r * (1 - s[:hh, :ww] * .93) + np.array(col, np.float32) * s[:hh, :ww] * .93
def stock(seed, w, h, tint, wave=.020):
    g = np.random.default_rng(seed); y, x = np.mgrid[0:h, 0:w].astype(np.float32); b = np.ones((h, w, 3), np.float32) * tint; wav = np.sin(x / 7 + 5 * np.sin(y / 23)) + np.sin(y / 6 + 4 * np.sin(x / 31)); b *= 1 - wave * wav[..., None]; return b * (1 + .012 * noise(g, h, w, 2.2)[..., None] + .02 * noise(g, h, w, 160)[..., None])
def text(b, t, x, y, s, col=(70, 60, 55), anchor="ls", font=UI): im = Image.fromarray(b.clip(0, 255).astype(np.uint8)[:, :, ::-1]); ImageDraw.Draw(im).text((x, y), t, font=ImageFont.truetype(font, s), fill=col[::-1], anchor=anchor); return np.asarray(im)[:, :, ::-1].astype(np.float32)
def finish(b, seed): b = cv2.GaussianBlur(b.astype(np.float32), (0, 0), .7); g = np.random.default_rng(seed); b += g.normal(0, 2.2, b.shape[:2])[..., None]; h, w = b.shape[:2]; return (b * np.linspace(1.02, .95, w)[None, :, None]).clip(0, 255).astype(np.uint8)
def check(no, memo, sig, off, col, press, seed):
    b = stock(seed, 730, 262, (214, 226, 222)); cv2.line(b, (20, 186), (710, 186), (95, 88, 80), 2); b = text(b, "HAROLD J. NYBERG", 710, 214, 19, anchor="rs"); b = text(b, no, 712, 32, 25, (60, 50, 160), "rs"); b = text(b, "MEMO", 22, 244, 18); cv2.line(b, (82, 246), (300, 246), (95, 88, 80), 2); b = text(b, memo, 92, 241, 38, (110, 45, 35), font=HAND)
    ink(b, sig, 24 + off[0], 30 + off[1], col, press, seed); return finish(b, seed)
master = sign(77); pen = (92, 34, 24); biro = (70, 38, 30)
b = stock(5, 730, 250, (232, 238, 240), 0); cv2.line(b, (20, 184), (710, 184), (95, 88, 80), 2); b = text(b, "Patient signs here", 22, 216, 22); ink(b, master, 18, 28, pen, 1., 5); save("sg_poa", finish(b, 5))
for k, (no, memo, seed, off, col, press) in enumerate((("2041", "power", 11, (0, 0), pen, 1.), ("2044", "", None, (22, 4), biro, 1.12), ("2049", "slip 14", None, (-10, -3), biro, 1.1), ("2050", "coffee", 23, (6, 2), pen, .95), ("2053", "", None, (30, 6), (60, 40, 36), 1.15), ("2055", "power", 31, (-8, 0), pen, 1.05), ("2057", "7 yrs old!", 45, (10, 3), pen, 1.))): save("sg_" + no, check(no, memo, master if seed is None else sign(seed), off, col, press, 60 + k))

# Milo's drawing, in crayon, on the back of something
def crayon():
    W, H = 900, 1200; g = np.random.default_rng(12); b = np.ones((H, W, 3), np.float32) * (232, 240, 243) * (1 + .010 * noise(g, H, W, 3)[..., None]); grain = noise(g, H, W, 2.4) * .6 + noise(g, H, W, 5) * .4
    def line(pts, col, th=13, hard=.35, wob=5):
        P = []; pts = [np.array(p, float) for p in pts]
        for a, c in zip(pts, pts[1:]): n = max(2, int(np.hypot(*(c - a)) / 14)); P += [a + (c - a) * i / n for i in range(n)]
        P.append(pts[-1]); n = len(P); w = np.cumsum(g.normal(0, 1, (n, 2)), 0) * wob * .22; w -= np.linspace(0, 1, n)[:, None] * w[-1]; P = (np.array(P) + w + g.normal(0, wob * .16, (n, 2))); m = np.zeros((H, W), np.uint8)
        cv2.polylines(m, [np.round(P * 8).astype(np.int32)], False, 255, th, cv2.LINE_AA, 3); a = cv2.GaussianBlur(m, (0, 0), 1.1).astype(np.float32) / 255; a *= np.clip((grain + hard + 1.0) * 1.3, 0, 1) * .92; b[:] = b * (1 - a[..., None]) + np.array(col, np.float32) * a[..., None]
    def scribble(x0, y0, x1, y1, col, step=17, th=12, clip=None, hard=-.05):
        y = y0; k = 0; P = []
        while y < y1: l, r = clip(y) if clip else (x0, x1); P.append(((l if k % 2 else r) + g.uniform(-9, 9), y + g.uniform(-4, 4))); y += step * g.uniform(.7, 1.3); k += 1
        line(P, col, th, hard, 3)
    red, blue, green, brown, yellow, black, pink = (52, 48, 205), (190, 110, 40), (70, 150, 62), (45, 78, 128), (60, 205, 245), (48, 45, 45), (165, 140, 235)
    scribble(0, 960, 900, 1130, green, 21, 15); scribble(0, 24, 900, 130, blue, 24, 14, hard=-.25)
    for a in range(0, 360, 30): c, s_ = np.cos(np.radians(a)), np.sin(np.radians(a)); line([(765 + c * 82, 235 + s_ * 82), (765 + c * (128 + 14 * (a % 60 > 0)), 235 + s_ * 128)], yellow, 12)
    scribble(700, 175, 830, 296, yellow, 13, 13, lambda y: (765 - (62 ** 2 - min(61, abs(y - 235)) ** 2) ** .5, 765 + (62 ** 2 - min(61, abs(y - 235)) ** 2) ** .5), .1)
    line([(140, 560), (143, 968), (520, 962), (515, 552), (140, 560)], red, 15); line([(98, 566), (330, 352), (566, 556), (98, 566)], brown, 16); scribble(0, 385, 0, 545, brown, 19, 12, lambda y: (330 - (y - 360) * 1.05, 330 + (y - 360) * 1.05)); line([(426, 430), (428, 330), (474, 332), (472, 474)], red, 14)
    line([(292, 964), (290, 782), (374, 778), (378, 962)], brown, 14); scribble(300, 792, 368, 955, brown, 16, 12); line([(355, 872), (359, 876)], yellow, 17)
    for x in (178, 414): line([(x, 640), (x + 2, 720), (x + 74, 718), (x + 72, 638), (x, 640)], blue, 12); line([(x + 37, 640), (x + 37, 718)], blue, 9); line([(x, 680), (x + 73, 679)], blue, 9)
    def man(x, y, h, col, hair, smile=1):
        r = h * .17; t = np.linspace(0, 6.4, 20); line([(x + r * np.cos(a), y + r * np.sin(a)) for a in t], black, 9, .5, 3); b_ = y + h * .62; scribble(0, y + r + 4, 0, b_, col, 13, 12, lambda q: (x - h * .06 - (q - y) * .13, x + h * .06 + (q - y) * .13), .1); line([(x - h * .05, b_), (x - h * .09, y + h)], black, 9, .5, 3); line([(x + h * .05, b_), (x + h * .10, y + h)], black, 9, .5, 3); line([(x - h * .08, y + h * .30), (x - h * .30, y + h * .44)], black, 9, .5, 3); line([(x + h * .08, y + h * .30), (x + h * .30, y + h * .42)], black, 9, .5, 3)
        for k in (-1, 1): line([(x + k * r * .36, y - r * .18), (x + k * r * .36 + 1, y - r * .10)], black, 8, .6, 1)
        line([(x - r * .45, y + r * .30), (x - r * .1, y + r * .56), (x + r * .45, y + r * .28)], red, 7, .6, 1); hair(x, y, r)
    long = lambda x, y, r: [line([(x + k * r, y - r * .8 + abs(k) * r * .5), (x + k * r * 1.25, y + r * 1.5)], (30, 40, 60), 10, .3, 4) for k in (-1, -.75, .75, 1)] and line([(x - r, y - r * .3), (x - r * .4, y - r), (x + r * .5, y - r), (x + r, y - r * .3)], (30, 40, 60), 13)
    short = lambda x, y, r: [line([(x + k * r, y - r * .9), (x + k * r * 1.2, y - r * 1.4)], (30, 40, 60), 9, .3, 2) for k in (-.6, -.2, .2, .6)]; hat = lambda x, y, r: (line([(x - r * 1.3, y - r * .72), (x + r * 1.3, y - r * .76)], (120, 110, 100), 13), scribble(0, y - r * 1.55, 0, y - r * .8, (120, 110, 100), 10, 11, lambda q: (x - r * .7, x + r * .7), .2))
    man(110, 868, 190, pink, long); man(228, 928, 118, blue, short); line([(660, 1000), (662, 800), (842, 796), (846, 1002), (660, 1000)], (120, 110, 100), 14); line([(638, 806), (752, 716), (868, 800)], (120, 110, 100), 14); man(752, 862, 142, green, hat)
    im = Image.fromarray(b.clip(0, 255).astype(np.uint8)[:, :, ::-1]); m = Image.new("L", (W, H), 0); d = ImageDraw.Draw(m); f = ImageFont.truetype(HAND, 74)
    for t, x, y in (("MOM", 62, 1140), ("ME", 206, 1142), ("HAL", 700, 1132)): d.text((x, y), t, font=f, fill=255, anchor="ls", stroke_width=2)
    a = cv2.GaussianBlur(np.asarray(m), (0, 0), 1.2).astype(np.float32) / 255 * np.clip((grain + 1.5) * 1.2, 0, 1); b[:] = b * (1 - a[..., None]) + np.array(black, np.float32) * a[..., None]
    y, x = np.mgrid[0:H, 0:W].astype(np.float32); b[:] = b * (1.03 - .13 * (x / W) ** 1.5 - .06 * (y / H))[..., None] * (.97, 1., 1.02); return finish(b, 9)
save("milo_house", crayon(), 84)

# the same drawing on a refrigerator door, in a dark kitchen, for her wallpaper
W, H = 780, 1560; g = np.random.default_rng(4); b = np.ones((H, W, 3), np.float32) * (92, 88, 84) * (1 + .035 * cv2.GaussianBlur(g.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 14, sigmaY=.6) * 5)[..., None]
d = cv2.resize(cv2.imread(OUT + "milo_house.webp"), (600, 800), interpolation=cv2.INTER_AREA).astype(np.float32); M = cv2.getRotationMatrix2D((300, 400), 2.2, 1); M[:, 2] += (90, 470); m = cv2.warpAffine(np.ones((800, 600), np.float32), M, (W, H), flags=cv2.INTER_AREA); sh = cv2.GaussianBlur(np.roll(m, (16, 10), (0, 1)), (0, 0), 13); b *= (1 - .55 * sh)[..., None]; b = b * (1 - m[..., None]) + cv2.warpAffine(d, M, (W, H), flags=cv2.INTER_AREA)
for x, y, c in ((400, 492, (40, 40, 170)),): cv2.circle(b, (x + 5, y + 8), 21, (40, 38, 36), -1, cv2.LINE_AA); cv2.circle(b, (x, y), 21, c, -1, cv2.LINE_AA); cv2.circle(b, (x - 6, y - 7), 6, (120, 120, 215), -1, cv2.LINE_AA)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); b *= (.62 - .30 * np.clip(np.hypot((xx - 420) / 700, (yy - 820) / 900), 0, 1))[..., None]; b *= (.88, .97, 1.08); save("milo_wall", finish(cv2.GaussianBlur(b, (0, 0), 1.), 14), 80)
