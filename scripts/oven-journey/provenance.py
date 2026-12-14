#!/usr/bin/env python3
"""Class 52 · escribe assets/oven-journey/PROVENANCE.json a partir de registro.json y de los trabajos de generación."""
import json
from pathlib import Path
OUT = Path('assets/oven-journey')
reg = json.loads((OUT / 'registro.json').read_text())
KEEP = 'Keep exactly the same position, size, shape, perspective and framing as the reference so it lines up pixel for pixel.'
JOBS = {
  'mesa': ('bca556db-f276-4c5d-854d-a2f959df175a', 'opaque', None, 'Empty rustic bakery workbench, dark walnut dusted with flour, 35-degree elevation, empty centre, warm side light, dark stone wall out of focus.'),
  'boca': ('53ba8759-2d1d-4427-8842-13ed9ac0838d', 'opaque', None, 'Front view of a wood-fired brick oven mouth glowing with embers, empty stone landing in front.'),
  'interior': ('41f2ff63-b5cf-4971-986c-3ac655d0b037', 'opaque', None, 'Inside a wood-fired oven, hot stone floor at 35 degrees, flames at the back left, empty centre, heat haze.'),
  'pizza-ingredientes': ('601b57a8-1857-4372-b797-f3e67536ee1b', 'opaque', None, 'Pizza ingredients on the same walnut workbench: dough ball, tomato, mozzarella, basil, oil, salt.'),
  'pan-ingredientes': ('d2f9d291-fb55-41d8-95e6-80f56a728bb1', 'opaque', None, 'Bread ingredients on the walnut workbench: flour well, sourdough starter, water, salt, wheat ears.'),
  'croissant-ingredientes': ('2e7669bf-2fa1-42d1-a76a-456af5098800', 'opaque', None, 'Croissant ingredients: laminated dough, rolling pin, butter, sugar, eggs, brush.'),
  'lasana-ingredientes': ('4dd3f6a7-9c44-4f0f-8137-2f6d3c324c4d', 'opaque', None, 'Lasagna ingredients: pasta sheets, ragu, bechamel, Parmigiano, basil.'),
  'pizza-crudo': ('80f7bd2b-5fc5-439b-ad60-0a275a8d0305', 'transparent', None, 'Raw Neapolitan pizza Margherita ready for the oven, 35-degree elevation, centred, alpha.'),
  'pan-crudo': ('67b7093e-3e9b-49d5-8633-1bf7d6d83a9e', 'transparent', None, 'Raw scored sourdough boule ready for the oven, alpha.'),
  'croissant-crudo': ('fc4d1fb8-ac1d-455f-a036-483e9939bfe9', 'transparent', None, 'Six raw croissants on a dark steel tray, alpha.'),
  'lasana-crudo': ('d585d939-0c8e-488a-9909-2e541d567f48', 'transparent', None, 'Unbaked lasagna in a white ceramic dish, alpha.'),
  'pizza-horneado': ('1bac048e-32dd-467e-85d9-4b02455c7e27', 'transparent', '80f7bd2b-5fc5-439b-ad60-0a275a8d0305', 'Edit: the same pizza freshly baked (leopard-charred rim, melted mozzarella). ' + KEEP),
  'pan-horneado': ('108ce504-63ec-476d-a332-236eadc73b7e', 'transparent', '67b7093e-3e9b-49d5-8633-1bf7d6d83a9e', 'Edit: the same loaf fully baked, crackly caramelised crust, open ears. ' + KEEP),
  'croissant-horneado': ('ecb003ad-de53-46c8-8c0e-6417c228cb0c', 'transparent', 'fc4d1fb8-ac1d-455f-a036-483e9939bfe9', 'Edit: the same croissants fully baked, glossy golden layers. ' + KEEP),
  'lasana-horneado': ('f280117a-78b2-400e-b064-c51f8e257303', 'transparent', 'd585d939-0c8e-488a-9909-2e541d567f48', 'Edit: the same lasagna freshly baked, gratinated golden top. ' + KEEP),
}
items = []
for name, (job, bg, ref, prompt) in JOBS.items():
    base, _, kind = name.rpartition('-')
    r = reg.get(name) or reg.get(base, {}).get(kind, {})
    item = {'file': f'assets/oven-journey/{name}.webp', 'demo': True, 'model': 'nano_banana_3 (Higgsfield «Nano Banana 3»)', 'job': job,
            'background': bg, 'resolution': '2k', 'reference': ref, 'prompt': prompt, 'credits': 0.75}
    if r.get('sha256Png'): item['sha256Png'] = r['sha256Png']
    if r.get('bytes'): item['bytesWebp'] = r['bytes']
    if kind in ('crudo', 'horneado') and base in reg:
        item['anchor'] = reg[base]['anchor']; item['iouCrudoHorneado'] = reg[base]['iou']
    items.append(item)
doc = {
  'module': 'modules.ovenJourney (Class 52 · Del obrador al horno)',
  'status': 'DEMO — imágenes generadas, no son fotos del restaurante',
  'generated': '2026-12-14',
  'method': 'Planos según la skill nano-banana-parallax (demolab): fondos opacos 16:9 y producto en recorte RGBA; el horneado se genera con el crudo como referencia para quedar registrado (IoU de siluetas ≥ 0,99). Preparación: scripts/oven-journey/build-assets.py.',
  'totalCredits': round(0.75 * len(items), 2),
  'items': items,
}
(OUT / 'PROVENANCE.json').write_text(json.dumps(doc, indent=2, ensure_ascii=False) + '\n')
print(len(items), doc['totalCredits'])
