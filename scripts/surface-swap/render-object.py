"""CLASS 29 — CAMBIO DE SUPERFICIE · render del objeto (Blender, headless)

Renderiza UNA VEZ el envase con la banda de etiqueta en blanco: la luz, el brillo y la
silueta salen de aquí; la etiqueta la pone el navegador muestreando el cilindro.
Cámara ORTOGRÁFICA a propósito: con ella la proyección es exacta y el motor puede
calcular, para cada píxel, qué ángulo y qué altura del cilindro está viendo.

    blender -b -P scripts/surface-swap/render-object.py -- <kind> <out_dir>
    kind: tub (tarrina de helado) · tin (lata de conserva)

Escribe <out_dir>/object.png (RGBA) y <out_dir>/object.json (geometría para el motor).
"""
import bpy, sys, json, math, os
argv = sys.argv[sys.argv.index('--') + 1:]
KIND, OUT = argv[0], argv[1]
os.makedirs(OUT, exist_ok=True)

SPEC = {
    # radio, alto del cuerpo, banda [h0,h1], tapa (alto, sobrerradio, color), base, cuerpo
    'tub': dict(r=1.0, body=1.22, band=(0.10, 1.12), lid_h=0.16, lid_over=0.045, lid=(0.93, 0.91, 0.87),
                lid_metal=0.0, lid_rough=0.32, base_h=0.0, el=12, W=880, H=960, S=2.55),
    'tin': dict(r=1.0, body=0.92, band=(0.13, 0.80), lid_h=0.07, lid_over=0.02, lid=(0.78, 0.78, 0.80),
                lid_metal=1.0, lid_rough=0.22, base_h=0.07, el=12, W=880, H=960, S=2.55),
}[KIND]

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.samples = 160
sc.cycles.use_denoising = True
sc.render.film_transparent = True
sc.render.resolution_x, sc.render.resolution_y = SPEC['W'], SPEC['H']
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'Standard'
sc.view_settings.look = 'None'

def mat(name, color, rough, metal=0.0, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if coat: b.inputs['Coat Weight'].default_value = coat
    return m

r = SPEC['r']
# cuerpo: cilindro recto (el motor asume un cilindro recto; nada de conicidad)
bpy.ops.mesh.primitive_cylinder_add(vertices=256, radius=r, depth=SPEC['body'], location=(0, 0, SPEC['body'] / 2))
body = bpy.context.object; body.data.materials.append(mat('label-white', (0.86, 0.86, 0.86), 0.42, coat=0.25))
bpy.ops.object.shade_smooth()
# tapa
lz = SPEC['body'] + SPEC['lid_h'] / 2
bpy.ops.mesh.primitive_cylinder_add(vertices=256, radius=r + SPEC['lid_over'], depth=SPEC['lid_h'], location=(0, 0, lz))
lid = bpy.context.object
bev = lid.modifiers.new('b', 'BEVEL'); bev.width = SPEC['lid_h'] * .35; bev.segments = 6
lid.data.materials.append(mat('lid', SPEC['lid'], SPEC['lid_rough'], SPEC['lid_metal']))
bpy.ops.object.shade_smooth()
if SPEC['base_h']:
    bpy.ops.mesh.primitive_cylinder_add(vertices=256, radius=r + SPEC['lid_over'], depth=SPEC['base_h'], location=(0, 0, SPEC['base_h'] / 2 - 0.001))
    base = bpy.context.object
    bb = base.modifiers.new('b', 'BEVEL'); bb.width = SPEC['base_h'] * .35; bb.segments = 6
    base.data.materials.append(mat('base', SPEC['lid'], SPEC['lid_rough'], SPEC['lid_metal']))
    bpy.ops.object.shade_smooth()

# luz de estudio: llave a la izquierda, recorte a la derecha, mundo suave
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.55, 0.55, 0.56, 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.30
def area(loc, energy, size, rot):
    bpy.ops.object.light_add(type='AREA', location=loc, rotation=rot)
    l = bpy.context.object; l.data.energy = energy; l.data.size = size
# a media altura y en horizontal: la banda queda pareja de arriba abajo y el volumen
# lo da el giro del cilindro (luz a la izquierda, caída a la derecha)
area((-3.0, -3.0, 0.75), 120, 3.2, (math.radians(90), 0, math.radians(-45)))
area((3.2, -1.6, 0.75), 40, 1.4, (math.radians(90), 0, math.radians(63.4)))
area((0, -0.5, 4.0), 25, 3.0, (0, 0, 0))

# cámara ortográfica, elevación el, mirando al centro del objeto
el = math.radians(SPEC['el'])
total = SPEC['body'] + SPEC['lid_h']
zc = total / 2
D = 12
bpy.ops.object.camera_add(location=(0, -D * math.cos(el), zc + D * math.sin(el)))
cam = bpy.context.object; sc.camera = cam
cam.rotation_euler = (math.pi / 2 - el, 0, 0)
cam.data.type = 'ORTHO'; cam.data.ortho_scale = SPEC['S']

sc.render.filepath = os.path.join(OUT, 'object.png')
bpy.ops.render.render(write_still=True)

# geometría para el motor (píxeles de la imagen renderizada)
k = max(SPEC['W'], SPEC['H']) / SPEC['S']
geo = dict(kind=KIND, width=SPEC['W'], height=SPEC['H'], pxPerUnit=k, elevationDeg=SPEC['el'],
           center=[SPEC['W'] / 2, SPEC['H'] / 2], centerHeight=zc, radius=r, band=list(SPEC['band']),
           labelAspect=round(2 * math.pi * r / (SPEC['band'][1] - SPEC['band'][0]), 4))
json.dump(geo, open(os.path.join(OUT, 'object.json'), 'w'), indent=2)
print('OK', json.dumps(geo))
