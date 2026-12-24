"""The corkboard: a cork tile that repeats without a seam, and in Blender (pip install bpy) the pins, the star stickers and the frame.
python3 cork.py tile | python3 cork.py props"""
import os, sys, math
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../img/board/"); os.makedirs(OUT, exist_ok=True)
def tile(n=640):
    import numpy as np, cv2; from scipy.spatial import cKDTree
    g = np.random.default_rng(8); H = np.zeros((n, n), np.float32); C = np.zeros((n, n, 3), np.float32); yy, xx = np.mgrid[0:n, 0:n].astype(np.float32); W = lambda s, a: cv2.resize(np.tile(g.normal(0, 1, (n // s, n // s)).astype(np.float32), (3, 3)), (3 * n, 3 * n), interpolation=cv2.INTER_CUBIC)[n:2 * n, n:2 * n] * a
    X, Y = xx + W(20, 2.2) + W(8, 1.1), yy + W(20, 2.2) + W(8, 1.1)
    # crumbs of three sizes pressed together. Each has its own colour and its own height
    p = np.concatenate([g.uniform(0, n, (int(n * n / a), 2)) for a in (420, 150, 60)]); q = np.concatenate([p + (i * n, j * n) for i in (-1, 0, 1) for j in (-1, 0, 1)]); d, k = cKDTree(q).query(np.c_[X.ravel(), Y.ravel()], k=2); k = k[:, 0] % len(p); gap = (d[:, 1] - d[:, 0]).reshape(n, n).astype(np.float32); k = k.reshape(n, n)
    tone = g.normal(0, 1, len(p)); pal = np.float32([[88, 138, 184], [74, 122, 170], [100, 152, 198], [58, 98, 142], [44, 74, 108]]); c = pal[g.choice(5, len(p), p=[.34, .29, .22, .11, .04])] * (1 + .07 * tone[:, None]); C = c[k].astype(np.float32); H = np.clip(gap / 2.6, 0, 1) ** .7 * 2.2 + g.normal(0, .8, len(p))[k].astype(np.float32) + W(2, .35) + W(4, .4)
    # dark flecks of bark
    f = W(10, 1) + W(5, .6); m = np.clip((f - 2.0) * 2.2, 0, 1)[..., None]; C = C * (1 - m * .62); H -= m[..., 0] * 1.6
    P = lambda a: cv2.GaussianBlur(np.tile(a, (3, 3)), (0, 0), .8)[n:2 * n, n:2 * n]; H = P(H); gx = np.roll(H, -1, 1) - np.roll(H, 1, 1); gy = np.roll(H, -1, 0) - np.roll(H, 1, 0); L = 1 + np.clip((-gx * .55 - gy * .75) * .16, -.42, .34); ao = .80 + .20 * np.clip(gap / 2.2, 0, 1); C = C * (L * ao)[..., None] * (1 + g.normal(0, .018, (n, n, 1))); C = C * .80 + C.mean((0, 1)) * .14
    cv2.imwrite(OUT + "cork.webp", C.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 72])
def props():
    sys.argv = ["x", "none"]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from props import clear, mat, obj, area, camera, world, D, bpy, rad, wire; import bmesh, random, props as Q; Q.OUT = OUT
    def lathe(prof, m, n=48):
        V = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in prof for i in range(n)]; F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)]; return obj("lathe", V, F + [tuple(range((len(prof) - 1) * n, len(prof) * n))], m, smooth=True)
    for name, col in (("red", (.42, .012, .010)), ("blue", (.012, .055, .26)), ("yellow", (.62, .33, .012)), ("white", (.62, .60, .55)), ("green", (.012, .16, .055))):
        s = clear(144, 144, 96, True); world((1, .97, .92), .35); g = obj("g", [(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [(0, 1, 2, 3)], mat("g", (.4, .3, .2), .9)); g.is_shadow_catcher = True
        lathe([(.0045, .004), (.0050, .0045), (.0050, .0058), (.0034, .0066), (.0028, .0085), (.0028, .0120), (.0036, .0140), (.0056, .0152), (.0060, .0160), (.0060, .0172), (.0055, .0180), (.0040, .0183), (.0015, .0184)], mat("p", col, .22)); wire("n", [(0, 0, -.002), (0, 0, .001), (0, 0, .003), (0, 0, .006)], .0006, mat("st", (.6, .6, .6), .3, 1)); area((-.10, .13, .22), (0, 0, 0), .03, .62, (1, .95, .86)); area((.2, .1, .3), (0, 0, 0), .2, .25); c = camera((0, -.017, .10), (.001, -.001, .008), 21); Q.shoot("pin_" + name)
    s = clear(128, 128, 96, True); world(pano="mv/packages/shared-assets/environments/lebombo_1k.hdr", k=1.1); P = [(math.cos(math.pi / 2 + i * math.pi / 5) * (1 if i % 2 == 0 else .47), math.sin(math.pi / 2 + i * math.pi / 5) * (1 if i % 2 == 0 else .47)) for i in range(10)]; V = [(0, 0, .16)] + [(x, y, .02) for x, y in P] + [(x * 1.06, y * 1.06, .0) for x, y in P]; F = [(0, i + 1, (i + 1) % 10 + 1) for i in range(10)] + [(i + 1, i + 11, (i + 1) % 10 + 11, (i + 1) % 10 + 1) for i in range(10)]
    gold = mat("gold", (.86, .50, .10), .30, 1, bump=.35, scale=9, detail=8); obj("star", V, F, gold); area((-2, 3, 4), (0, 0, 0), 1, 260, (1, .95, .85)); camera((0, 0, 6), (0, 0.01, 0), 21.5); Q.shoot("star")
if sys.argv[1] == "tile": tile()
else: props()
