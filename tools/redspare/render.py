"""3D-rendered spare weapons for the Red Machine prototype (?spare=, idea "a cut part comes back as another weapon").
   pip install bpy ; python3 tools/redspare/render.py <out folder> ; python3 tools/redspare/pack.py <out folder>
   Everything is built in code, no outside model or texture."""
import bpy, math, os, sys
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)

def start(rx, ry, scale):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 48; sc.cycles.use_denoising = True
    sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.render.resolution_x, sc.render.resolution_y = rx, ry
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.32, .36, .5, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = scale; o = bpy.data.objects.new('c', c); o.location = (0, -20, 0); o.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(o); sc.camera = o
    for loc, e, col, size in [((-6, -9, 8), 1500, (1, .95, .9), 2.5), ((8, -6, 1), 500, (.5, .7, 1), 3), ((2, -6, -8), 350, (1, .5, .3), 4)]:
        d = bpy.data.lights.new('l', 'AREA'); d.energy = e; d.color = col; d.size = size; l = bpy.data.objects.new('l', d); l.location = loc; sc.collection.objects.link(l)
        l.rotation_euler = (-l.location).to_track_quat('-Z', 'Y').to_euler()

def mat(col, metal=0., rough=.3, coat=0., emit=0.):
    m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    return m

def mesh(verts, faces, m, bev=0., smooth=True):
    me = bpy.data.meshes.new('x'); me.from_pydata(verts, [], faces); me.validate(); me.materials.append(m); o = bpy.data.objects.new('x', me); bpy.context.scene.collection.objects.link(o)
    for p in me.polygons: p.use_smooth = smooth
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 3
    return o

def lathe(prof, m, seg=64):
    """prof = [(radius, z)] turned round the Z axis"""
    v = [(r * math.cos(a), r * math.sin(a), z) for r, z in prof for a in [i / seg * math.tau for i in range(seg)]]
    f = [(k * seg + i, k * seg + (i + 1) % seg, (k + 1) * seg + (i + 1) % seg, (k + 1) * seg + i) for k in range(len(prof) - 1) for i in range(seg)]
    return mesh(v, f, m, 0, True)

def disc(R, r2, teeth, t, m, y=0.):
    """saw blade facing the camera"""
    out = []
    for i in range(teeth):
        a = i / teeth * math.tau; d = math.tau / teeth
        out += [(R * math.cos(a), R * math.sin(a)), (r2 * math.cos(a + d * .18), r2 * math.sin(a + d * .18)), (r2 * math.cos(a + d * .55), r2 * math.sin(a + d * .55))]
    n = len(out); v = [(x, y - t, z) for x, z in out] + [(x, y + t, z) for x, z in out]
    return mesh(v, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m, .03, False)

def save(n): bpy.context.scene.render.filepath = os.path.join(os.path.abspath(OUT), n + '.png'); bpy.ops.render.render(write_still=True)
RED, DARK, STEEL = (.55, .012, .018), (.018, .02, .03), (.55, .58, .65)

# drill: cone with a cut spiral, 8 frames of turning
for fr in range(8):
    start(260, 420, 8.4)
    red, dark, steel = mat(RED, .2, .22, 1), mat(DARK, .8, .35), mat(STEEL, 1, .24)
    lathe([(0, 4), (1.5, 4), (1.75, 3.7), (1.75, 2.9), (1.5, 2.6), (0, 2.6)], red); lathe([(0, 2.7), (1.3, 2.7), (1.3, 2.2), (2.05, 2.05), (2.05, 1.55), (0, 1.5)], dark)
    H, T, seg, rows = 5.6, 4.2, 72, 150; v = []; f = []
    for k in range(rows + 1):
        u = k / rows; R = 1.85 * (1 - u) ** .9 + .02
        for i in range(seg):
            a = i / seg * math.tau; ph = (a / math.tau * 2 + u * T * 2 + fr / 8) % 1; g = 1 - .30 * (1 - abs(2 * ph - 1)) ** 1.6
            v.append((R * g * math.cos(a), R * g * math.sin(a), 1.6 - u * H))
    f = [(k * seg + i, k * seg + (i + 1) % seg, (k + 1) * seg + (i + 1) % seg, (k + 1) * seg + i) for k in range(rows) for i in range(seg)]
    mesh(v, f, steel); save(f'drill{fr}')
# saw blade alone (the game turns it)
start(300, 300, 8); disc(3.8, 3.1, 14, .12, mat(STEEL, 1, .3)); disc(1.9, 1.75, 12, .16, mat(RED, .2, .22, 1), -.2); disc(.8, .8, 6, .2, mat((1, .45, .05), 0, .4, 0, 3), -.4); save('saw')
# saw launcher: forked arm, muzzle up, blade between the forks
start(300, 340, 9.2)
red, dark = mat(RED, .2, .22, 1), mat(DARK, .8, .35)
lathe([(0, -4.4), (1.0, -4.4), (1.15, -4.1), (1.15, -2.4), (1.5, -2.2), (1.5, -1.2), (1.1, -.9), (0, -.9)], red); lathe([(1.2, -3.2), (1.35, -3.2), (1.35, -2.8), (1.2, -2.8)], dark)
for s in (-1, 1):
    p = [(.5, -1.6), (2.0, -1.0), (2.9, .6), (2.9, 2.6), (2.2, 3.2), (2.0, 1.0), (1.2, -.2), (.4, -.6)]; n = len(p); v = [(s * x, -.55, z) for x, z in p] + [(s * x, .55, z) for x, z in p]
    mesh(v, [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], red, .16, False)
disc(2.35, 1.95, 14, .1, mat(STEEL, 1, .3)).location = (0, -.7, 1.5); disc(.9, .8, 8, .16, dark, -.9).location = (0, 0, 1.5); disc(.4, .4, 6, .2, mat((1, .45, .05), 0, .4, 0, 3), -1.1).location = (0, 0, 1.5); save('sawgun')
# beam emitter: fat short barrel, muzzle up, glowing lens tipped to the camera
start(260, 340, 9.2)
red, dark, glow = mat(RED, .2, .22, 1), mat(DARK, .8, .35), mat((1, .12, .02), 0, .3, 0, 5)
root = bpy.data.objects.new('r', None); bpy.context.scene.collection.objects.link(root)
for o in [lathe([(0, -4), (1.0, -4), (1.1, -3.7), (1.1, -1.9), (1.9, -1.4), (2.1, -.8), (2.1, 1.6), (1.85, 2.1), (1.6, 2.1), (1.45, 1.7), (0, 1.7)], red), lathe([(2.12, -.2), (2.3, -.1), (2.3, .3), (2.12, .4)], dark), lathe([(2.12, .7), (2.3, .8), (2.3, 1.1), (2.12, 1.2)], dark), lathe([(0, 2.35), (.6, 2.28), (1.1, 2.05), (1.4, 1.7)], glow), lathe([(1.12, -3.3), (1.3, -3.2), (1.3, -2.6), (1.12, -2.5)], dark)]: o.parent = root
root.rotation_euler = (.62, 0, 0); save('beamgun')
# post at each end of the beam, seen from above
start(200, 200, 6); disc(2.6, 2.6, 6, .5, mat(RED, .2, .22, 1)); disc(1.9, 1.9, 6, .5, mat(DARK, .8, .35), -.4); disc(1.2, 1.2, 12, .4, mat((1, .12, .02), 0, .3, 0, 5), -.8); save('post')
