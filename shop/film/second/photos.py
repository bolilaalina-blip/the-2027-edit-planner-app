"""Pictures for the bingo squares, all made by code. photos.py mount|sea|books|peony|tea"""
import sys, math, random
what = sys.argv[1]; Q = 560 if what in ('sea', 'mount') else 400
if what in ('books', 'peony', 'tea'):
    src = open('scene.py').read().split("if __name__ == '__main__':")[0]; sys.argv = ['x', 'x', str(Q), str(Q), '90', '0', '1', '1']; exec(src)
    sc.visible_camera = True; em.node_tree.nodes['Emission'].inputs[0].default_value = (.5, .1, .16, 1)
    shot = dict(books=((1.5, -5.4, 2.3), (3.3, -.5, .25), 62, .3), peony=((-2.1, -5.2, 7.4), (-2.05, 1.2, 5.75), 62, .25), tea=((-3.0, -8.2, 3.6), (-1.45, -4.3, .55), 62, .35))[what]
    p, a = Vector(shot[0]), Vector(shot[1]); co.location = p; co.rotation_euler = (a - p).to_track_quat('-Z', 'Y').to_euler(); cam.lens = shot[2]; cam.dof.focus_distance = (a - p).length; cam.dof.aperture_fstop = shot[3]
    for n, l in ((n, o) for n, o in bpy.data.objects.items() if o.type == 'LIGHT' and n != 'cl'): l.data.energy *= 4.5; l.data.color = (1, .82, .72)
    if what == 'books': [o.__setattr__('hide_render', True) for o in bpy.data.objects if o.name.startswith(('case', 'bezel', 'screen'))]
    S.view_settings.view_transform = 'AgX'; S.view_settings.exposure = .3
