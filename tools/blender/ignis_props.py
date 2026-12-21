# Ignis props: volcanic fortress (boss lair), basalt boulder, crystal clusters (p/o), lava spire.
# Re-runnable from scratch:
#   /Applications/Blender.app/Contents/MacOS/Blender -b -P ignis_props.py
# 1 Blender unit = 1 game unit. Front of each model faces -Y. Exports glTF +Y up.
import bpy, bmesh, math, random, time, os
import numpy as np
from mathutils import Vector, Matrix

try:
    OUT = os.path.dirname(os.path.abspath(__file__))
except NameError:
    OUT = "/Users/wiwatm1max/Downloads/ECHOES of LUMEN Asset (M1)/planet_surface/ignis3d/blender"
TEX = 1024
T0 = time.time()
LOG = []


def log(*a):
    s = "[%6.1fs] " % (time.time() - T0) + " ".join(str(x) for x in a)
    print(s)
    LOG.append(s)


# ---------------------------------------------------------------- scene reset
bpy.ops.wm.read_factory_settings(use_empty=True)
SC = bpy.context.scene
SC.render.engine = "CYCLES"
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = True
    SC.cycles.device = "GPU"
    log("cycles device GPU/METAL")
except Exception as e:
    log("GPU setup failed, CPU:", e)
SC.view_settings.view_transform = "Standard"
world = bpy.data.worlds.new("dark")
SC.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
bg.inputs["Color"].default_value = (0.008, 0.006, 0.01, 1)
bg.inputs["Strength"].default_value = 1.0

ROUGH = bpy.data.textures.new("rough", "CLOUDS")
ROUGH.noise_scale = 12
ROUGH.noise_depth = 2
ROUGH_FINE = bpy.data.textures.new("rough_fine", "CLOUDS")
ROUGH_FINE.noise_scale = 5
ROUGH_FINE.noise_depth = 2
LUMPS = bpy.data.textures.new("lumps", "CLOUDS")   # large-scale bulges
LUMPS.noise_scale = 38
LUMPS.noise_depth = 1


# ---------------------------------------------------------------- materials
def new_mat(name):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    b = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(b.outputs["BSDF"], out.inputs["Surface"])
    b.inputs["Roughness"].default_value = 0.85
    b.inputs["Metallic"].default_value = 0.0
    return m, nt, b


def sock(socks, ident):
    for s in socks:
        if s.identifier == ident:
            return s
    raise KeyError(ident)


def ramp(nt, stops):
    r = nt.nodes.new("ShaderNodeValToRGB")
    els = r.color_ramp.elements
    while len(els) < len(stops):
        els.new(0.5)
    for el, (p, c) in zip(els, stops):
        el.position = p
        el.color = (*c, 1)
    return r


def mix_rgb(nt, fac, a, b):
    m = nt.nodes.new("ShaderNodeMix")
    m.data_type = "RGBA"
    for s, v in ((sock(m.inputs, "Factor_Float"), fac), (sock(m.inputs, "A_Color"), a), (sock(m.inputs, "B_Color"), b)):
        if isinstance(v, (int, float)):
            s.default_value = v
        elif isinstance(v, tuple):
            s.default_value = (*v, 1) if len(v) == 3 else v
        else:
            nt.links.new(v, s)
    return sock(m.outputs, "Result_Color")


def map_range(nt, src, a, b, c, d, smooth=True):
    n = nt.nodes.new("ShaderNodeMapRange")
    n.clamp = True
    if smooth:
        n.interpolation_type = "SMOOTHSTEP"
    nt.links.new(src, n.inputs["Value"])
    n.inputs["From Min"].default_value = a
    n.inputs["From Max"].default_value = b
    n.inputs["To Min"].default_value = c
    n.inputs["To Max"].default_value = d
    return n.outputs["Result"]


def mul(nt, a, b):
    n = nt.nodes.new("ShaderNodeMath")
    n.operation = "MULTIPLY"
    for i, v in enumerate((a, b)):
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v
        else:
            nt.links.new(v, n.inputs[i])
    return n.outputs[0]


CRACK_STOPS = [(0.0, (0.62, 0.07, 0.01)), (0.45, (1.0, 0.38, 0.03)), (0.8, (1.0, 0.68, 0.12)), (1.0, (1.0, 0.93, 0.55))]
# round 2: deep red-orange core -> orange, no yellow-white (game adds bloom)
LAVA_CRACK = [(0.0, (0.32, 0.025, 0.004)), (0.5, (0.72, 0.1, 0.01)), (1.0, (1.0, 0.3, 0.025))]


def scale_col(nt, col, f):
    n = nt.nodes.new("ShaderNodeVectorMath")
    n.operation = "SCALE"
    nt.links.new(col, n.inputs[0])
    if isinstance(f, (int, float)):
        n.inputs["Scale"].default_value = f
    else:
        nt.links.new(f, n.inputs["Scale"])
    return n.outputs["Vector"]


def attr(nt, name):
    a = nt.nodes.new("ShaderNodeAttribute")
    a.attribute_name = name
    return a.outputs["Fac"]


def noise(nt, vec, scale, detail=2, stretch=None):
    if stretch:
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = stretch
        nt.links.new(vec, mp.inputs["Vector"])
        vec = mp.outputs["Vector"]
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = scale
    nz.inputs["Detail"].default_value = detail
    nt.links.new(vec, nz.inputs["Vector"])
    return nz.outputs["Fac"]


def stone_mat(name, c_dark, c_warm, nscale, edge=(0.2, 0.12, 0.09), crack=None, fx=None):
    m, nt, b = new_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = nscale
    nz.inputs["Detail"].default_value = 4
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    r = ramp(nt, [(0.38, c_dark), (0.66, c_warm)])
    nt.links.new(nz.outputs["Fac"], r.inputs["Fac"])
    col = r.outputs["Color"]
    # chiselled edge wear: lighten convex edges
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    ef = mul(nt, map_range(nt, geo.outputs["Pointiness"], 0.52, 0.58, 0, 1), fx.get("edge_amt", 0.45) if fx else 0.45)
    col = mix_rgb(nt, ef, col, edge)
    if fx:
        O = tc.outputs["Object"]
        sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        nt.links.new(O, sep.inputs[0])
        Z = sep.outputs["Z"]
        if "tone" in fx:      # per-block shade (face attribute, -1..1, missing = 0)
            col = scale_col(nt, col, map_range(nt, attr(nt, "tone"), -1, 1, 1 - fx["tone"], 1 + fx["tone"], smooth=False))
        if "grit" in fx:      # fine grain
            col = scale_col(nt, col, map_range(nt, noise(nt, O, fx["grit"], 8), 0.3, 0.7, 0.72, 1.18, smooth=False))
        if "mortar" in fx:    # mortar joints (face attribute 0/1)
            col = mix_rgb(nt, mul(nt, attr(nt, "mort"), fx["mortar"]), col, (0.012, 0.009, 0.01))
        if "dark_cracks" in fx:   # cold hairline fractures in the stone
            dc = fx["dark_cracks"]
            vo = nt.nodes.new("ShaderNodeTexVoronoi")
            vo.feature = "DISTANCE_TO_EDGE"
            vo.inputs["Scale"].default_value = dc[0]
            nt.links.new(O, vo.inputs["Vector"])
            line = map_range(nt, vo.outputs["Distance"], 0.0, dc[1], 1.0, 0.0)
            msk = map_range(nt, noise(nt, O, dc[2], 3), 0.5, 0.58, 0, 1)
            col = mix_rgb(nt, mul(nt, mul(nt, line, msk), 0.85), col, (0.006, 0.005, 0.006))
        if "soot" in fx:      # smoke-blackened tops, running down in streaks
            lo, hi = fx["soot"]
            st = map_range(nt, noise(nt, O, 0.08, 3, stretch=(1, 1, 0.1)), 0.35, 0.65, 0.35, 1.0)
            f = mul(nt, map_range(nt, Z, lo, hi, 0, 1), st)
            col = mix_rgb(nt, mul(nt, f, 0.9), col, (0.005, 0.004, 0.005))
        if "stain" in fx:     # rusty lava splash stains near the base
            lo, hi = fx["stain"]
            sn = map_range(nt, noise(nt, O, 0.06, 4), 0.4, 0.62, 0, 1)
            f = mul(nt, map_range(nt, Z, lo, hi, 1, 0), sn)
            col = mix_rgb(nt, mul(nt, f, 0.75), col, (0.2, 0.05, 0.012))
    if crack:
        vo = nt.nodes.new("ShaderNodeTexVoronoi")
        vo.feature = "DISTANCE_TO_EDGE"
        vo.inputs["Scale"].default_value = crack["scale"]
        nt.links.new(tc.outputs["Object"], vo.inputs["Vector"])
        core = map_range(nt, vo.outputs["Distance"], 0.0, crack["width"], 1.0, 0.0)
        mn = nt.nodes.new("ShaderNodeTexNoise")
        mn.inputs["Scale"].default_value = crack["mask_scale"]
        mn.inputs["Detail"].default_value = 2
        nt.links.new(tc.outputs["Object"], mn.inputs["Vector"])
        mask = map_range(nt, mn.outputs["Fac"], crack["thr"], crack["thr"] + 0.06, 0, 1)
        f = mul(nt, core, mask)
        if "zlo" in crack:
            sep = nt.nodes.new("ShaderNodeSeparateXYZ")
            nt.links.new(tc.outputs["Object"], sep.inputs[0])
            f = mul(nt, f, map_range(nt, sep.outputs["Z"], crack["zlo"], crack["zhi"], 1.0, 0.0))
        cr = ramp(nt, crack.get("stops", CRACK_STOPS))
        nt.links.new(core, cr.inputs["Fac"])
        f2 = map_range(nt, f, 0.0, 0.35, 0, 1)  # crisp mask edge (cel look)
        cc = cr.outputs["Color"]
        col = mix_rgb(nt, f2, col, scale_col(nt, cc, crack["base_dim"]) if "base_dim" in crack else cc)
        emi = mix_rgb(nt, f2, (0, 0, 0), cc)
        nt.links.new(emi, b.inputs["Emission Color"])
    else:
        b.inputs["Emission Color"].default_value = (0, 0, 0, 1)
    b.inputs["Emission Strength"].default_value = crack.get("estr", 1.0) if crack else 1.0
    nt.links.new(col, b.inputs["Base Color"])
    return m


