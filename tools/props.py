"""Things that lie on or stand in the photos, built in Blender so the light and shadows are real.
pip install bpy, then: python3 props.py [badge] [slip] [rota] [keys] [clip] [markers]
Reads the drawn cards from CARDS (default /tmp) and the panoramas from PANO_DIR. Writes to PROPS (default /tmp/props)."""
import bpy, os, sys, math, random
from mathutils import Vector, noise, Euler
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.abspath(os.environ.get("PANO_DIR", HERE + "/../../src")) + "/"; CARDS = os.environ.get("CARDS", "/tmp") + "/"; OUT = os.environ.get("PROPS", "/tmp/props") + "/"
only = sys.argv[1:]; want = lambda n: not only or n in only; D = bpy.data; rad = math.radians

def clear(w, h, samples=96, clearfilm=False):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.max_bounces = 5
    s.render.resolution_x, s.render.resolution_y = w, h; s.render.film_transparent = clearfilm; s.view_settings.view_transform = "Standard"; s.world = D.worlds.new("w"); s.world.use_nodes = True; return s
def nodes(m): m.use_nodes = True; return m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes["Principled BSDF"]
def mat(name, col=(.5, .5, .5), rough=.6, metal=0, img=None, bump=0, scale=200, detail=6, dust=0, var=.0, ior=None, sheen=0):
    m = D.materials.new(name); N, L, B = nodes(m); B.inputs["Roughness"].default_value = rough; B.inputs["Metallic"].default_value = metal; B.inputs["Base Color"].default_value = (*col, 1)
    if sheen: B.inputs["Sheen Weight"].default_value = sheen
    tc = N.new("ShaderNodeTexCoord"); src = None
    if img: t = N.new("ShaderNodeTexImage"); t.image = D.images.load(img, check_existing=True); t.interpolation = "Cubic"; L.new(tc.outputs["UV"], t.inputs[0]); src = t.outputs[0]
    if var:
        n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 14; n.inputs["Detail"].default_value = 9; L.new(tc.outputs["Object"], n.inputs["Vector"]); r = N.new("ShaderNodeMapRange"); r.inputs[3].default_value = 1 - var; r.inputs[4].default_value = 1 + var * .5; L.new(n.outputs[0], r.inputs[0])
        x = N.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs[0].default_value = 1; x.inputs[6].default_value = (*col, 1); (src and L.new(src, x.inputs[6])); L.new(r.outputs[0], x.inputs[7]); src = x.outputs[2]
    if dust:
        n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 38; n.inputs["Detail"].default_value = 12; n.inputs["Roughness"].default_value = .72; L.new(tc.outputs["Object"], n.inputs["Vector"]); r = N.new("ShaderNodeMapRange"); r.inputs[1].default_value = .42; r.inputs[2].default_value = .72; r.inputs[3].default_value = dust * .12; r.inputs[4].default_value = dust; L.new(n.outputs[0], r.inputs[0])
        x = N.new("ShaderNodeMix"); x.data_type = "RGBA"; L.new(r.outputs[0], x.inputs[0]); x.inputs[6].default_value = (*col, 1); (src and L.new(src, x.inputs[6])); x.inputs[7].default_value = (.27, .235, .19, 1); src = x.outputs[2]
        q = N.new("ShaderNodeMapRange"); q.inputs[3].default_value = rough; q.inputs[4].default_value = .95; L.new(r.outputs[0], q.inputs[0]); L.new(q.outputs[0], B.inputs["Roughness"])
    if src: L.new(src, B.inputs["Base Color"])
    if bump:
        n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = detail; L.new(tc.outputs["Object"], n.inputs["Vector"]); b = N.new("ShaderNodeBump"); b.inputs["Strength"].default_value = bump; b.inputs["Distance"].default_value = .002; L.new(n.outputs[0], b.inputs["Height"]); L.new(b.outputs[0], B.inputs["Normal"])
    return m
