"""3D-rendered pieces for the signature moves of X-9 (shoulder cannon) and Varuna (water bubble). No outside sources: shapes and materials are made here.
   pip install bpy ; python3 tools/blender/sig2_assets.py <out folder> cannon|bubble|splash
   cannon = X-9's floating cannon, points right                      -> art/fx/sig/cannon.webp
   bubble = 8 wobble frames of a water bubble (transparent middle)   -> art/fx/sig/bubble.webp
   splash = 8 frames of the bubble bursting into drops               -> art/fx/sig/splash.webp   (tools/blender/sig2_pack.py packs them)"""
import bpy, sys, math, os, random
OUT, WHAT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; R = sc.render
R.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 48; R.film_transparent = True
sc.view_settings.view_transform = 'Standard'; R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; BG = w.node_tree.nodes['Background']; BG.inputs[0].default_value = (.35, .42, .55, 1); BG.inputs[1].default_value = .55
rad = math.radians
def area(loc, e, col, size):
    from mathutils import Vector
    d = bpy.data.lights.new('a', 'AREA'); d.energy = e; d.color = col; d.size = size; o = bpy.data.objects.new('a', d); o.location = loc; sc.collection.objects.link(o); o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
def cam(w_, h_, scale):
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = scale; o = bpy.data.objects.new('c', c); o.location = (0, 0, 20); sc.collection.objects.link(o); sc.camera = o; R.resolution_x, R.resolution_y = w_, h_
def shoot(n): R.filepath = os.path.join(os.path.abspath(OUT), n + '.png'); bpy.ops.render.render(write_still=True)
def metal(name, col, rough, dark):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; n, L = t.nodes, t.links; p = n['Principled BSDF']; p.inputs['Metallic'].default_value = .85
    ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 2.6; ns.inputs['Detail'].default_value = 7; co = n.new('ShaderNodeTexCoord'); L.new(co.outputs['Object'], ns.inputs['Vector'])
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .4; r.color_ramp.elements[1].position = .62; r.color_ramp.elements[0].color = (*dark, 1); r.color_ramp.elements[1].color = (*col, 1)
    L.new(ns.outputs['Fac'], r.inputs[0]); L.new(r.outputs[0], p.inputs['Base Color']); p.inputs['Roughness'].default_value = rough; return m
def glow(col, k):
    m = bpy.data.materials.new('g'); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (*col, 1); p.inputs['Emission Color'].default_value = (*col, 1); p.inputs['Emission Strength'].default_value = k; return m
def fin(o, mt, bev=.05):
    if bev: m = o.modifiers.new('b', 'BEVEL'); m.width = bev; m.segments = 3
    o.data.materials.append(mt); [setattr(f, 'use_smooth', True) for f in o.data.polygons]; m = o.modifiers.new('w', 'WEIGHTED_NORMAL'); return o
def cyl(x, r1, r2, d, mt, y=0, seg=40, bev=.05): bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r1, radius2=r2, depth=d, location=(x, y, 0), rotation=(0, rad(90), 0)); return fin(bpy.context.object, mt, bev)
def box(x, y, z, sx, sy, sz, mt, rz=0, bev=.07): bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z), rotation=(0, 0, rad(rz))); o = bpy.context.object; o.scale = (sx, sy, sz); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return fin(o, mt, bev)
def tor(x, r, w_, mt): bpy.ops.mesh.primitive_torus_add(location=(x, 0, 0), rotation=(0, rad(90), 0), major_radius=r, minor_radius=w_, major_segments=48, minor_segments=14); return fin(bpy.context.object, mt, 0)
def water():
    m = bpy.data.materials.new('w'); m.use_nodes = True; t = m.node_tree; n, L = t.nodes, t.links; n.clear(); out = n.new('ShaderNodeOutputMaterial'); lw = n.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .32
    r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = 0; e[0].color = (.10,) * 3 + (1,); e[1].position = .78; e[1].color = (.92,) * 3 + (1,); q = e.new(.38); q.color = (.26,) * 3 + (1,); L.new(lw.outputs['Facing'], r.inputs[0])
    c = n.new('ShaderNodeValToRGB'); e = c.color_ramp.elements; e[0].color = (.10, .42, .85, 1); e[1].position = .95; e[1].color = (.55, .32, 1, 1); q = e.new(.55); q.color = (.12, .75, 1, 1); L.new(lw.outputs['Facing'], c.inputs[0])
    em = n.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = .85; L.new(c.outputs[0], em.inputs['Color']); gl = n.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .06; gl.inputs['Color'].default_value = (.9, .97, 1, 1)
    tr = n.new('ShaderNodeBsdfTransparent'); mx = n.new('ShaderNodeMixShader'); L.new(r.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); ad = n.new('ShaderNodeMixShader'); fr = n.new('ShaderNodeFresnel'); fr.inputs['IOR'].default_value = 1.7
    L.new(fr.outputs[0], ad.inputs[0]); L.new(mx.outputs[0], ad.inputs[1]); L.new(gl.outputs[0], ad.inputs[2]); L.new(ad.outputs[0], out.inputs[0]); m.use_backface_culling = True; return m