def flat_mat(name, c1, c2, nscale):
    m, nt, b = new_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = nscale
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    r = ramp(nt, [(0.35, c1), (0.7, c2)])
    nt.links.new(nz.outputs["Fac"], r.inputs["Fac"])
    nt.links.new(r.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Emission Color"].default_value = (0, 0, 0, 1)
    return m


def glow_mat(name, stops, streak=False, estr=1.0):
    """Colour from per-vertex attribute 'g' (0..1) -> orange..yellow gradient."""
    m, nt, b = new_mat(name)
    at = nt.nodes.new("ShaderNodeAttribute")
    at.attribute_name = "g"
    v = at.outputs["Fac"]
    if streak:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (0.25, 0.25, 0.025)
        nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
        nz = nt.nodes.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = 3.0
        nz.inputs["Detail"].default_value = 3
        nt.links.new(mp.outputs["Vector"], nz.inputs["Vector"])
        st = map_range(nt, nz.outputs["Fac"], 0.3, 0.7, -0.22, 0.22, smooth=False)
        add = nt.nodes.new("ShaderNodeMath")
        add.operation = "ADD"
        nt.links.new(v, add.inputs[0])
        nt.links.new(st, add.inputs[1])
        v = add.outputs[0]
    r = ramp(nt, stops)
    nt.links.new(v, r.inputs["Fac"])
    nt.links.new(r.outputs["Color"], b.inputs["Base Color"])
    nt.links.new(r.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = estr
    return m


def crystal_mat(name, body, emit, estr=1.0):
    """Crystal body: 'g' (0 tip .. 1 base/core) drives an inner-glow gradient, with
    lengthwise striations; per-facet 'tone' gives each face its own shade."""
    m, nt, b = new_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    st = map_range(nt, noise(nt, tc.outputs["Object"], 0.35, 3, stretch=(1, 1, 0.08)), 0.3, 0.7, -0.13, 0.13, smooth=False)
    add = nt.nodes.new("ShaderNodeMath")
    add.operation = "ADD"
    add.use_clamp = True
    nt.links.new(attr(nt, "g"), add.inputs[0])
    nt.links.new(st, add.inputs[1])
    v = add.outputs[0]
    rb = ramp(nt, body)
    nt.links.new(v, rb.inputs["Fac"])
    col = scale_col(nt, rb.outputs["Color"], map_range(nt, attr(nt, "tone"), -1, 1, 0.7, 1.3, smooth=False))
    nt.links.new(col, b.inputs["Base Color"])
    re = ramp(nt, emit)
    nt.links.new(v, re.inputs["Fac"])
    nt.links.new(re.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = estr
    b.inputs["Roughness"].default_value = 0.3
    return m


def rim_mat(name, col, emit):
    m, nt, b = new_mat(name)
    b.inputs["Base Color"].default_value = (*col, 1)
    b.inputs["Emission Color"].default_value = (*emit, 1)
    b.inputs["Emission Strength"].default_value = 1.0
    return m


M_STONE = stone_mat("stone", (0.03, 0.028, 0.032), (0.12, 0.05, 0.034), 0.03,
                    crack=dict(scale=0.022, width=0.034, mask_scale=0.012, thr=0.575, zlo=24, zhi=135,
                               stops=LAVA_CRACK, estr=0.55, base_dim=0.35),
                    fx=dict(tone=0.32, grit=0.9, mortar=0.85, dark_cracks=(0.06, 0.012, 0.03),
                            soot=(140, 330), stain=(0, 55)))
M_WALL = stone_mat("wall", (0.045, 0.036, 0.036), (0.12, 0.05, 0.035), 0.05,
                   crack=dict(scale=0.03, width=0.034, mask_scale=0.015, thr=0.585, zlo=24, zhi=120,
                              stops=LAVA_CRACK, estr=0.55, base_dim=0.35),
                   fx=dict(tone=0.32, grit=0.9, mortar=0.85, dark_cracks=(0.06, 0.012, 0.03),
                           soot=(110, 200), stain=(0, 55)))
M_OBS = stone_mat("obsidian", (0.018, 0.016, 0.024), (0.07, 0.03, 0.03), 0.04, edge=(0.16, 0.1, 0.1),
                  fx=dict(grit=1.4, soot=(200, 420)))
M_TRIM = flat_mat("trim", (0.36, 0.18, 0.07), (0.66, 0.4, 0.16), 0.08)
M_IRON = flat_mat("iron", (0.03, 0.028, 0.03), (0.09, 0.06, 0.05), 0.1)
M_LAVA = glow_mat("lava", [(0.0, (0.55, 0.05, 0.01)), (0.3, (0.95, 0.22, 0.02)), (0.65, (1.0, 0.52, 0.05)), (1.0, (1.0, 0.92, 0.5))], streak=True)
M_WIN = glow_mat("window", [(0.0, (0.8, 0.16, 0.012)), (0.5, (1.0, 0.42, 0.05)), (1.0, (1.0, 0.66, 0.2))], estr=0.72)
M_ROCK = stone_mat("basalt", (0.03, 0.028, 0.032), (0.13, 0.055, 0.04), 0.06, edge=(0.24, 0.14, 0.1),
                   crack=dict(scale=0.045, width=0.05, mask_scale=0.025, thr=0.52))
M_SPIRE = stone_mat("spire_basalt", (0.018, 0.016, 0.02), (0.07, 0.034, 0.028), 0.07, edge=(0.2, 0.12, 0.09),
                    crack=dict(scale=0.07, width=0.035, mask_scale=0.035, thr=0.46, zlo=2, zhi=55,
                               stops=LAVA_CRACK, estr=0.8, base_dim=0.4),
                    fx=dict(grit=1.3, dark_cracks=(0.08, 0.014, 0.05), stain=(0, 24), edge_amt=0.55))

# crystal palettes (linear). p: #9a62ff -> #d690ff, o: #ff9a3a
CRYS = {
    "p": dict(body=[(0.0, (0.03, 0.01, 0.08)), (0.5, (0.12, 0.045, 0.36)), (1.0, (0.3, 0.12, 0.75))],
              emit=[(0.0, (0.006, 0.002, 0.02)), (0.35, (0.07, 0.025, 0.24)), (0.7, (0.26, 0.095, 0.8)), (1.0, (0.57, 0.24, 0.85))],
              rim=((0.5, 0.36, 1.0), (0.12, 0.06, 0.3)),
              crack=[(0.0, (0.1, 0.035, 0.35)), (1.0, (0.4, 0.16, 0.85))]),
    "o": dict(body=[(0.0, (0.08, 0.018, 0.003)), (0.5, (0.32, 0.09, 0.012)), (1.0, (0.7, 0.24, 0.035))],
              emit=[(0.0, (0.02, 0.004, 0.0)), (0.35, (0.2, 0.055, 0.006)), (0.7, (0.7, 0.22, 0.025)), (1.0, (0.88, 0.3, 0.037))],
              rim=((0.95, 0.62, 0.32), (0.16, 0.06, 0.01)),
              crack=[(0.0, (0.4, 0.1, 0.01)), (1.0, (0.9, 0.33, 0.04))]),
}
for _k, _c in CRYS.items():
    _c["m_body"] = crystal_mat("crystal_" + _k, _c["body"], _c["emit"])
    _c["m_rim"] = rim_mat("crystal_rim_" + _k, *_c["rim"])
    _c["m_sock"] = stone_mat("socket_" + _k, (0.022, 0.02, 0.026), (0.08, 0.05, 0.06), 0.08, edge=(0.2, 0.15, 0.17),
                             crack=dict(scale=0.06, width=0.045, mask_scale=0.05, thr=0.45, zlo=4, zhi=22,
                                        stops=_c["crack"], estr=0.6, base_dim=0.4),
                             fx=dict(grit=1.5, dark_cracks=(0.1, 0.014, 0.06), edge_amt=0.5))


# ---------------------------------------------------------------- mesh helpers
PARTS = []      # objects that go into the current asset
CUTTERS = []    # helper objects deleted after modifiers are applied


def mk_obj(name, bm, mat, part=True):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    SC.collection.objects.link(ob)
    if mat or not part:
        me.materials.append(mat or M_WALL)
    (PARTS if part else CUTTERS).append(ob)
    if not part:
        ob.hide_render = True
        ob.display_type = "WIRE"
    return ob


def slice_bm(bm, ax, lo, hi, n):
    for k in range(1, n):
        co = Vector((0, 0, 0)); co[ax] = lo + (hi - lo) * k / n
        no = Vector((0, 0, 0)); no[ax] = 1
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)


def bm_box(x0, x1, y0, y1, z0, z1, cuts=(1, 1, 1)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((x0 + (v.co.x + .5) * (x1 - x0), y0 + (v.co.y + .5) * (y1 - y0), z0 + (v.co.z + .5) * (z1 - z0)))
    for ax, (lo, hi) in enumerate(((x0, x1), (y0, y1), (z0, z1))):
        slice_bm(bm, ax, lo, hi, cuts[ax])
    return bm


def bm_cyl(cx, cy, z0, z1, r1, r2, segs, rings=1):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r1, radius2=r2,
                          depth=z1 - z0, matrix=Matrix.Translation((cx, cy, (z0 + z1) / 2)))
    if r2 == 0:
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.01)
    slice_bm(bm, 2, z0, z1, rings)
    return bm


def bm_prism_xz(pts, y0, y1):
    bm = bmesh.new()
    f = [bm.verts.new((x, y0, z)) for x, z in pts]
    b = [bm.verts.new((x, y1, z)) for x, z in pts]
    bm.faces.new(f)
    bm.faces.new(b[::-1])
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((f[i], b[i], b[j], f[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def arch(w, z0, zs, steps=12):
    return [(-w, z0), (w, z0)] + [(w * math.cos(math.pi * k / steps), zs + w * math.sin(math.pi * k / steps)) for k in range(steps + 1)]


def bevel(ob, w, ang=35):
    m = ob.modifiers.new("bevel", "BEVEL")
    m.width = w
    m.segments = 1
    m.limit_method = "ANGLE"
    m.angle_limit = math.radians(ang)


def boolean(ob, cutter, op="DIFFERENCE"):
    m = ob.modifiers.new("bool", "BOOLEAN")
    m.object = cutter
    m.operation = op
    m.solver = "EXACT"


def displace(ob, strength, tex=None):
    m = ob.modifiers.new("disp", "DISPLACE")
    m.texture = tex or ROUGH
    m.texture_coords = "GLOBAL"
    m.strength = strength
    m.mid_level = 0.5


def array(ob, count, const=None, rel=None, obj=None):
    m = ob.modifiers.new("array", "ARRAY")
    m.count = count
    m.use_relative_offset = rel is not None
    if rel is not None:
        m.relative_offset_displace = rel
    m.use_constant_offset = const is not None
    if const is not None:
        m.constant_offset_displace = const
    if obj is not None:
        m.use_object_offset = True
        m.offset_object = obj
    return m


def apply_mods(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev, preserve_all_data_layers=True, depsgraph=dg)
    me.transform(ob.matrix_world)
    old = ob.data
    ob.modifiers.clear()
    ob.data = me
    ob.matrix_world = Matrix.Identity(4)
    if old.users == 0:
        bpy.data.meshes.remove(old)


def set_g(ob, fn):
    me = ob.data
    zs = [v.co.z for v in me.vertices]
    z0, z1 = min(zs), max(zs)
    a = me.attributes.get("g") or me.attributes.new("g", "FLOAT", "POINT")
    for i, v in enumerate(me.vertices):
        h = (v.co.z - z0) / max(z1 - z0, 1e-6)
        a.data[i].value = fn(h, v.co)


def tris(ob):
    return sum(len(p.vertices) - 2 for p in ob.data.polygons)


def stone(name, bm, mat=None, bev=2.5, disp=2.6):
    ob = mk_obj(name, bm, mat or M_STONE)
    bevel(ob, bev)
    return ob, disp


def flayer(bm, name, dom="faces"):
    lay = getattr(bm, dom).layers.float
    return lay.get(name) or lay.new(name)


def masonry(bm, rnd, col_of, ch, z0, ok, mortar=0.9, depth=(0.5, 1.9), chip=0.4):
    """Turn a grid-cut wall/tower mesh into real chiselled block courses.
    Vertical faces passing ok(f) become blocks: alternate grid edges are dissolved per course
    (running bond), each block is inset (mortar joint), pushed out by a random amount, jittered,
    and some corners are knocked off. Other faces are merged per plane to save triangles."""
    tone, mort = flayer(bm, "tone"), flayer(bm, "mort")
    blk = bm.faces.layers.int.get("blk") or bm.faces.layers.int.new("blk")
    bm.normal_update()
    vert_ok = lambda f: abs(f.normal.z) < 0.3 and ok(f)
    dis = []
    for e in bm.edges:
        a, b = e.verts
        if abs(a.co.z - b.co.z) < 1e-3 or (a.co.xy - b.co.xy).length > 1e-3 or len(e.link_faces) != 2:
            continue
        f1, f2 = e.link_faces
        if not (vert_ok(f1) and vert_ok(f2)) or f1.normal.dot(f2.normal) < 0.8:
            continue
        k = int(((a.co.z + b.co.z) / 2 - z0) // ch)
        if (col_of(a.co) + k) % 2:
            dis.append(e)
    bmesh.ops.dissolve_edges(bm, edges=dis, use_verts=False, use_face_split=False)
    bm.normal_update()
    for f in bm.faces:
        f[blk] = 1 if vert_ok(f) else 0
    groups = {}
    for f in bm.faces:
        if not f[blk]:
            key = tuple(round(c, 1) for c in f.normal) + (round(f.normal.dot(f.calc_center_median()), 0),)
            groups.setdefault(key, []).append(f)
    for fs in groups.values():
        fs = [f for f in fs if f.is_valid]
        if len(fs) > 1:
            bmesh.ops.dissolve_faces(bm, faces=fs, use_verts=False)
    blocks = [f for f in bm.faces if f[blk]]
    res = bmesh.ops.inset_individual(bm, faces=blocks, thickness=mortar, depth=0, use_even_offset=True)
    for f in res["faces"]:
        f[mort] = 1.0
    for f in blocks:
        n = f.normal.copy()
        d = rnd.uniform(*depth)
        f[tone] = rnd.uniform(-1, 1)
        tilt = rnd.uniform(-0.35, 0.35)
        c = f.calc_center_median()
        for v in f.verts:
            v.co += n * (d + rnd.uniform(-0.25, 0.25) + tilt * (v.co.z - c.z) / max(ch, 1))
        if rnd.random() < chip:   # knocked-off corner
            v = rnd.choice(f.verts)
            v.co += (c - v.co) * rnd.uniform(0.12, 0.3) - n * rnd.uniform(0.8, 2.2)
        if rnd.random() < 0.05:   # badly weathered block, sunk in
            for v in f.verts:
                v.co -= n * rnd.uniform(1.2, 2.0)
    bm.faces.layers.int.remove(blk)
    return bm


def bm_wall(x0, x1, y0, y1, z0, z1, rnd, bw=24.0, ch=13.5, ok=lambda f: f.normal.y < 0.4):
    nx, ny, nz = (max(1, round((x1 - x0) / (bw / 2))), max(1, round((y1 - y0) / (bw / 2))),
                  max(1, round((z1 - z0) / ch)))
    bm = bm_box(x0, x1, y0, y1, z0, z1, (nx, ny, nz))
    sx, sy = (x1 - x0) / nx, (y1 - y0) / ny
    return masonry(bm, rnd, lambda co: round((co.x - x0) / sx) + round((co.y - y0) / sy), (z1 - z0) / nz, z0, ok)


def bm_tower(cx, cy, z0, z1, r1, r2, segs, rnd, ch=14.0, ok=lambda f: f.normal.y < 0.55):
    nz = max(1, round((z1 - z0) / ch))
    bm = bm_cyl(cx, cy, z0, z1, r1, r2, segs, nz)
    step = 2 * math.pi / segs
    bm.verts.ensure_lookup_table()
    a0 = math.atan2(bm.verts[0].co.y - cy, bm.verts[0].co.x - cx)
    col_of = lambda co: round((math.atan2(co.y - cy, co.x - cx) - a0) / step) % segs
    return masonry(bm, rnd, col_of, (z1 - z0) / nz, z0, ok)


def merlon_row(name, x0, y0, z0, sx, sy, sz, n, step, rnd, mat=None):
    """individual merlons; a few are broken (jagged sheared tops) or reduced to stumps."""
    for i in range(n):
        ox, oy = x0 + step[0] * i, y0 + step[1] * i
        r = rnd.random()
        h = sz if r > 0.07 else rnd.uniform(2.5, 5)
        bm = bm_box(ox, ox + sx, oy, oy + sy, z0, z0 + h, (1, 1, 2))
        broken = r < 0.24
        tone = flayer(bm, "tone")
        tv = rnd.uniform(-1, 1)
        for f in bm.faces:
            f[tone] = tv
        for v in bm.verts:
            if v.co.z > z0 + h - 0.1:
                v.co.z -= rnd.uniform(0.3 * h, 0.7 * h) if broken else rnd.uniform(0, 1.2)
                v.co.x += rnd.uniform(-0.8, 0.8)
                v.co.y += rnd.uniform(-0.8, 0.8)
            elif v.co.z > z0 + 0.1:
                v.co.x += rnd.uniform(-0.6, 0.6)
                v.co.y += rnd.uniform(-0.6, 0.6)
        mk_obj(name, bm, mat or M_WALL)


def hull(rnd, n, rx, ry, rz, cz, ox=0, oy=0, tilt=None, floor=0.0):
    pts = []
    for _ in range(n):
        v = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized()
        p = Vector((v.x * rx, v.y * ry, v.z * rz + cz))
        if tilt:
            p = tilt @ p
        p += Vector((ox, oy, 0))
        p.z = max(p.z, floor)
        pts.append(p)
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in pts]
    res = bmesh.ops.convex_hull(bm, input=vs)
    dead = list(dict.fromkeys(g for g in res["geom_interior"] + res["geom_unused"] if isinstance(g, bmesh.types.BMVert)))
    bmesh.ops.delete(bm, geom=dead, context="VERTS")
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(12), verts=bm.verts[:], edges=bm.edges[:])
    return bm


def spike(c, d, length, r, segs=5):
    """cone with base at c pointing along d."""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=segs, radius1=r, radius2=0, depth=length,
                          matrix=Matrix.Translation((0, 0, length / 2)))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.01)
    rot = Vector(d).normalized().to_track_quat("Z", "Y").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=Matrix.Translation(c) @ rot, verts=bm.verts)
    return bm