def boards(name, tint, dust, u=1.6):
    """old timber: the grain photo, tinted, with its own bumps"""
    m = mat(name, tint, .8); N, L, B = nodes(m); tc = N.new("ShaderNodeTexCoord"); mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (u, u, 1); L.new(tc.outputs["UV"], mp.inputs[0]); t = N.new("ShaderNodeTexImage"); t.image = D.images.load(SRC + "wood.png", check_existing=True); t.interpolation = "Cubic"; L.new(mp.outputs[0], t.inputs[0])
    g = N.new("ShaderNodeGamma"); g.inputs[1].default_value = 2.4; L.new(t.outputs[0], g.inputs[0]); x = N.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs[0].default_value = 1; L.new(g.outputs[0], x.inputs[6]); x.inputs[7].default_value = (*tint, 1); src = x.outputs[2]
    n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 9; n.inputs["Detail"].default_value = 14; n.inputs["Roughness"].default_value = .68; L.new(tc.outputs["Object"], n.inputs["Vector"]); r = N.new("ShaderNodeMapRange"); r.inputs[1].default_value = .35; r.inputs[2].default_value = .7; r.inputs[3].default_value = dust * .35; r.inputs[4].default_value = dust; L.new(n.outputs[0], r.inputs[0])
    y = N.new("ShaderNodeMix"); y.data_type = "RGBA"; L.new(r.outputs[0], y.inputs[0]); L.new(src, y.inputs[6]); y.inputs[7].default_value = (.23, .20, .165, 1); L.new(y.outputs[2], B.inputs["Base Color"]); b = N.new("ShaderNodeBump"); b.inputs["Strength"].default_value = 1.; b.inputs["Distance"].default_value = .0030; L.new(t.outputs[0], b.inputs["Height"])
    n2 = N.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = 900; L.new(tc.outputs["Object"], n2.inputs["Vector"]); b2 = N.new("ShaderNodeBump"); b2.inputs["Strength"].default_value = .25 * dust + .05; b2.inputs["Distance"].default_value = .0006; L.new(n2.outputs[0], b2.inputs["Height"]); L.new(b.outputs[0], b2.inputs["Normal"]); L.new(b2.outputs[0], B.inputs["Normal"]); return m
def obj(name, verts, faces, m, uv=None, smooth=False):
    me = D.meshes.new(name); me.from_pydata(verts, [], faces); me.update(); o = D.objects.new(name, me); bpy.context.collection.objects.link(o); (m and me.materials.append(m))
    if uv:
        l = me.uv_layers.new()
        for p in me.polygons:
            for i in p.loop_indices: l.data[i].uv = uv(me.vertices[me.loops[i].vertex_index].co)
    if smooth: [setattr(p, "use_smooth", True) for p in me.polygons]
    return o
def sheet(name, w, h, m, z=lambda x, y: 0, n=70, thick=.00012, cut=None):
    """a sheet of paper or cloth, w by h metres, shaped by z(x, y) with x and y from -1 to 1"""
    k = max(2, round(n * h / w)); V = []; F = []; edge = cut or (lambda x, y: (x, y))
    for j in range(k + 1):
        for i in range(n + 1): x, y = i / n * 2 - 1, j / k * 2 - 1; X, Y = edge(x, y); V.append((X * w / 2, Y * h / 2, z(x, y)))
    for j in range(k):
        for i in range(n): a = j * (n + 1) + i; F.append((a, a + 1, a + n + 2, a + n + 1))
    o = obj(name, V, F, m, lambda c: (c.x / w + .5, c.y / h + .5), True); md = o.modifiers.new("t", "SOLIDIFY"); md.thickness = thick; md.offset = 0; return o
def card(name, w, h, r, t, m, side):
    """a rounded card with thickness and a soft edge"""
    P = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(9): a = rad(a0 + i * 11.25); P.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    n = len(P); V = [(x, y, t / 2) for x, y in P] + [(x, y, -t / 2) for x, y in P]; F = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    o = obj(name, V, F, m, lambda c: (c.x / w + .5, c.y / h + .5)); o.data.materials.append(side)
    for p in o.data.polygons[1:]: p.material_index = 1
    b = o.modifiers.new("b", "BEVEL"); b.width = t * .22; b.segments = 2; b.limit_method = "ANGLE"; return o
