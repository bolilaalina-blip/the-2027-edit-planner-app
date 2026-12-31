"""The desk for the shop film. Own models, all drawn by code. python scene.py out w h samples f0 f1 step"""
import bpy, math, random, sys, json, os
from mathutils import Vector, Matrix
out, W, H, SPP, F0, F1, STEP = sys.argv[1], *map(int, sys.argv[2:8])
THREADS = int(os.environ.get('THREADS', 0))
N = 301  # places of the camera along its way
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
C = bpy.context.collection

def lin(h):
    c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]
def mat(name, col, rough=.5, metal=0, coat=0, sss=0, emit=None, power=0, sheen=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(col); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .15
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.35, .16, .1); b.inputs['Subsurface Scale'].default_value = .6
    if sheen: b.inputs['Sheen Weight'].default_value = sheen
    if emit: b.inputs['Emission Color'].default_value = lin(emit); b.inputs['Emission Strength'].default_value = power
    return m
def obj(name, me, m=None, loc=(0, 0, 0), rot=(0, 0, 0), group=None, smooth=True):
    o = bpy.data.objects.new(name, me); C.objects.link(o); o.location = loc; o.rotation_euler = rot
    if m: me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    if group: o.lightgroup = group
    return o
def mesh(v, f):
    me = bpy.data.meshes.new('m'); me.from_pydata(v, [], f); me.update(); return me
def box(name, size, m, loc, rot=(0, 0, 0), bevel=.05, seg=4, group=None, taper=0):
    x, y, z = [s / 2 for s in size]; t = 1 - taper
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x*t, -y*t, z), (x*t, -y*t, z), (x*t, y*t, z), (-x*t, y*t, z)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    o = obj(name, mesh(v, f), m, loc, rot, group)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.harden_normals = False
    return o
def lathe(name, prof, m, loc, n=96, group=None):
    v, f = [], []
    for r, z in prof:
        for i in range(n): a = 2 * math.pi * i / n; v.append((r * math.cos(a), r * math.sin(a), z))
    for k in range(len(prof) - 1):
        for i in range(n): j = (i + 1) % n; f.append((k*n+i, k*n+j, (k+1)*n+j, (k+1)*n+i))
    o = obj(name, mesh(v, f), m, loc, group=group); return o
