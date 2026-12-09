"""CLASS 27 — STAGED PLATING · reproducible asset renderer (Blender 5.x, Cycles).

Renders every piece of a staged-plating dish from ONE camera and ONE light rig, so the
pieces are compatible with each other: same elevation, same light direction, same
pixels-per-unit. The browser only moves, scales and rotates these cut-outs; it never
reinterprets their pixels.

Usage (from the repository root):

  blender -b --factory-startup -P scripts/staged-plating/render-pieces.py -- \
          --set lumina --out <raw-dir>
  python scripts/staged-plating/build-runtime.py --raw <raw-dir> --set lumina

Everything here is procedural: geometry is built from code and every texture is computed
with numpy. There is no external photograph or third-party asset in the pipeline, so the
output is the project's own media.
"""
import bpy, bmesh, math, json, os, sys
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(name, default):
    return argv[argv.index(name) + 1] if name in argv else default

SET = arg('--set', 'lumina')
OUT = os.path.abspath(arg('--out', 'raw-staged-plating'))
SAMPLES = int(arg('--samples', '128'))
ONLY = [x for x in arg('--only', '').split(',') if x]   # re-render some pieces, keep the rest
PPU = 72            # pixels per scene unit — identical for every piece
ELEV = 36.0         # camera elevation, degrees
os.makedirs(os.path.join(OUT, SET), exist_ok=True)

# ---------------------------------------------------------------- palettes per set
PALETTES = {
    'lumina': dict(
        fish_dark=(0.26, 0.010, 0.022), fish_light=(0.62, 0.090, 0.090), fish_line=(0.86, 0.48, 0.46),
        citrus_rind=(0.78, 0.20, 0.035), citrus_pith=(0.93, 0.84, 0.66),
        citrus_a=(0.86, 0.30, 0.05), citrus_b=(0.40, 0.020, 0.040),
        leaf_dark=(0.040, 0.16, 0.022), leaf_light=(0.20, 0.42, 0.07),
        plate=(0.90, 0.88, 0.83)),
    # MAREA: a second, minimal preset — salmon, lime and a dark stoneware plate.
    'marea': dict(
        fish_dark=(0.78, 0.22, 0.07), fish_light=(0.98, 0.45, 0.22), fish_line=(0.98, 0.86, 0.76),
        citrus_rind=(0.10, 0.33, 0.035), citrus_pith=(0.90, 0.92, 0.70),
        citrus_a=(0.62, 0.78, 0.22), citrus_b=(0.40, 0.62, 0.10),
        leaf_dark=(0.050, 0.20, 0.10), leaf_light=(0.30, 0.55, 0.22),
        plate=(0.075, 0.095, 0.105)),
}
P = PALETTES[SET]

# ---------------------------------------------------------------- scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
try: scene.cycles.denoiser = 'OPENIMAGEDENOISE'
except Exception: pass
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.color_depth = '8'
try:
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
except Exception:
    pass
try:
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'OPTIX'
    prefs.get_devices()
    for d in prefs.devices: d.use = d.type != 'CPU'
    scene.cycles.device = 'GPU'
except Exception as e:
    print('GPU unavailable, CPU render:', e)

world = bpy.data.worlds.new('w'); scene.world = world
wn = world.node_tree.nodes; wbg = wn.get('Background')
wbg.inputs[0].default_value = (0.62, 0.60, 0.57, 1); wbg.inputs[1].default_value = 0.55

def light(name, loc, energy, size, color=(1, 1, 1)):
    d = bpy.data.lights.new(name, 'AREA'); d.energy = energy; d.size = size; d.color = color
    o = bpy.data.objects.new(name, d); scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o
light('key', (-14, -12, 22), 5200, 14, (1.0, 0.96, 0.90))
light('fill', (20, -16, 6), 900, 10, (0.92, 0.95, 1.0))
light('rim', (6, 9, 30), 1800, 6)   # high: never mirrored into the camera

