"""The four feet nobody had counted, for "Somebody Home": a narrow room behind a closet, lit by the flash of the camera.
pip install bpy, then: PROPS=/tmp/props python3 room.py"""
import os, sys, math; sys.argv = ["x", "none"]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from props import *
clear(1200, 900, 128); world((.5, .6, .8), .010); R = random.Random(3); W, L, H = 1.24, 3.3, 2.35
wall = boards("wall", (.36, .29, .215), .5, 2.4); floor = boards("floor", (.20, .15, .105), .7, 1.7); plaster = mat("plaster", (.42, .39, .33), .92, bump=.5, scale=60, var=.35, dust=.3)
def quad(n, a, b, c, d, m, u=1, v=1): o = obj(n, [a, b, c, d], [(0, 1, 2, 3)], m); l = o.data.uv_layers.new(); [setattr(l.data[i], "uv", q) for i, q in enumerate(((0, 0), (u, 0), (u, v), (0, v)))]; return o
def box(n, x, y, z, w, d, h, m, turn=0, bev=.004):
    V = [(sx * w / 2, sy * d / 2, sz * h) for sz in (0, 1) for sy in (-1, 1) for sx in (-1, 1)]; o = obj(n, V, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], m, lambda c: (c.x * 1.3 + c.z * .4 + .3, c.y * 1.3 + c.z + .2)); o.location = (x, y, z); o.rotation_euler = (0, 0, rad(turn)); b = o.modifiers.new("b", "BEVEL"); b.width = bev; b.segments = 2; return o
quad("fl", (-W / 2, 0, 0), (W / 2, 0, 0), (W / 2, L, 0), (-W / 2, L, 0), floor, 1.2, 3); quad("ce", (-W / 2, 0, H), (-W / 2, L, H), (W / 2, L, H), (W / 2, 0, H), plaster)
box("back", 0, L + .03, 0, W, .05, H, plaster)
for s in (-1, 1):  # the backs of two other rooms: studs, and the boards between them
    for k in range(9): z = k * .262; b = box("lap", s * (W / 2 + .012 + .003 * R.random()), L / 2, z, .022, L, .256, wall, R.uniform(-.12, .12), .003)
    for y in (.42, .83, 1.24, 1.65, 2.06, 2.47, 2.88): box("stud", s * (W / 2 - .026), y + R.uniform(-.01, .01), 0, .042, .040, H, wall, R.uniform(-.8, .8), .003)
# mattress, sheet and a blanket thrown off in a hurry
tick = mat("tick", (.50, .47, .41), .95, bump=.35, scale=700, dust=.35, var=.25); wool = mat("wool", (.090, .112, .092), .98, bump=.7, scale=1100, var=.25); cot = mat("cot", (.46, .45, .42), .95, bump=.25, scale=800, dust=.18)
m = box("mat", .10, 2.05, .0, .80, 1.86, .135, tick, 0, .035)
def cloth(n, x, y, w, l, ma, seed, amp, base, turn=0, edge=.0):
    def z(u, v): f = amp * (fold(u * w, v * l, 5.2, seed) * .75 + fold(u * w, v * l, 13, seed + 4) * .28) + amp * .7 * max(0, fold(u * .8, v * l, 3.1, seed + 9)) * 1.6; X = x + (u * w * math.cos(rad(turn)) - v * l * math.sin(rad(turn))) / 2; d = max(0, abs(X - .10) - .385); return base + max(-.012 if d == 0 else -9, f) - min(base - .012, d * 1.35)
    o = sheet(n, w, l, ma, z, 150, .004); o.location = (x, y, 0); o.rotation_euler = (0, 0, rad(turn)); return o