def wire(name, pts, r, m, cyclic=False):
    c = D.curves.new(name, "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 4; s = c.splines.new("NURBS"); s.points.add(len(pts) - 1); s.use_endpoint_u = True; s.use_cyclic_u = cyclic; s.order_u = 4
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    o = D.objects.new(name, c); bpy.context.collection.objects.link(o); c.materials.append(m); return o
def grit(n, area, m, lo, hi, seed, z=0):
    """crumbs: small lumpy balls, pressed a little into the floor"""
    import bmesh
    g = random.Random(seed); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1); bv = [v.co.copy() for v in bm.verts]; bf = [[v.index for v in f.verts] for f in bm.faces]; bm.free(); V = []; F = []
    for _ in range(n):
        x, y, s = g.uniform(area[0], area[1]), g.uniform(area[2], area[3]), lo + (hi - lo) * g.random() ** 5; b = len(V); q = Euler((g.uniform(0, 6), g.uniform(0, 6), g.uniform(0, 6))).to_matrix(); k = Vector((g.uniform(.6, 1.3), g.uniform(.6, 1.2), g.uniform(.45, .9)))
        for v in bv: u = q @ Vector((v.x * k.x, v.y * k.y, v.z * k.z)) * (1 + .45 * (g.random() - .5)); V.append((x + u.x * s, y + u.y * s, z + s * .45 + u.z * s))
        F += [[i + b for i in f] for f in bf]
    return obj("grit", V, F, m)
def drop(o, solids, frames=70, stiff=6, squeeze=0):
    """let a cloth fall and fold by itself"""
    sc = bpy.context.scene; sc.frame_start = 1; sc.frame_end = frames
    for q in solids: q.modifiers.new("c", "COLLISION"); q.collision.thickness_outer = .0015; q.collision.cloth_friction = 40
    m = o.modifiers.new("cloth", "CLOTH"); t = m.settings; t.quality = 7; t.mass = .35; t.tension_stiffness = 25; t.compression_stiffness = 25; t.shear_stiffness = 12; t.bending_stiffness = stiff; t.air_damping = 2; c = m.collision_settings; c.use_self_collision = True; c.self_distance_min = .002; c.distance_min = .0015; m.point_cache.frame_end = frames
    for f in range(1, frames + 1): sc.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get(); me = D.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me; return o
def camera(at, look, fov, roll=0, dof=None):
    c = D.cameras.new("c"); c.sensor_fit = "HORIZONTAL"; c.angle = rad(fov); c.clip_start = .005; o = D.objects.new("c", c); bpy.context.collection.objects.link(o); o.location = at; q = (Vector(look) - Vector(at)).to_track_quat("-Z", "Y"); o.rotation_euler = (q @ Euler((0, 0, rad(roll))).to_quaternion()).to_euler(); bpy.context.scene.camera = o
    if dof: c.dof.use_dof = True; c.dof.focus_distance = (Vector(look) - Vector(at)).length; c.dof.aperture_fstop = dof
    return o
def area(at, look, size, power, col=(1, 1, 1)): l = D.lights.new("l", "AREA"); l.size = size; l.energy = power; l.color = col; o = D.objects.new("l", l); bpy.context.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector(look) - Vector(at)).to_track_quat("-Z", "Y").to_euler(); return o
def world(col=None, k=1, pano=None, turn=0):
    w = bpy.context.scene.world; N, L = w.node_tree.nodes, w.node_tree.links; B = N["Background"]; B.inputs[1].default_value = k
    if col: B.inputs[0].default_value = (*col, 1)
    if pano: t = N.new("ShaderNodeTexEnvironment"); t.image = D.images.load(SRC + pano, check_existing=True); m = N.new("ShaderNodeMapping"); m.inputs["Rotation"].default_value = (0, 0, rad(turn)); c = N.new("ShaderNodeTexCoord"); L.new(c.outputs["Generated"], m.inputs[0]); L.new(m.outputs[0], t.inputs[0]); L.new(t.outputs[0], B.inputs[0])
