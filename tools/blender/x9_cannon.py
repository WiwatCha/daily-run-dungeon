"""X-9's floating cannon as a detailed 3D render: worn dark iron like its armour, light deep inside the bore and behind the barrel's vents. No outside sources.
   pip install bpy ; python3 tools/blender/x9_cannon.py <out folder> [samples] [width]
   body.png = the gun with its lamps low; hot.png = only the light it gives off (added on top while it charges). tools/blender/x9_cannon_pack.py makes the game files."""
import bpy, bmesh, sys, math, os
from mathutils import Vector
OUT = os.path.abspath(sys.argv[1]); SP = int((sys.argv + ['', '160'])[2] or 160) if len(sys.argv) > 2 else 160; RW = int(sys.argv[3]) if len(sys.argv) > 3 else 1024
os.makedirs(OUT, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; R = sc.render; rad = math.radians
R.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SP; cy.use_denoising = True; cy.max_bounces = 6; R.film_transparent = True
sc.view_settings.view_transform = 'Standard'; R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA'; R.resolution_x, R.resolution_y = RW, RW * 9 // 16
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; BG = w.node_tree.nodes['Background']; BG.inputs[0].default_value = (.30, .36, .50, 1); BG.inputs[1].default_value = .30
ROOT = bpy.data.objects.new('root', None); sc.collection.objects.link(ROOT); LAMPS = []

# ---------- materials
def iron(name, lo, hi, rough=.36, scale=1.0):
    """dark iron: blotchy tone, long scratches, dirt in the corners, bare bright metal on the edges"""
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; n, L = t.nodes, t.links; p = n['Principled BSDF']; p.inputs['Metallic'].default_value = 1
    N = lambda k, **a: (lambda q: ([setattr(q, x, y) for x, y in a.items()], q)[1])(n.new(k))
    def ramp(src, a, b, c0, c1):
        r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = a, b; e[0].color, e[1].color = (*c0, 1), (*c1, 1); L.new(src, r.inputs[0]); return r.outputs[0]
    def mix(f, a, b, mode='MIX'):
        q = N('ShaderNodeMix', data_type='RGBA', blend_type=mode); (L.new(f, q.inputs[0]) if hasattr(f, 'links') else setattr(q.inputs[0], 'default_value', f))
        for i, v in ((6, a), (7, b)): (L.new(v, q.inputs[i]) if hasattr(v, 'links') else setattr(q.inputs[i], 'default_value', (*v, 1)))
        return q.outputs[2]
    co = N('ShaderNodeTexCoord').outputs['Object']
    def noise(s, d, stretch=None, rot=0):
        q = N('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = s * scale; q.inputs['Detail'].default_value = d; v = co
        if stretch: mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; mp.inputs['Rotation'].default_value = (0, 0, rot); L.new(co, mp.inputs[0]); v = mp.outputs[0]
        L.new(v, q.inputs['Vector']); return q.outputs[0]
    W, K = (1, 1, 1), (0, 0, 0)
    col = ramp(noise(1.7, 5), .36, .66, lo, hi); fine = noise(22, 3)
    s1 = ramp(noise(1.5, 2, (1, 30, 4), .62), .69, .75, K, W); s2 = ramp(noise(1.3, 2, (28, 1, 4), -.95), .71, .77, K, W)
    scr = mix(1, mix(1, s1, s2, 'LIGHTEN'), ramp(noise(1.1, 2), .46, .6, K, W), 'MULTIPLY'); col = mix(scr, col, (.40, .40, .42))
    ao = N('ShaderNodeAmbientOcclusion', samples=8); ao.inputs['Distance'].default_value = .22; col = mix(1, col, ramp(ao.outputs['AO'], .35, .9, (.16, .12, .11), W), 'MULTIPLY')
    bv = N('ShaderNodeBevel', samples=8); bv.inputs['Radius'].default_value = .035; ge = N('ShaderNodeNewGeometry'); dt = N('ShaderNodeVectorMath', operation='DOT_PRODUCT'); L.new(bv.outputs[0], dt.inputs[0]); L.new(ge.outputs['Normal'], dt.inputs[1])
    ed = ramp(dt.outputs['Value'], .90, .985, W, K); ed = mix(1, ed, ramp(noise(5, 4), .38, .60, (.15,) * 3, W), 'MULTIPLY'); col = mix(ed, col, (.80, .78, .76)); L.new(col, p.inputs['Base Color'])
    rg = ramp(noise(6, 5), .3, .7, (rough - .09,) * 3, (rough + .16,) * 3); L.new(rg, p.inputs['Roughness'])
    bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = .22; bp.inputs['Distance'].default_value = .02; h = mix(.5, ramp(fine, .3, .7, K, W), mix(1, W, scr, 'DIFFERENCE')); L.new(h, bp.inputs['Height']); L.new(bv.outputs[0], bp.inputs['Normal']); L.new(bp.outputs[0], p.inputs['Normal']); return m
def lamp(name, k, core=(1, .62, .20), rim=(1, .13, .012)):
    """hot light: pale in the middle, deep orange towards the edge"""
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; n, L = t.nodes, t.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); e.inputs['Strength'].default_value = k; LAMPS.append(k)
    f = n.new('ShaderNodeLayerWeight'); f.inputs[0].default_value = .5; r = n.new('ShaderNodeValToRGB'); q = r.color_ramp.elements; q[0].position, q[1].position = .05, .75; q[0].color, q[1].color = (*core, 1), (*rim, 1); L.new(f.outputs['Facing'], r.inputs[0]); L.new(r.outputs[0], e.inputs[0]); L.new(e.outputs[0], o.inputs[0])
    lp = n.new('ShaderNodeLightPath'); q = n.new('ShaderNodeMapRange'); q.inputs['To Min'].default_value = k * 2.2; q.inputs['To Max'].default_value = k; L.new(lp.outputs['Is Camera Ray'], q.inputs[0]); L.new(q.outputs[0], e.inputs['Strength']); LAMPS[-1] = (q, k); return m  # what we see keeps its colour, what it lights gets more
def bore(name, k, rad_):
    """light at the bottom of the bore: white-hot centre, falls to orange at the wall"""
    m = lamp(name, k); t = m.node_tree; n, L = t.nodes, t.links; r = next(x for x in n if x.type == 'VALTORGB'); co = n.new('ShaderNodeTexCoord'); g = n.new('ShaderNodeTexGradient'); g.gradient_type = 'SPHERICAL'; mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0, 1 / rad_, 1 / rad_); L.new(co.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], g.inputs[0])
    L.new(g.outputs[0], r.inputs[0]); q = r.color_ramp.elements; q[0].position, q[1].position = .0, .85; q[0].color, q[1].color = (.75, .035, .004, 1), (1, .78, .36, 1); z = q.new(.42); z.color = (1, .24, .025, 1); return m
