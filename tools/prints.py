"""Shoe prints pressed into a dirt trail, for the scene photo in "Are You OK?". The ground is a height map drawn here, then lit in Blender with a torch held low, the way prints are photographed.
pip install bpy opencv-python, then: PROPS=/tmp/props python3 prints.py"""
import os, sys, numpy as np, cv2
sys.argv = sys.argv[:1] + ["none"]; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from props import *
W, H, MM = 1.00, .80, 3000; w, h = round(W * MM), round(H * MM); g = np.random.default_rng(8)
def fbm(s, n=6, r=.55, seed=0):
    q = np.random.default_rng(seed); o = np.zeros((h, w), np.float32); a = 1.
    for i in range(n): k = 2 ** i / s; o += a * cv2.resize(q.normal(0, 1, (max(2, int(h * k)) + 3, max(2, int(w * k)) + 3)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC); a *= r
    return o / o.std()
def sole(kind, L=.262):
    """how deep each spot of a running shoe pushes, 0 to 1, heel at the bottom. kind 0: bars and chevrons. kind 1: small blocks"""
    n = round(L * MM); m = round(.112 * MM); y, x = np.mgrid[0:n, 0:m].astype(np.float32); v = 1 - y / n; u = (x / m - .5) * .112
    half = np.interp(v, [0, .02, .06, .14, .28, .42, .56, .70, .80, .90, .96, 1], [0, .018, .027, .0325, .0300, .0275, .0340, .0445, .0450, .0365, .0240, 0]); mid = np.interp(v, [0, .25, .5, .75, 1], [0, .001, .006, .004, -.006]); d = half - np.abs(u - mid); body = np.clip(d / .0022, 0, 1)
    if kind == 0:
        s = (v * L * 1000 + np.abs(u - mid) * 1000 * .55) % 15.; lug = np.clip(np.minimum(s, 15 - s) / 1.1 - 1.7, 0, 1); lug *= np.clip(np.abs(np.abs(u - mid) - .012) / .0009 - .9, 0, 1); lug *= 1 - .8 * np.exp(-((v - .42) / .055) ** 2) * (np.abs(u - mid) < .017)
    else:
        a = v * L * 1000; b = (u - mid) * 1000 + 5.5 * (np.floor(a / 9.6) % 2); s = np.minimum(np.minimum(a % 9.6, 9.6 - a % 9.6), np.minimum(b % 11, 11 - b % 11)); lug = np.clip(s / .9 - 1.2, 0, 1); lug *= 1 - .9 * np.exp(-((v - .44) / .05) ** 2)
    press = .62 + .38 * np.interp(v, [0, .08, .25, .45, .7, .85, 1], [.7, 1, .75, .25, .9, 1, .8]); return (body * (.50 + .50 * lug) * press).astype(np.float32), body.astype(np.float32)
ground = fbm(900, 5, .5, 1) * .0030 + fbm(120, 6, .62, 2) * .0011 + fbm(14, 3, .7, 3) * .00035
def press(kind, cx, cy, ang, left, deep, L=.262, fade=None):
    global ground
    p, b = sole(kind, L); p, b = (p[:, ::-1], b[:, ::-1]) if left else (p, b); n, m = p.shape; M = cv2.getRotationMatrix2D((m / 2, n / 2), -ang, 1); M[0, 2] += (cx + W / 2) * MM - m / 2; M[1, 2] += (H / 2 - cy) * MM - n / 2
    P = cv2.warpAffine(p.copy(), M, (w, h), flags=cv2.INTER_LINEAR); B = cv2.warpAffine(b.copy(), M, (w, h)); wob = fbm(26, 4, .6, int(cx * 1e4) % 997 + 5); hold = np.clip(.86 + .20 * fbm(150, 3, .6, int(cy * 1e4) % 991 + 9), .25, 1.1); (fade is not None) and hold.__imul__(fade)
    P = cv2.GaussianBlur(P, (0, 0), 1.6) * hold; out = cv2.GaussianBlur(B, (0, 0), 13) * (1 - B); base = cv2.GaussianBlur(ground, (0, 0), 16); ground = ground * (1 - .72 * B * hold) + base * .72 * B * hold; ground += -P * deep + out * deep * .42 * (1 + .55 * wob) + B * wob * .00028
press(0, -.150, .010, 4, True, .0140); press(1, .135, .055, -3, False, .0130, .254)
v = np.linspace(1, 0, h, dtype=np.float32)[:, None]; press(1, .02, -.375, -6, True, .0120, .254, np.ones((h, w), np.float32) * .8); press(0, .03, .392, 7, False, .0125)
# colour: dry crust on top, damp and darker where the soil was pushed down
hi = ground - cv2.GaussianBlur(ground, (0, 0), 40); damp = np.clip(-hi / .006 + .28 * fbm(300, 5, .55, 21), 0, 1)[..., None]; dry = np.array([.082, .122, .165]); wet = np.array([.034, .053, .078]); c = dry * (1 - damp) + wet * damp; c = c * (1 + .13 * fbm(40, 6, .75, 22)[..., None] + .10 * fbm(5, 2, .7, 23)[..., None]); cv2.imwrite(OUT + "dirt_col.png", (np.clip(c, .004, 1) ** (1 / 2.2) * 255).astype(np.uint8))

clear(1200, 900, 96); world(pano="mv/packages/shared-assets/environments/whipple_creek_regional_park_04_1k.hdr", k=.16)
soil = mat("soil", img=OUT + "dirt_col.png", rough=.94, bump=.35, scale=2400, detail=4); k = 2; Z = ground[::k, ::k]; hh, ww = Z.shape; X, Y = np.meshgrid(np.linspace(-W / 2, W / 2, ww), np.linspace(H / 2, -H / 2, hh)); V = np.stack([X, Y, Z], -1).reshape(-1, 3).astype(np.float32); i = np.arange(hh * ww).reshape(hh, ww); F = np.stack([i[1:, :-1], i[1:, 1:], i[:-1, 1:], i[:-1, :-1]], -1).reshape(-1, 4)
me = D.meshes.new("dirt"); me.vertices.add(len(V)); me.vertices.foreach_set("co", V.ravel()); me.loops.add(F.size); me.loops.foreach_set("vertex_index", F.ravel().astype(np.int32)); me.polygons.add(len(F)); me.polygons.foreach_set("loop_start", np.arange(0, F.size, 4, dtype=np.int32)); me.polygons.foreach_set("loop_total", np.full(len(F), 4, np.int32)); me.update(calc_edges=True); l = me.uv_layers.new(); uv = np.stack([V[:, 0] / W + .5, V[:, 1] / H + .5], -1)[F.ravel()]; l.data.foreach_set("uv", uv.ravel().astype(np.float32)); me.polygons.foreach_set("use_smooth", np.ones(len(F), bool)); me.materials.append(soil); o = D.objects.new("dirt", me); bpy.context.collection.objects.link(o)
z = lambda x, y: float(ground[int(np.clip((H / 2 - y) * MM, 0, h - 1)), int(np.clip((x + W / 2) * MM, 0, w - 1))])
def rest(o):
    for q in o.data.vertices: q.co.z += z(q.co.x, q.co.y)
for n, m, lo, hi_, s in ((9000, mat("crumb", (.115, .080, .054), .95), .0003, .0026, 3), (520, mat("crumb2", (.075, .052, .036), .95, bump=.4, scale=900), .0012, .0055, 4), (170, mat("stone", (.20, .19, .175), .8, bump=.3, scale=700, var=.4), .0012, .0100, 6)): rest(grit(n, (-.48, .48, -.38, .38), m, lo, hi_, s))
R = random.Random(4); need = [mat("needle%d" % q, col, .7) for q, col in enumerate(((.18, .085, .030), (.12, .058, .024), (.21, .125, .050)))]
for _ in range(620):
    x, y, a, L = R.uniform(-.48, .48), R.uniform(-.38, .38), R.uniform(0, 6.28), R.uniform(.018, .042); pts = []
    for t in range(5): q = t / 4 - .5; px, py = x + math.cos(a) * L * q, y + math.sin(a) * L * q + .10 * L * (q * q - .1) * R.choice((-1, 1)); pts.append((px, py, max(z(px, py), (z(x - math.cos(a) * L * .4, y - math.sin(a) * L * .4) + z(x + math.cos(a) * L * .4, y + math.sin(a) * L * .4)) / 2 - .001) + .0006))
    wire("n", pts, .00052, R.choice(need))
tw = mat("twig", (.085, .060, .042), .9, bump=.6, scale=600)
for x, y, a, L, r in ((-.33, -.16, .5, .13, .0022), (.31, -.21, 2.2, .10, .0017), (-.02, .20, 1.2, .07, .0014)): wire("t", [(x + math.cos(a) * L * q + .006 * fold(q, x, 5), y + math.sin(a) * L * q + .006 * fold(q, y, 5, 3), z(x, y) + .003) for q in np.linspace(0, 1, 7)], r, tw)
e = marker(8, 0, 1.); e.location = (-.012, .150, z(-.01, .15) - .0015); e.rotation_euler = (0, 0, rad(-9))
from PIL import Image as Im, ImageDraw as Dr, ImageFont as Fo
r_ = Im.new("RGB", (1500, 260), (232, 230, 222)); d_ = Dr.Draw(r_); ft = Fo.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf", 74)
for q in range(1, 145): d_.line([(30 + q * 10, 0), (30 + q * 10, 104 if q % 10 == 0 else 78 if q % 5 == 0 else 50)], fill=(24, 24, 24), width=3)
for q in range(1, 15): d_.text((30 + q * 100, 112), str(q), font=ft, fill=(24, 24, 24), anchor="mt")
for q in range(14): d_.rectangle([30 + q * 100, 222, 130 + q * 100, 246], fill=(24, 24, 24) if q % 2 else (232, 230, 222))
r_.save(OUT + "ruler.png")
sc = card("ruler", .150, .026, .001, .0011, mat("rl", img=OUT + "ruler.png", rough=.45, dust=.15), mat("rs", (.75, .74, .70), .5)); sc.location = (-.010, -.075, z(-.01, -.075) + .0035); sc.rotation_euler = (rad(1), rad(-1.4), rad(86))
area((-1.05, .30, .27), (0, 0, 0), .03, 15, (1, .93, .80)); area((.2, -.9, 1.2), (0, 0, 0), .5, 1.6, (.85, .93, 1)); camera((.012, -.33, .70), (0, -.022, 0), 50, -1.5, 11); shoot("sc_trail")