def arc(cx, cz, r, a0, a1, n=8): return [(cx + r * math.cos(math.radians(a0 + (a1-a0)*i/n)), cz + r * math.sin(math.radians(a0 + (a1-a0)*i/n))) for i in range(n+1)]
def tube(name, pts, r, m, group=None, cyclic=False):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 6; cu.resolution_u = 16
    s = cu.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for p, q in zip(s.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    s.use_cyclic_u = cyclic; cu.use_fill_caps = True
    cu.materials.append(m); o = bpy.data.objects.new(name, cu); C.objects.link(o)
    if group: o.lightgroup = group
    return o

# ---- wood
def wood(name, a, b, rough=.32, scale=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; n = t.nodes; l = t.links; p = n['Principled BSDF']
    co = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.16*scale, 1.5*scale, 1.5*scale)
    ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 2.2; ns.inputs['Detail'].default_value = 9; ns.inputs['Roughness'].default_value = .62; ns.inputs['Distortion'].default_value = .7
    fine = n.new('ShaderNodeTexNoise'); fine.inputs['Scale'].default_value = 14; fine.inputs['Detail'].default_value = 6
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .7
    r.color_ramp.elements[0].color = lin(a); r.color_ramp.elements[1].color = lin(b)
    mx = n.new('ShaderNodeMix'); mx.data_type = 'FLOAT'; mx.inputs[0].default_value = .28
    l.new(co.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], ns.inputs['Vector']); l.new(mp.outputs[0], fine.inputs['Vector'])
    l.new(ns.outputs[0], mx.inputs[2]); l.new(fine.outputs[0], mx.inputs[3]); l.new(mx.outputs[0], r.inputs[0]); l.new(r.outputs[0], p.inputs['Base Color'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .12; bp.inputs['Distance'].default_value = .03
    l.new(mx.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], p.inputs['Normal'])
    p.inputs['Roughness'].default_value = rough; p.inputs['Coat Weight'].default_value = .25; p.inputs['Coat Roughness'].default_value = .22
    return m
walnut = wood('walnut', '#2a120d', '#6b3524'); box('desk', (22, 11, .5), walnut, (0, -2.2, -.25), bevel=.08)

# ---- wall with a little texture
wall = mat('wall', '#3a1019', .92); obj('wall', mesh([(-20, 4.2, -4), (20, 4.2, -4), (20, 4.2, 18), (-20, 4.2, 18)], [(0, 1, 2, 3)]), wall)

# ---- screen: 6.2 x 3.875 (16:10), leaning back a little
SW, SH, TILT = 6.2, 3.875, math.radians(-5)
cz, cy = 3.12, .35
R = Matrix.Translation((0, cy, cz)) @ Matrix.Rotation(TILT, 4, 'X')
shell = mat('shell', '#e9d9d2', .38, coat=.2); black = mat('bezel', '#0b0608', .25, coat=.4)
b = box('case', (SW + .3, .2, SH + .3), shell, R @ Vector((0, .13, 0)), (TILT, 0, 0), .09, 6)
box('bezel', (SW + .2, .03, SH + .2), black, R @ Vector((0, .02, 0)), (TILT, 0, 0), .012, 3)
corners = [R @ Vector((sx * SW / 2, -.001, sz * SH / 2)) for sx, sz in ((-1, 1), (1, 1), (1, -1), (-1, -1))]
em = bpy.data.materials.new('screen'); em.use_nodes = True; t = em.node_tree; t.nodes.clear()
e = t.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value = 1; o_ = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0], o_.inputs[0])
sc = obj('screen', mesh([tuple(c) for c in corners], [(3, 2, 1, 0)]), em, group='screen', smooth=False)
sc.visible_camera = False
# stand
lathe('foot', [(0, 0), (1.12, 0)] + arc(1.12, .05, .05, -90, 90) + [(0, .1)], shell, (0, .75, 0))
box('neck', (.7, .16, 1.6), shell, (0, .85, .8), (math.radians(-4), 0, 0), .06)

# ---- keyboard: cream and burgundy
cream = mat('cream', '#f0dfd2', .55); rose = mat('rose', '#c9788a', .55); wine = mat('wine', '#7d1f38', .5); blush = mat('blush', '#eab9b7', .55)
KY, KZ, KT = -2.55, .2, math.radians(5)
K = Matrix.Translation((-.12, KY, KZ)) @ Matrix.Rotation(KT, 4, 'X')
u = .258
rows = [[('w', 1)] + [('c', 1)] * 12 + [('w', 2)], [('r', 1.5)] + [('c', 1)] * 12 + [('r', 1.5)], [('r', 1.75)] + [('c', 1)] * 11 + [('w', 2.25)], [('r', 2.25)] + [('c', 1)] * 10 + [('r', 1.75), ('b', 1)], [('r', 1.25), ('r', 1.25), ('r', 1.25), ('b', 6.25), ('r', 1), ('r', 1), ('b', 1), ('b', 1), ('b', 1)]]
mats = dict(c=cream, r=rose, w=wine, b=blush)
wide = 15 * u
box('kb', (wide + .24, 5 * u + .24, .24), cream, K @ Vector((0, 0, -.02)), (KT, 0, 0), .07, 6)
cache = {}
for ri, row in enumerate(rows):
    x = -wide / 2
    for ci, (k, w) in enumerate(row):
        cw = w * u
        loc = K @ Vector((x + cw / 2, (2 - ri) * u, .19)); rot = (KT + math.radians((2 - ri) * -1.6), 0, 0)
        key = (k, w)
        if key in cache:
            o = bpy.data.objects.new('key', cache[key].data); C.objects.link(o); o.location = loc; o.rotation_euler = rot
            m2 = o.modifiers.new('b', 'BEVEL'); m2.width = .035; m2.segments = 4
        else: cache[key] = box('key', (cw - .028, u - .028, .15), mats[k], loc, rot, .035, 4, taper=.13)
        x += cw
