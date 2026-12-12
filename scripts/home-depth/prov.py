"""Escribe assets/home-depth/PROVENANCE.json a partir de los trabajos de Nano Banana 3 y del montaje híbrido.
uso (desde la carpeta de trabajo): python prov.py <ruta a assets/home-depth>"""
import json, hashlib, os, sys
A = sys.argv[1]
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
refs = dict(l.split(' ref ') for l in open('refs.txt').read().strip().splitlines())
SRC = {
    'origen': ('https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104220_5e88ce28-a269-420c-ac0f-fbaf6f0c7573.png', 'class4-config.js · media.origin'),
    'chef': ('https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104220_7aca7ce4-b18c-49b5-a54c-c64cae3aefbc.png', 'class4-config.js · media.chef'),
}
ROLE = {'lejos': 'fondo', 'medio': 'medio', 'primer': 'primer'}
METHOD = ('Montaje híbrido (scripts/home-depth/hybrid.py, el mismo de la Visita inmersiva, corte M): Nano Banana 3 da el mate '
          'de cada plano (alfa nativo) y el relleno de lo oculto (plano lejano); los píxeles visibles salen de la foto de '
          'origen, así la sección quieta reproduce esa foto. Exportado a 1288×1600 WebP (4:5, como la foto).')
items, credits = [], 0
for scene, (url, used) in SRC.items():
    exp = json.load(open(f'export-{scene}.json'))
    for k in ('lejos', 'medio', 'primer'):
        g = json.load(open(f'{scene}-{k}.json', encoding='utf-8')); g = g[0] if isinstance(g, list) else g
        role = ROLE[k]; p = g['params']; dst = f'{A}/{scene}-{role}.webp'
        it = {
            'file': f'assets/home-depth/{scene}-{role}.webp', 'demo': True, 'brand': 'LÚMINA', 'section': scene, 'layer': role,
            'model': 'nano_banana_3 (Higgsfield · Nano Banana 3)', 'job': g['id'],
            'aspect': p.get('aspect_ratio'), 'resolution': f"{p.get('resolution')} ({p.get('width')}×{p.get('height')})",
            'background': p.get('background'),
            'reference': {'role': 'image_references', 'upload': refs[scene], 'source': url, 'usedIn': used},
            'prompt': p.get('prompt'), 'sourceUrl': g.get('result_url'),
            'sha256Png': sha(f'{scene}-{k}-nb3.png' if os.path.exists(f'{scene}-{k}-nb3.png') else f'{scene}-{k}.png'),
            'sha256Webp': sha(dst), 'bytesWebp': os.path.getsize(dst), 'webp': '1288×1600', 'credits': 0.75, 'method': METHOD,
        }
        if scene == 'origen' and role == 'medio':
            it['method'] += (' Origen: el contorno de la bandeja se completa con la diferencia entre la foto y la mesa vacía '
                             '(umbral 18/255, HD_OBJMASK=18), porque el contorno que redibuja Nano Banana 3 no coincide al píxel.')
        if role == 'fondo': it['restVsSource'] = exp['rest']
        items.append(it); credits += 0.75
doc = {
    'about': 'Capas de profundidad de la home (Origen y Chef). Imágenes DEMO generadas con IA; no son fotografías del restaurante.',
    'approvedBy': 'usuario, 12/12/2026 · opción A (máx. 6,75 créditos)',
    'creditsTotal': credits, 'atmosphere': 'Atmósfera reutiliza assets/immersive-visit/terraza*.webp (ya registradas en su PROVENANCE.json, 0 créditos).',
    'items': items,
}
json.dump(doc, open(f'{A}/PROVENANCE.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('items', len(items), 'credits', credits)
