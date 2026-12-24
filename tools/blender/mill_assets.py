"""3D-rendered art for the 3-phase Tempest fight: the windmill she tears out of the backdrop.
   pip install bpy ; python3 tools/blender/mill_assets.py <folder with Poly Haven 1k colour maps> <out folder> tower|blade|hub|isle|chain|hook|rubble [scale]
   Sources (all CC0, polyhaven.com): castle_wall_slates, thatch_roof_angled, rock_face_03, aerial_grass_rock, worn_planks.
   Packed into art/fx/tmp3/*.webp by tools/tmp3/pack.py. Tower, stump and isle share one camera, so they fit on top of each other."""
import bpy, bmesh, sys, math, os, random
from mathutils import noise, Vector
SRC, OUT, WHAT = sys.argv[1:4]; K = float(sys.argv[4]) if len(sys.argv) > 4 else 1
os.makedirs(OUT, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 40; sc.cycles.use_denoising = True; sc.render.film_transparent = True
sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.30, .46, .50, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
random.seed(4)
def sun(rot, e, col):
    d = bpy.data.lights.new('s', 'SUN'); d.energy = e; d.color = col; d.angle = .06; o = bpy.data.objects.new('s', d); o.rotation_euler = rot; sc.collection.objects.link(o)
sun((math.radians(50), 0, math.radians(-38)), 3.6, (1, .95, .84)); sun((math.radians(75), 0, math.radians(140)), 5.0, (.42, 1, .95)); sun((math.radians(95), 0, math.radians(75)), 1.2, (.5, .8, 1))
def cam(w_, h_, scale, z=0, pitch=0):
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = scale; o = bpy.data.objects.new('c', c); a = math.radians(90 + pitch)
    o.rotation_euler = (a, 0, 0); o.location = (0, -40 * math.sin(a), z + 40 * math.cos(a)); sc.collection.objects.link(o); sc.camera = o
    sc.render.resolution_x, sc.render.resolution_y = int(w_ * K), int(h_ * K)
def mat(name, img=None, sc_=(1, 1, 1), tint=(1, 1, 1), val=1, bump=.6, rough=.85, sat=1, metal=0, emit=None, box=True):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit[0], 1); b.inputs['Emission Strength'].default_value = emit[1]
    if not img: b.inputs['Base Color'].default_value = (*[c * val for c in tint], 1); return m
    n, L = t.nodes, t.links; co = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = sc_; q = n.new('ShaderNodeTexImage'); q.image = bpy.data.images.load(os.path.join(os.path.abspath(SRC), img + '.jpg'))
    if box: q.projection = 'BOX'; q.projection_blend = .25; L.new(co.outputs['Object'], mp.inputs[0])
    else: L.new(co.outputs['UV'], mp.inputs[0])
    L.new(mp.outputs[0], q.inputs[0]); hs = n.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = sat; hs.inputs['Value'].default_value = val; L.new(q.outputs[0], hs.inputs['Color'])
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; L.new(hs.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*tint, 1)
    # damp streaks and dirt
    ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = .9; ns.inputs['Detail'].default_value = 7; m2 = n.new('ShaderNodeMapping'); m2.inputs['Scale'].default_value = (2.2, 2.2, .45); L.new(co.outputs['Object'], m2.inputs[0]); L.new(m2.outputs[0], ns.inputs[0]); r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = .35; r.inputs[2].default_value = .7; r.inputs[3].default_value = .5; r.inputs[4].default_value = 1.15; L.new(ns.outputs[0], r.inputs[0])
    m3 = n.new('ShaderNodeMix'); m3.data_type = 'RGBA'; m3.blend_type = 'MULTIPLY'; m3.inputs[0].default_value = 1; L.new(mx.outputs[2], m3.inputs[6]); L.new(r.outputs[0], m3.inputs[7]); L.new(m3.outputs[2], b.inputs['Base Color'])
    bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = bump; bu.inputs['Distance'].default_value = .14; L.new(q.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal']); return m
def obj(me, m, loc=(0, 0, 0), rot=(0, 0, 0), bev=0):
    o = bpy.data.objects.new('o', me); sc.collection.objects.link(o); me.materials.append(m); o.location = loc; o.rotation_euler = rot
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 2
    return o
def cone(r0, r1, h, m, z, n=8, loc=(0, 0), rot=0, sub=0, bev=.05):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r0, radius2=r1, depth=h); me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); return obj(me, m, (loc[0], loc[1], z + h / 2), (0, 0, rot + math.pi / n), bev)
def box(x, y, z, m, loc, rot=(0, 0, 0), bev=.03):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); me = bpy.data.meshes.new('m')
    for v in bm.verts: v.co = Vector((v.co.x * x, v.co.y * y, v.co.z * z))
    bm.to_mesh(me); bm.free(); return obj(me, m, loc, rot, bev)