PREVIEW = float(os.environ.get('SIZE', 1))
def shoot(n): s = bpy.context.scene; s.render.resolution_percentage = round(100 * PREVIEW); s.render.filepath = OUT + n + ".png"; s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA" if s.render.film_transparent else "RGB"; s.render.image_settings.color_depth = "16" if s.render.film_transparent else "8"; bpy.ops.render.render(write_still=True)
fold = lambda x, y, s, o=0: noise.noise(Vector((x * s, y * s, o)))

if want("badge"):
    clear(1200, 900, 72); world((.05, .055, .07), .12)
    # the bottom of a wall: rough boards, six years of dust
    B = boards("floor", (.40, .25, .14), .50, 1.); random.seed(5); y = -.42
    for i in range(8):
        w = .125 + random.uniform(-.01, .01); k = random.uniform(0, 3); o = obj("b", [(-.6, 0, 0), (.6, 0, 0), (.6, w, 0), (-.6, w, 0), (-.6, 0, -.02), (.6, 0, -.02), (.6, w, -.02), (-.6, w, -.02)], [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], B, lambda c, k=k, i=i: (c.y * 1.9 + k, c.x * 1.9 + k * 2)); o.location = (0, y, random.uniform(-.0012, .0012)); b = o.modifiers.new("b", "BEVEL"); b.width = .0016; b.segments = 2; y += w + random.uniform(.0025, .006)
    stud = obj("stud", [(-.6, .34, 0), (.6, .34, 0), (.6, .34, .5), (-.6, .34, .5)], [(0, 1, 2, 3)], boards("stud", (.42, .29, .17), .35, 1.), lambda c: (c.z * 1.7, c.x * 1.7))
    # the edge of a dark wool coat, dropped in a heap
    wool = mat("wool", (.013, .015, .021), .97, bump=1., scale=2600, detail=2, dust=.16, sheen=.35); flat = obj("flat", [(-.8, -.8, 0), (.8, -.8, 0), (.8, .8, 0), (-.8, .8, 0)], [(0, 1, 2, 3)], None)
    c = sheet("coat", .80, .50, wool, lambda x, y: .075 + .050 * math.sin(x * 7.5 + 1.5 * fold(x, y, 1.2)) + .035 * fold(x, y, 2.6, 3) + .02 * y, 120); c.modifiers.clear()
    for v in c.data.vertices: v.co.x *= .62
    c.location = (.10, .305, 0); c.rotation_euler = (0, 0, rad(-13)); bpy.context.view_layer.update(); drop(c, [flat, stud], 75, 3.); D.objects.remove(flat); md = c.modifiers.new("t", "SOLIDIFY"); md.thickness = .0022; md.offset = 1; u = c.modifiers.new("s", "SUBSURF"); u.levels = u.render_levels = 1; [setattr(q, "use_smooth", True) for q in c.data.polygons]
    # the badge, its strap and its clip
    face = mat("face", img=CARDS + "badge.png", rough=.34, dust=.5, bump=.05, scale=260); edge = mat("edge", (.62, .60, .54), .5); a = Euler((rad(.7), rad(-.9), rad(13))); bd = card("badge", .0858, .0540, .0034, .0009, face, edge); bd.location = (-.004, -.040, .0021); bd.rotation_euler = a; R = a.to_matrix(); P = lambda x, y, z: tuple(R @ Vector((x, y, z)) + bd.location)
    clear_ = D.materials.new("vinyl"); N, L, Q = nodes(clear_); Q.inputs["Transmission Weight"].default_value = .96; Q.inputs["Roughness"].default_value = .16; Q.inputs["IOR"].default_value = 1.4; Q.inputs["Base Color"].default_value = (.93, .93, .89, 1)
    steel = mat("steel", (.52, .50, .46), .34, 1, dust=.32, bump=.12, scale=500); st = sheet("strap", .011, .058, clear_, lambda x, y: .0012 + .006 * max(0, y) ** 1.4, 12, .0007); st.location = P(.004, .0495, .0008); st.rotation_euler = (a.x, a.y, a.z + rad(-9)); sn = card("snap", .0082, .0082, .0041, .0016, steel, steel); sn.location = P(.003, .040, .0035); sn.rotation_euler = a
    cl = P(.012, .083, .0078); j = card("jaw", .013, .032, .002, .0011, steel, steel); j.location = cl; j.rotation_euler = (rad(8), rad(-3), rad(4)); j2 = card("jaw2", .0125, .024, .002, .0010, steel, steel); j2.location = (cl[0], cl[1] + .001, cl[2] + .0046); j2.rotation_euler = (rad(-4), rad(-3), rad(4)); wire("pin", [(cl[0] - .0085, cl[1], cl[2] + .0024), (cl[0] + .0085, cl[1], cl[2] + .0024)] * 2, .0013, steel)
    # what falls inside a wall
    grit(5200, (-.26, .24, -.17, .2), mat("grit", (.21, .18, .14), .95), .00012, .0013, 3); grit(38, (-.24, .22, -.15, .19), mat("plaster", (.36, .33, .28), .95, bump=.5, scale=900), .0008, .0050, 8); wire("cable", [(-.45, .06, .004), (-.26, .085, .004), (-.19, .06, .005), (-.17, .12, .008), (-.19, .33, .02)], .0036, mat("pvc", (.035, .035, .034), .6, dust=.6))
    sc = mat("brass", (.20, .135, .06), .5, 1, dust=.62)
    for x, y, r in ((-.088, -.088, 40), (-.115, .012, 160)): q = wire("screw", [(.007 + i * .021 / 110 , .00055 * math.cos(i * 1.05), .00055 * math.sin(i * 1.05)) for i in range(111)] , .0011, sc); q0 = wire("shank", [(0, 0, 0), (.004, 0, 0), (.008, 0, 0), (.012, 0, 0)], .0015, sc); q0.location = (x, y, .0026); q0.rotation_euler = (0, 0, rad(r)); q.location = (x, y, .0026); q.rotation_euler = (0, 0, rad(r)); hd = card("head", .0076, .0076, .0038, .002, sc, sc); hd.location = (x, y, .0038); hd.rotation_euler = (rad(4), rad(90), rad(r))
    cam = camera((-.022, -.190, .178), (.004, -.022, .0), 60, -5, 20); f = area((-.034, -.184, .190), (.0, .0, 0), .005, .40, (1, .985, .95)); area((.42, -.20, .125), (-.02, -.02, 0), .035, 2.1, (1, .80, .55)); shoot("badge")