cam_data = bpy.data.cameras.new('cam'); cam_data.type = 'ORTHO'
cam = bpy.data.objects.new('cam', cam_data); scene.collection.objects.link(cam); scene.camera = cam
el = math.radians(ELEV); dist = 60
cam.location = (0, -dist * math.cos(el), dist * math.sin(el))
cam.rotation_euler = (Vector((0, 0, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()

# ---------------------------------------------------------------- numpy helpers
rng = np.random.default_rng(27)
def smooth_noise(n, cells, seed):
    g = np.random.default_rng(seed).random((cells + 3, cells + 3))
    t = np.linspace(0, cells, n, endpoint=False)
    i = t.astype(int); f = t - i; f = f * f * (3 - 2 * f)
    a = g[np.ix_(i, i)]; b = g[np.ix_(i, i + 1)]; c = g[np.ix_(i + 1, i)]; d = g[np.ix_(i + 1, i + 1)]
    fx = f[None, :]; fy = f[:, None]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy
def fbm(n, seed, octaves=(4, 9, 21, 44), weights=(.5, .27, .15, .08)):
    return sum(w * smooth_noise(n, o, seed + k) for k, (o, w) in enumerate(zip(octaves, weights)))
def mix(a, b, t):
    a = np.array(a)[None, None, :]; b = np.array(b)[None, None, :]
    return a * (1 - t[..., None]) + b * t[..., None]
def to_image(name, rgba):
    h, w, _ = rgba.shape
    img = bpy.data.images.new(name, w, h, alpha=True)
    img.pixels.foreach_set(np.ascontiguousarray(rgba[::-1], dtype=np.float32).ravel())
    img.pack()
    return img
def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

# ---------------------------------------------------------------- textures
def fish_texture(seed, n=1024):
    y, x = np.mgrid[0:n, 0:n] / n
    base = fbm(n, seed)
    # connective-tissue arcs: shallow curved bands across the cut
    phase = (x * 6.5 + 0.9 * np.sin(y * 3.1 + seed) + base * 1.4) * math.pi * 2
    line = smoothstep(0.93, 0.995, np.abs(np.sin(phase))) * (0.35 + 0.65 * fbm(n, seed + 5))
    col = mix(P['fish_dark'], P['fish_light'], np.clip(base * 1.8 - 0.35, 0, 1))
    col = col * (1 - 0.28 * line[..., None]) + np.array(P['fish_line'])[None, None] * 0.28 * line[..., None]
    rgba = np.concatenate([col, np.ones((n, n, 1))], axis=2)
    return to_image(f'fish-{seed}', rgba)

def citrus_texture(seed, n=1024, segs=10):
    y, x = (np.mgrid[0:n, 0:n] + 0.5) / n * 2 - 1
    r = np.hypot(x, y); th = np.arctan2(y, x)
    a = ((th + math.pi) / (2 * math.pi) * segs + 0.13) % 1
    arc = np.minimum(a, 1 - a) * (2 * math.pi * np.maximum(r, 1e-3) / segs)
    membrane = 1 - smoothstep(0.006, 0.020, arc)
    seg_id = np.floor(((th + math.pi) / (2 * math.pi) * segs + 0.13)) % segs
    hue = np.random.default_rng(seed).random(segs)[seg_id.astype(int)]
    noise = fbm(n, seed + 3)
    vesicle = 0.5 + 0.5 * np.sin(r * 95 + noise * 9) * np.sin(th * segs * 7 + noise * 6)
    t = np.clip(0.42 + hue * 0.5 + (noise - 0.5) * 1.1 - r * 0.12, 0, 1)
    flesh = mix(P['citrus_a'], P['citrus_b'], t) * (0.82 + 0.3 * vesicle[..., None])
    pith = np.array(P['citrus_pith'])[None, None]
    col = flesh * (1 - membrane[..., None]) + pith * membrane[..., None] * 0.95
    core = 1 - smoothstep(0.05, 0.085, r)
    col = col * (1 - core[..., None]) + pith * core[..., None]
    ring = smoothstep(0.84, 0.86, r)
    col = col * (1 - ring[..., None]) + pith * ring[..., None]
    rind = smoothstep(0.925, 0.94, r)
    rind_col = np.array(P['citrus_rind'])[None, None] * (0.85 + 0.3 * noise[..., None])
    col = col * (1 - rind[..., None]) + rind_col * rind[..., None]
    rgba = np.concatenate([np.clip(col, 0, 1), np.ones((n, n, 1))], axis=2)
    return to_image(f'citrus-{seed}', rgba)

def leaf_texture(seed, n=1024):
    y, x = (np.mgrid[0:n, 0:n] + 0.5) / n * 2 - 1   # y: base(-1) → tip(+1)
    yy = -y
    width = np.where(np.abs(yy) < 1, (1 - yy ** 2) ** 0.62 * (1 + 0.28 * (-yy)) * 0.86, 0)
    inside = smoothstep(0.0, 0.012, width - np.abs(x))
    noise = fbm(n, seed + 7)
    mid = 1 - smoothstep(0.008, 0.022, np.abs(x))
    lat_phase = (yy - np.abs(x) * 0.9) * 7.5 + noise * 0.4
    lat = (1 - smoothstep(0.03, 0.09, np.abs(lat_phase - np.round(lat_phase)))) * smoothstep(0.03, 0.08, np.abs(x)) * 0.8
    edge = smoothstep(0.0, 0.25, width - np.abs(x))
    col = mix(P['leaf_dark'], P['leaf_light'], np.clip(0.25 + noise * 0.7 + (1 - edge) * -0.2, 0, 1))
    vein = np.clip(mid + lat * 0.6, 0, 1)
    col = col * (1 - 0.6 * vein[..., None]) + np.array(P['leaf_light'])[None, None] * 1.5 * 0.6 * vein[..., None]
    rgba = np.concatenate([np.clip(col, 0, 1), inside[..., None]], axis=2)
    return to_image(f'leaf-{seed}', rgba)

# ---------------------------------------------------------------- materials
def principled(name):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    return m, m.node_tree.nodes['Principled BSDF'], m.node_tree
def set_in(node, key, value):
    if key in node.inputs: node.inputs[key].default_value = value
def mapped_image(tree, img, size_x, size_y, axes='XY'):
    n = tree.nodes
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); tx = n.new('ShaderNodeTexImage')
    tx.image = img; tx.extension = 'EXTEND'; tx.interpolation = 'Cubic'
    mp.inputs['Scale'].default_value = (1 / size_x, 1 / size_y, 1)
    mp.inputs['Location'].default_value = (0.5, 0.5, 0)
    tree.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    tree.links.new(mp.outputs['Vector'], tx.inputs['Vector'])
    return tx

def fish_material(seed, sx, sy):
    m, b, t = principled(f'fish-{seed}')
    tx = mapped_image(t, fish_texture(seed), sx, sy)
    t.links.new(tx.outputs['Color'], b.inputs['Base Color'])
    set_in(b, 'Roughness', 0.32); set_in(b, 'Subsurface Weight', 0.22)
    set_in(b, 'Subsurface Radius', (1.0, 0.25, 0.15)); set_in(b, 'Subsurface Scale', 0.25)
    set_in(b, 'Coat Weight', 0.3); set_in(b, 'Coat Roughness', 0.22)
    return m
def citrus_materials(seed, radius):
    flesh, b, t = principled(f'flesh-{seed}')
    tx = mapped_image(t, citrus_texture(seed), radius * 2, radius * 2)
    t.links.new(tx.outputs['Color'], b.inputs['Base Color'])
    set_in(b, 'Roughness', 0.18); set_in(b, 'Subsurface Weight', 0.35)
    set_in(b, 'Subsurface Radius', (1.0, 0.45, 0.2)); set_in(b, 'Subsurface Scale', 0.2)
    set_in(b, 'Coat Weight', 0.35); set_in(b, 'Coat Roughness', 0.2)
    rind, b2, _ = principled(f'rind-{seed}')
    set_in(b2, 'Base Color', (*P['citrus_rind'], 1)); set_in(b2, 'Roughness', 0.42)
    return flesh, rind
def leaf_material(seed, sx, sy):
    m, b, t = principled(f'leaf-{seed}')
    tx = mapped_image(t, leaf_texture(seed), sx, sy)
    t.links.new(tx.outputs['Color'], b.inputs['Base Color'])
    t.links.new(tx.outputs['Alpha'], b.inputs['Alpha'])
    set_in(b, 'Roughness', 0.38); set_in(b, 'Subsurface Weight', 0.15)
    set_in(b, 'Coat Weight', 0.1)
    try: m.blend_method = 'HASHED'
    except Exception: pass
    return m
def plate_material():
    m, b, _ = principled('plate')
    set_in(b, 'Base Color', (*P['plate'], 1)); set_in(b, 'Roughness', 0.16)
    set_in(b, 'Coat Weight', 0.4); set_in(b, 'Coat Roughness', 0.12)
    return m

# ---------------------------------------------------------------- geometry
def link(obj):
    scene.collection.objects.link(obj); return obj
def mesh_obj(name, bm):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    return link(bpy.data.objects.new(name, me))

def fish_slice(seed, sx=5.6, sy=2.5, sz=0.9):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
    o = mesh_obj(f'fish-{seed}', bm)
    bev = o.modifiers.new('bev', 'BEVEL'); bev.width = 0.32; bev.segments = 5
    sub = o.modifiers.new('sub', 'SUBSURF'); sub.levels = 2; sub.render_levels = 2
    tex = bpy.data.textures.new(f'n{seed}', 'CLOUDS'); tex.noise_scale = 1.6
    dsp = o.modifiers.new('dsp', 'DISPLACE'); dsp.texture = tex; dsp.strength = 0.16; dsp.texture_coords = 'GLOBAL'
    o.location = (seed * 0.37, 0, 0)       # noise phase only; recentred before render
    o.data.materials.append(fish_material(seed, sx, sy))
    for p in o.data.polygons: p.use_smooth = True
    return o

def citrus_wheel(seed, radius=2.7, depth=0.5):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=96, radius1=radius, radius2=radius, depth=depth)
    o = mesh_obj(f'citrus-{seed}', bm)
    flesh, rind = citrus_materials(seed, radius)
    o.data.materials.append(flesh); o.data.materials.append(rind)
    for p in o.data.polygons:
        p.material_index = 0 if abs(p.normal.z) > 0.9 else 1
        p.use_smooth = abs(p.normal.z) < 0.9
    bev = o.modifiers.new('bev', 'BEVEL'); bev.width = 0.06; bev.segments = 3; bev.limit_method = 'ANGLE'
    return o

def leaf(seed, sx=3.6, sy=5.0):
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=64, y_segments=64, size=0.5)
    for v in bm.verts:
        u, w = v.co.x * 2, v.co.y * 2          # -1..1 across / along
        v.co = Vector((u * sx / 2, w * sy / 2, 0.42 * abs(u) ** 1.2 - 0.55 * w * w + 0.18 * w))
    o = mesh_obj(f'leaf-{seed}', bm)
    o.data.materials.append(leaf_material(seed, sx, sy))
    for p in o.data.polygons: p.use_smooth = True
    sol = o.modifiers.new('sol', 'SOLIDIFY'); sol.thickness = 0.05
    return o