# cable
tube('cable', [(1.2, -1.85, .12), (1.5, -1.2, .05), (1.1, -.3, .05), (1.3, .9, .05)], .035, wine)

# ---- mouse
me = bpy.data.meshes.new('mouse'); import bmesh; bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=1); bm.to_mesh(me); bm.free()
o = obj('mouse', me, blush, (2.72, -2.05, .09), (0, 0, math.radians(-12))); o.scale = (.27, .52, .16)

# ---- candle in a ribbed cup
G = 'candle'; CX, CY = 1.56, -4.65
cup = mat('cup', '#a33a52', .42, coat=.35, sss=.2)
n = 160; prof = [(0, .02), (.44, .02)] + arc(.44, .08, .06, -90, 0) + [(.51, .3), (.515, .6), (.515, .86)] + arc(.495, .88, .022, 0, 180) + [(.468, .84), (.465, .7), (.46, .62)]
c = lathe('cup', prof, cup, (CX, CY, 0), n)
for v in c.data.vertices:
    r = math.hypot(v.co.x, v.co.y)
    if r > .5 and .12 < v.co.z < .8: k = 1 + .02 * math.cos(math.atan2(v.co.y, v.co.x) * 40); v.co.x *= k; v.co.y *= k
wax = mat('wax', '#ffe3cd', .35, sss=1); lathe('wax', [(0, .655), (.1, .655), (.3, .668), (.44, .69), (.462, .72), (.462, .5)], wax, (CX, CY, 0))
wick = mat('wick', '#1a0d0a', .9); tube('wick', [(CX, CY, .64), (CX + .008, CY, .73), (CX + .02, CY, .79)], .013, wick)
fl = bpy.data.materials.new('flame'); fl.use_nodes = True; t = fl.node_tree; t.nodes.clear()
g = t.nodes.new('ShaderNodeTexCoord'); sp = t.nodes.new('ShaderNodeSeparateXYZ'); rp = t.nodes.new('ShaderNodeValToRGB'); e = t.nodes.new('ShaderNodeEmission'); oo = t.nodes.new('ShaderNodeOutputMaterial')
rp.color_ramp.elements[0].color = (.9, .22, .05, 1); rp.color_ramp.elements[0].position = .02; rp.color_ramp.elements[1].color = (1, .78, .42, 1); rp.color_ramp.elements[1].position = .42
x_ = rp.color_ramp.elements.new(.95); x_.color = (1, .5, .16, 1)
e.inputs[1].default_value = 16
t.links.new(g.outputs['Generated'], sp.inputs[0]); t.links.new(sp.outputs[2], rp.inputs[0]); t.links.new(rp.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], oo.inputs[0])
fp = [(0, 0)] + [(.075 * math.sin(math.pi * (i / 16) ** .62) * (1 - .25 * i / 16), .42 * i / 16) for i in range(1, 16)] + [(0, .43)]
flame = None and lathe('flame', fp, fl, (CX + .015, CY, .755), 32, G)
li = bpy.data.lights.new('cl', 'POINT'); li.energy = 42; li.color = (1, .47, .17); li.shadow_soft_size = .09
lo = bpy.data.objects.new('cl', li); C.objects.link(lo); lo.location = (CX, CY, 1.06); lo.lightgroup = G; lo.visible_camera = False