def tone(n): s = bpy.context.scene; s.view_settings.exposure = n
if want("slip"):
    # Jo's own photo: the slip on the box office counter, with her pen
    clear(640, 480, 64); world((.75, .85, 1), .22); top = mat("counter", (.30, .31, .30), .42, bump=.25, scale=420, var=.18); obj("t", [(-.6, -.5, 0), (.6, -.5, 0), (.6, .5, 0), (-.6, .5, 0)], [(0, 1, 2, 3)], top)
    lam = lambda x, y: .0006 + .0055 * max(0, x) ** 5 * (1 + y) + .004 * max(0, -y) ** 6 + .0011 * (1 + fold(x, y, 1.6)); p = sheet("slip", .180, .112, mat("p", img=CARDS + "slip.png", rough=.82, bump=.10, scale=700), lam); p.rotation_euler = (0, 0, rad(3)); under = sheet("u", .190, .118, mat("u", (.60, .64, .58), .85), lambda x, y: .0002, 20); under.location = (.012, .010, 0); under.rotation_euler = (0, 0, rad(-6)); p.location = (0, 0, .0006)
    pen = wire("pen", [(-.02, 0, 0), (.03, 0, 0), (.09, 0, 0), (.13, 0, 0)], .0040, mat("pen", (.42, .03, .035), .3)); pen.location = (.030, -.070, .0042); pen.rotation_euler = (0, 0, rad(12)); area((-.7, .5, 1.1), (0, 0, 0), .55, 11, (1, .93, .80)); camera((.006, -.075, .185), (0, -.003, 0), 53, 2); shoot("slip")