def plate(r_inner=8.4, r_outer=12.2):
    prof = [(0.0, 0.10), (r_inner, 0.10), (r_inner + 1.4, 0.85), (r_outer - 0.25, 1.45), (r_outer, 1.5),
            (r_outer + 0.08, 1.38), (r_outer - 0.2, 1.24), (r_inner + 1.25, 0.62), (r_inner - 1.2, 0.0), (0.0, 0.0)]
    bm = bmesh.new(); seg = 160; rings = []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        rings.append([bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for r, z in prof])
    for i in range(seg):
        A, B = rings[i], rings[(i + 1) % seg]
        for k in range(len(prof) - 1):
            try: bm.faces.new((A[k], B[k], B[k + 1], A[k + 1]))
            except ValueError: pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = mesh_obj('plate', bm)
    sub = o.modifiers.new('sub', 'SUBSURF'); sub.levels = 1; sub.render_levels = 2
    o.data.materials.append(plate_material())
    for p in o.data.polygons: p.use_smooth = True
    return o

# ---------------------------------------------------------------- pieces of the dish
PIECES = [
    # id, builder, rotation about Z (deg), ingredient
    ('fish-a', lambda: fish_slice(11, 5.8, 2.6, 0.95), -8, 'fish'),
    ('fish-b', lambda: fish_slice(12, 5.4, 2.4, 0.90), 6, 'fish'),
    ('fish-c', lambda: fish_slice(13, 5.0, 2.3, 0.86), -14, 'fish'),
    ('citrus-a', lambda: citrus_wheel(21, 2.7), 0, 'citrus'),
    ('citrus-b', lambda: citrus_wheel(22, 2.3), 0, 'citrus'),
    ('leaf-a', lambda: leaf(31, 3.6, 5.0), 24, 'leaf'),
    ('leaf-b', lambda: leaf(32, 3.0, 4.2), -32, 'leaf'),
]

