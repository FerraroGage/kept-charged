"""Four more bodies, in Blender: the Blackbird (real keys), the Warbler (a click wheel), the Wren (a round home button) and the Magpie (tiles).
python3 slabs.py [blackbird] [warbler] [wren] [magpie] [orrin] [size]. pip install bpy first. Letters and icons are drawn on afterwards by slabs_ink.py."""
import os, sys, math; ARG = sys.argv[1:]; sys.argv = ["x", "none"]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from props import *; import props as Q
OUT0 = os.environ.get("SLABS", "/tmp/slabs") + "/"; os.makedirs(OUT0, exist_ok=True); K = float(ARG.pop()) if ARG and ARG[-1].replace(".", "").isdigit() else 1.; go = lambda n: not ARG or n in ARG or n == "warbler" and "back" in ARG
Q.OUT = OUT0
def ortho(cx, cy, w, h, px, name, samples=40):
    s = bpy.context.scene; s.cycles.samples = samples; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .03; s.cycles.max_bounces = 4; c = camera((cx, cy, .5), (cx, cy + .00001, 0), 14); c.data.type = "ORTHO"; c.data.sensor_fit = "HORIZONTAL"; c.data.ortho_scale = w; s.render.resolution_x, s.render.resolution_y = round(px * K), round(px * K * h / w); shoot(name)
def lit(k=1, dark=False):
    if dark: world((.80, .86, 1), .035 * k); area((-.30, .34, .22), (0, 0, 0), .16, 3.4 * k, (1, .94, .85)); area((.34, .05, .16), (0, 0, 0), .12, .9 * k, (.82, .9, 1)); area((0, -.40, .20), (0, 0, 0), .2, .5 * k); return
    world((.80, .86, 1), .22 * k); area((-.16, .22, .30), (0, 0, 0), .16, 1.5 * k, (1, .94, .85)); area((.24, .02, .22), (0, 0, 0), .12, .35 * k, (.82, .9, 1)); area((0, -.1, .6), (0, 0, 0), .4, .6 * k)
def disc(r0, r1, z0, z1, m, n=160, edge=.0004, dish=0):
    """a ring or a button with a soft edge"""
    P = [(r1, z0), (r1, z1 - edge), (r1 - edge * .4, z1 - edge * .25), (r1 - edge, z1)] + [(r0 + (r1 - edge - r0) * t, z1 - dish * math.sin(t * math.pi)) for t in (.75, .5, .25)] + ([(r0 + edge, z1), (r0 + edge * .4, z1 - edge * .25), (r0, z1 - edge), (r0, z0)] if r0 else [(0, z1 - dish)])
    V = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in P for i in range(n)]; F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(P) - 1) for i in range(n)]; return obj("disc", V, F, m, smooth=True)
def key(cx, cy, w, h, m, tilt=0, top=.0011):
    """one sculpted key: higher on the side the thumb comes from"""
    N, M = 26, 26; V = []; F = []
    for j in range(M + 1):
        for i in range(N + 1):
            u, v = i / N * 2 - 1, j / M * 2 - 1; e = max(0, 1 - abs(u) ** 9) ** .32 * max(0, 1 - abs(v) ** 9) ** .32; z = e * (top + tilt * u * .00042 + .00016 * math.cos(v * 1.7) - .00010 * (1 - u * u) * (1 - v * v)); V.append((cx + u * w / 2, cy + v * h / 2, z))
    for j in range(M):
        for i in range(N): a = j * (N + 1) + i; F.append((a, a + 1, a + N + 2, a + N + 1))
    return obj("key", V, F, m, smooth=True)
# ---- the Blackbird: 72 mm wide, the deck is 47 mm tall. y runs up, 0 is the bottom edge
W, DH = .072, .047
def deck(e=0):
    k = mat("key", (.010, .010, .012), .27, bump=.02, scale=2400); f = mat("floor", (.006, .006, .007), .5, bump=.05, scale=1800); s = mat("fret", (.36, .37, .39), .42, .35, bump=.02, scale=1500); g = mat("fn", (.012, .012, .014), .22)
    b = obj("base", [(-W / 2 + e, -.004 + e * 2.6, -.0002), (W / 2 - e, -.004 + e * 2.6, -.0002), (W / 2 - e, DH + .004, -.0002), (-W / 2 + e, DH + .004, -.0002)], [(0, 1, 2, 3)], f)
    cw = (W - .0036) / 10; rows = [(.0282, 10), (.0193, 10), (.0104, 10)]
    for y, n in rows:
        for i in range(n): key(-W / 2 + .0018 + cw * (i + .5), y, cw * .955, .0077, k, 1 if i < 5 else -1)
        o = card("fret", W - .0024, .00066, .00025, .0012, s, s); o.location = (0, y - .00445, .0004)
    for x0, x1 in ((0, 1.6), (1.6, 2.7), (2.7, 6.9), (6.9, 8.2), (8.2, 10)): a, c = -W / 2 + .0018 + cw * x0, -W / 2 + .0018 + cw * x1; key((a + c) / 2, .0024 + .0002, (c - a) * .97, .0062, k, 0)
    for i, (x, w) in enumerate(((-.0283, .0132), (-.0142, .0132), (.0142, .0132), (.0283, .0132))): key(x, .0398, w, .0094, g, 0, .0007)
    p = card("pad", .0102, .0102, .0010, .0018, mat("pad", (.006, .006, .007), .16), s); p.location = (0, .0398, .0004); r = card("rim", .0113, .0113, .0007, .0022, s, s); r.location = (0, .0398, .0001)
