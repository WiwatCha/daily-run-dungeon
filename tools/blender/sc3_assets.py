"""3D-rendered art for the 3-phase Scarlet fight (?sc3=1): the sword made from her HP bar and spinning lava rocks.
   pip install bpy ; python3 tools/blender/sc3_assets.py <folder with Poly Haven models + studio.hdr> <out folder> sword|rock|floor|wall [i]
   Sources (all CC0, polyhaven.com): models moon_rock_03, namaqualand_boulder_05, rock_09 (gltf 1k), HDRI studio_small_03, textures volcanic_herringbone_01, rock_face_03 (2k jpg, in <folder>/../tx).
   Frames are packed into art/fx/sc3/*.webp by tools/sc3/pack.py."""
import bpy, bmesh, sys, math, os
SRC, OUT, WHAT = sys.argv[1:4]
IDX = int(sys.argv[4]) if len(sys.argv) > 4 else 0
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 40; sc.cycles.use_denoising = True
sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
nt = w.node_tree; env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(os.path.abspath(SRC), 'studio.hdr'))
bg = nt.nodes['Background']; nt.links.new(env.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .55 if WHAT == 'sword' else .35

def light(loc, e, col, size):
    d = bpy.data.lights.new('l', 'AREA'); d.energy = e; d.color = col; d.size = size
    o = bpy.data.objects.new('l', d); o.location = loc; sc.collection.objects.link(o)
    c = o.constraints.new('TRACK_TO'); c.target = tgt; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'; return o
tgt = bpy.data.objects.new('t', None); sc.collection.objects.link(tgt)

def cam(scale, x=0):
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = scale
    o = bpy.data.objects.new('c', c); o.location = (x, 0, 20); sc.collection.objects.link(o); sc.camera = o

def mat(name, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    for q, v in k.items(): b.inputs[q.replace('_', ' ')].default_value = v
    return m, m.node_tree, b

if WHAT == 'sword':
    sc.render.resolution_x, sc.render.resolution_y = 1440, 210
    cam(26, 8.8)
    light((4, 9, 9), 900, (1, .92, .85), 5); light((16, -8, 6), 700, (1, .32, .16), 7); light((22, 6, 3), 350, (1, .7, .5), 2)
    # steel: brushed, forge scale near the channel, small dents
    ms, t, b = mat('steel', Metallic=1.0)
    n = t.nodes; L = t.links; co = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.35, 9, 9); L.new(co.outputs['Object'], mp.inputs[0])
    br = n.new('ShaderNodeTexNoise'); br.inputs['Scale'].default_value = 3.2; br.inputs['Detail'].default_value = 9; L.new(mp.outputs[0], br.inputs['Vector'])
    big = n.new('ShaderNodeTexNoise'); big.inputs['Scale'].default_value = .9; big.inputs['Detail'].default_value = 6; L.new(co.outputs['Object'], big.inputs['Vector'])
    rr = n.new('ShaderNodeMapRange'); rr.inputs[3].default_value = .13; rr.inputs[4].default_value = .42; L.new(br.outputs[0], rr.inputs[0]); L.new(rr.outputs[0], b.inputs['Roughness'])
    cr = n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = .36; cr.color_ramp.elements[0].color = (.10, .075, .08, 1); cr.color_ramp.elements[1].position = .62; cr.color_ramp.elements[1].color = (.62, .58, .60, 1)
    L.new(big.outputs[0], cr.inputs[0]); L.new(cr.outputs[0], b.inputs['Base Color'])
    bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .22; bu.inputs['Distance'].default_value = .05; L.new(br.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal'])
    me, _, eb = mat('edge', Metallic=1.0, Roughness=.10, Base_Color=(.86, .82, .82, 1))
    mc, _, _ = mat('channel', Metallic=.6, Roughness=.55, Base_Color=(.03, .008, .01, 1))
    # molten life
    mf = bpy.data.materials.new('life'); mf.use_nodes = True; t = mf.node_tree; n = t.nodes; L = t.links; n.clear()
    co = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.5, 1.7, 1); L.new(co.outputs['Object'], mp.inputs[0])
    no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 2.1; no.inputs['Detail'].default_value = 7; no.inputs['Distortion'].default_value = 1.3; L.new(mp.outputs[0], no.inputs['Vector'])
    cr = n.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].position = .34; e[0].color = (.16, .0, .006, 1); e[1].position = .72; e[1].color = (1, .80, .42, 1)
    q = e.new(.46); q.color = (.85, .015, .04, 1); q = e.new(.58); q.color = (1, .16, .06, 1); L.new(no.outputs[0], cr.inputs[0])
    em = n.new('ShaderNodeEmission'); em.inputs[1].default_value = 1.35; L.new(cr.outputs[0], em.inputs[0]); out = n.new('ShaderNodeOutputMaterial'); L.new(em.outputs[0], out.inputs[0])
    mh = bpy.data.materials.new('hold'); mh.use_nodes = True; t = mh.node_tree; t.nodes.clear(); h = t.nodes.new('ShaderNodeHoldout'); out = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(h.outputs[0], out.inputs[0])
    root = bpy.data.objects.new('root', None); sc.collection.objects.link(root)
    N, LEN = 90, 20.
    prof = [(1, 0), (.66, .17), (.40, .19), (.35, .07), (-.35, .07), (-.40, .19), (-.66, .17), (-1, 0), (-.66, -.17), (-.40, -.19), (-.35, -.07), (.35, -.07), (.40, -.19), (.66, -.17)]
    mats = [1, 0, 0, 2, 0, 0, 1, 1, 0, 0, 2, 0, 0, 1]
    bm = bmesh.new(); rings = []
    for i in range(N + 1):
        u = i / N; hw = 1 - .24 * u; ring = []
        for y, z in prof:
            x = .2 + u * LEN + y * (.0 if u < .5 else (u - .5) * 2 * 1.25) + (y * .35 * (1 - u * 2) if u < .5 else 0)   # slanted ends, as the bar
            k = 1 if u < .985 else .5
            ring.append(bm.verts.new((x, y * hw, z * k)))
        rings.append(ring)
    for i in range(N):
        for j in range(len(prof)):
            f = bm.faces.new((rings[i][j], rings[i + 1][j], rings[i + 1][(j + 1) % len(prof)], rings[i][(j + 1) % len(prof)])); f.material_index = mats[j]
    bm.faces.new(rings[0]); bm.faces.new(rings[-1][::-1]); bm.normal_update()
    d = bpy.data.meshes.new('blade'); bm.to_mesh(d); o = bpy.data.objects.new('blade', d); sc.collection.objects.link(o); o.parent = root
    for m in (ms, me, mc): d.materials.append(m)
    blade = o
    # the life strip lying in the channel, both sides
    for s in (1, -1):
        bm = bmesh.new(); vs = []
        for i in range(61):
            u = i / 60; hw = .345 * (1 - .24 * u); x = .55 + u * (LEN - 1.1)
            vs.append([bm.verts.new((x + y * 1.2 * u, y * hw / .345 * .345, s * .10)) for y in (-1, 1)])
        for i in range(60): bm.faces.new((vs[i][0], vs[i + 1][0], vs[i + 1][1], vs[i][1]))
        d = bpy.data.meshes.new('life'); bm.to_mesh(d); d.materials.append(mf); o = bpy.data.objects.new('life', d); sc.collection.objects.link(o); o.parent = root
    # guard = a torn piece of the enemy panel frame; grip and pommel
    mg, _, _ = mat('guard', Metallic=1.0, Roughness=.28, Base_Color=(.42, .02, .05, 1)); mk, _, _ = mat('grip', Metallic=.0, Roughness=.7, Base_Color=(.018, .015, .02, 1))
    def prism(pts, z, m, bev=.05):
        bm = bmesh.new(); a = [bm.verts.new((x, y, z)) for x, y in pts]; c = [bm.verts.new((x, y, -z)) for x, y in pts]
        bm.faces.new(a); bm.faces.new(c[::-1])
        for i in range(len(pts)): bm.faces.new((a[i], c[i], c[(i + 1) % len(pts)], a[(i + 1) % len(pts)]))
        bm.normal_update(); d = bpy.data.meshes.new('p'); bm.to_mesh(d); d.materials.append(m); o = bpy.data.objects.new('p', d); sc.collection.objects.link(o); o.parent = root
        bv = o.modifiers.new('b', 'BEVEL'); bv.width = bev; bv.segments = 3
    prism([(-.55, .55), (.1, 1.75), (.85, 1.5), (.62, .5), (.62, -.5), (.35, -1.35), (-.35, -1.6), (-.55, -.55)], .30, mg, .09)
    prism([(.05, .8), (.45, .7), (.4, -.8), (0, -.9)], .42, me, .05)
    bpy.ops.mesh.primitive_cylinder_add(radius=.27, depth=3.0, location=(-2.0, 0, 0), rotation=(0, math.pi / 2, 0)); g = bpy.context.object; g.data.materials.append(mk); g.parent = root
    for i in range(7):
        bpy.ops.mesh.primitive_torus_add(major_radius=.27, minor_radius=.055, location=(-.85 - i * .38, 0, 0), rotation=(0, math.pi / 2 + .25, 0)); r = bpy.context.object; r.data.materials.append(mk); r.parent = root
    prism([(-3.95, .1), (-3.7, .42), (-3.4, .34), (-3.4, -.34), (-3.7, -.42), (-3.95, -.1)], .24, mg, .06)
    solid = [o for o in sc.objects if o.type == 'MESH' and o.data.name[:4] != 'life']; life = [o for o in sc.objects if o.type == 'MESH' and o.data.name[:4] == 'life']
    keep = {o: list(o.data.materials) for o in solid}
    F = 12
    for i in range(IDX, F, 2):
        root.rotation_euler = (math.radians(15 * i + 6), 0, 0)
        for o in life: o.visible_camera = False
        for o in solid:
            for k, m in enumerate(keep[o]): o.data.materials[k] = m
        sc.render.filepath = os.path.join(OUT, f'steel_{i:02d}.png'); bpy.ops.render.render(write_still=True)
        for o in life: o.visible_camera = True
        for o in solid:
            for k in range(len(keep[o])): o.data.materials[k] = mh
        sc.cycles.samples = 12; sc.render.filepath = os.path.join(OUT, f'life_{i:02d}.png'); bpy.ops.render.render(write_still=True); sc.cycles.samples = 40