if WHAT == 'cannon':
    area((-3, 7, 7), 1100, (1, .95, .88), 4); area((5, -6, 3), 700, (1, .45, .15), 3); area((0, 0, 12), 200, (.8, .9, 1), 8)
    A = metal('a', (.20, .20, .24), .34, (.05, .05, .065)); B = metal('b', (.46, .47, .52), .26, (.13, .12, .13)); O = glow((1, .16, .015), 1.5); Y = glow((1, .5, .1), 2.4)
    cyl(1.0, .46, .40, 2.7, A); cyl(2.25, .62, .74, .75, B); tor(2.62, .70, .10, B); cyl(2.6, .50, .50, .3, Y, bev=0)          # barrel, flared muzzle, light inside
    for x in (.35, .85, 1.35): tor(x, .47, .085, O)                                                                             # hot coils
    cyl(-.55, .80, .72, 1.5, A, seg=8, bev=.08); cyl(-1.45, .52, .80, .55, B, seg=8); cyl(-1.9, .30, .46, .5, O, bev=0)        # breech, thruster
    box(.1, .74, 0, 1.9, .26, .62, B, 4); box(-.1, -.72, 0, 1.6, .24, .62, B, -4)                                               # armour rails
    for y, r in ((1.02, -16), (-1.0, 16)): box(-.95, y, 0, 1.15, .2, .6, A, r)                                                 # fins
    box(-.5, 0, .74, .62, .34, .12, O, 0, .04); box(1.0, .47, .28, 1.5, .10, .16, O, 0, .03)
    cam(512, 288, 5.6)
    for o in sc.collection.objects:
        if o.type == 'MESH': o.location.x -= .35
    bpy.ops.object.empty_add(location=(0, 0, 0)); e = bpy.context.object  # turned a little to us: the muzzle's mouth is visible
    for o in sc.collection.objects:
        if o.type == 'MESH': o.parent = e
    e.rotation_euler = (rad(-14), rad(-26), 0); shoot('cannon')
else:
    area((-5, 6, 7), 1500, (1, 1, 1), 1.6); area((5, -5, 4), 500, (.7, .5, 1), 2.4); W = water()
    if WHAT == 'bubble':
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6, radius=1); o = bpy.context.object; o.data.materials.append(W); [setattr(f, 'use_smooth', True) for f in o.data.polygons]; base = [v.co.copy() for v in o.data.vertices]; cam(256, 256, 2.36)
        for i in range(8):
            p = i / 8 * 2 * math.pi
            for v, b0 in zip(o.data.vertices, base):
                a = math.atan2(b0.y, b0.x); v.co = b0 * (1 + .035 * math.sin(2 * a + p) * (1 - abs(b0.z)) + .022 * math.sin(3 * a - p + 1) * (1 - abs(b0.z)) + .014 * math.sin(4 * b0.z + 2 * a + p) * (1 - abs(b0.z)))
            o.data.update(); shoot(f'bubble{i}')
    else:
        random.seed(5); mb = bpy.data.metaballs.new('m'); mb.resolution = mb.render_resolution = .035; mb.threshold = .35; o = bpy.data.objects.new('m', mb); sc.collection.objects.link(o); mb.materials.append(W); D = []
        for i in range(74): a = i / 74 * 6.283 * 5 + random.random() * .5; D.append((a, .62 + .75 * random.random(), .10 + .15 * random.random() ** 2, random.random() * .7 - .35)); mb.elements.new()
        cam(320, 320, 4.3)
        for f in range(8):
            u = (f + .35) / 8
            for e, (a, v, r, z) in zip(mb.elements, D): d = .72 + v * 1.5 * (1 - (1 - u) ** 2.2); e.co = (math.cos(a) * d, math.sin(a) * d - .5 * u * u, z); e.radius = max(.001, r * 2 * (1.05 - u) * (1.25 if f < 2 else 1))
            shoot(f'splash{f}')