sh_ = cloth("sheet", .10, 2.10, .84, 1.70, cot, 2, .012, .146); hd = obj("lump", [(-.12, 1.62, .15), (.22, 1.70, .15), (.20, 1.92, .15), (-.10, 1.86, .15), (-.03, 1.70, .235), (.12, 1.76, .225), (.10, 1.84, .22), (-.02, 1.80, .23)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (0, 3, 2, 1)], cot)
fl2 = obj("fl2", [(-1, 0, .002), (1, 0, .002), (1, 3.3, .002), (-1, 3.3, .002)], [(0, 1, 2, 3)], None); w_ = sheet("wool", 1.12, 1.18, wool, lambda u, v: .07 * fold(u, v, 1.7, 3) + .05 * math.sin(u * 5 + v * 2), 100, .0035); w_.modifiers.clear(); w_.location = (.05, 1.60, .46); w_.rotation_euler = (rad(4), rad(-9), rad(17)); bpy.context.view_layer.update(); drop(w_, [sh_, m, hd, fl2], 75, 1.2); hd.hide_render = True; w_.location.z += .013; fl2.hide_render = True
q_ = w_.modifiers.new("t", "SOLIDIFY"); q_.thickness = .0045; q_ = w_.modifiers.new("s", "SUBSURF"); q_.render_levels = 1
p = sheet("pillow", .52, .34, cot, lambda u, v: .205 + .062 * (max(0, 1 - abs(u) ** 3.2) * max(0, 1 - abs(v) ** 3.2)) ** .5 - .030 * math.exp(-((u * 1.2) ** 2 + (v * 1.5) ** 2) * 3) + .006 * fold(u, v, 5, 3), 70, .01); p.location = (.10, 2.72, -.06); p.rotation_euler = (rad(-7), 0, rad(-6))
# a crate with the telephone on it
cr = boards("crate", (.42, .31, .19), .3, 3.); cx, cy = -.44, 1.02
for z in (.02, .125, .23): box("sl", cx, cy - .15, z, .30, .014, .085, cr, 0, .002); box("sl", cx + .15, cy, z, .014, .30, .085, cr, 0, .002)
box("top", cx, cy, .318, .32, .32, .014, cr, 1.5, .002)
bk = mat("phone", (.32, .27, .185), .42, bump=.04, scale=900, dust=.35); dk = mat("keys", (.09, .08, .07), .5); lt = mat("key", (.52, .49, .42), .5, dust=.3)
b = box("ph", cx - .01, cy - .01, .332, .150, .205, .052, bk, 24, .012); b.data.vertices[4].co.z -= .024; b.data.vertices[5].co.z -= .024
ca, sa = math.cos(rad(24)), math.sin(rad(24)); at = lambda u, v, q: (cx - .01 + u * ca - v * sa, cy - .01 + u * sa + v * ca, q)
for r in range(4):
    for c in range(3): u, v = .018 + (c - 1) * .021 + .010, -.066 + r * .020; q = at(u, v, .3365 + (.052 - .024) + (v + .1025) / .205 * .024 - .0035); box("k", *q, .015, .013, .006, lt, 24, .002)
def bar(pts, r, m): return wire("w", pts, r, m)
h0 = [at(-.048 - .003 * math.sin(k / 8 * math.pi), -.105 + k * .0262, .402 + .008 * math.sin(k / 8 * math.pi)) for k in range(9)]; bar(h0, .0125, bk)
for v in (-.098, .098): q = at(-.048, v, .386); c = card("cup", .052, .052, .0258, .030, bk, bk); c.location = q
co = []; a0, a1 = Vector(at(-.05, -.115, .39)), Vector(at(.03, .11, .345))
for k in range(260): t = k / 259; s = a0.lerp(a1, t) + Vector((.02 + .10 * math.sin(t * math.pi), -.16 * math.sin(t * math.pi), -.0)); s.z = max(.337, s.z - .06 * math.sin(t * math.pi)); a = k * .9; co.append((s.x + .0052 * math.cos(a), s.y + .0026 * math.cos(a), s.z + .0056 * (1 + math.sin(a))))
bar(co, .0013, bk); bar([(cx - .05, cy + .12, .345), (cx - .13, cy + .19, .30), (cx - .155, cy + .25, .10), (cx - .15, cy + .34, .012), (cx - .14, cy + .8, .008), (-W / 2 + .03, 2.4, .010)], .0021, lt)
# library books, tins, a mug, a jar of water
cols = [(.23, .05, .045), (.06, .09, .16), (.30, .25, .14), (.07, .12, .08), (.16, .13, .19), (.33, .31, .27), (.10, .055, .035)]; z = .0; pg = mat("pages", (.50, .46, .36), .9, bump=.6, scale=1200)
for k, c in enumerate(cols):
    w, d, t = R.uniform(.135, .165), R.uniform(.20, .235), R.uniform(.018, .040); tu = R.uniform(-16, 14); x, y = -.42 + R.uniform(-.012, .012), 1.50 + R.uniform(-.012, .012); cv = mat("cv%d" % k, c, .55, bump=.1, scale=500, dust=.22); box("bk", x, y, z, w, d, .003, cv, tu, .0008); box("pg", x + .002, y, z + .003, w - .010, d - .010, t, pg, tu, .001); box("bk", x, y, z + t + .003, w, d, .003, cv, tu, .0008); box("sp", x - math.cos(rad(tu)) * w / 2, y - math.sin(rad(tu)) * w / 2, z, .004, d, t + .006, cv, tu, .001); z += t + .0065