DARK = iron('dark', (.030, .031, .037), (.105, .106, .118)); STEEL = iron('steel', (.10, .10, .112), (.30, .30, .32), .30); BLACK = iron('black', (.012, .012, .014), (.04, .04, .045), .5)
COIL = lamp('coil', 1.15, (1, .40, .07)); CORE = bore('core', 1.25, .27); SLIT = lamp('slit', 1.1, (1, .36, .05)); BORE = bore('bore', 1.5, .44); JET = bore('jet', 1.4, .34)

# ---------- shapes (the gun lies along x and points to +x; we look down from +z)
def add(me, mt, smooth=True, auto=32):
    o = bpy.data.objects.new('o', me); sc.collection.objects.link(o); me.materials.append(mt); o.parent = ROOT
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); bm = bmesh.new(); bm.from_mesh(me)
        for e in bm.edges: e.smooth = not (len(e.link_faces) == 2 and e.calc_face_angle(0) > rad(auto))
        bm.to_mesh(me); bm.free()
    return o
def lathe(pts, mt, seg=96, a0=0, a1=360, y=0, z=0, auto=32):
    """turn a profile [(x, radius)] round the x axis"""
    bm = bmesh.new(); full = a1 - a0 >= 360; k = seg if full else seg + 1; rows = [[bm.verts.new((x, y + r * math.cos(rad(a0 + (a1 - a0) * i / seg)), z + r * math.sin(rad(a0 + (a1 - a0) * i / seg)))) for i in range(k)] for x, r in pts]
    for A, B in zip(rows, rows[1:]):
        for i in range(seg): bm.faces.new((A[i], A[(i + 1) % k], B[(i + 1) % k], B[i]))
    if not full: bm.faces.new([r[0] for r in rows]) if len(rows) > 2 else 0; bm.faces.new([r[-1] for r in rows][::-1]) if len(rows) > 2 else 0
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); return add(me, mt, auto=auto)
def plate(x0, x1, r0, r1, a0, a1, mt, ch=.05):  # one curved armour plate with cut corners
    return lathe([(x0 + ch, r0), (x0, r0 + ch * .6), (x0 + ch, r1), (x1 - ch, r1), (x1, r1 - ch), (x1, r0), (x0 + ch, r0)], mt, 24, a0, a1)