elif WHAT in ('floor', 'wall'):
    fl = WHAT == 'floor'; name = 'volcanic_herringbone_01' if fl else 'rock_face_03'; TX = os.path.join(os.path.abspath(SRC), '..', 'tx', name + '_')
    sc.render.resolution_x, sc.render.resolution_y = (1600, 1000) if fl else (512, 1024); cam(8 if fl else 4)
    bg.inputs[1].default_value = .22 if fl else .10; sc.cycles.samples = 48
    def sun(rot, e, col):
        d = bpy.data.lights.new('s', 'SUN'); d.energy = e; d.color = col; d.angle = .05; o = bpy.data.objects.new('s', d); o.rotation_euler = rot; sc.collection.objects.link(o)
    if fl: sun((.95, .25, .3), 2.6, (1, .62, .40)); sun((-1.1, -.3, 0), .7, (.45, .35, .8))
    else: sun((-1.32, 0, .2), 4.2, (1, .33, .08)); sun((1.0, .5, 0), .45, (.5, .4, .9))   # wall: lit by the lava far below
    bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; o.scale = (8, 5, 1) if fl else (2, 4, 1); bpy.ops.object.transform_apply(scale=True)
    m, t, b = mat('g'); o.data.materials.append(m); n = t.nodes; L = t.links
    co = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); L.new(co.outputs['UV'], mp.inputs[0]); mp.inputs['Scale'].default_value = (3.2, 2, 1) if fl else (1, 2, 1)
    def tex(k, raw=True):
        q = n.new('ShaderNodeTexImage'); q.image = bpy.data.images.load(TX + k + '.jpg'); L.new(mp.outputs[0], q.inputs[0])
        if raw: q.image.colorspace_settings.name = 'Non-Color'
        return q
    df = tex('Diffuse', False); hs = n.new('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value = .62 if fl else .5; hs.inputs['Saturation'].default_value = .5; L.new(df.outputs[0], hs.inputs['Color']); L.new(hs.outputs[0], b.inputs['Base Color'])
    L.new(tex('Rough').outputs[0], b.inputs['Roughness'])
    nm = n.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = 1.6; L.new(tex('nor_gl').outputs[0], nm.inputs['Color'])
    bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .8; bu.inputs['Distance'].default_value = .12; dp = tex('Displacement'); L.new(dp.outputs[0], bu.inputs['Height']); L.new(nm.outputs[0], bu.inputs['Normal']); L.new(bu.outputs[0], b.inputs['Normal'])
    # heat seeps out of the deepest joints
    cr = n.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].position = .10 if fl else .16; e[0].color = (1, .22, .03, 1); e[1].position = .30 if fl else .30; e[1].color = (0, 0, 0, 1)
    L.new(dp.outputs[0], cr.inputs[0]); L.new(cr.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .9 if fl else .5
    sc.render.film_transparent = False; sc.render.filepath = os.path.join(OUT, WHAT + '.png'); bpy.ops.render.render(write_still=True)
else:
    name = ['moon_rock_03', 'namaqualand_boulder_05', 'rock_09'][IDX]
    sc.render.resolution_x = sc.render.resolution_y = 224; cam(2.5)
    light((-3, 4, 5), 170, (1, .86, .74), 2); light((1, -6, 1), 420, (1, .30, .08), 3)
    bpy.ops.import_scene.gltf(filepath=os.path.join(os.path.abspath(SRC), name, name + '.gltf'))
    ob = [o for o in sc.objects if o.type == 'MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in ob: o.select_set(True)
    bpy.context.view_layer.objects.active = ob[0]
    if len(ob) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS'); o.parent = None; o.location = (0, 0, 0)
    dm = o.dimensions; s = 2.0 / max(dm); o.scale = [k * s * (max(dm) / max(d, 1e-6)) ** .45 for k, d in zip(o.scale, dm)]   # flat boulders made rounder
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    for m in o.data.materials:
        t = m.node_tree; n = t.nodes; L = t.links; b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
        lk = b.inputs['Base Color'].links
        if lk:
            hs = n.new('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value = .30; hs.inputs['Saturation'].default_value = .35; L.new(lk[0].from_socket, hs.inputs['Color']); L.new(hs.outputs[0], b.inputs['Base Color'])
        co = n.new('ShaderNodeTexCoord'); wn = n.new('ShaderNodeTexNoise'); wn.inputs['Scale'].default_value = 2.5; L.new(co.outputs['Object'], wn.inputs['Vector'])
        mx = n.new('ShaderNodeVectorMath'); mx.operation = 'MULTIPLY_ADD'; L.new(wn.outputs['Color'], mx.inputs[0]); mx.inputs[1].default_value = (.5, .5, .5); L.new(co.outputs['Object'], mx.inputs[2])
        vo = n.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 1.75; L.new(mx.outputs[0], vo.inputs['Vector'])
        cr = n.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].position = 0; e[0].color = (1, .62, .20, 1); e[1].position = .085; e[1].color = (0, 0, 0, 1); q = e.new(.022); q.color = (1, .20, .02, 1); q = e.new(.05); q.color = (.32, .012, .0, 1)
        L.new(vo.outputs[0], cr.inputs[0]); L.new(cr.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 2.4
    o.rotation_mode = 'AXIS_ANGLE'; sc.cycles.samples = 32
    for i in range(16):
        o.rotation_axis_angle = (i / 16 * 2 * math.pi, .75, .45, .48)
        sc.render.filepath = os.path.join(OUT, f'rock{IDX}_{i:02d}.png'); bpy.ops.render.render(write_still=True)