if go("blackbird"):
    clear(10, 10, 64, True); lit(1.1, True); deck(); ortho(0, DH / 2, W, DH, 1236, "deck")
    clear(10, 10, 48, True); lit(1.1, True); deck(.001)
    H = .134; B = mat("shell", (.012, .012, .013), .4, bump=.05, scale=1500); S = mat("rim", (.33, .34, .36), .32, 1); G = mat("glass", (.002, .002, .003), .05)
    b = card("rim", W + .0026, H + .0012, .0060, .0078, S, S); b.location = (0, H / 2 - .0032, -.0070); b = card("b", W + .0006, H - .0008, .0060, .0068, B, B); b.location = (0, H / 2 - .0032, -.0064); g = card("g", W - .0020, .0790, .0012, .0016, G, G); g.location = (0, DH + .0390, -.0004)
    ortho(0, H / 2 - .0032, W + .008, H + .008, 620, "blackbird")
# ---- the Warbler: 61.8 by 103.5 mm, white in front, steel behind
if go("warbler"):
    WW, WH = .0618, .1035
    for name in ("warbler", "warbler_back") if "back" not in ARG else ("warbler_back",):
        clear(10, 10, 40, True)
        if name == "warbler":
            lit(.86); P = mat("poly", (.80, .79, .755), .20, bump=.012, scale=900, var=.05); st = mat("steel", (.55, .56, .58), .2, 1); wh = mat("wheel", (.47, .475, .48), .42, bump=.03, scale=2600, var=.05); gp = mat("gap", (.20, .20, .20), .6)
            c = card("body", WW, WH, .0100, .0078, P, P); c.location = (0, 0, -.0050); c = card("back", WW + .0004, WH + .0004, .0060, .0080, st, st); c.location = (0, 0, -.0095)
            c = card("bez", .0462, .0362, .0010, .0011, mat("bz", (.10, .10, .11), .35), gp); c.location = (0, .0252, .0002 - .0004); c = card("lcd", .0440, .0340, .0010, .0006, mat("lcd", (.33, .38, .36), .25), gp); c.location = (0, .0252, .0003 - .0003)
            for o in (disc(.0083, .0212, -.001, .00042, wh, edge=.0005, dish=.00012), disc(0, .0079, -.001, .00040, P, edge=.0004, dish=.00022), disc(.0210, .0216, -.001, .00004, gp, edge=.0001), disc(.0078, .0085, -.001, .00004, gp, edge=.0001)): o.location = (0, -.0236, 0)
        else:
            world((.70, .78, .95), .5); area((-.2, .25, .3), (0, 0, 0), .3, 2.2, (1, .92, .8)); area((.3, -.2, .25), (0, 0, 0), .25, 1.0, (.7, .85, 1)); area((.02, .12, .5), (0, 0, 0), .10, 1.2)
            st = mat("steel", (.62, .63, .65), .17, 1, bump=.004, scale=60)   # the scratches are drawn on by slabs_ink.py
            c = card("back", WW, WH, .0100, .0082, st, st); c.location = (0, 0, -.005)
        ortho(0, 0, WW * 1.03, WH * 1.03, 900, name, 40)
# ---- plain glass phones: name, face, frame, size, screen (w, h, y), home button
for name, face, rim, w, h, sw, sh, sy, ring in (("wren", (.74, .735, .72), (.60, .61, .62), .0670, .1380, .0585, .1040, 0, 1), ("wren_black", (.006, .006, .007), (.10, .10, .11), .0670, .1380, .0585, .1040, 0, 1), ("magpie", (.007, .007, .008), (.020, .021, .024), .0665, .1300, .0600, .1010, .0040, 0), ("orrin", (.006, .006, .007), (.030, .031, .034), .0680, .1360, .0600, .1070, .0005, 2)):
    if not go(name.split("_")[0]): continue
    clear(10, 10, 64, True); lit(.95) if name == "wren" else lit(1.1, True); Fm = mat("face", face, .07 if name != "wren" else .12); R = mat("rim", rim, .32, 1); G = mat("glass", (.0015, .0015, .002), .04); v = mat("v", (.01, .01, .01), .6)
    b = card("rim", w, h, .0098, .0068, R, R); b.location = (0, 0, -.0076); b = card("f", w - .0016, h - .0016, .0090, .0040, Fm, Fm); b.location = (0, 0, -.0021); g = card("s", sw, sh, .0004, .0008, G, G); g.location = (0, sy, .00002 - .0004); e = card("ear", .0088, .0011, .0005, .0008, v, v); e.location = (0, sy + sh / 2 + .0082, .00002 - .0004)
    if ring == 1: o = disc(.0052, .0058, -.001, .0003, R, edge=.0002); o.location = (0, -sh / 2 - .0086, 0); o = disc(0, .0052, -.001, .0001, Fm, edge=.0002, dish=.0003); o.location = (0, -sh / 2 - .0086, 0); q = disc(0, .0013, -.001, .00008, G, edge=.0001); q.location = (-.0095, sh / 2 + .0082, 0)
    if ring == 2: o = card("hk", .0150, .0052, .0024, .0010, mat("hk", (.012, .012, .013), .25), R); o.location = (0, -sh / 2 - .0070, .0001)
    ortho(0, 0, w + .004, h + .004, 900 if ring == 1 else 620, name)