def go(name): sc.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True)
STONE = lambda: mat('stone', 'castle_wall_slates', (.42, .42, .42), (.80, .92, .95), 1.0, 1.0, .9, .5)
TRIM = lambda: mat('trim', 'rock_face_03', (.5, .5, .5), (1.0, .98, .88), 1.5, .7, .8, .3)
WOOD = lambda: mat('wood', 'worn_planks', (.5, .5, .5), (.72, .52, .36), .8, .5, .7, .8)
def STEEL():
    m = mat('steel', None, tint=(.6, .7, .7), rough=.3, metal=.85); t = m.node_tree; n, L = t.nodes, t.links; b = n['Principled BSDF']; co = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.5, 6, 9); L.new(co.outputs['Object'], mp.inputs[0]); q = n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = 2.2; q.inputs['Detail'].default_value = 9; L.new(mp.outputs[0], q.inputs[0])
    c = n.new('ShaderNodeValToRGB'); c.color_ramp.elements[0].position = .32; c.color_ramp.elements[0].color = (.10, .15, .16, 1); c.color_ramp.elements[1].position = .7; c.color_ramp.elements[1].color = (.62, .80, .80, 1); L.new(q.outputs[0], c.inputs[0]); L.new(c.outputs[0], b.inputs['Base Color']); bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .35; bu.inputs['Distance'].default_value = .05; L.new(q.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal']); return m
EDGE = lambda: mat('edge', None, tint=(.86, 1, .98), rough=.25, metal=.4, emit=((.55, 1, .95), .35))
IRON = lambda: mat('iron', None, tint=(.10, .13, .14), rough=.42, metal=.9)
def rock(r, seed, m, sq=(1, 1, 1), loc=(0, 0, 0), top=None, amp=.35, sub=5):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    for v in bm.verts:
        p = v.co.normalized(); d = 1 + amp * noise.fractal(p * 1.6 + Vector((seed, 0, 0)), 1, 2, 5) + amp * .5 * abs(noise.noise(p * 5 + Vector((0, seed, 0))))
        q = p * d; v.co = Vector((q.x * sq[0], q.y * sq[1], q.z * sq[2])) * r
        if top is not None and v.co.z > top: v.co.z = top + (v.co.z - top) * .10
    me = bpy.data.meshes.new('r'); bm.to_mesh(me); bm.free(); return obj(me, m, loc)
if WHAT in ('tower', 'isle'):
    cam(1000, 1600, 18.6, 4.7, -5)          # 86 px per metre; tower axis at x = 500
if WHAT == 'tower':
    st, tr, sl, wd = STONE(), TRIM(), mat('slate', 'thatch_roof_angled', (.9, .9, .9), (.36, .55, .62), .95, .9, .6, .35), WOOD()
    glow = mat('win', None, tint=(1, .6, .25), emit=((1, .42, .10), 1.6)); cold = mat('cold', None, tint=(.5, 1, .95), emit=((.25, 1, .88), 1.8)); dk = mat('dk', None, tint=(.02, .03, .03))
    # shaft: 8 sides, many rings, broken off at the foot
    bm = bmesh.new(); R = []; n = 48; J = 44
    for j in range(J + 1):
        z = j / J * 8.6; r = 2.15 - .82 * (z / 8.6) ** .85; ring = []
        for i in range(n):
            a = i / n * 2 * math.pi; f = math.cos(math.pi / 8) / math.cos(((a + math.pi / 8) % (math.pi / 4)) - math.pi / 8); p = Vector((math.sin(a), -math.cos(a), 0)); k = r * f * (1 + .012 * noise.noise(p * 6 + Vector((0, 0, z * 2))))
            zz = z - (max(0, 1 - j / 5)) * (1.0 * abs(noise.noise(p * 2.7 + Vector((3, 0, 0)))) + .75 * abs(noise.noise(p * 9))) if j < 5 else z
            ring.append(bm.verts.new((p.x * k, p.y * k, zz)))
        R.append(ring)
    for j in range(J):
        for i in range(n): bm.faces.new((R[j][i], R[j][(i + 1) % n], R[j + 1][(i + 1) % n], R[j + 1][i]))
    me = bpy.data.meshes.new('shaft'); bm.to_mesh(me); obj(me, st)
    for z, r in ((1.35, 2.16), (4.0, 1.86), (6.5, 1.62)): cone(r, r - .05, .26, tr, z)
    for i in range(16):          # stones hanging from the break
        a = i / 16 * 6.283; q = rock(.2 + random.random() * .26, i, st, loc=(math.sin(a) * 1.8, -math.cos(a) * 1.8, -.2 - random.random() * .8), sub=3)
    cone(1.5, 1.98, .42, tr, 8.45); cone(1.98, 1.98, .22, tr, 8.87)
    for i in range(8):
        a = (i + .5) / 8 * 6.283; box(.52, .3, .5, tr, (math.sin(a) * 1.8, -math.cos(a) * 1.8, 9.3), (0, 0, a), .05)
    cone(1.36, 1.36, 1.5, st, 9.0); cone(1.85, .05, 2.3, sl, 10.45, 8, bev=.02); cone(.05, .03, 1.1, IRON(), 12.6, 8)
    # door and windows on the front
    f = lambda z: -(2.15 - .82 * (max(0, z) / 8.6) ** .85) * math.cos(math.pi / 8) - .02
    box(1.1, .3, 1.9, tr, (0, f(.9) - .02, .95)); box(.8, .34, 1.6, wd, (0, f(.9) - .05, .85)); [box(.86, .40, .07, IRON(), (0, f(.9) - .05, z)) for z in (.45, 1.2)]
    for x, z in ((0, 2.7), (-.62, 4.75), (0, 5.4), (.5, 7.2), (-.35, 7.9)):
        y = f(z) + .02; box(.44, .22, .95, tr, (x, y, z), (.06, 0, 0)); box(.24, .28, .72, glow, (x, y, z), (.06, 0, 0)); box(.04, .32, .74, IRON(), (x, y, z), (.06, 0, 0), 0)
    for x in (-.62, .62): box(.26, .2, .7, tr, (x, -1.28, 9.95)); box(.16, .26, .52, cold, (x, -1.28, 9.95))
    # braces and iron straps
    for z in (2.2, 5.9, 8.2): r = 2.15 - .82 * (z / 8.6) ** .85; cone(r + .035, r + .03, .09, IRON(), z, bev=0)
    go('tower')
elif WHAT == 'isle':
    rk, gr, st, tr = mat('rock', 'rock_face_03', (.25, .25, .25), (.70, .82, .84), .95, 1.0, .9, .4), mat('grass', 'aerial_grass_rock', (.35, .35, .35), (.80, .95, .62), .75, .8, .95, .8), STONE(), TRIM()
    cone(2.35, 2.2, .5, tr, -.42)
    # stump: ragged ring left standing, seen once the tower is gone
    for i in range(30):
        a = i / 30 * 6.283; h = .35 + .95 * abs(noise.noise(Vector((math.sin(a) * 2, math.cos(a) * 2, 5)))); box(.46, .5, h, st, (math.sin(a) * 1.9, -math.cos(a) * 1.9, h / 2 - .1), ((random.random() - .5) * .16, (random.random() - .5) * .16, a), .05)
    cone(1.7, 1.7, .1, mat('hole', None, tint=(.01, .015, .016)), -.08)
    o = rock(1, 2.2, rk, (4.6, 3.4, 2.1), (0, .4, -1.75), 1.62, .30, 6); o2 = rock(1, 2.2, gr, (4.62, 3.42, 2.1), (0, .4, -1.70), 1.62, .30, 6)
    # grass only on the flat top and its lip
    bm = bmesh.new(); bm.from_mesh(o2.data); bmesh.ops.delete(bm, geom=[f_ for f_ in bm.faces if f_.calc_center_median().z < 1.0 + .7 * noise.noise(f_.calc_center_median() * 1.7)], context='FACES'); bm.to_mesh(o2.data)
    for i in range(9): rock(.2 + .3 * random.random(), i + 20, rk, loc=((random.random() - .5) * 7.6, -1.9 - random.random() * 1.0, -.1), sub=3)
    go('isle')
elif WHAT in ('chain', 'hook'):
    # forged, scarred iron: dark in the pits, bright where it rubs
    def FORGED():
        m = mat('forged', None, tint=(.5, .5, .5), rough=.42, metal=.92); t = m.node_tree; n, L = t.nodes, t.links; b = n['Principled BSDF']; co = n.new('ShaderNodeTexCoord'); q = n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = 5; q.inputs['Detail'].default_value = 9; q.inputs['Roughness'].default_value = .65
        ge = n.new('ShaderNodeNewGeometry'); L.new(ge.outputs['Position'], q.inputs[0]); c = n.new('ShaderNodeValToRGB'); e = c.color_ramp.elements; e[0].position = .36; e[0].color = (.09, .075, .065, 1); e[1].position = .62; e[1].color = (.46, .50, .50, 1); k = e.new(.47); k.color = (.22, .20, .18, 1); L.new(q.outputs[0], c.inputs[0]); L.new(c.outputs[0], b.inputs['Base Color'])
        r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = .35; r.inputs[2].default_value = .65; r.inputs[3].default_value = .72; r.inputs[4].default_value = .30; L.new(q.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Roughness'])
        bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .5; bu.inputs['Distance'].default_value = .05; L.new(q.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal']); return m
    F = FORGED()
    def link(x, roll, L_=.46, R=.42, r=.17):
        """one link along x: straight half length L_, bend radius R, bar radius r"""
        bm = bmesh.new(); pts = []; NA = 14
        for i in range(NA + 1): a = -math.pi / 2 + math.pi * i / NA; pts.append((L_ + R * math.cos(a), R * math.sin(a)))
        for i in range(NA + 1): a = math.pi / 2 + math.pi * i / NA; pts.append((-L_ + R * math.cos(a), R * math.sin(a)))
        n_ = len(pts); rings = []
        for i, (px, py) in enumerate(pts):
            a, c = pts[i - 1], pts[(i + 1) % n_]; tx, ty = c[0] - a[0], c[1] - a[1]; l = math.hypot(tx, ty); nx, ny = ty / l, -tx / l
            rings.append([bm.verts.new((px + nx * r * math.cos(b_), py + ny * r * math.cos(b_), r * math.sin(b_))) for b_ in [j / 16 * 6.283185 for j in range(16)]])
        for i in range(n_):
            for j in range(16): bm.faces.new((rings[i][j], rings[(i + 1) % n_][j], rings[(i + 1) % n_][(j + 1) % 16], rings[i][(j + 1) % 16]))
        bm.normal_update(); me = bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); [setattr(f, 'use_smooth', True) for f in me.polygons]; return obj(me, F, (x, 0, 0), (roll, 0, 0))
    P_ = 2 * (.46 + .42 - .17) - .02     # pitch: each link hangs in the next one
    if WHAT == 'chain':
        # 8 links exactly across the picture, so the strip repeats; two more on each side
        cam(8 * 96, 96, 8 * P_, 0, 0); sc.render.resolution_y = int(96 * K)
        for i in range(-3, 12): link((i - 3.5) * P_, math.radians(38 if i % 2 else -52))
        go('chain')
    else:
        # harpoon, tip to the right: shaft, three barbs folded out, ring for the chain at the left end
        cam(900, 400, 9.0, 0, 0); S_ = STEEL()
        def rod(r0, r1, x0, x1, m, n=20, bev=.03):
            bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r0, radius2=r1, depth=x1 - x0); me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); o = obj(me, m, ((x0 + x1) / 2, 0, 0), (0, math.pi / 2, 0), bev); return o
        rod(.20, .20, -2.6, 2.2, F); rod(.34, .34, -2.3, -1.9, F, 8); rod(.32, .32, .9, 1.5, F, 8); rod(.42, .36, 1.9, 2.3, F, 8); rod(.40, .02, 2.3, 4.1, S_, 6, .02)
        link(-3.15, math.radians(20), .30, .42, .15)
        for k in range(3):
            a = k * 2.094 + .5; bm = bmesh.new(); pr = [(2.35, .28), (1.2, 1.30), (.35, 1.62), (.95, 1.02), (1.55, .30)]
            f0 = [bm.verts.new((x, -.10, z)) for x, z in pr]; f1 = [bm.verts.new((x, .10, z)) for x, z in pr]; bm.faces.new(f0); bm.faces.new(f1[::-1])
            for i in range(5): bm.faces.new((f0[i], f1[i], f1[(i + 1) % 5], f0[(i + 1) % 5]))
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); obj(me, S_, (0, 0, 0), (a, 0, 0), .04)
        go('hook')