else:
    import bpy; from mathutils import Vector, noise
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = bpy.context.collection; random.seed(4)
    S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = 90; S.render.resolution_x = S.render.resolution_y = Q; VL = S.view_layers[0]
    w = S.world = bpy.data.worlds.new('w'); w.use_nodes = True; t = w.node_tree; sk = t.nodes.new('ShaderNodeTexSky')
    try: sk.sky_type = 'MULTIPLE_SCATTERING'
    except TypeError: pass
    t.links.new(sk.outputs[0], t.nodes['Background'].inputs[0]); t.nodes['Background'].inputs[1].default_value = .12
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); C.objects.link(co); S.camera = co
    def aim(p, a, lens): p, a = Vector(p), Vector(a); co.location = p; co.rotation_euler = (a - p).to_track_quat('-Z', 'Y').to_euler(); cam.lens = lens
    def water(z, scale, strength, rough, col):
        me = bpy.data.meshes.new('w'); me.from_pydata([(-400, -60, z), (400, -60, z), (400, 900, z), (-400, 900, z)], [], [(0, 1, 2, 3)]); o = bpy.data.objects.new('w', me); C.objects.link(o)
        m = bpy.data.materials.new('w'); m.use_nodes = True; t = m.node_tree; p = t.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = col; p.inputs['Roughness'].default_value = rough; p.inputs['IOR'].default_value = 1.33
        g = t.nodes.new('ShaderNodeNewGeometry'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale * .45, scale, scale); ns = t.nodes.new('ShaderNodeTexNoise'); ns.inputs['Detail'].default_value = 7; b = t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = strength; b.inputs['Distance'].default_value = .6
        t.links.new(g.outputs['Position'], mp.inputs[0]); t.links.new(mp.outputs[0], ns.inputs['Vector']); t.links.new(ns.outputs[0], b.inputs['Height']); t.links.new(b.outputs[0], p.inputs['Normal']); me.materials.append(m)
    if what == 'sea':
        sk.sun_elevation = math.radians(5); sk.sun_rotation = math.radians(3); sk.sun_size = math.radians(2.2); water(0, .55, .55, .12, (.01, .05, .07, 1)); aim((0, 0, 2.6), (0, 60, 1.5), 40); S.view_settings.exposure = -.4
    else:
        sk.sun_elevation = math.radians(17); sk.sun_rotation = math.radians(-105); sk.sun_disc = True
        n = 420; v, f = [], []
        for j in range(n):
            for i in range(n):
                x = (i / (n - 1) - .5) * 260; y = 20 + j / (n - 1) * 230
                h = noise.ridged_multi_fractal(Vector((x * .013 + 3.1, y * .013 + 1.7, 0)), .95, 2.1, 7, 1.0, 2.0)
                lift = min(1, max(0, (y - 48 + 16 * noise.noise(Vector((x * .03, 5, 0)))) / 90)) + .55 * min(1, max(0, (abs(x) - 26) / 60)); v.append((x, y, h * 27 * lift - 2.4 + 1.2 * noise.noise(Vector((x * .09, y * .09, 1)))))
        for j in range(n - 1):
            for i in range(n - 1): a = j * n + i; f.append((a, a + 1, a + n + 1, a + n))
        me = bpy.data.meshes.new('t'); me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new('t', me); C.objects.link(o)
        for p in me.polygons: p.use_smooth = True
        m = bpy.data.materials.new('t'); m.use_nodes = True; t = m.node_tree; p = t.nodes['Principled BSDF']; p.inputs['Roughness'].default_value = .95
        g = t.nodes.new('ShaderNodeNewGeometry'); s1 = t.nodes.new('ShaderNodeSeparateXYZ'); s2 = t.nodes.new('ShaderNodeSeparateXYZ'); ns = t.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = .25; ns.inputs['Detail'].default_value = 8
        t.links.new(g.outputs['Position'], s1.inputs[0]); t.links.new(g.outputs['Normal'], s2.inputs[0]); t.links.new(g.outputs['Position'], ns.inputs['Vector'])
        ma = t.nodes.new('ShaderNodeMath'); ma.operation = 'MULTIPLY_ADD'; ma.inputs[1].default_value = 16; t.links.new(ns.outputs[0], ma.inputs[0]); t.links.new(s1.outputs[2], ma.inputs[2])
        mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 0; mr.inputs[2].default_value = 60; t.links.new(ma.outputs[0], mr.inputs[0])
        r = t.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .1; e[0].color = (.035, .06, .02, 1); e[1].position = .62; e[1].color = (.8, .83, .9, 1)
        for q_, c_ in ((.3, (.05, .07, .03, 1)), (.4, (.13, .11, .095, 1)), (.55, (.17, .15, .14, 1))): x_ = e.new(q_); x_.color = c_
        t.links.new(mr.outputs[0], r.inputs[0]); mx = t.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (.12, .105, .095, 1); st = t.nodes.new('ShaderNodeMapRange'); st.inputs[1].default_value = .45; st.inputs[2].default_value = .62; t.links.new(s2.outputs[2], st.inputs[0]); t.links.new(st.outputs[0], mx.inputs[0]); t.links.new(r.outputs[0], mx.inputs[7]); t.links.new(mx.outputs[2], p.inputs['Base Color'])
        b = t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .7; b.inputs['Distance'].default_value = 1.5; t.links.new(ns.outputs[0], b.inputs['Height']); t.links.new(b.outputs[0], p.inputs['Normal']); me.materials.append(m)
        water(0, 1.6, .06, .04, (.01, .035, .04, 1))
        import bmesh; bm = bmesh.new()
        for k in range(4): bmesh.ops.create_cone(bm, segments=9, radius1=.62 - k * .13, radius2=.02, depth=1.1, matrix=__import__('mathutils').Matrix.Translation((0, 0, .7 + k * .52)))
        tm = bpy.data.meshes.new('tree'); bm.to_mesh(tm); bm.free(); gm = bpy.data.materials.new('g'); gm.use_nodes = True; gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.018, .04, .016, 1); gm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .95; tm.materials.append(gm)
        k = 0
        for x, y, z in random.sample(v, 60000):
            if .3 < z < 11 and y < 150 and noise.noise(Vector((x * .05, y * .05, 3))) > -.12 and k < 9000: o = bpy.data.objects.new('tr', tm); C.objects.link(o); o.location = (x, y, z - .2); s = random.uniform(.55, 1.15); o.scale = (s, s, s * random.uniform(.9, 1.4)); k += 1
        aim((4, -14, 5.5), (0, 80, 13), 34); S.view_settings.exposure = -.2
    S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'
S.cycles.use_denoising = False; S.render.threads_mode = 'FIXED'; S.render.threads = 2
S.render.image_settings.media_type = 'IMAGE'; S.render.image_settings.file_format = 'PNG'; S.render.filepath = f'ph/{what}.png'; S.cycles.samples = 160 if what in ('sea', 'mount') else 40; S.cycles.use_adaptive_sampling = False
bpy.ops.render.render(write_still=True)
