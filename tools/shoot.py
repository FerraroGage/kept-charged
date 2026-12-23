"""Every photo in the case. Run: python3 shoot.py [name ...]"""
import sys, cv2, numpy as np
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from camera import *
OUT = __file__.rsplit("/", 2)[0] + "/img/photos/"
only = sys.argv[1:]
def save(n, im, q=78): cv2.imwrite(OUT + n + ".webp", im, [cv2.IMWRITE_WEBP_QUALITY, q])
def want(n): return not only or n in only

# ---- 2008 flip phone: 320x240, smeary, heavy JPEG
def flip(n, *a, **k):
    if not want(n): return
    c = dict(noise=7, chroma=7, contrast=1.12, sat=.8, vign=.35, q=38, sharpen=.9, big=False); c.update(k.pop("cam", {}))
    save(n, camera(view(*a, native=320, **k), (320, 240), **c), 82)
flip("jo_stage", "hall", 0, -2, 2, 72, ev=-.2)
flip("jo_seat", "hall", 38, -20, -3, 50, ev=-.3)
flip("jo_shop", "shop", -52, 2, 1, 75, ev=-.1, wb=(1.05, 1, .85))
flip("jo_trail", "trail", 5, 2, 0, 70, ev=.1)
flip("jo_doors", "hall", 180, 0, 1, 70, ev=-1.1)

# ---- 2014 phone and 2026 phone
def shot(n, *a, size=(1200, 900), cam={}, **k):
    if not want(n): return
    save(n, camera(view(*a, aspect=size[0] / size[1], **k), size, **{**dict(noise=4, chroma=3, q=82), **cam}))
P = (900, 1200)
shot("cb_shop", "shop", -10, 4, 0, 82, ev=-.1)
shot("cb_blower", "shop", -58, 3, 0, 58, size=P, ev=-1.5, wb=(1.1, 1, .8), cam=dict(noise=9, chroma=7, smooth=20))
shot("cb_piano_room", "house", 40, 2, 0, 98, ev=-.1, cam=dict(noise=2.5, chroma=2))
shot("cb_piano_door", "house", -28, 0, 0, 74, size=P, ev=-.2, cam=dict(noise=3))
shot("cb_sea", "sea", 45, 4, 0, 85, ev=-.6)
shot("cb_bridge", "overpass", 88, -4, 0, 80, ev=-.3)
shot("cb_stage", "hall", 8, -10, 0, 80, ev=-.6, wb=(1.05, 1, .92))
shot("cb_road", "road", 128, 4, 0, 80, ev=-.2)

shot("wr_hall", "hall", 0, -6, 0, 88, size=P, ev=-.4, cam=dict(noise=2, chroma=1))
shot("wr_seats", "hall", -120, -12, 0, 74, ev=-1.7, wb=(1, 1, 1.1), cam=dict(noise=5, chroma=4, smooth=16))
shot("wr_pillars", "pillars", -58, 2, 0, 84, size=P, ev=-.3, cam=dict(noise=2, chroma=1))
shot("wr_shelter", "shelter", 48, -2, 0, 84, ev=-.2, cam=dict(noise=2, chroma=1))
shot("wr_trail", "trail", 4, -2, 0, 72, size=P, ev=-.3, cam=dict(noise=2, chroma=1))
shot("wr_trail_dusk", "trail", 172, 0, 0, 80, ev=-2.4, wb=(.72, .86, 1.2), cam=dict(noise=8, chroma=7, smooth=26))
shot("wr_night", "night", -140, -8, 0, 84, ev=-1.9, cam=dict(noise=6, chroma=4))
shot("wr_shop", "shop", 40, 6, 0, 84, ev=-.6, cam=dict(noise=3))
shot("wr_floor", "house", 78, -26, 24, 74, size=P, ev=-1.5, wb=(.9, .95, 1.15), cam=dict(noise=6, chroma=4, motion=(17, 24), smooth=14))
shot("wr_sconce", "house", 118, 1, -17, 56, size=P, ev=-2.1, wb=(.9, .95, 1.15), cam=dict(noise=8, chroma=5, motion=(7, 80), smooth=18))
shot("live_garage", "garage", -62, 5, 2, 70, ev=-1.5, wb=(1, 1.02, .82), cam=dict(noise=8, chroma=5, smooth=14))
shot("live_garage2", "garage", 40, 6, -3, 60, size=P, ev=-2.6, wb=(1, 1.02, .82), cam=dict(noise=11, chroma=8, smooth=20, motion=(5, 10)))
shot("home_hall", "hall", 0, -16, 0, 60, size=(780, 1560), ev=-1.6, cam=dict(noise=2, chroma=1))
shot("home_shop", "sea", 30, 0, 0, 52, size=(780, 1380), ev=-.9, cam=dict(noise=2, chroma=1))