elif WHAT == 'rubble':
    # 8 broken pieces in a row: 5 blocks of the tower wall, 2 lumps of rock, 1 split beam
    cam(8 * 160, 160, 8 * 2.6, 0, 8); sc.render.resolution_y = int(160 * K); st, rk, wd = STONE(), mat('rock', 'rock_face_03', (.5, .5, .5), (.80, .86, .86), 1.1, 1.0, .9, .4), WOOD()
    for i in range(8):
        x = (i - 3.5) * 2.6
        if i == 7:
            for j in range(4): box(1.9 - .3 * j, .16, .15, wd, (x + (random.random() - .5) * .3, -.1 * j, (j - 1.5) * .13), (random.random(), .5 + (random.random() - .5) * .12, .2), .02)
        elif i > 4: rock(.82, i * 7, rk, (1, .8, .75), (x, 0, 0), None, .30, 5)
        else:
            bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=22, use_grid_fill=True); sx, sy, sz = 1.5 + .3 * random.random(), .95, .8 + .25 * random.random()
            for v in bm.verts:
                q = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz)); c_ = Vector((i * 9, 0, 0)); q *= 1 - .16 * abs(noise.fractal(q * 2.1 + c_, 1, 2, 4)); 
                d = q.dot(Vector((math.sin(i * 2.2), -.35, math.cos(i * 2.2))).normalized()) - .42 - .22 * noise.fractal(q * 2.6 + c_, 1, 2, 4)
                if d > 0: q -= Vector((math.sin(i * 2.2), -.35, math.cos(i * 2.2))).normalized() * d   # broken corner
                v.co = q
            me = bpy.data.meshes.new('k'); bm.to_mesh(me); bm.free(); obj(me, st, (x, 0, 0), (random.random() * .9, random.random() * 6, .5 + random.random() * .8))
    go('rubble')
