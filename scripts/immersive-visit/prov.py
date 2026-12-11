import json, shutil, hashlib, os
WT = '../wt-visita'
A = f'{WT}/assets/immersive-visit'
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
refs = dict(l.split(' ref ') for l in open('refs.txt').read().strip().splitlines())
SCENES = [  # escena NB3, prefijo de fichero, marca, foto de origen, plano añadido
    ('fachada', 'fachada', 'LÚMINA', 'fachada.webp', ('primer',)),
    ('sala', 'sala', 'LÚMINA', 'sala.webp', ()),
    ('terraza', 'terraza-nb3', 'LÚMINA', 'terraza.webp', ()),
    ('marea-barra', 'marea-barra', 'MAREA', 'marea-barra.webp', ()),
    ('marea-cocina', 'marea-cocina', 'MAREA', 'marea-cocina.webp', ()),
    ('marea-terraza', 'marea-terraza', 'MAREA', 'marea-terraza.webp', ()),
]
ROLE = {'lejos': 'fondo', 'medio': 'medio', 'primer': 'primer'}
METHOD = ('Montaje híbrido (corte M): Nano Banana 3 da el mate de cada plano (alfa nativo, background transparent) '
          'y el relleno de lo oculto (plano lejano, background opaque); los píxeles visibles salen de la foto de origen, '
          'así la escena quieta reproduce esa foto. Margen del relleno 5 px + fundido 3 px; restos que el mate no recoge '
          '(diferencia > 30/255 a menos de 36 px de un objeto) pasan al plano más cercano con los píxeles de la foto. '
          'Limpieza de alfa como clean-rgba de la skill nano-banana-parallax. Exportado a 1920×1072 WebP.')
items, credits = [], 0
for scene, prefix, brand, src, added in SCENES:
    exp = json.load(open(f'export-{scene}.json'))
    for k in ('lejos', 'medio', 'primer'):
        g = json.load(open(f'{scene}-{k}.json', encoding='utf-8')); g = g[0] if isinstance(g, list) else g
        role = ROLE[k]; srcf = exp[role]['file']; dst = f'{A}/{prefix}-{role}.webp'
        shutil.copyfile(srcf, dst)
        p = g['params']
        it = {
            'file': f'assets/immersive-visit/{prefix}-{role}.webp', 'demo': True, 'brand': brand, 'layer': role,
            'model': 'nano_banana_3 (Higgsfield · Nano Banana 3)', 'job': g['id'],
            'aspect': p.get('aspect_ratio'), 'resolution': f"{p.get('resolution')} ({p.get('width')}×{p.get('height')})",
            'background': p.get('background'),
            'reference': {'role': 'image_references', 'upload': refs[scene], 'file': f'assets/immersive-visit/{src}'},
            'prompt': p.get('prompt'), 'sourceUrl': g.get('result_url'),
            'sha256Png': sha(f'{scene}-{k}.png'), 'sha256Webp': sha(dst), 'bytesWebp': os.path.getsize(dst),
            'webp': '1920×1072', 'credits': 0.75,
            'method': METHOD if role not in added else 'Plano AÑADIDO (no está en la foto de origen): color y alfa de Nano Banana 3; mismo exportado y limpieza.',
        }
        if role == 'fondo': it['restVsSource'] = exp['rest']
        items.append(it); credits += 0.75
discarded = [
    {'job': '7045ab92-eb13-466d-9500-24f08912ca7e', 'model': 'nano_banana_3', 'credits': 0.75, 'why': 'sala: primer plano lejano (sólo quitaba el primer término); sustituido por uno que quita también el medio'},
    {'job': json.load(open('sala-medio-v1.json'))[0]['id'] if isinstance(json.load(open('sala-medio-v1.json')), list) else json.load(open('sala-medio-v1.json'))['id'], 'model': 'nano_banana_3', 'credits': 0.75, 'why': 'sala, medio v1: le faltaban la mesa central y la maceta'},
    {'job': json.load(open('sala-medio-v2.json'))[0]['id'] if isinstance(json.load(open('sala-medio-v2.json')), list) else json.load(open('sala-medio-v2.json'))['id'], 'model': 'nano_banana_3', 'credits': 0.75, 'why': 'sala, medio v2: le faltaba la pareja junto al pilar, que el fondo también quitaba (corte visible al moverse)'},
]
discarded.append({'job': (lambda g: g[0] if isinstance(g, list) else g)(json.load(open('marea-barra-lejos-v1.json')))['id'], 'model': 'nano_banana_3', 'credits': 0.75,
    'why': 'barra, plano lejano v1: quitaba también la contrabarra (grifos, copas, cafetera), que quedaba repartida entre planos y se rasgaba al moverse'})
credits += 3.0
json.dump({'items': items, 'discarded': discarded, 'credits': credits}, open('prov-new.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(items), 'planos ·', credits, 'créditos')