# ---- mug with tea, on a coaster
mug = mat('mug', '#e7cfc4', .4, coat=.3); tea = mat('tea', '#5a1d0c', .08, coat=.5); cork = wood('coaster', '#5b2c1c', '#9a5c3b', .55, 2)
MX, MY = -1.72, -4.35
lathe('coaster', [(0, 0), (.72, 0)] + arc(.72, .04, .04, -90, 90) + [(0, .08)], cork, (MX, MY, 0))
lathe('mug', [(0, .1), (.36, .1)] + arc(.36, .18, .08, -90, 0) + [(.47, .4), (.485, .7), (.485, 1.0)] + arc(.462, 1.0, .023, 0, 180) + [(.435, .9), (.43, .5), (.36, .2), (0, .18)], mug, (MX, MY, 0))
lathe('tea', [(0, .87), (.436, .87)], tea, (MX, MY, 0))
tube('handle', [(MX - .44, MY - .08, .84), (MX - .72, MY - .13, .8), (MX - .78, MY - .14, .55), (MX - .64, MY - .12, .34), (MX - .42, MY - .08, .34)], .058, mug)

# ---- peonies behind the screen, on the left
def petal(w, h, cup_, ruff, seed):
    rnd = random.Random(seed); nx, ny = 12, 10; v, f = [], []; ph = rnd.random() * 9
    for j in range(ny + 1):
        q = j / ny
        for i in range(nx + 1):
            s = i / nx * 2 - 1; wd = w * (math.sin(math.pi * min(1, q * .62 + .1)) ** .8)
            x = s * wd; z = h * q * (1 - .13 * s * s * q) + ruff * q * math.sin(s * 7 + ph) * .5
            y = cup_ * (math.sin(q * 1.9) * .55) - .4 * w * s * s * q + ruff * q * q * math.sin(s * 9 + ph * 2)
            v.append((x, -y, z))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; f.append((a, a + 1, a + nx + 2, a + nx + 1))
    return mesh(v, f)