def prism(poly, z0, z1, mt, bev=.03):  # flat shape in x/y, thick in z
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, y, z0)) for x, y in poly]); e = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, 0, z1 - z0), verts=[v for v in e['geom'] if isinstance(v, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=2, affect='EDGES'); me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); return add(me, mt)
def bolt(x, r, a, s=.055, mt=None):  # a bolt head standing on a round surface
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=s, radius2=s * .72, depth=s * 1.1, location=(x, r * math.cos(rad(a)), r * math.sin(rad(a))), rotation=(rad(a) - math.pi / 2, 0, 0)); o = bpy.context.object; o.data.materials.append(mt or STEEL); o.parent = ROOT
def cut(o, boxes):  # slots
    for loc, dim, a in boxes:
        bpy.ops.mesh.primitive_cube_add(size=1, location=(loc[0], loc[1] * math.cos(rad(a)), loc[1] * math.sin(rad(a))), rotation=(rad(a), 0, 0)); c = bpy.context.object; c.scale = dim; c.parent = ROOT
        bm = o.modifiers.new('c', 'BOOLEAN'); bm.object = c; bm.solver = 'EXACT'; c.hide_render = True
def hose(p, r, mt):
    c = bpy.data.curves.new('h', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.resolution_u = 24; s = c.splines.new('NURBS'); s.points.add(len(p) - 1); s.use_endpoint_u = True; s.order_u = 3
    for q, v in zip(s.points, p): q.co = (*v, 1)
    c.materials.append(mt); o = bpy.data.objects.new('h', c); sc.collection.objects.link(o); o.parent = ROOT

# muzzle: heavy bell with a real hole; rings inside give depth, the light sits at the bottom
mz = lathe([(1.62, .30), (1.62, .56), (1.74, .60), (1.80, .56), (1.86, .56), (1.92, .64), (2.30, .80), (2.36, .80), (2.40, .75), (2.45, .75), (2.49, .84), (2.66, .84), (2.72, .78), (2.72, .66), (2.62, .60), (2.52, .60), (2.50, .55), (2.34, .55), (2.32, .50), (2.12, .50), (2.10, .45), (1.88, .45), (1.86, .40), (1.66, .40)], STEEL)
cut(mz, [((2.15, .80, 0), (.34, .34, .15), a) for a in range(22, 382, 45)])
lathe([(1.98, .46), (1.98, .0001)], BORE)
for x, r in ((2.22, .505), (2.42, .555)): lathe([(x - .02, r), (x, r - .028), (x + .02, r)], COIL)
for a in range(0, 360, 45): bolt(2.575, .845, a, .05)
# barrel: vented jacket round a glowing core
lathe([(.05, .33), (1.7, .33)], COIL)
for i in range(7): x = .22 + i * .2; lathe([(x - .055, .32), (x - .055, .40), (x + .055, .40), (x + .055, .32)], BLACK)
ja = lathe([(.0, .44), (.0, .56), (.10, .60), (.20, .60), (.24, .56), (1.40, .52), (1.44, .56), (1.54, .56), (1.64, .52), (1.64, .42), (.0, .44)], DARK)
cut(ja, [((.82, .52, 0), (.92, .30, .155), a) for a in range(10, 370, 40)])
# breech: iron drum, armour plates with gaps between them, bolts
lathe([(-1.78, .30), (-1.78, .62), (-1.66, .74), (-1.52, .74), (-1.50, .69), (-1.44, .69), (-1.42, .74), (-.16, .74), (-.14, .69), (-.08, .69), (-.06, .74), (.04, .72), (.12, .60), (.12, .40)], BLACK)
for a0, a1 in ((52, 128), (138, 214), (-34, 42), (224, 316)):
    plate(-1.36, -.22, .74, .90, a0, a1, DARK)
    for x in (-1.24, -.34):
        for a in (a0 + 8, a1 - 8): bolt(x, .905, a, .045)
for x0 in (-1.70, -.13): lathe([(x0, .74), (x0 + .02, .82), (x0 + .15, .82), (x0 + .17, .74)], STEEL)
# the round lamp of its chest, here on the side we see
def disc(rz, prof, mt):
    o = lathe(prof, mt, 64); o.rotation_euler = (0, rad(-90), 0); o.location = (-.79, 0, 0)
disc(0, [(.84, .36), (1.00, .35), (1.03, .31), (1.03, .27), (.97, .245), (.90, .245)], STEEL); disc(0, [(.93, .25), (.965, .20), (.985, .12), (.99, .0001)], CORE); disc(0, [(.90, .40), (.93, .40), (.93, .34)], BLACK)
for s in (1, -1):  # slits running out from the lamp
    prism([(-.40, s * .035), (-.26, s * .035), (-.26, -s * .035), (-.40, -s * .035)], .86, .912, SLIT, .008); prism([(-1.33, s * .035), (-1.18, s * .035), (-1.18, -s * .035), (-1.33, -s * .035)], .86, .912, SLIT, .008)
# swept blades above and below like the spikes on its shoulders
for s in (1, -1):
    prism([(x, s * y) for x, y in ((-.18, .80), (-.42, 1.02), (-1.30, 1.22), (-2.12, 1.50), (-1.72, 1.12), (-1.52, .80))], -.13, .13, DARK, .045); prism([(x, s * y) for x, y in ((-.52, .93), (-1.24, 1.10), (-1.62, 1.18), (-1.42, .98))], .10, .20, STEEL, .025)
    prism([(x, s * y) for x, y in ((1.38, .54), (1.30, .70), (.62, .80), (.02, .98), (.16, .70), (.24, .56))], -.10, .10, STEEL, .035)
# engine bell
lathe([(-1.76, .34), (-1.86, .46), (-1.90, .46), (-1.94, .40), (-2.02, .42), (-2.34, .56), (-2.38, .54), (-2.36, .49), (-2.05, .34), (-1.95, .30)], STEEL); lathe([(-2.02, .33), (-2.02, .0001)], JET)
hose([(-.1, .52, .66), (.12, .56, .80), (.5, .42, .66), (.9, .34, .60), (1.3, .36, .52), (1.7, .36, .50)], .045, BLACK)

# ---------- light: long softboxes, so the metal has something to reflect
def soft(loc, e, col, sx, sy, at=(0, 0, 0)):
    d = bpy.data.lights.new('a', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y = sx, sy; d.energy = e; d.color = col; o = bpy.data.objects.new('a', d); o.location = loc; sc.collection.objects.link(o); o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
S = [soft((-1, 6, 5.5), 620, (1, .97, .92), 8, 1.1), soft((1, 2.2, 9), 170, (.86, .92, 1), 7, .8), soft((0, -6.5, 2.5), 420, (1, .42, .16), 8, 1.3), soft((-7, 1, 3), 240, (.55, .72, 1), 1.2, 5), soft((7, 2, 4), 150, (1, .8, .6), 1, 4)]
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 5.9; co = bpy.data.objects.new('c', c); co.location = (0, 0, 20); sc.collection.objects.link(co); sc.camera = co
ROOT.rotation_euler = (rad(-16), rad(-30), 0); ROOT.location = (-.12, 0, 0)
def shoot(n): R.filepath = os.path.join(OUT, n + '.png'); bpy.ops.render.render(write_still=True)
shoot('body')
BG.inputs[1].default_value = 0; [setattr(o.data, 'energy', 0) for o in S]; [(setattr(q.inputs['To Min'], 'default_value', k * 5), setattr(q.inputs['To Max'], 'default_value', k)) for q, k in LAMPS]; R.film_transparent = False; shoot('hot')