def slit(axis, sign, f, a, z0, z1, w=6):
    """window slot on a face whose normal is sign*axis at coord f; a = coord along the face."""
    gin = (f + 3, f + 9) if sign < 0 else (f - 9, f - 3)
    if axis == "y":
        c = bm_box(a - w / 2, a + w / 2, f - 7, f + 7, z0, z1)
        g = bm_box(a - w / 2 - 1.5, a + w / 2 + 1.5, gin[0], gin[1], z0 - 1.5, z1 + 1.5)
    else:
        c = bm_box(f - 7, f + 7, a - w / 2, a + w / 2, z0, z1)
        g = bm_box(gin[0], gin[1], a - w / 2 - 1.5, a + w / 2 + 1.5, z0 - 1.5, z1 + 1.5)
    cut = mk_obj("cut_slit", c, None, part=False)
    glow = mk_obj("win", g, M_WIN)
    set_g(glow, lambda h, co: 1 - abs(2 * h - 1) * 0.85)
    return cut


# ---------------------------------------------------------------- FORTRESS
def build_fortress():
    PARTS.clear(); CUTTERS.clear()
    rnd = random.Random(7)
    disp_list = []
    MAS = [(2.4, LUMPS), (0.45, ROUGH_FINE)]          # masonry: big bulges + corner jitter
    RUB = [(3.2, LUMPS), (2.6, ROUGH), (0.8, ROUGH_FINE)]  # rough-hewn stone: multi-scale

    # heavy tapered plinth (big foundation blocks)
    bm = bm_wall(-165, 165, -96, 100, 0, 24, rnd, bw=30, ch=12, ok=lambda f: f.normal.y < 0.4)
    for v in bm.verts:
        t = max(0.0, min(1.0, v.co.z / 24))
        v.co.x *= 1 - 0.045 * t
        v.co.y = 2 + (v.co.y - 2) * (1 - 0.06 * t)
    ob = mk_obj("plinth", bm, M_STONE); disp_list.append((ob, MAS))
    # front steps
    for i, (y0, z1) in enumerate(((-114, 8), (-108, 16), (-102, 24))):
        ob, d = stone("step%d" % i, bm_box(-40, 40, y0, -90, z1 - 8 if i else 0, z1, (4, 1, 1)), bev=1.5)
        disp_list.append((ob, [(1.2, ROUGH), (0.5, ROUGH_FINE)]))

    # gate cutter (arch prism), used on front wall
    gate_cut = mk_obj("cut_gate", bm_prism_xz(arch(30, 20, 112), -95, -57), None, part=False)

    # front curtain wall with gate + lava spouts
    wall_f = mk_obj("wall_front", bm_wall(-105, 105, -72, -52, 24, 175, rnd), M_WALL)
    boolean(wall_f, gate_cut)
    disp_list.append((wall_f, MAS))
    # side walls (outer + front faces in masonry) + back wall (rough stone)
    for sx in (-1, 1):
        okf = lambda f, sx=sx: f.normal.y < -0.5 or (f.normal.x * sx > 0.5 and f.calc_center_median().y < -20)
        ob = mk_obj("wall_side", bm_wall(min(sx * 125, sx * 145), max(sx * 125, sx * 145), -60, 60, 24, 180, rnd, ok=okf), M_WALL)
        disp_list.append((ob, MAS))
    ob, _ = stone("wall_back", bm_box(-105, 105, 52, 74, 24, 185, (10, 1, 7)), M_WALL)
    disp_list.append((ob, RUB))

    # battlements: individual merlons, some sheared off or reduced to stumps
    merlon_row("merlon_f", -104, -76, 175, 11, 14, 15, 10, (21.6, 0, 0), rnd)
    merlon_row("merlon_b", -104, 60, 185, 11, 14, 15, 10, (21.6, 0, 0), rnd)
    for sx in (-1, 1):
        merlon_row("merlon_s", sx * 135 - 6, -56, 180, 12, 10, 14, 6, (0, 21, 0), rnd)
    # bronze trim bands on wall tops
    mk_obj("trim_f", bm_box(-106, 106, -75, -50, 168, 175.5), M_TRIM)
    mk_obj("trim_b", bm_box(-106, 106, 50, 77, 178, 185.5), M_TRIM)

    # gate: bronze arch frame (boolean), iron door, glowing seam
    frame = mk_obj("gate_frame", bm_prism_xz(arch(38, 24, 112), -77, -70), M_TRIM)
    frame_cut = mk_obj("cut_frame", bm_prism_xz(arch(30, 10, 112), -90, -40), None, part=False)
    boolean(frame, frame_cut)
    bevel(frame, 1.0)
    mk_obj("gate_door", bm_prism_xz(arch(30.5, 24, 112), -58, -54), M_IRON)
    for z in (52, 86, 118):
        mk_obj("door_band", bm_box(-30, 30, -59.5, -57.5, z, z + 4), M_TRIM)
    for x in (-22, -11, 11, 22):
        mk_obj("door_rib", bm_box(x - 1.5, x + 1.5, -59.2, -57.5, 24, 132), M_IRON)
    seam = mk_obj("door_seam", bm_box(-1.8, 1.8, -59.6, -56, 24, 141), M_WIN)
    set_g(seam, lambda h, co: 0.85 - 0.65 * h)
    sill = mk_obj("door_sill", bm_box(-29, 29, -60, -56, 24, 27.5), M_WIN)
    set_g(sill, lambda h, co: 0.8)

    # lava falls either side of the gate
    for sx in (-1, 1):
        x = sx * 64
        sp = mk_obj("spout", bm_box(x - 9, x + 9, -84, -70, 130, 139), M_TRIM)
        bevel(sp, 1.2)
        mk_obj("spout_lip", bm_box(x - 7, x + 7, -86, -72, 126, 130), M_IRON)
        bm = bm_box(x - 6, x + 6, -82, -76, 25, 131, (3, 1, 10))
        for v in bm.verts:
            h = (v.co.z - 25) / 106
            v.co.x = x + (v.co.x - x) * (1 + 0.55 * (1 - h) ** 3)
            v.co.y -= 2.5 * math.sin(math.pi * h)
        fall = mk_obj("lava_fall", bm, M_LAVA)
        set_g(fall, lambda h, co: 0.25 + 0.75 * h)
        ch = mk_obj("lava_channel", bm_box(x - 8, x + 8, -94, -74, 23.5, 25.6, (2, 3, 1)), M_LAVA)
        set_g(ch, lambda h, co: 0.4 + 0.1 * h)
        sp2 = mk_obj("lava_spill", bm_box(x - 7, x + 7, -99, -93, 0.5, 25.6, (1, 1, 4)), M_LAVA)
        set_g(sp2, lambda h, co: 0.15 + 0.35 * h)
        pool = mk_obj("lava_pool", bm_cyl(x, -108, 0, 1.4, 19, 19, 12), M_LAVA)
        set_g(pool, lambda h, co: 0.35)
        rim = mk_obj("pool_rim", bm_cyl(x, -108, 0, 2.6, 23, 22, 12), M_STONE)
        boolean(rim, mk_obj("cut_rim", bm_cyl(x, -108, -1, 5, 19.2, 19.2, 12), None, part=False))
        disp_list.append((rim, [(1.0, ROUGH_FINE)]))

    # main keep (front + side faces in masonry)
    keep = mk_obj("keep", bm_wall(-90, 90, -50, 60, 24, 295, rnd,
                                  ok=lambda f: f.normal.y < -0.5), M_STONE)
    win_c = slit("y", -1, -50, -45, 200, 252, 7)
    array(win_c, 3, const=(45, 0, 0))
    boolean(keep, win_c)
    for ob in PARTS[-1:]:
        array(ob, 3, const=(45, 0, 0))  # matching glow insets
    for sx in (-1, 1):
        for y in (-10, 30):
            boolean(keep, slit("x", sx, sx * 90, y, 215, 258, 6))
    disp_list.append((keep, MAS))
    mk_obj("keep_trim", bm_box(-92, 92, -52, 62, 286, 292), M_TRIM)
    merlon_row("merlon_kf", -89, -53, 295, 11, 12, 14, 9, (20.6, 0, 0), rnd, M_STONE)
    merlon_row("merlon_kb", -89, 51, 295, 11, 12, 14, 9, (20.6, 0, 0), rnd, M_STONE)
    for sx in (-1, 1):
        merlon_row("merlon_ks", sx * 84 - 6, -38, 295, 12, 11, 14, 5, (0, 21, 0), rnd, M_STONE)
    # upper tier
    up = mk_obj("keep_upper", bm_wall(-58, 58, -30, 45, 292, 348, rnd, bw=21, ch=12,
                                      ok=lambda f: f.normal.y < -0.5), M_STONE)
    for x in (-26, 26):
        boolean(up, slit("y", -1, -30, x, 308, 336, 6))
    disp_list.append((up, [(1.4, LUMPS), (0.4, ROUGH_FINE)]))
    mk_obj("upper_trim", bm_box(-60, 60, -32, 47, 344, 349), M_TRIM)
    bm = bm_cyl(0, 7.5, 348, 402, 64, 0, 4)
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 7.5, 0), matrix=Matrix.Rotation(math.pi / 4, 3, "Z"))
    bmesh.ops.scale(bm, vec=(1.0, 0.7, 1.0), space=Matrix.Translation((0, -7.5, 0)), verts=bm.verts)
    ob = mk_obj("keep_roof", bm, M_OBS); bevel(ob, 1.5)
    mk_obj("spire", bm_cyl(0, 7.5, 392, 421, 7, 0, 6), M_TRIM)
    for sx in (-1, 1):
        for sy, yy in ((-1, -30), (1, 45)):
            mk_obj("keep_horn", spike((sx * 56, yy, 344), (sx, sy * 0.6, 0.9), 34, 5.5), M_OBS)
        mk_obj("keep_horn2", spike((sx * 88, -48, 292), (sx, -0.6, 0.6), 30, 5), M_OBS)

    # four round towers, coursed masonry (running bond)
    towers = [(-135, -68, 32, 200, 62), (135, -68, 32, 200, 62), (-135, 68, 36, 262, 70), (135, 68, 36, 262, 70)]
    for cx, cy, r, h, rh in towers:
        sx = 1 if cx > 0 else -1
        t = mk_obj("tower", bm_tower(cx, cy, 0, h, r, r * 0.94, 16 if cy < 0 else 14, rnd, ch=16.0,
                                     ok=(lambda f: f.normal.y < 0.4) if cy < 0 else (lambda f: f.normal.y < 0.1)), M_STONE)
        if cy < 0:
            boolean(t, slit("y", -1, cy - r, cx, 70, 100))
            boolean(t, slit("y", -1, cy - r, cx, 140, 172))
        else:
            boolean(t, slit("y", -1, cy - r, cx, 200, 234))
        boolean(t, slit("x", sx, cx + sx * r, cy, 150, 182))
        disp_list.append((t, MAS))
        for z in (h * 0.6, h - 8):
            mk_obj("tower_band", bm_cyl(cx, cy, z, z + 6, r * 0.97 + 3, r * 0.97 + 3, 16), M_TRIM)
        roof = mk_obj("tower_roof", bm_cyl(cx, cy, h - 4, h + rh, r + 10, 0, 12, 3), M_OBS)
        bevel(roof, 1.2)
        mk_obj("finial", bm_cyl(cx, cy, h + rh - 6, h + rh + 14, 3.5, 0, 6), M_TRIM)
        # radial ARRAY of outward spikes around the roof base
        sbm = spike((r + 6, 0, 6), (1, 0, 0.45), 28 if cy < 0 else 32, 4.5)
        sp = mk_obj("tower_spikes", sbm, M_OBS)
        sp.location = (cx, cy, h)
        em = bpy.data.objects.new("spike_pivot", None)
        SC.collection.objects.link(em)
        em.location = (cx, cy, h)
        em.rotation_euler = (0, 0, 2 * math.pi / 8)
        CUTTERS.append(em)
        array(sp, 8, obj=em)
        # base buttress ring (rough-hewn)
        ob, _ = stone("tower_foot", bm_cyl(cx, cy, 0, 22, r + 7, r + 1, 16, 2), M_STONE, bev=2)
        disp_list.append((ob, [(2.4, LUMPS), (1.6, ROUGH), (0.6, ROUGH_FINE)]))

    # fallen masonry / rubble along the foot of the walls
    for i in range(11):
        x = rnd.uniform(-160, 160)
        if abs(x) < 48:
            x += 60 if x > 0 else -60
        s = rnd.uniform(4, 8)
        ob = mk_obj("rubble", hull(rnd, 9, s * 1.2, s, s * 0.7, s * 0.5, ox=x, oy=rnd.uniform(-112, -98)), M_WALL)
        disp_list.append((ob, [(0.6, ROUGH_FINE)]))

    for ob, layers in disp_list:
        for s, tex in layers:
            displace(ob, s, tex)

    # apply everything, drop helpers, join
    for ob in PARTS:
        apply_mods(ob)
    for ob in CUTTERS:
        bpy.data.objects.remove(ob, do_unlink=True)
    return join_parts("fortress")