def peony(loc, size, col, tilt, seed):
    rnd = random.Random(seed); m = [mat(f'p{seed}{i}', c, .6, sheen=.2) for i, c in enumerate(col)]
    e = bpy.data.objects.new('peony', None); C.objects.link(e); e.location = loc; e.rotation_euler = tilt; e.scale = (size,) * 3
    k = 0
    for ring, (cnt, open_, w, h) in enumerate([(5, 8, .2, .5), (7, 18, .27, .6), (8, 30, .34, .66), (9, 46, .4, .7), (9, 64, .44, .7), (8, 86, .46, .66)]):
        for i in range(cnt):
            a = 2 * math.pi * (i + ring * .37 + rnd.uniform(-.12, .12)) / cnt
            o = obj('petal', petal(w * rnd.uniform(.88, 1.12), h * rnd.uniform(.9, 1.1), 0.42, .022, seed * 100 + k), m[min(len(m) - 1, ring // 2)]); k += 1
            o.parent = e; o.rotation_mode = 'XYZ'
            o.matrix_local = Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0, -.03 - ring * .012, 0)) @ Matrix.Rotation(math.radians(open_ + rnd.uniform(-7, 7)), 4, 'X')
            s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1
VX, VY = -2.35, 1.55
vase = mat('vase', '#efe0d6', .5); lathe('vase', [(0, 0), (.42, 0), (.55, .3), (.6, .9), (.45, 1.6), (.3, 2.1), (.33, 2.45), (.3, 2.45), (.27, 2.1), (.4, 1.5)], vase, (VX, VY, 0))
green = mat('stem', '#3c5232', .6); leaf = mat('leaf', '#4b6440', .55, sss=.1)
P = [((-2.95, 1.25, 5.62), .74, ('#d98a98', '#eab0b4', '#f3cdca'), (.55, -.5, 0)), ((-2.12, 1.15, 5.98), .82, ('#e9b9b8', '#f5d6d0', '#fae6df'), (.6, .1, .4)), ((-1.32, 1.3, 5.62), .66, ('#8f2440', '#b03e58', '#c85c70'), (.55, .5, 1)), ((-2.6, 1.75, 6.55), .58, ('#a83a55', '#c4607a', '#d98698'), (.4, -.15, 2))]
for i, (loc, size, col, tilt) in enumerate(P):
    peony(loc, size, col, tilt, i + 3)
    tube('stem', [(VX, VY, 2.2), ((VX + loc[0]) / 2, VY, (2.2 + loc[2]) / 2 + .2), (loc[0], loc[1] + .1, loc[2])], .035, green)
def leafmesh(L, w):
    v, f = [], []; n_ = 12
    for i in range(n_ + 1):
        q = i / n_; ww = w * math.sin(math.pi * q ** .8)
        for s in (-1, 0, 1): v.append((s * ww, abs(s) * ww * -.35 - .3 * L * q * q, L * q))
    for i in range(n_):
        for s in (0, 1): a = i * 3 + s; f.append((a, a + 1, a + 4, a + 3))
    return mesh(v, f)
for x, z, a, L in [(-3.1, 5.0, 1.0, 1.0), (-1.05, 5.05, -1.0, .95), (-2.9, 6.1, .7, .8), (-1.7, 6.35, -.45, .85), (-1.45, 6.0, -.8, .8), (-3.3, 5.5, 1.25, .75)]:
    o = obj('leaf', leafmesh(L, .2), leaf, (x, 1.5, z), (.25, -a, 0)); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 2

# ---- a stack of books and a small gold coin dish on the right, behind the keyboard
gold = mat('gold', '#d9a441', .28, metal=1)
for i, (w, d, h, c_, a) in enumerate([(1.35, .95, .22, '#6d1a30', 5), (1.2, .88, .18, '#d8a3a0', -7), (1.1, .8, .16, '#3d2a3a', 3)]):
    z = [0, .22, .4][i]; box('book', (w, d, h), mat(f'bk{i}', c_, .6), (3.35, -.55, z + h / 2), (0, 0, math.radians(a)), .02, 3)
    box('pages', (w - .05, d + .012, h - .06), mat(f'pg{i}', '#efe2d0', .8), (3.37, -.565, z + h / 2), (0, 0, math.radians(a)), .01, 2)

# ---- fallen petals
pm = mat('fall', '#e7a9ae', .6, sss=.3)
for x, y, a in [(-.55, -4.55, .4), (-.15, -4.95, 2.1), (.55, -4.35, 4)]:
    o = obj('fallen', petal(.17, .3, .16, .02, int(a * 10)), pm, (x, y, .03), (math.radians(-86), 0, a)); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1

# ---- fairy lights on the wall
wire = mat('wire', '#2b1210', .7); bulb = bpy.data.materials.new('bulb'); bulb.use_nodes = True; t = bulb.node_tree; t.nodes.clear()
e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (1, .5, .2, 1); e.inputs[1].default_value = 34; oo = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0], oo.inputs[0])
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=.05); bmesh_me = bpy.data.meshes.new('bulb'); bm.to_mesh(bmesh_me); bm.free(); bmesh_me.materials.append(bulb)
def swag(x0, x1, z0, z1, drop, cnt):
    pts = [(x0 + (x1 - x0) * i / 40, 4.0, z0 + (z1 - z0) * i / 40 - drop * 4 * (i / 40) * (1 - i / 40)) for i in range(41)]
    tube('wire', pts[::4], .014, wire)
    for k in range(cnt):
        i = int(40 * (k + .5) / cnt); o = bpy.data.objects.new('bulb', bmesh_me); C.objects.link(o); o.location = (pts[i][0], 3.94, pts[i][2] - .09); o.lightgroup = 'fairy'
swag(-5.6, .1, 10.4, 10.05, 1.0, 11); swag(.1, 5.7, 10.05, 10.5, .92, 11)

# ---- soft light in the room
def area(name, loc, target, size, power, col, group):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = power; l.color = col; l.size = size
    o = bpy.data.objects.new(name, l); C.objects.link(o); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.lightgroup = group; o.visible_camera = False; o.visible_glossy = name == 'key'
area('key', (-7, -6, 9), (0, -2, 0), 4, 520, (1, .64, .5), 'room'); area('rim', (5.5, 1.2, 9.5), (-1.5, .8, 4.5), 2.5, 190, (1, .5, .52), 'room'); area('low', (0, -11, 6), (0, -3, 0), 6, 170, (1, .6, .52), 'room')