if want("rota"):
    # Claire's kitchen table, evening
    clear(900, 1000, 64); world(pano="mv/packages/shared-assets/environments/lebombo_1k.hdr", k=.10); obj("t", [(-.6, -.6, 0), (.6, -.6, 0), (.6, .6, 0), (-.6, .6, 0)], [(0, 1, 2, 3)], boards("table", (.42, .235, .12), .07), lambda c: (c.y * 1.4, c.x * 1.4))
    crease = lambda v, k: math.exp(-(v / .012) ** 2) * k; f = lambda x, y: .0012 + .010 * abs(y) * .45 + .0062 * max(0, -x) ** 6 + .006 * max(0, x) ** 5 * (1 - y) * .7 - crease(y, .0006) + .0012 * (1 + fold(x, y, 1.4)); p = sheet("rota", .216, .206, mat("p", img=CARDS + "rota.png", rough=.85, bump=.08, scale=800), f, 90); p.rotation_euler = (0, 0, rad(-3))
    e = sheet("env", .24, .11, mat("env", (.50, .36, .20), .85, bump=.12, scale=500), lambda x, y: .0003, 30, .0006); e.location = (.055, .118, 0); e.rotation_euler = (0, 0, rad(9)); p.location = (0, -.004, .0008); l = area((-.55, .55, .75), (0, 0, 0), .16, 9.5, (1, .80, .55)); camera((.012, -.085, .325), (.002, .002, 0), 43, -2, 9); shoot("rota")
if want("keys"):
    # the same table: a card held to a board by a binder clip
    clear(1100, 850, 64); world(pano="mv/packages/shared-assets/environments/lebombo_1k.hdr", k=.10); obj("t", [(-.6, -.6, -.004), (.6, -.6, -.004), (.6, .6, -.004), (-.6, .6, -.004)], [(0, 1, 2, 3)], boards("table", (.42, .235, .12), .07), lambda c: (c.y * 1.4, c.x * 1.4))
    bd = card("board", .262, .236, .008, .0032, mat("mdf", (.23, .135, .07), .62, bump=.3, scale=900, var=.25), mat("mdf2", (.12, .07, .04), .7)); bd.location = (0, .012, -.0020); f = lambda x, y: .0008 + .0085 * max(0, -y) ** 3 * (1 + .5 * x) + .0011 * (1 + fold(x, y, 1.5)) * max(0, .7 - y); p = sheet("keys", .216, .1706, mat("p", img=OUT + "keys_x.png", rough=.85, bump=.08, scale=800), f, 90); p.rotation_euler = (0, 0, rad(1.2))
    st = mat("chrome", (.62, .62, .63), .28, 1, bump=.05, scale=300); cp = card("clip", .110, .024, .003, .0022, st, st); cp.location = (0, .090, .0040); cp.rotation_euler = (rad(-5), 0, 0); wire("roll", [(-.030, .099, .0088), (0, .099, .0088), (.030, .099, .0088)] * 2, .0046, st)
    area((-.55, .55, .75), (0, 0, 0), .16, 9.5, (1, .80, .55)); camera((-.010, -.090, .272), (.0, .010, 0), 50, 1.5, 9); shoot("keys")
if want("clip"):
    # a cutting on a library table
    clear(950, 940, 64); world((.92, .96, 1), .30); obj("t", [(-.6, -.6, 0), (.6, -.6, 0), (.6, .6, 0), (-.6, .6, 0)], [(0, 1, 2, 3)], boards("table", (.62, .42, .25), .03, .9), lambda c: (c.x * 1.1, c.y * 1.1))
    f = lambda x, y: .0008 + .009 * max(0, x) ** 4 * (.6 + .4 * y) + .010 * max(0, -x) ** 5 * (.5 - .5 * y) + .0018 * (1 + fold(x, y, 2.2)) + .0007 * fold(x, y, 7); jag = lambda x, y: (x * (1 + .007 * fold(y, 1, 5, 3)) + .004 * fold(y, 0, 14), y * (1 + .008 * fold(x, 1, 4, 5)) + .003 * fold(x, 0, 15)); p = sheet("clip", .150, .1383, mat("p", img=CARDS + "clip.png", rough=.95, bump=.22, scale=1100, var=.10), f, 100, .00009, jag); p.rotation_euler = (0, 0, rad(2.5)); p.location = (0, 0, .0009)
    fo = card("folder", .30, .23, .004, .0010, mat("fo", (.58, .44, .26), .85, bump=.1, scale=700), mat("fo2", (.40, .30, .17), .9)); fo.location = (.10, .075, .0004); fo.rotation_euler = (0, 0, rad(-7)); area((.5, .7, 1.5), (0, 0, 0), .8, 15, (.94, .97, 1)); area((-.6, -.2, 1.3), (0, 0, 0), .4, 4, (1, .85, .66)); camera((.006, -.050, .222), (0, .0, 0), 45, 1.2, 9); shoot("clip")