def join_parts(name):
    agg = {}
    for ob in PARTS:
        agg[ob.name.split(".")[0]] = agg.get(ob.name.split(".")[0], 0) + tris(ob)
    log("  parts", name, sorted(agg.items(), key=lambda kv: -kv[1])[:10])
    bpy.ops.object.select_all(action="DESELECT")
    for ob in PARTS:
        for an, dom in (("g", "POINT"), ("tone", "FACE"), ("mort", "FACE")):
            if ob.data.attributes.get(an) is None:
                ob.data.attributes.new(an, "FLOAT", dom)
        ob.select_set(True)
    main = PARTS[0]
    bpy.context.view_layer.objects.active = main
    bpy.ops.object.join()
    main.name = name
    main.data.name = name
    # remove hidden bottom faces on the ground
    bm = bmesh.new(); bm.from_mesh(main.data)
    bm.normal_update()
    dead = [f for f in bm.faces if f.normal.z < -0.98 and all(v.co.z < 0.8 for v in f.verts)]
    bmesh.ops.delete(bm, geom=dead, context="FACES")
    bm.to_mesh(main.data); bm.free()
    for p in main.data.polygons:
        p.use_smooth = False
    return main


def limit_tris(ob, budget):
    n = tris(ob)
    if n > budget:
        m = ob.modifiers.new("dec", "DECIMATE")
        m.ratio = budget / n * 0.98
        apply_mods(ob)
        log("decimated", ob.name, n, "->", tris(ob))
    return tris(ob)