# ---- camera
cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); C.objects.link(co); S.camera = co
cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36; cam.lens = 71; cam.dof.use_dof = True; cam.dof.aperture_fstop = .2
def ease(t): return t * t * (3 - 2 * t)
def pose(f):
    q = f / (N - 1); k = q * .75 + ease(q) * .25
    p = Vector((-.55 + 1.0 * k, -14.1 + 1.15 * k, 5.35 - .35 * k)); a = Vector((-.02 + .05 * k, 0, 2.62 + .03 * k))
    co.location = p; co.rotation_euler = (a - p).to_track_quat('-Z', 'Y').to_euler(); cam.dof.focus_distance = (Vector((0, 0, 3)) - p).length

# ---- render
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SPP; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .03
S.cycles.max_bounces = 6; S.cycles.diffuse_bounces = 3; S.cycles.glossy_bounces = 3; S.cycles.transmission_bounces = 2; S.cycles.caustics_reflective = False; S.cycles.sample_clamp_indirect = 4
S.cycles.use_denoising = False; S.render.use_persistent_data = True
if THREADS: S.render.threads_mode = 'FIXED'; S.render.threads = THREADS
S.render.resolution_x = W; S.render.resolution_y = H; S.render.film_transparent = False
S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True
S.world.node_tree.nodes['Background'].inputs[0].default_value = lin('#2a0c14'); S.world.node_tree.nodes['Background'].inputs[1].default_value = .12
VL = S.view_layers[0]
for g_ in ('room', 'candle', 'screen', 'fairy'): VL.lightgroups.add(name=g_)
S.world.lightgroup = 'room'
VL.cycles.denoising_store_passes = True
S.render.image_settings.media_type = 'MULTI_LAYER_IMAGE'; S.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; S.render.image_settings.color_depth = '16'; S.render.image_settings.exr_codec = 'ZIP'
S.view_settings.view_transform = 'Standard'
from bpy_extras.object_utils import world_to_camera_view as w2c
MODE = os.environ.get('MODE', 'light')
if __name__ == '__main__':
    import time
    track = {}
    for f in range(N):
        pose(f); bpy.context.view_layer.update()
        def at(c): q = w2c(S, co, Vector(c)); return [q[0], 1 - q[1]]
        track[f] = dict(screen=[at(c) for c in corners], flame=at((CX + .015, CY, .755)), tip=at((CX + .015, CY, 1.2)), mug=at((MX, MY, 1)), m=[list(r) for r in co.matrix_world], fx=cam.lens / 36)
    json.dump(track, open('track.json', 'w'))
    os.makedirs(out, exist_ok=True)
    if MODE == 'depth':
        cam.dof.use_dof = False; S.cycles.samples = 1; S.cycles.max_bounces = 0; VL.use_pass_z = True; VL.use_pass_combined = False; VL.cycles.denoising_store_passes = False
        for g_ in list(VL.lightgroups): VL.active_lightgroup_index = 0; bpy.ops.scene.view_layer_remove_lightgroup() if False else None
        S.cycles.pixel_filter_type = 'BOX'; S.cycles.filter_width = .01
    TOTAL = int(os.environ.get('TOTAL', 448))
    if MODE == 'depth': WAY = {i: 300 * i / (TOTAL - 1) for i in range(TOTAL)}
    else: WAY = {i: i for i in range(N)}
    if MODE == 'depth' and F0 == 0:
        t2 = {}
        for i, q in WAY.items():
            pose(q); bpy.context.view_layer.update()
            t2[i] = dict(q=q, screen=[at(c) for c in corners], flame=at((CX + .015, CY, .755)), tip=at((CX + .015, CY, 1.2)), mug=at((MX, MY, 1)), m=[list(r) for r in co.matrix_world], fx=cam.lens / 36)
        json.dump(t2, open('way.json', 'w'))
    for f in range(F0, F1, STEP):
        p = f'{out}/{f:04d}.exr'
        if os.path.exists(p): continue
        pose(WAY[f]); S.render.filepath = p; t0 = time.time(); bpy.ops.render.render(write_still=True); print('frame', f, round(time.time() - t0, 1), flush=True)