def tin(x, y, z, r, h, m, lid=None, tilt=0):
    n = 40; prof = [(r * .97, 0), (r, .003), (r, h - .003), (r * .97, h)]; V = [(q * math.cos(2 * math.pi * i / n), q * math.sin(2 * math.pi * i / n), zz) for q, zz in prof for i in range(n)]; F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(3) for i in range(n)] + [tuple(range(3 * n, 4 * n))]; o = obj("tin", V, F, m, smooth=False); o.location = (x, y, z); o.rotation_euler = (rad(tilt), 0, R.uniform(0, 6)); (lid and o.data.materials.append(lid)); (lid and setattr(o.data.polygons[-1], "material_index", 1)); [setattr(p, "use_smooth", True) for p in o.data.polygons[:-1]]; return o
st2 = mat("lids", (.42, .41, .39), .55, .4, bump=.05, scale=300); st = mat("steel", (.55, .54, .52), .32, 1, bump=.05, scale=300); red = mat("red", (.26, .045, .03), .5, dust=.15); grn = mat("grn", (.05, .13, .07), .5, dust=.15); cream = mat("cream", (.50, .44, .30), .5, dust=.15); hole = mat("hole", (.01, .008, .006), .8)
for x, y, m_ in ((-.185, .985, red), (-.105, .965, grn), (-.150, 1.055, red), (-.065, 1.045, cream)): tin(x, y, 0, .0365, .108, m_, st2)
tin(.035, .985, 0, .0365, .108, st, hole); tin(cx + .10, cy + .10, .332, .040, .092, mat("mug", (.42, .42, .40), .3, dust=.15), hole)
# the old window, painted over from the inside
pa = mat("paint", (.115, .125, .105), .7, bump=.7, scale=40, var=.3, dust=.2); fr = mat("frame", (.36, .34, .29), .7, bump=.4, scale=80, dust=.3); wx = -W / 2 + .012
box("pane", wx, 1.86, 1.12, .012, .36, .62, pa)
for y, z, d, hh in ((1.86, 1.10, .46, .05), (1.86, 1.72, .46, .05), (1.655, 1.12, .05, .62), (2.065, 1.12, .05, .62), (1.86, 1.415, .40, .028)): box("fr", wx + .012, y, z, .034, d, hh, fr, 0, .003)
# coat on a nail, marks counted on a stud, grit
c = sheet("coat", .40, .80, mat("coat", (.030, .036, .048), .96, bump=.4, scale=700), lambda u, v: .035 + .030 * fold(u * 2.2, v * .5, 2.3, 5) + .020 * math.cos(u * 9 + v) * (1 - v) * .5 + .02 * (1 - v), 90, .004, lambda x, y: (x * (.38 + .62 * min(1, (1 - y) * 1.15) ** .6), y)); c.location = (W / 2 - .06, 1.44, 1.22); c.rotation_euler = (rad(90), 0, rad(-90)); wire("nail", [(W / 2 - .04, 1.44, 1.622), (W / 2 - .09, 1.44, 1.628)], .003, st)
for y in (.8315,):
    for k in range(38): zz = 1.52 - (k // 10) * .072 - (k % 10) * .0056 * 0; xx = 0; y0 = y - .016 + (k % 10) * .0036; wire("tally", [(W / 2 - .0478, y0, zz), (W / 2 - .0478, y0 + R.uniform(-.0008, .0008), zz + .046)], .00065, hole)
grit(1500, (-W / 2, W / 2, .1, 1.3), mat("dust", (.20, .165, .12), .95), .0006, .005, 5); rest = 0
area((.05, -.06, 1.63), (-.04, 1.5, .35), .045, 34, (1, .96, .90)); area((-W / 2 + .06, 1.86, 1.42), (0, 1.9, 1.2), .25, .10, (.55, .68, 1)); camera((-.05, -.26, 1.50), (-.055, 1.62, .42), 66, 1.6); shoot("room")