# ---------------------------------------------------------------- ROCK
def build_rock():
    PARTS.clear(); CUTTERS.clear()
    _rnd = random.Random(11)
    rh = lambda *a, **k: hull(_rnd, *a, **k)

    main = mk_obj("rock_main", rh(20, 52, 44, 44, 26), M_ROCK)
    top = mk_obj("rock_top", rh(12, 34, 28, 16, 56, ox=-6, oy=8,
                                  tilt=Matrix.Rotation(math.radians(-10), 3, "X"), floor=42), M_ROCK)
    plate1 = mk_obj("rock_plate", rh(10, 26, 6, 30, 22, ox=-34, oy=-24,
                                       tilt=Matrix.Rotation(math.radians(-18), 3, "X") @ Matrix.Rotation(math.radians(38), 3, "Z")), M_ROCK)
    plate2 = mk_obj("rock_plate2", rh(10, 17, 5, 18, 12, ox=38, oy=-22,
                                        tilt=Matrix.Rotation(math.radians(-22), 3, "X") @ Matrix.Rotation(math.radians(-42), 3, "Z")), M_ROCK)
    for ob, s in ((main, 1.6), (top, 1.0), (plate1, 0.8), (plate2, 0.6)):
        bevel(ob, 2.2, 25)
        sub = ob.modifiers.new("sub", "SUBSURF")
        sub.subdivision_type = "SIMPLE"
        sub.levels = 1
        sub.render_levels = 1
        displace(ob, s, ROUGH_FINE)
    for ob in PARTS:
        apply_mods(ob)
    return join_parts("rock")