catcher = None
def shadow_catcher(size):
    global catcher
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=size)
    catcher = mesh_obj('catcher', bm); catcher.is_shadow_catcher = True

objects = {}
for pid, build, rot, ing in PIECES:
    o = build(); o.rotation_euler = (0, 0, math.radians(rot)); objects[pid] = (o, ing)
plate_obj = plate(); objects['plate'] = (plate_obj, 'plate')
shadow_catcher(40)

def bounds_world(o):
    dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg)
    pts = [ev.matrix_world @ Vector(c) for c in ev.bound_box]
    return pts

manifest = {'set': SET, 'ppu': PPU, 'elevation': ELEV, 'pieces': {}}
mpath = os.path.join(OUT, SET, 'render-manifest.json')
if ONLY and os.path.exists(mpath):
    with open(mpath) as f: manifest['pieces'] = json.load(f)['pieces']
for name, (o, ing) in objects.items():
    if ONLY and name not in ONLY: continue
    for other, (oo, _) in objects.items(): oo.hide_render = other != name
    catcher.hide_render = name != 'plate'
    scene.view_settings.exposure = 1.05 if name == 'plate' else 0.0
    # recentre: object bbox centre at the world origin, resting on z=0 for the plate
    bpy.context.view_layer.update()
    pts = bounds_world(o)
    cx = sum(p.x for p in pts) / 8; cy = sum(p.y for p in pts) / 8; zmin = min(p.z for p in pts)
    o.location.x -= cx; o.location.y -= cy
    if name == 'plate': o.location.z -= zmin; catcher.location.z = 0
    else: o.location.z -= (zmin + max(p.z for p in pts)) / 2
    bpy.context.view_layer.update()
    pts = bounds_world(o)
    extent = max(max(abs(p.x) for p in pts), max(abs(p.y) for p in pts), max(abs(p.z) for p in pts)) * 2 + 1.2
    cam_data.ortho_scale = extent
    scene.render.resolution_x = scene.render.resolution_y = int(round(extent * PPU))
    scene.render.filepath = os.path.join(OUT, SET, f'{name}.png')
    bpy.ops.render.render(write_still=True)
    manifest['pieces'][name] = {'ingredient': ing, 'frameUnits': extent, 'framePx': scene.render.resolution_x}
    print('rendered', name, extent)

with open(mpath, 'w') as f:
    json.dump(manifest, f, indent=2)
print('DONE', OUT)