# ---- the photo Jo took at 11:31 pm. Nearly black until you turn it up.
if want("jo_dark"):
    im = view("shop", -47, 5, 0, 46, native=320, ev=-.4, wb=(1.05, 1, .8)).astype(np.float32)
    m = cv2.imread(SRC + "tt5/assets/images/man-in-hat.webp", 0)
    fig = np.zeros_like(m)
    pts = np.array([[118, 620], [110, 520], [140, 430], [190, 392], [232, 366], [214, 300], [206, 232], [212, 212], [196, 196], [205, 176], [232, 168], [242, 96], [262, 66], [330, 62], [392, 74], [408, 100], [412, 168], [446, 186], [440, 206], [404, 216], [404, 300], [392, 350], [420, 384], [500, 414], [540, 480], [560, 620]])
    cv2.fillPoly(fig, [pts], 255)
    h = 190; fg = cv2.resize(fig, (int(620 * h / 620), h), interpolation=cv2.INTER_AREA)
    a = np.zeros((240, 320), np.float32); x0 = 78; a[240 - h + 22:, x0:x0 + fg.shape[1]] = fg[:h - 22] / 255.
    a = cv2.GaussianBlur(a, (0, 0), 1.6)[..., None]
    im = im * (1 - a) + a * np.array([9, 9, 11])
    save("jo_dark", camera(im.clip(0, 255).astype(np.uint8), (320, 240), noise=9, chroma=8, contrast=1.0, sat=.7, vign=.5, q=60, big=False), 88)

# ---- paper things, photographed on a surface
def paper(n, src, size, quad, bg, ev=1, tilt=None, **cam):
    if not want(n): return
    B = cv2.resize(view(*bg[0], native=size[0], aspect=size[0] / size[1], **bg[1]), size); p = cv2.imread(src); h, w = p.shape[:2]
    q = np.float32([[x * size[0], y * size[1]] for x, y in quad])
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), q)
    a = cv2.warpPerspective(np.full((h, w), 255, np.uint8), M, size, flags=cv2.INTER_AREA); sh = cv2.GaussianBlur(np.roll(a, (8, 6), (0, 1)), (0, 0), 10)
    f = B * (1 - .6 * sh[..., None] / 255.); f = f * (1 - a[..., None] / 255.) + cv2.warpPerspective(p, M, size, flags=cv2.INTER_AREA) * (a[..., None] / 255.)
    yy, xx = np.mgrid[0:size[1], 0:size[0]]; light = 1.02 - .34 * (xx / size[0]) - .16 * (yy / size[1])
    f = f * light[..., None] * np.array([.88, .97, 1.02]) * ev
    save(n, camera(f.clip(0, 255).astype(np.uint8), size, big=False, **cam))
desk = (("house", 0, -80, 20, 40), dict(ev=-1.6)); floor = (("shop", 60, -40, 10, 46), dict(ev=-1.2))
paper("jo_slip", "/tmp/slip.png", (320, 240), [(.02, .08), (.97, .03), (1.0, .93), (.0, .99)], desk, noise=5, chroma=5, q=62, sharpen=.8, sat=.85)
paper("wr_rota", "/tmp/rota.png", (900, 1000), [(.05, .06), (.95, .03), (.98, .95), (.02, .97)], desk, noise=2, chroma=1)
paper("wr_keys", "/tmp/keys.png", (1100, 850), [(.05, .05), (.96, .09), (.94, .95), (.03, .93)], desk, noise=2, chroma=1)
paper("wr_clip", "/tmp/clip.png", (950, 940), [(.06, .04), (.95, .06), (.93, .97), (.04, .94)], desk, noise=2, chroma=1)
paper("cb_badge", "/tmp/badge.png", (1200, 900), [(.22, .30), (.76, .20), (.81, .66), (.27, .78)], floor, ev=.72, noise=9, chroma=6, smooth=14)

if want("mt_fridge"):
    W, H = 900, 1200; f = np.full((H, W, 3), (214, 219, 221), np.float32); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    f *= (1.0 - .30 * (xx / W) - .10 * (yy / H))[..., None]; f *= (1 + .07 * np.exp(-((xx - 210 - yy * .04) / 60) ** 2))[..., None]
    f[388:402] *= .35; f[402:408] *= 1.05; cv2.rectangle(f, (770, 440), (812, 900), (120, 124, 126), -1); f = cv2.GaussianBlur(f, (0, 0), 1.6)
    p = cv2.imread("/tmp/fridge.png"); h, w = p.shape[:2]; q = np.float32([[318, 560], [522, 552], [530, 746], [326, 758]]); M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), q)
    a = cv2.warpPerspective(np.full((h, w), 255, np.uint8), M, (W, H), flags=cv2.INTER_AREA); sh = cv2.GaussianBlur(np.roll(a, (10, 7), (0, 1)), (0, 0), 9); f *= (1 - .45 * sh / 255.)[..., None]
    f = f * (1 - a[..., None] / 255.) + cv2.warpPerspective(p, M, (W, H), flags=cv2.INTER_AREA) * (a[..., None] / 255.) * .86
    for cx, cy, col in ((424, 566, (40, 40, 190)), (180, 210, (150, 90, 30)), (610, 180, (60, 140, 60))): cv2.circle(f, (cx + 4, cy + 6), 19, (90, 90, 90), -1); cv2.circle(f, (cx, cy), 18, col, -1); cv2.circle(f, (cx - 6, cy - 6), 5, tuple(min(255, c + 90) for c in col), -1)
    save("mt_fridge", camera(cv2.GaussianBlur(f, (0, 0), .7).clip(0, 255).astype(np.uint8), (W, H), big=False, noise=3, chroma=2), 86)
shot("mt_wall", "shelter", 48, 1, 0, 58, size=(780, 1560), ev=-.8, cam=dict(noise=2, chroma=1))
shot("mt_bridge", "overpass", -84, -3, 0, 76, ev=-.3, cam=dict(noise=2, chroma=1))
shot("mt_wall2", "shelter", 95, 2, 0, 74, ev=-.3, cam=dict(noise=2, chroma=1))