# ---------------------------------------------------------------- CRYSTAL CLUSTER
def crystal_bm(base, d, L, r, rnd, gfun, sides=6, spin=None):
    """hexagonal prism with a faceted pointed tip. local z runs along d.
    'g' (point) = inner glow from gfun(t), t = 0 base .. 1 tip; 'tone' (face) = facet shade."""
    bm = bmesh.new()
    gl = flayer(bm, "g", "verts")
    tone = flayer(bm, "tone")
    rot = Vector(d).normalized().to_track_quat("Z", "Y").to_matrix() @ Matrix.Rotation(
        rnd.uniform(0, 2 * math.pi) if spin is None else spin, 3, "Z")
    base = Vector(base)
    shoulder = L * (1 - rnd.uniform(0.17, 0.27))
    angs = [2 * math.pi * i / sides + rnd.uniform(-0.1, 0.1) for i in range(sides)]
    rads = [r * rnd.uniform(0.86, 1.1) for _ in range(sides)]
    nr = 5
    rings = []
    for k in range(nr):
        t = k / (nr - 1)
        z = shoulder * t
        s = 1 - 0.1 * t
        ring = []
        for a, rr in zip(angs, rads):
            v = bm.verts.new(base + rot @ Vector((rr * s * math.cos(a), rr * s * math.sin(a), z)))
            v[gl] = gfun(z / L)
            ring.append(v)
        rings.append(ring)
    tip = bm.verts.new(base + rot @ Vector((rnd.uniform(-0.18, 0.18) * r, rnd.uniform(-0.18, 0.18) * r, L)))
    tip[gl] = gfun(1.0)
    bm.faces.new(rings[0][::-1])
    for k in range(nr - 1):
        for i in range(sides):
            j = (i + 1) % sides
            bm.faces.new((rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]))
    for i in range(sides):
        bm.faces.new((rings[-1][i], rings[-1][(i + 1) % sides], tip))
    # one tone per facet column so the long faces read as flat cut planes
    shade = [rnd.uniform(-1, 1) for _ in range(sides)]
    for f in bm.faces:
        c = (rot.transposed() @ (f.calc_center_median() - base))
        f[tone] = shade[int(((math.atan2(c.y, c.x) - angs[0]) % (2 * math.pi)) / (2 * math.pi) * sides) % sides]
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def build_crystal(key):
    PARTS.clear(); CUTTERS.clear()
    C = CRYS[key]
    rnd = random.Random(31)   # same shape for both colours
    R_MAX = 33.0

    def put(ang, rb, L, r, tilt, core, spin=None):
        tilt = min(tilt, math.degrees(math.asin(max(0.0, min(1.0, (R_MAX - rb - r) / L)))))
        ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        tr = math.radians(tilt)
        d = (ca * math.sin(tr), sa * math.sin(tr), math.cos(tr))
        base = (rb * ca, rb * sa, 2.5)
        g = lambda t, core=core: min(1.0, 0.06 + core * (1 - t) ** 1.25)
        ob = mk_obj("crystal", crystal_bm(base, d, L, r, rnd, g, spin=spin), C["m_body"])
        ob.data.materials.append(C["m_rim"])
        m = ob.modifiers.new("bevel", "BEVEL")
        m.width = r * 0.09
        m.segments = 1
        m.limit_method = "ANGLE"
        m.angle_limit = math.radians(28)
        m.material = 1    # bevelled facet edges get the lighter rim material
        return ob

    put(0, 0.0, 97.5, 11.5, 4, 1.0)                        # hero crystal, tip at z = 100
    # front (-Y = 270deg) leaning crystals first so the face reads well
    put(258, 9, 66, 8.5, 22, 0.92)
    put(300, 8, 52, 7.5, 30, 0.9)
    put(205, 9, 58, 8, 26, 0.88)
    put(30, 9, 72, 8.5, 18, 0.9)
    put(120, 9, 48, 7, 32, 0.85)
    put(160, 12, 30, 5.5, 44, 0.8)
    put(340, 13, 26, 5, 50, 0.8)
    put(80, 12, 34, 5.5, 40, 0.78)

    # cracked basalt socket: low base slab + heaved plates around the crystal roots
    ob = mk_obj("socket", bm_cyl(0, 0, 0, 6, 34, 27, 14, 2), C["m_sock"])
    bevel(ob, 1.2, 30)
    for s, tex in ((2.0, LUMPS), (1.4, ROUGH), (0.5, ROUGH_FINE)):
        displace(ob, s, tex)
    for i in range(9):
        a = math.radians(i * 40 + rnd.uniform(-12, 12))
        rr = rnd.uniform(20, 28)
        tilt = Matrix.Rotation(rnd.uniform(-0.45, -0.2), 3, "X")
        bm = hull(rnd, 10, rnd.uniform(7, 10), rnd.uniform(3.5, 5.5), rnd.uniform(6, 9), 7,
                  tilt=Matrix.Rotation(a + math.pi / 2, 3, "Z") @ tilt, floor=0.0)
        bmesh.ops.translate(bm, vec=(rr * math.cos(a), rr * math.sin(a), 0), verts=bm.verts)
        ob = mk_obj("socket_plate", bm, C["m_sock"])
        bevel(ob, 0.8, 30)
        displace(ob, 0.6, ROUGH_FINE)
    for ob in PARTS:
        apply_mods(ob)
    return join_parts("crystal_" + key)


