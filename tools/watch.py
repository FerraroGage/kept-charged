"""The smartwatches, in Blender: python3 watch.py [finch] [finch-sand] [size]. pip install bpy first."""
import os, sys, math; ARG = sys.argv[1:]; sys.argv = ["x", "none"]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from props import *; import props as Q; from mathutils import noise as Z
OUT0 = os.path.join(HERE, "../phones/"); K = float(ARG.pop()) if ARG and ARG[-1].replace(".", "").isdigit() else 1.
def lathe(prof, m, n=128, cap=True): V = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in prof for i in range(n)]; F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)]; return obj("lathe", V, F + ([tuple(range((len(prof) - 1) * n, len(prof) * n))] if cap else []), m, smooth=True)
def strap(y0, sg, m, L, w0, w1, holes, drop, grooves=True):
    """a rubber strap, thick, with soft edges, running off along y"""
    N, M = 150, 26; V = []; F = []
    for j in range(N + 1):
        t = j / N; w = w0 + (w1 - w0) * min(1, t * 1.7) ** .8; y = y0 + sg * L * t; z = -.0022 - drop * t ** 1.6
        for i in range(M + 1): u = i / M * 2 - 1; e = max(0, 1 - abs(u) ** 7) ** .5; h = .0014 * e + (.00045 * max(0, math.cos(t * L / .0062 * 2 * math.pi)) * (abs(u) < .72) * (t > .10) if grooves else 0); V.append((u * w / 2, y, z + h))
    for j in range(N):
        for i in range(M): a = j * (M + 1) + i; F.append((a, a + 1, a + M + 2, a + M + 1) if sg > 0 else (a + M + 1, a + M + 2, a + 1, a))
    o = obj("strap", V, F, m, smooth=True); d = o.modifiers.new("t", "SOLIDIFY"); d.thickness = .0024; d.offset = -1
    for k in range(holes): t = .36 + k * .085; c = card("hole", .0042, .0026, .0012, .0012, D.materials["void"], D.materials["void"]); c.location = (0, y0 + sg * L * t, -.0022 - drop * t ** 1.6 + .00112)
def watch(metal, rubber, crack, top):
    void = mat("void", (.002, .002, .002), .9); M = mat("case", metal, .30, 1, bump=.02, scale=900); R = mat("rubber", rubber, .62, bump=.10, scale=2600, dust=.10 if top else .05); G = mat("glass", (.002, .002, .003), .035)
    lathe([(.0150, -.0052), (.0196, -.0050), (.0214, -.0030), (.0219, .0000), (.0216, .0022), (.0207, .0036), (.0198, .0041), (.0192, .0040), (.0188, .0034)], M, cap=False); lathe([(.0190, .0030), (.0188, .0037), (.0180, .00385)], mat("bez", (.012, .012, .014), .3), cap=False); lathe([(.0181, .00380), (.0177, .0040), (.0165, .00405)], G)
    for s in (1, -1):  # lugs
        for q in (1, -1): c = card("lug", .0050, .0110, .0021, .0046, M, M); c.location = (q * .0104, s * .0200, -.0016); c.rotation_euler = (rad(-12 * s), 0, rad(-9 * q * s))
    for y, r, l in ((.0000, .0036, .0034), (.0088, .0019, .0020), (-.0088, .0019, .0020)):
        c = lathe([(r * .82, 0), (r, .0005), (r, l * .8), (r * .84, l), (r * .3, l)], M, 40); c.rotation_euler = (0, rad(90), 0); x = math.sqrt(max(0, .0216 ** 2 - y * y)); c.location = (x - .0006, y, -.0002); c.rotation_euler = (0, rad(90), math.atan2(y, x))
    strap(.0200, 1, R, .115, .0186, .0186, 0, .034); strap(-.0200, -1, R, .125, .0186, .0180, 6, .036)
    b = card("buckle", .0235, .0150, .0030, .0022, M, M); b.location = (0, .118, -.0335)
def finish(name, w, h): s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = round(w * K), round(h * K); Q.OUT = OUT0 + name.split("/")[0] + "/"; os.makedirs(Q.OUT, exist_ok=True); shoot(name.split("/")[1])
def lights(k=1): world((.75, .82, 1), .16 * k); area((-.12, .16, .24), (0, 0, 0), .12, .85 * k, (1, .93, .82)); area((.22, -.05, .16), (0, 0, 0), .10, .22 * k, (.8, .9, 1)); area((0, .02, .5), (0, 0, 0), .35, .5 * k)
for name, metal, rubber, crack in (("finch", (.20, .21, .23), (.045, .010, .012), 1), ("finch-sand", (.60, .44, .30), (.42, .36, .29), 0)):
    if ARG and name not in ARG: continue
    clear(780, 1560, 96, True); lights(); watch(metal, rubber, crack, 1); c = camera((.0012, 0, .30), (.0012, .00001, 0), 16.4); c.data.type = "ORTHO"; c.data.sensor_fit = "HORIZONTAL"; c.data.ortho_scale = .0475; finish(name + "/worn", 780, 1560)
    clear(420, 700, 96, True); lights(); watch(metal, rubber, crack, 0); c = camera((.0, -.02, .5), (0, .0001, -.004), 14); c.data.type = "ORTHO"; c.data.sensor_fit = "VERTICAL"; c.data.ortho_scale = .168; finish(name + "/body", 380, 640)
