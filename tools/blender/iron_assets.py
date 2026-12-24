"""3D-rendered iron parts for the Star Hoard fight. No outside sources: shapes and materials are made here.
   pip install bpy ; python3 tools/blender/iron_assets.py <out folder> link|collar|plate
   link   = one chain link, 8 turns around its long side (22.5 deg each), so a chain can twist   -> art/fx/sig/link.webp
   collar = eye + clamp that holds the Reaper's scythe on its chain                            -> art/fx/sig/scythe.webp
   plate  = one armour plate of the foe                                                         -> art/fx/arm/plate.webp"""
import bpy, sys, math, os
OUT, WHAT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; R = sc.render
R.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 64; R.film_transparent = True
sc.view_settings.view_transform = 'Standard'; R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (.35, .42, .5, 1); b.inputs[1].default_value = .5
rad = math.radians
def area(loc, e, col, size):
    d = bpy.data.lights.new('a', 'AREA'); d.energy = e; d.color = col; d.size = size; o = bpy.data.objects.new('a', d); o.location = loc; sc.collection.objects.link(o)
    from mathutils import Vector; o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
def cam(w_, h_, scale):
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = scale; o = bpy.data.objects.new('c', c); o.location = (0, 0, 20); sc.collection.objects.link(o); sc.camera = o; R.resolution_x, R.resolution_y = w_, h_
def metal(name, col, rough, wear=None, bump=.12):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; n, L = t.nodes, t.links; p = n['Principled BSDF']; p.inputs['Metallic'].default_value = 1
    ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 3.2; ns.inputs['Detail'].default_value = 8; co = n.new('ShaderNodeTexCoord'); L.new(co.outputs['Object'], ns.inputs['Vector'])
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .38; r.color_ramp.elements[1].position = .62; r.color_ramp.elements[0].color = (*(wear or [c * .35 for c in col]), 1); r.color_ramp.elements[1].color = (*col, 1)
    L.new(ns.outputs['Fac'], r.inputs[0]); L.new(r.outputs[0], p.inputs['Base Color'])
    q = n.new('ShaderNodeMapRange'); q.inputs[3].default_value = rough + .22; q.inputs[4].default_value = rough; L.new(ns.outputs['Fac'], q.inputs[0]); L.new(q.outputs[0], p.inputs['Roughness'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; L.new(ns.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs[0], p.inputs['Normal']); return m
def tube(pts, r, mt, closed=True):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 8; s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
    for q, v in zip(s.points, pts): q.co = (*v, 1)
    s.use_cyclic_u = closed; o = bpy.data.objects.new('t', c); c.materials.append(mt); sc.collection.objects.link(o); return o
def shoot(n): R.filepath = os.path.join(os.path.abspath(OUT), n + '.png'); bpy.ops.render.render(write_still=True)
area((-5, 6, 7), 900, (1, .96, .88), 4); area((6, -5, 3), 520, (.45, 1, .55) if WHAT != 'plate' else (1, .7, .35), 3); area((0, 0, 12), 160, (.8, .9, 1), 8)
IRON = metal('iron', (.62, .64, .68), .28, (.16, .13, .12))
if WHAT == 'link':
    # stadium: long 2.0 (wire centre), wide 0.92, wire .19
    a, h, wr = .56, .40, .175; P = [(a + h * math.cos(t), h * math.sin(t), 0) for t in [rad(-90 + i * 9) for i in range(21)]] + [(-a + h * math.cos(t), h * math.sin(t), 0) for t in [rad(90 + i * 9) for i in range(21)]]
    o = tube(P, wr, IRON); cam(256, 144, 2.4)
    for i in range(8): o.rotation_euler = (rad(i * 22.5), 0, 0); shoot(f'link{i}')
elif WHAT == 'collar':
    ring = [(0, 1.15 + .42 * math.sin(rad(i * 12)), 0) for i in range(30)]; ring = [(.42 * math.cos(rad(i * 12)), 1.2 + .42 * math.sin(rad(i * 12)), 0) for i in range(30)]; tube(ring, .15, IRON)
    def cone(y, r1, r2, d, seg=48):
        bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r1, radius2=r2, depth=d, location=(0, y, 0), rotation=(rad(-90), 0, 0)); o = bpy.context.object; m = o.modifiers.new('b', 'BEVEL'); m.width = .05; m.segments = 3; o.data.materials.append(IRON); [setattr(f, 'use_smooth', True) for f in o.data.polygons]; return o
    cone(.52, .5, .24, .5); cone(.18, .62, .62, .26); cone(-.2, .52, .56, .5); cone(-.52, .62, .62, .22)
    for x in (-.3, .3):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.1, location=(x, -.2, .5)); bpy.context.object.data.materials.append(IRON)
    cam(200, 320, 3.0)
    for o in sc.collection.objects:
        if o.type in ('MESH', 'CURVE'): o.location.y -= .45
    shoot('collar')
else:
    GOLD = metal('gold', (1, .66, .2), .22, (.5, .22, .05)); STEEL = metal('steel', (.30, .33, .40), .3, (.12, .13, .17), .06)
    S = [(-.8, .92), (0, 1.12), (.8, .92), (.84, .1), (.52, -.62), (0, -1.12), (-.52, -.62), (-.84, .1)]
    def slab(k, z, d, bev, mt):
        me = bpy.data.meshes.new('p'); n = len(S); v = [(x * k, y * k, z) for x, y in S] + [(x * k, y * k, z + d) for x, y in S]; me.from_pydata(v, [], [list(range(n))[::-1], list(range(n, 2 * n))] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]); me.update()
        o = bpy.data.objects.new('p', me); sc.collection.objects.link(o); m = o.modifiers.new('b', 'BEVEL'); m.width = bev; m.segments = 3; me.materials.append(mt); return o
    slab(1, 0, .22, .09, GOLD); slab(.76, .12, .24, .15, STEEL)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.2, location=(0, .14, .4)); o = bpy.context.object; o.scale = (1, 1.5, .6); o.data.materials.append(GOLD); [setattr(f, 'use_smooth', True) for f in o.data.polygons]
    cam(180, 230, 2.5); shoot('plate')