# ---------------------------------------------------------------- VOLCANIC SPIRE
def column_bm(cx, cy, z0, H, r, sides, rnd, conv, twist, sharp=False, taper=0.55):
    """twisted columnar-basalt prism leaning in toward the spire axis; broken top."""
    bm = bmesh.new()
    nr = max(4, int(H / 7))
    angs = [2 * math.pi * i / sides + rnd.uniform(-0.15, 0.15) for i in range(sides)]
    rads = [rnd.uniform(0.85, 1.1) for _ in range(sides)]
    top_h = H - (min(16, 0.25 * H) if sharp else 0)
    rings = []
    for k in range(nr + 1):
        t = k / nr
        z = z0 + (top_h - z0) * t
        h = z / 100.0
        s = r * (1 - taper * min(1.0, z / H) - 0.2 * h) * rnd.uniform(0.93, 1.05)
        px, py = cx * conv(h), cy * conv(h)
        tw = twist(z)
        ring = []
        for a, rr in zip(angs, rads):
            x, y = px + s * rr * math.cos(a), py + s * rr * math.sin(a)
            zz = z
            if k == nr and not sharp:
                zz -= rnd.uniform(0, min(8, 0.15 * H))    # sheared, jagged top
            ring.append(bm.verts.new((x * math.cos(tw) - y * math.sin(tw), x * math.sin(tw) + y * math.cos(tw), zz)))
        rings.append(ring)
    bm.faces.new(rings[0][::-1])
    for k in range(nr):
        for i in range(sides):
            j = (i + 1) % sides
            bm.faces.new((rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]))
    if sharp:
        tw = twist(H)
        hh = H / 100.0
        x, y = cx * conv(hh) + rnd.uniform(-0.3, 0.3) * r, cy * conv(hh) + rnd.uniform(-0.3, 0.3) * r
        tip = bm.verts.new((x * math.cos(tw) - y * math.sin(tw), x * math.sin(tw) + y * math.cos(tw), H))
        for i in range(sides):
            bm.faces.new((rings[-1][i], rings[-1][(i + 1) % sides], tip))
    else:
        bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def build_spire():
    PARTS.clear(); CUTTERS.clear()
    rnd = random.Random(23)
    conv = lambda h: 1 - 0.62 * h
    twist = lambda z: 1.1 * z / 100.0
    cols = [(0, 0, 100, 12.5, 7, True, 0.8)]       # hero column: sharp broken tip at z = 100
    hs = [72, 60, 54, 47, 41, 35, 29, 24]
    n = len(hs)
    for i in range(n):
        a = math.radians(i * 360 / n + rnd.uniform(-9, 9))
        rr = rnd.uniform(11.5, 14.5)
        # lower columns toward the front (-Y) so the hero spire reads
        H = hs[(i + 2) % n] * rnd.uniform(0.92, 1.08)
        cols.append((rr * math.cos(a), rr * math.sin(a), H, rnd.uniform(6.5, 9), rnd.choice((5, 6, 6, 7)),
                     rnd.random() < 0.5, 0.58))
    for cx, cy, H, r, sides, sharp, taper in cols:
        ob = mk_obj("column", column_bm(cx, cy, 0, H, r, sides, rnd, conv, twist, sharp, taper), M_SPIRE)
        bevel(ob, 0.5, 40)
        displace(ob, 0.8, LUMPS)
        displace(ob, 0.4, ROUGH_FINE)
    # overhanging broken chunks wedged into the flanks
    for z, a, s in ((60, 250, 9), (42, 125, 8.5), (76, 15, 6.5), (30, 300, 8), (50, 190, 7)):
        ar = math.radians(a) + twist(z)
        rr = 14 * (1 - 0.62 * z / 100) + 3
        tilt = Matrix.Rotation(ar, 3, "Z") @ Matrix.Rotation(math.radians(-28), 3, "Y")
        bm = hull(rnd, 12, s * 1.35, s * 0.9, s * 0.8, 0, tilt=tilt, floor=-1e9)
        bmesh.ops.translate(bm, vec=(rr * math.cos(ar), rr * math.sin(ar), z), verts=bm.verts)
        ob = mk_obj("overhang", bm, M_SPIRE)
        bevel(ob, 0.5, 35)
        displace(ob, 0.5, ROUGH_FINE)
    # rubble + scree around the base
    ob = mk_obj("mound", hull(rnd, 16, 25, 23, 8, 0, floor=0.0), M_SPIRE)
    displace(ob, 1.2, ROUGH)
    for i in range(14):
        a = math.radians(i * 360 / 14 + rnd.uniform(-10, 10))
        rr = rnd.uniform(18, 25)
        s = rnd.uniform(2.2, 5.5)
        bm = hull(rnd, 9, s * 1.2, s, s * 0.8, s * 0.45, ox=rr * math.cos(a), oy=rr * math.sin(a), floor=0.0)
        mk_obj("rubble", bm, M_SPIRE)
    for ob in PARTS:
        apply_mods(ob)
    return join_parts("spire")


# ---------------------------------------------------------------- UV + BAKE + EXPORT
def select_only(ob):
    bpy.ops.object.select_all(action="DESELECT")
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob


def uv_unwrap(ob, angle=66):
    select_only(ob)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(angle), island_margin=0.004, area_weight=0.0, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode="OBJECT")


