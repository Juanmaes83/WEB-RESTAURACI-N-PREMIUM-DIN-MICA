#!/usr/bin/env python3
"""Class 53 · escribe assets/kebab/PROVENANCE.json a partir de registro.json y de los trabajos de generación."""
import json
from pathlib import Path
OUT = Path('assets/kebab')
reg = json.loads((OUT / 'registro.json').read_text())
CUT = 'Everything else fully transparent. Photorealistic, clean anti-aliased edges, no text.'
JOBS = {
  'asador': ('a8a72cd0-8d93-472a-870d-ea806feef887', 'opaque', None, 'Kebab shop vertical rotisserie grill at night, front view: stainless-steel vertical grill, glowing infrared burners, vertical skewer in the exact centre with NO meat, drip tray, dark tiled wall.'),
  'textura': ('2ac550bd-bbbc-4a9d-bfe5-4b497bdd9636', 'opaque', None, 'Flat orthographic close-up texture of the surface of a roasted doner meat cone, edge to edge, even light, horizontally seamless (made continuous in build-assets.py).'),
  'laminas': ('2af95169-f4db-4e6a-97d6-9c7f44ccb587', 'transparent', None, 'Small loose pile of freshly shaved thin doner meat slices, 35-degree elevation. ' + CUT),
  'cuchillo': ('298610ff-a986-4620-86fc-86b1c82df568', 'transparent', None, 'Long doner carving knife, vertical, blade down, no hand. ' + CUT),
  'encimera': ('6c737272-2859-49b9-b816-0f11fc4f5e7d', 'opaque', None, 'Empty stainless-steel kebab prep counter, 35-degree elevation, salad trays and sauces out of focus behind.'),
  'pita-abierta': ('6c90bdb8-2cc7-4fcc-a18f-a6badf6f122b', 'transparent', None, 'Turkish pide pita opened like a pocket, empty, 35-degree elevation. ' + CUT),
  'durum-abierto': ('f9a3ba18-aa1d-4ace-8498-4c6cbe4d83b6', 'transparent', None, 'Round lavash durum flatbread laid flat and empty, 35-degree elevation. ' + CUT),
  'lechuga': ('f7065eca-fad2-4a1b-98c2-0fd03c1e97e3', 'transparent', None, 'Small pile of shredded iceberg lettuce. ' + CUT),
  'tomate': ('3ccb3736-f8c9-4ced-912d-2429bac5ad4d', 'transparent', None, 'Small pile of diced tomato. ' + CUT),
  'cebolla': ('4c918bf8-3584-4826-acfd-c6036337bb42', 'transparent', None, 'Small pile of thin red onion rings. ' + CUT),
  'lombarda': ('88788ede-cf8a-4cc9-9e71-b368b91e9f43', 'transparent', None, 'Small pile of shredded red cabbage. ' + CUT),
  'pita-cerrada': ('8f4b38df-2a66-475f-a196-2a48507cde77', 'transparent', '6c90bdb8-2cc7-4fcc-a18f-a6badf6f122b', 'Edit the reference: the same pita, filled with doner meat, salad and white and red sauces. Keep exactly the same bread, position, size, perspective and framing. ' + CUT),
  'durum-cerrado': ('b95fb1d3-6f4c-403a-87ae-33a7b572af18', 'transparent', None, 'Doner durum wrap rolled tight and cut in half diagonally, cross-section visible. ' + CUT),
}
items = []
for name, (job, bg, ref, prompt) in JOBS.items():
    r = reg.get(name, {})
    item = {'file': f'assets/kebab/{name}.webp', 'demo': True, 'model': 'nano_banana_3 (Higgsfield «Nano Banana 3»)', 'job': job,
            'background': bg, 'resolution': '2k', 'reference': ref, 'prompt': prompt, 'credits': 0.75}
    for k in ('sha256Png', 'anchor', 'size'):
        if r.get(k): item[k] = r[k]
    if r.get('bytes'): item['bytesWebp'] = r['bytes']
    items.append(item)
doc = {
  'module': 'modules.doner (Class 53 · Del asador al rollo)',
  'status': 'DEMO — imágenes generadas, no son fotos del restaurante',
  'generated': '2026-12-14',
  'method': 'Planos según la skill nano-banana-parallax (demolab): fondos opacos 16:9 (asador VACÍO: el cono de carne se dibuja en CSS con la textura), recortes RGBA limpiados de motas y la pita cerrada generada con la abierta como referencia. Preparación: scripts/kebab/build-assets.py.',
  'registration': {'pita': reg.get('pita', {}).get('iou'), 'durum': reg.get('durum', {}).get('iou'),
                   'note': 'La pita cerrada está registrada con la abierta (IoU de siluetas ≈ 1): se funden en sitio. El dürüm cerrado es otra composición (enrollado y cortado): el cierre es un fundido.'},
  'totalCredits': round(0.75 * len(items), 2),
  'items': items,
}
(OUT / 'PROVENANCE.json').write_text(json.dumps(doc, indent=2, ensure_ascii=False) + '\n')
print(len(items), doc['totalCredits'])