"""Evidence markers. Each stands at the same place in the panorama that the photo was taken from, and is lit by it.
name: panorama, yaw, pitch, roll, fov, size, height of the lens, then (number, right, ahead, turn) in metres and degrees"""
SPOTS = {
    "sc_drops": ("shop", 30, -30, 0, 66, (1200, 900), 1.5, [(5, -.30, 1.66, -20), (6, .30, 2.62, 14)]),
    "tracks": ("quarry", -20, -20, 2, 62, (1200, 900), 1.5, [(7, .36, 2.7, 18)]) }
def marker(n, turn, k=1.):
    """a folded yellow tent, 9 cm wide and 12 tall, numbered on both sides"""
    w, h, sp, t = .092 * k, .118 * k, .034 * k, .0022; e = D.objects.new("m", None); bpy.context.collection.objects.link(e); f = mat("m%s" % n, img=OUT + "n%s.png" % n, rough=.38, var=.06); sd = mat("side", (.62, .38, .02), .5)
    for s in (1, -1):
        top, bot = w * .40, w * .5; V = [(-bot, -sp * s, 0), (bot, -sp * s, 0), (top, 0, h), (-top, 0, h)]; o = obj("face", V, [(0, 1, 2, 3) if s > 0 else (3, 2, 1, 0)], f, lambda c, s=s: ((c.x * s) / w + .5, c.z / h)); o.data.materials.append(sd); m = o.modifiers.new("t", "SOLIDIFY"); m.thickness = t; m.offset = -1; m.material_offset_rim = 1; b = o.modifiers.new("b", "BEVEL"); b.width = .0007; b.segments = 2; o.parent = e
    e.rotation_euler = (0, 0, rad(turn)); return e
if want("markers") or set(only) & set(SPOTS):
    sys.path.insert(0, HERE); import re; PANO = dict(re.findall(r'"(\w+)": "([^"]+\.hdr)"', open(HERE + "/camera.py").read()))
    for name, (pa, yaw, pitch, roll, fov, size, h0, L) in SPOTS.items():
        if only and 'markers' not in only and name not in only: continue
        s = clear(*size, 64, True); world(pano=PANO[pa]); y = rad(yaw); F = Vector((math.cos(y), -math.sin(y), 0)); R = Vector((-math.sin(y), -math.cos(y), 0)); at = Vector((0, 0, h0)); camera(at, at + F * math.cos(rad(pitch)) + Vector((0, 0, math.sin(rad(pitch)))), fov, -roll); g = obj("ground", [(-30, -30, 0), (30, -30, 0), (30, 30, 0), (-30, 30, 0)], [(0, 1, 2, 3)], mat("g", (.4, .4, .4), .9)); M = []
        for n, r, a, turn in L: e = marker(n, 0, 1.45 if name.startswith('sc') else 1.6); e.location = R * r + F * a; e.rotation_euler = (0, 0, math.atan2(F.y, F.x) - math.pi / 2 + rad(turn)); M += e.children
        for o in M: o.hide_render = True
        s.render.film_transparent = False; keep = s.cycles.samples; s.cycles.samples = 24; shoot(name + "_ground"); s.render.film_transparent = True; s.cycles.samples = keep; g.is_shadow_catcher = True
        for o in M: o.hide_render = False
        shoot(name)