elif WHAT == 'blade':
    # one sail, lying along +x, hub end at the left; canvas side to the camera, steel cutting edge along the bottom
    cam(1200, 300, 12.0, 0, 0); wd, sl, ir = WOOD(), STEEL(), IRON()
    cl = mat('cloth', None, tint=(.70, .80, .74), rough=.95); t = cl.node_tree; n = t.nodes; L = t.links; b = n['Principled BSDF']; co = n.new('ShaderNodeTexCoord'); ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 1.4; ns.inputs['Detail'].default_value = 9; L.new(co.outputs['Object'], ns.inputs[0]); cr = n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = .33; cr.color_ramp.elements[0].color = (.20, .27, .26, 1); cr.color_ramp.elements[1].position = .66; cr.color_ramp.elements[1].color = (.80, .86, .76, 1); L.new(ns.outputs[0], cr.inputs[0]); L.new(cr.outputs[0], b.inputs['Base Color'])
    box(11.4, .30, .30, wd, (-.2, 0, .62), bev=.05)
    # lattice
    X0, X1 = -3.7, 5.5
    for z in (-.55, .02): box(X1 - X0, .10, .10, wd, ((X0 + X1) / 2, .02, z), bev=.02)
    for i in range(12): box(.11, .13, 1.62, wd, (X0 + (X1 - X0) * i / 11, 0, -.02), (0, (random.random() - .5) * .04, 0), .02)
    for x in (-3.2, -.4, 2.6, 5.2): box(.22, .36, 1.0, ir, (x, 0, .35), bev=.03)
    # torn cloth behind the lattice, bulging in the wind
    bm = bmesh.new(); NX, NZ = 120, 22; V = [[bm.verts.new((X0 + (X1 - X0) * i / NX, .12 + .16 * math.sin(i / NX * 11 * math.pi) ** 2, -.75 + 1.35 * j / NZ)) for j in range(NZ + 1)] for i in range(NX + 1)]
    for i in range(NX):
        for j in range(NZ):
            p = Vector((i / NX * 7, 0, j / NZ * 1.6)); 
            if noise.noise(p * 1.7 + Vector((9, 0, 0))) > .42 - .25 * (j < 4): continue
            bm.faces.new((V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]))
    me = bpy.data.meshes.new('c'); bm.to_mesh(me); [setattr(p, 'use_smooth', True) for p in me.polygons]; obj(me, cl)
    # scythe edge: a long curved steel plate, thickest at the tip
    bm = bmesh.new(); T_, B_ = [], []; N = 60
    for i in range(N + 1):
        u = i / N; x = X0 + .1 + (X1 + .42 - X0) * u; top = -.62 + .10 * math.sin(u * math.pi); bot = -.84 - .66 * u ** 1.1 * (1 if u < .93 else max(0, (1 - u) / .07)) - .08 * math.sin(u * math.pi) + (.0 if u < .93 else (u - .93) * 7.0)
        T_.append((x, top)); B_.append((x, bot))
    vt = [[bm.verts.new((x, y, z)) for (x, z), y in ((T_[i], -.10), ((T_[i][0], (T_[i][1] * .32 + B_[i][1] * .68)), -.13), (B_[i], 0), (T_[i], .10))] for i in range(N + 1)]
    for i in range(N):
        for a, c in ((0, 1), (1, 2), (2, 3)): bm.faces.new((vt[i][a], vt[i + 1][a], vt[i + 1][c], vt[i][c])).material_index = 1 if a == 1 else 0
    me = bpy.data.meshes.new('e'); bm.to_mesh(me); bm.free(); o = obj(me, sl); me.materials.append(EDGE())
    for i in range(7): box(.16, .3, .34, ir, (X0 + .5 + i * 1.42, 0, -.66), bev=.03)
    go('blade')
else:
    cam(400, 400, 4.0, 0, 0); ir, wd, sl = IRON(), WOOD(), STEEL()
    def disc(r, d, m, y, n=40, bev=.05):
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r, depth=d); me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); return obj(me, m, (0, y, 0), (math.pi / 2, 0, 0), bev)
    disc(1.25, .4, ir, 0, 8, .08); disc(.98, .5, wd, -.1, 40, .05); disc(.62, .7, ir, -.2, 8, .06); disc(.40, .85, sl, -.3, 40, .12)
    for i in range(8): a = i / 8 * 6.283 + .39; q = rock(.09, i, sl, loc=(math.cos(a) * .8, -.38, math.sin(a) * .8), sub=2, amp=0)
    go('hub')