def px(img):
    a = np.empty(img.size[0] * img.size[1] * 4, np.float32)
    img.pixels.foreach_get(a)
    return a.reshape(-1, 4)


def bake_asset(ob, prefix, ao_dist, tex=TEX, emit_tex=None):
    imgs = {k: bpy.data.images.new("%s_%s" % (prefix, k), tex, tex, alpha=False) for k in ("col", "ao", "emit")}
    imgs["ao"].colorspace_settings.name = "Non-Color"
    mats = [m for m in ob.data.materials if m]
    for m in mats:
        n = m.node_tree.nodes.new("ShaderNodeTexImage")
        n.name = "BAKE"
    select_only(ob)
    SC.render.bake.use_selected_to_active = False
    SC.render.bake.margin = 4

    def run(key, btype, samples, **kw):
        for m in mats:
            n = m.node_tree.nodes["BAKE"]
            n.image = imgs[key]
            m.node_tree.nodes.active = n
            n.select = True
        SC.cycles.samples = samples
        t = time.time()
        bpy.ops.object.bake(type=btype, use_clear=True, **kw)
        log("  bake", prefix, btype, "%.1fs" % (time.time() - t))

    run("col", "DIFFUSE", 4, pass_filter={"COLOR"})
    SC.world.light_settings.distance = ao_dist
    run("ao", "AO", 96)
    run("emit", "EMIT", 4)

    col, ao, em = px(imgs["col"]), px(imgs["ao"]), px(imgs["emit"])
    glow = np.clip(em[:, :3].max(1) * 3.0, 0, 1)
    aoe = (0.3 + 0.7 * ao[:, 0]) * (1 - glow) + glow
    out = col.copy()
    out[:, :3] *= aoe[:, None]
    out[:, 3] = 1
    em[:, 3] = 1
    files = {}
    for key, data in (("basecolor", out), ("emissive", em)):
        im = bpy.data.images.new("%s_%s" % (prefix, key), tex, tex, alpha=False)
        im.pixels.foreach_set(data.ravel())
        if key == "emissive" and emit_tex and emit_tex != tex:
            im.scale(emit_tex, emit_tex)
        path = os.path.join(OUT, "%s_%s.png" % (prefix, key))
        im.filepath_raw = path
        im.file_format = "PNG"
        im.save()
        im.source = "FILE"
        im.reload()
        files[key] = im
    for im in imgs.values():
        bpy.data.images.remove(im)

    m, nt, b = new_mat("%s_baked" % prefix)
    tc = nt.nodes.new("ShaderNodeTexImage"); tc.image = files["basecolor"]
    te = nt.nodes.new("ShaderNodeTexImage"); te.image = files["emissive"]
    nt.links.new(tc.outputs["Color"], b.inputs["Base Color"])
    nt.links.new(te.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = 1.0
    b.inputs["Roughness"].default_value = 0.9
    b.inputs["Specular IOR Level"].default_value = 0.2
    me = ob.data
    me.materials.clear()
    me.materials.append(m)
    me.polygons.foreach_set("material_index", [0] * len(me.polygons))
    for an in ("g", "tone", "mort"):
        if me.attributes.get(an):
            me.attributes.remove(me.attributes[an])


def export_glb(ob, name):
    select_only(ob)
    path = os.path.join(OUT, name)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=True, export_yup=True,
                              export_apply=True, export_materials="EXPORT", export_image_format="AUTO")
    log("exported", path)


# lights + camera for previews
def setup_preview_rig():
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    SC.collection.objects.link(cam)
    SC.camera = cam
    key = bpy.data.objects.new("key", bpy.data.lights.new("key", "SUN"))
    key.data.color = (1.0, 0.5, 0.2)
    key.data.energy = 2.6
    key.data.angle = math.radians(8)
    key.rotation_euler = Vector((0, 1, 0.42)).normalized().to_track_quat("-Z", "Y").to_euler()  # from below-front
    fill = bpy.data.objects.new("fill", bpy.data.lights.new("fill", "SUN"))
    fill.data.color = (0.45, 0.58, 1.0)
    fill.data.energy = 0.9
    fill.rotation_euler = Vector((0.6, 0.5, -0.65)).normalized().to_track_quat("-Z", "Y").to_euler()  # cool, above-left
    rim = bpy.data.objects.new("rim", bpy.data.lights.new("rim", "SUN"))
    rim.data.color = (1.0, 0.35, 0.12)
    rim.data.energy = 1.2
    rim.rotation_euler = Vector((-0.3, -1, -0.5)).normalized().to_track_quat("-Z", "Y").to_euler()
    for o in (key, fill, rim):
        SC.collection.objects.link(o)
    return cam, (key, fill, rim)


def render_preview(ob, cam, lights, target, dist, path, res=(1600, 1200)):
    a = math.radians(45)
    cam.location = Vector(target) + dist * Vector((0, -math.cos(a), math.sin(a)))
    cam.rotation_euler = (Vector(target) - cam.location).to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = 50
    cam.data.clip_end = 10000
    keep = {ob, cam, *lights}
    for o in SC.objects:
        o.hide_render = o not in keep
    r = SC.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = res[0], res[1], 100
    r.image_settings.file_format = "PNG"
    SC.cycles.samples = 96
    try:
        SC.cycles.use_denoising = True
    except Exception:
        pass
    r.filepath = path
    t = time.time()
    bpy.ops.render.render(write_still=True)
    log("  preview", os.path.basename(path), "%.1fs" % (time.time() - t))


# ---------------------------------------------------------------- run
os.makedirs(OUT, exist_ok=True)
cam, lights = setup_preview_rig()
results = {}
done = []


def finish(ob):
    ob.hide_render = True
    done.append(ob)


t = time.time()
fort = build_fortress()
log("fortress built", tris(fort), "tris, %.1fs" % (time.time() - t))
results["fortress"] = limit_tris(fort, 20000)
uv_unwrap(fort, 80)
bake_asset(fort, "fortress", 40.0, tex=2048, emit_tex=1024)
export_glb(fort, "fortress.glb")
render_preview(fort, cam, lights, (0, 0, 175), 1000, os.path.join(OUT, "preview_fortress.png"))
finish(fort)

t = time.time()
rock = build_rock()
log("rock built", tris(rock), "tris, %.1fs" % (time.time() - t))
results["rock"] = limit_tris(rock, 3000)
uv_unwrap(rock)
bake_asset(rock, "rock", 14.0)
export_glb(rock, "rock.glb")
render_preview(rock, cam, lights, (0, 0, 32), 300, os.path.join(OUT, "preview_rock.png"), res=(1200, 900))
finish(rock)

for key in ("p", "o"):
    t = time.time()
    cr = build_crystal(key)
    log("crystal_%s built" % key, tris(cr), "tris, %.1fs" % (time.time() - t))
    results["crystal_" + key] = limit_tris(cr, 4000)
    uv_unwrap(cr)
    bake_asset(cr, "crystal_" + key, 12.0)
    export_glb(cr, "crystal_%s.glb" % key)
    render_preview(cr, cam, lights, (0, 0, 46), 330, os.path.join(OUT, "preview_crystal_%s.png" % key))
    finish(cr)

t = time.time()
sp = build_spire()
log("spire built", tris(sp), "tris, %.1fs" % (time.time() - t))
results["spire"] = limit_tris(sp, 4000)
uv_unwrap(sp)
bake_asset(sp, "spire", 14.0)
export_glb(sp, "spire.glb")
render_preview(sp, cam, lights, (0, 0, 46), 330, os.path.join(OUT, "preview_spire.png"))
finish(sp)

# keep everything visible side by side in the saved .blend
for ob, loc in zip(done[1:], ((280, -150, 0), (-280, -170, 0), (-380, -170, 0), (380, -170, 0))):
    ob.location = loc
for o in SC.objects:
    o.hide_render = False
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "ignis_props.blend"))
log("RESULT tris", results, "total %.1fs" % (time.time() - T0))
with open(os.path.join(OUT, "build_log.txt"), "w") as f:
    f.write("\n".join(LOG) + "\n")
