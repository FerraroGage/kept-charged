"""The padlocks on the top drawer, and one of them giving way. In Blender: pip install bpy, then python3 tools/padlock.py [first last]
Frame 0 is the lock hanging shut. 1 to 4 the shackle springs and swings clear, 5 to 19 the lock turns over as it falls. The falling itself is done in js/stubs.js.
Writes frames to $OUT (/tmp/padlock). `python3 tools/padlock.py pack` turns them into img/bodies/lock.webp and img/bodies/lockfall.webp."""
import math, os, sys
OUT = os.environ.get('OUT', '/tmp/padlock'); os.makedirs(OUT, exist_ok=True); N, CELL, SPAN = 20, 340, .0785  # frames, pixels, metres across one frame
if sys.argv[1:] == ['pack']:
    from PIL import Image
    f = [Image.open(f'{OUT}/{i:02}.png').convert('RGBA') for i in range(N)]; s = Image.new('RGBA', (CELL * 5, CELL * 4))
    for i, m in enumerate(f): s.paste(m, (i % 5 * CELL, i // 5 * CELL))
    s.save('img/bodies/lockfall.webp', quality=82, method=6); w = round(CELL * .0415 / SPAN); hh = round(w * 1.5); c = CELL // 2; f[0].crop((c - w // 2, c - hh // 2, c - w // 2 + w, c - hh // 2 + hh)).save('img/bodies/lock.webp', quality=86, method=6); print(w, hh); sys.exit()
A, B = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (0, N - 1)
import bpy, bmesh
from mathutils import Euler, Vector
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 72; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .02; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5
sc.render.resolution_x = sc.render.resolution_y = CELL; sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Filmic'; sc.view_settings.look = 'Medium High Contrast'
def metal(name, a, b, rough, scale=90, scratch=.25, dirt=.5):
    """worn metal: a clean colour, a dirty colour in the hollows and blotches, fine scratches"""
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; L = t.links; p = t.nodes['Principled BSDF']; p.inputs['Metallic'].default_value = 1; new = t.nodes.new
    co = new('ShaderNodeTexCoord'); n = new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .68; L.new(co.outputs['Object'], n.inputs['Vector'])
    r = new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .5 - dirt * .16; r.color_ramp.elements[0].color = (*b, 1); r.color_ramp.elements[1].position = .5 + .12; r.color_ramp.elements[1].color = (*a, 1); L.new(n.outputs['Fac'], r.inputs['Fac'])
    ao = new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .0022; ao.samples = 6; mx = new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['A'].default_value = (.012, .009, .006, 1); L.new(ao.outputs['AO'], mx.inputs['Factor']); L.new(r.outputs['Color'], mx.inputs['B']); L.new(mx.outputs['Result'], p.inputs['Base Color'])
    rr = new('ShaderNodeMapRange'); rr.inputs['From Min'].default_value = .3; rr.inputs['From Max'].default_value = .7; rr.inputs['To Min'].default_value = rough + .24; rr.inputs['To Max'].default_value = rough; L.new(n.outputs['Fac'], rr.inputs['Value']); L.new(rr.outputs['Result'], p.inputs['Roughness'])
    mp = new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (160, 160, 3200); mp.inputs['Rotation'].default_value = (0, .55, 0); s = new('ShaderNodeTexNoise'); s.inputs['Scale'].default_value = 1; s.inputs['Detail'].default_value = 4; L.new(co.outputs['Object'], mp.inputs['Vector']); L.new(mp.outputs['Vector'], s.inputs['Vector'])
    bu = new('ShaderNodeBump'); bu.inputs['Strength'].default_value = scratch; bu.inputs['Distance'].default_value = .0002; L.new(s.outputs['Fac'], bu.inputs['Height']); L.new(bu.outputs['Normal'], p.inputs['Normal']); return m
brass, dark, steel = metal('brass', (.40, .25, .085), (.085, .05, .02), .3, 70, .5, .7), metal('plate', (.30, .185, .065), (.06, .036, .016), .4, 80, .5, .7), metal('steel', (.56, .57, .58), (.20, .20, .20), .2, 130, .12, .3); hole = bpy.data.materials.new('hole'); hole.use_nodes = True; [hole.node_tree.nodes['Principled BSDF'].inputs.__getitem__(k).__setattr__('default_value', v) for k, v in (('Base Color', (.002, .002, .002, 1)), ('Roughness', 1), ('Specular IOR Level', 0))]
def link(o, parent, m): sc.collection.objects.link(o) if o.name not in sc.collection.objects else 0; o.parent = parent; o.data.materials.append(m); [setattr(p, 'use_smooth', True) for p in o.data.polygons]; return o
def box(name, w, d, z0, z1, r, bev, m, parent):
    """a plate with round corners seen from above, and a soft edge"""
    K = 10; P = [(sx * (w / 2 - r) + r * math.cos(a), sy * (d / 2 - r) + r * math.sin(a)) for sx, sy, q in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)) for a in [math.pi / 2 * (q + i / K) for i in range(K + 1)]]
    b = bmesh.new(); f = b.faces.new([b.verts.new((x, y, z0)) for x, y in P]); e = bmesh.ops.extrude_face_region(b, geom=[f]); bmesh.ops.translate(b, verts=[v for v in e['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, z1 - z0)); bmesh.ops.recalc_face_normals(b, faces=b.faces)
    me = bpy.data.meshes.new(name); b.to_mesh(me); o = link(bpy.data.objects.new(name, me), parent, m); q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 3; q.limit_method = 'ANGLE'; q.angle_limit = .7; w1 = o.modifiers.new('n', 'WEIGHTED_NORMAL'); return o
def cyl(name, r, y0, y1, x, z, m, parent, seg=48, bev=.0003):
    b = bmesh.new(); bmesh.ops.create_cone(b, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=abs(y1 - y0)); me = bpy.data.meshes.new(name); b.to_mesh(me); o = link(bpy.data.objects.new(name, me), parent, m); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (x, (y0 + y1) / 2, z); q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 3; q.angle_limit = .7; o.modifiers.new('n', 'WEIGHTED_NORMAL'); return o
W, D, H, LEG, TH = .0385, .0155, .0355, .0118, .0036
root = bpy.data.objects.new('root', None); body = bpy.data.objects.new('body', None); [sc.collection.objects.link(o) for o in (root, body)]; body.parent = root; Z0 = -.0265
n = 7; step = H / n
for i in range(n): box(f'p{i}', W - (.0006 if i % 2 else 0), D, Z0 + i * step + .00002, Z0 + (i + 1) * step - .00002, .0038, .00055, brass if i % 2 == 0 else dark, body)
for x in (-1, 1):
    for z in (Z0 + H + .0001,):
        for y in (-1, 1): r = cyl('rivet', .0016, 0, .0012, 0, 0, steel, body); r.rotation_euler = (0, 0, 0); r.location = (x * (W / 2 - .0036), y * (D / 2 - .0036), z)
cz = Z0 + H * .47; cyl('ring', .0066, -D / 2 - .0011, -D / 2 + .002, 0, cz, dark, body, 64, .0005); cyl('plug', .0051, -D / 2 - .0014, -D / 2 + .002, 0, cz, brass, body, 64, .0003); cyl('k1', .0015, -D / 2 - .00155, -D / 2, 0, cz + .0012, hole, body, 32, 0)
b = bmesh.new(); f = b.faces.new([b.verts.new(v) for v in ((-.00075, 0, .0012), (.00075, 0, .0012), (.0014, 0, -.0031), (-.0014, 0, -.0031))]); me = bpy.data.meshes.new('k2'); b.to_mesh(me); o = link(bpy.data.objects.new('k2', me), body, hole); o.location = (0, -D / 2 - .00156, cz)
# the shackle turns about its long leg, on the right
hinge = bpy.data.objects.new('hinge', None); sc.collection.objects.link(hinge); hinge.parent = root; hinge.location = (LEG, 0, 0); top = Z0 + H; rise = .0118
def rod(pts, r, m, parent):
    c = bpy.data.curves.new('rod', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 10; c.use_fill_caps = True; s = c.splines.new('POLY'); s.points.add(len(pts) - 1); [setattr(q, 'co', (*p, 1)) for q, p in zip(s.points, pts)]; o = bpy.data.objects.new('rod', c); sc.collection.objects.link(o); o.parent = parent; c.materials.append(m); s.use_smooth = True; return o
arc = [(-LEG + LEG * math.cos(a), 0, top + rise + LEG * math.sin(a)) for a in [math.pi * i / 48 for i in range(49)]]
rod([(0, 0, top - .014)] + arc + [(-2 * LEG, 0, top - .0052)], TH, steel, hinge)
for x in (-LEG, LEG): r = cyl('socket', TH + .0011, 0, .0006, 0, 0, dark, body, 48, .0002); r.rotation_euler = (0, 0, 0); r.location = (x, 0, top + .0001)
# light: one lamp high on the left, a long soft strip to run along the steel, a little cold from the right, black everywhere else
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .7, .68, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .10
def lamp(loc, sx, sy, e, c):
    l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = e; l.color = c; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
lamp((-.14, -.20, .22), .12, .12, 1.5, (1, .93, .82)); lamp((-.03, -.26, .02), .03, .30, .42, (1, .95, .88)); lamp((.24, -.10, .02), .06, .24, .42, (.72, .88, 1)); lamp((0, -.05, .30), .3, .06, .5, (1, .96, .9))
cam = bpy.data.cameras.new('c'); cam.lens = 200; cam.sensor_width = 36; dist = SPAN * 200 / 36; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); co.location = (0, -dist, 0); co.rotation_euler = (math.pi / 2, 0, 0); cam.clip_end = 10; sc.camera = co
R = math.radians
for i in range(A, B + 1):
    # the shackle is what hangs on the bar, so when it lets go the body is what drops
    drop = [0, .0078, .0072, .0076, .0075][min(i, 4)]; swing = [0, 0, 34, 74, 102][min(i, 4)] + max(0, i - 4) * 4; k = max(0, i - 4)
    rx, ry, rz = ([0, 2, -3, -8, -15][i], [0, 1, 5, 9, 13][i], [0, -2, 4, 9, 13][i]) if i < 5 else (-15 - 21 * k, 13 + 5 * k, 13 + 8.5 * k)
    body.location = (0, 0, -drop); hinge.location = (LEG, 0, 0); hinge.rotation_euler = (0, 0, R(swing)); root.rotation_euler = Euler((R(rx), R(rz), R(ry)), 'XYZ'); root.location = (0, 0, .004 if i > 4 else 0)
    sc.render.filepath = f'{OUT}/{i:02}.png'; bpy.ops.render.render(write_still=True)
