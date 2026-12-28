# Presets DEMO por negocio a partir de la biblioteca de imágenes (Nano Banana 2).
#
# uso:  python -I scripts/build-demo-presets.py
# lee:  assets/biblioteca/_procedencia/{manifiesto-plan,trabajos,prompts-corregidos-y-descartes}.json,
#       tests/probes-biblioteca/*.json (configuración YA validada de cada motor) y presets/MAREA-CLASS06.json (estructura base)
# crea: presets/demo/DEMO-*.json, assets/biblioteca/catalogo.json y assets/biblioteca/<familia>/PROVENANCE.md
#
# Cada preset monta los platos de su negocio y enciende SÓLO los motores en los que esas fotos se validaron
# (1440 y 390 px, sin errores). Textos neutros y marcados DEMO: no hay nombres, direcciones ni precios reales.
import json, os, copy, hashlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
load = lambda p: json.load(open(P(p), encoding='utf-8'))

man = load('assets/biblioteca/_procedencia/manifiesto-plan.json')
jobs = load('assets/biblioteca/_procedencia/trabajos.json')
corr = load('assets/biblioteca/_procedencia/prompts-corregidos-y-descartes.json')
base = load('presets/MAREA-CLASS06.json')
probe = lambda n: load(f'tests/probes-biblioteca/{n}.json')
ITEM = {i['id']: i for i in man}

def img(i):
    j = jobs.get(i) or {}
    f = j.get('file') or f"assets/biblioteca/{ITEM[i]['family']}/{i}.webp"
    assert os.path.exists(P(f)), f
    return f

def fam(*names): return [i['id'] for i in man if i['family'] in names and i['id'] in jobs]

def dish(i, price):
    it = ITEM[i]
    return {"id": i, "name": it['es'], "meta": "DEMO", "short": it['es'] + '.', "price": price, "image": img(i),
            "ingredients": "", "origin": "DEMO", "technique": "", "pairing": "", "note": "Imagen generada (DEMO).", "allergens": "", "enabled": True}

# ---------------------------------------------------------------- textos neutros (ES / EN)
def texts(es_name, en_name, es_line, en_line, accent):
    def lang(name, line, L):
        es = L == 'es'
        return {
            "hero": {"kicker": "DEMO · " + ("biblioteca de imágenes" if es else "image library"), "line1": name, "line2": line,
                     "body": ("Fotos DEMO generadas para enseñar los motores. Sustitúyelas por las del restaurante desde el Studio."
                              if es else "DEMO photos generated to show the engines. Replace them with the restaurant's own from the Studio."),
                     "cta": "Ver la carta" if es else "See the menu", "stamp": "DEMO · DEMO ·", "scroll": "DESLIZA" if es else "SCROLL"},
            "philosophy": {"index": "01 / " + ("Idea" if es else "Idea"), "title": line,
                           "body1": ("Plantilla de demostración: la estructura, los textos y las fotos son de ejemplo." if es
                                     else "Demonstration template: structure, copy and photos are examples."),
                           "body2": ("Cambia nombre, carta y precios en el Studio antes de publicar." if es
                                     else "Change name, menu and prices in the Studio before publishing.")},
            "orbital": {"index": "02 / " + ("Carta" if es else "Menu"), "kicker": "Arrastra · rueda · desliza · flechas" if es else "Drag · wheel · swipe · arrows",
                        "title": ("La carta" if es else "The menu"), "explore": "Descubrir plato" if es else "Discover dish"},
            "origin": {"index": "03 / " + ("Producto" if es else "Produce"), "title": ("Producto de ejemplo" if es else "Example produce"),
                       "body": ("Contenido DEMO." if es else "DEMO content."), "caption": "DEMO"},
            "atmosphere": {"index": "04 / " + ("Sala" if es else "Room"), "title": ("La sala" if es else "The room"), "caption": "DEMO",
                           "body": ("Contenido DEMO." if es else "DEMO content."), "cta": "Reserva tu mesa →" if es else "Book a table →"},
            "chef": {"index": "05 / " + ("Cocina" if es else "Kitchen"), "title": ("La cocina" if es else "The kitchen"),
                     "quote": ("«Texto de ejemplo.»" if es else "“Example text.”"), "badges": ["DEMO", "DEMO", "DEMO"]},
            "visit": {"kicker": "DEMO", "title": ("Ven a vernos." if es else "Come and see us."), "cta": "Reservar mesa" if es else "Book a table",
                      "addressLabel": "Dirección" if es else "Address", "serviceLabel": "Servicio" if es else "Service", "contactLabel": "Contacto" if es else "Contact"},
        }
    return lang(es_name, es_line, 'es'), lang(en_name, en_line, 'en')

def preset(pid, es_name, en_name, es_line, en_line, accent, ids, price, modules):
    c = copy.deepcopy(base['config'])
    c['brand'].update(name=es_name, logoText=es_name.upper(), accent=accent)
    es, en = texts(es_name, en_name, es_line, en_line, accent)
    c['hero'] = copy.deepcopy(es['hero'])
    c['visit'].update(kicker="DEMO", title=es['visit']['title'], address="DEMO", service="DEMO", contact="demo@example.com", bookingUrl="#")
    c['footer'] = {"left": es_name, "center": "Preset DEMO · imágenes Nano Banana 2", "right": "Reusable Restaurant Studio"}
    for L, T in (('es', es), ('en', en)):
        c['i18n'][L].update({k: v for k, v in T.items()})
        c['i18n'][L]['dishes'] = {i: {"name": ITEM[i]['es' if L == 'es' else 'en'], "meta": "DEMO",
                                      "short": ITEM[i]['es' if L == 'es' else 'en'] + '.'} for i in ids}
    c['dishes'] = [dish(i, price(i) if callable(price) else price) for i in ids]
    c['modules'] = modules
    return {"id": pid, "schemaVersion": base.get('schemaVersion', 6), "config": c}

def split(a, b): return {"enabled": True, "a": a, "b": b}
def turn(eyebrow, title, n):
    t = copy.deepcopy(probe('tt-none')['sets']['modules.turntable']); t.update(eyebrow=eyebrow, title=title, fromMenu=n); return t
def box(eyebrow, title, ids, price, size=6, columns=3, lead=''):
    b = copy.deepcopy(probe('box-past')['sets']['modules.composer']); b.update(eyebrow=eyebrow, title=title, lead=lead)
    b['box'].update(size=size, columns=columns, items=[{"id": i, "label": ITEM[i]['es'], "price": price, "image": {"src": img(i)}} for i in ids]); return b

P_ = {}
def add(p): P_[p['id']] = p

sushi = fam('sushi'); asi = fam('asiatico-compartir'); asia = fam('asiatico')
conv = copy.deepcopy(probe('sushi-A')); conv['enabled'] = True
add(preset('demo-sushi', 'Barra de sushi', 'Sushi bar', 'Lo que pasa por la cinta.', 'What passes on the belt.', '#d9b26b',
           sushi + asia, '6 €', {"conveyor": conv, "splitCompare": split(sushi[0], sushi[1])}))
add(preset('demo-asiatico', 'Para compartir DEMO', 'Sharing plates DEMO', 'Una vuelta por la mesa.', 'A spin around the table.', '#c9a26b',
           asi, '7 €', {"turntable": turn('Para compartir · DEMO', 'Una vuelta por la mesa', len(asi))}))

m = copy.deepcopy(probe('meter-plato')['sets'])
pic = fam('picante')
add(preset('demo-picante', 'Casa del picante', 'Spice house', 'Del suave al que despierta.', 'From mild to wake-up.', '#e2552c',
           pic, '12 €', {"meter": m['modules.meter']}))
# el medidor necesita el nivel de cada plato: se conserva el de la sonda validada
for d, src in zip(P_['demo-picante']['config']['dishes'], m['dishes']):
    for k, v in src.items():
        if k not in ('image',): d[k] = v

x = probe('xray')['sets']['modules.xray']
add(preset('demo-rayos-x', 'Por dentro', 'Inside', 'Lo que no se ve también se cocina.', 'What you cannot see is cooked too.', '#c9a26b',
           [i for i in fam('rayos-x') if i.endswith('-fuera')], '12 €', {"xray": x}))

add(preset('demo-pasteleria', 'Obrador DEMO', 'Bakery DEMO', 'Recién salido del obrador.', 'Fresh from the bakery.', '#d9a86b',
           fam('pasteleria') + fam('postres'), '6 €',
           {"composer": box('Pastelería · DEMO', 'Arma tu caja', fam('pasteleria-piezas'), '2,40 €', 6, 3,
                                'Elige seis piezas del obrador hasta llenar la caja. Toca una para ver su ficha.'),
            "turntable": turn('Tartas y postres · DEMO', 'Una vuelta por la vitrina', 8)}))

ch = copy.deepcopy(probe('box-choc')['sets']['modules.composer'])
ch.update(lead='Elige cuatro tabletas para tu caja. Toca una para ver su ficha.')
ch['box']['cellRatio'] = 2  # huecos alargados: las tabletas son apaisadas
add(preset('demo-chocolateria', 'Chocolatería DEMO', 'Chocolate shop DEMO', 'Tu caja de tabletas.', 'Your box of bars.', '#8a5a3c',
           [i for i in fam('chocolateria') if i.endswith('-entera')], '6 €', {"composer": ch}))

hel = fam('heladeria'); con = [i for i in hel if i.startswith('cucurucho')]; cub = [i for i in hel if i.startswith('cubeta')]
# Caja de sabores: las cubetas (vistas desde arriba, apaisadas) van en huecos con forma, no cuadrados
hb = box('Heladería · DEMO', 'Tu tarrina de sabores', cub, '1,80 €', 4, 2,
         'Elige cuatro sabores de la vitrina para tu tarrina. Toca uno para ver su ficha.')
hb['labels'] = {**hb.get('labels', {}), 'total': 'Tu tarrina', 'add': 'Añadir la tarrina al pedido'}
hb['box']['cellRatio'] = 2  # medido: las cubetas son ≈1,9:1; en huecos 3:4 verticales quedaban pequeñas
add(preset('demo-heladeria', 'Heladería DEMO', 'Gelato DEMO', 'Helado del día.', 'Gelato of the day.', '#e9a7b8',
           con + [i for i in hel if i not in con], '4 €', {"turntable": turn('Cucuruchos · DEMO', 'Elige el tuyo', len(con)),
                                                          "composer": hb}))

add(preset('demo-hamburgueseria', 'Hamburguesería DEMO', 'Burger joint DEMO', 'A la plancha, con todo.', 'Off the grill, with everything.', '#e0a23a',
           fam('hamburgueseria'), '13 €', {"turntable": turn('Burgers · DEMO', 'Una vuelta por la plancha', 5)}))

cel = probe('cellar')['sets']['modules.cellar']; vin = fam('bebidas-vinos', 'bebidas-champagne')
add(preset('demo-bodega', 'Bodega DEMO', 'Wine bar DEMO', 'Saca una botella.', 'Pull a bottle.', '#a3262a',
           vin, '6 €', {"cellar": cel, "turntable": turn('Por copas · DEMO', 'Vinos y burbujas', len(vin))}))

coc = fam('bebidas-cocteles', 'bebidas-copas'); cer = fam('bebidas-cervezas')
add(preset('demo-cocteleria', 'Coctelería DEMO', 'Cocktail bar DEMO', 'La barra, de noche.', 'The bar, at night.', '#c46a3a',
           coc + cer, '10 €', {"turntable": turn('Cócteles · DEMO', 'Una vuelta por la barra', 8)}))

def plated(pid, es_n, en_n, es_l, en_l, acc, ids, price, a, b, eyebrow):
    add(preset(pid, es_n, en_n, es_l, en_l, acc, ids, price, {"splitCompare": split(a, b)}))

br = fam('brunch'); plated('demo-brunch', 'Brunch DEMO', 'Brunch DEMO', 'Desayunos sin prisa.', 'Unhurried breakfasts.', '#e8c06a', br, '9 €', 'tostada-aguacate', 'huevos-benedict', 'Brunch')
mx = fam('mexicano'); plated('demo-mexicano', 'Taquería DEMO', 'Taqueria DEMO', 'Tacos, salsas y maíz.', 'Tacos, salsas and corn.', '#2f9e8f', mx, '11 €', 'tacos-cochinita', 'tacos-pescado', 'Mexicano')

tap = fam('tapas'); nr = ['montaditos', 'jamon-iberico', 'boquerones-vinagre', 'pan-tomate', 'queso-manchego', 'pulpo-gallega']
add(preset('demo-tapas', 'Taberna DEMO', 'Tapas bar DEMO', 'Para picar y compartir.', 'To nibble and share.', '#b5532c',
           tap, '7 €', {"splitCompare": split('croquetas-jamon', 'tortilla-patatas'), "composer": box('Tapas · DEMO', 'Arma tu tabla', nr, '4 €', 6, 3,
                                                                    'Elige seis tapas para la tabla. Toca una para ver su ficha.')}))

med = fam('ensaladas', 'pescados', 'carnes')
plated('demo-brasa', 'Asador DEMO', 'Grill house DEMO', 'Brasa, mar y huerta.', 'Fire, sea and garden.', '#c9773a', med, '19 €', 'lubina-brasa', 'chuleton-brasa', 'Asador')
intl = fam('internacional'); plated('demo-internacional', 'Cocina del mundo DEMO', 'World kitchen DEMO', 'Una vuelta al mundo en la carta.', 'Around the world on the menu.', '#4f7a5a', intl, '14 €', 'pad-thai', 'curry-verde', 'Internacional')
ar = fam('arabe-turca'); plated('demo-arabe-turca', 'Mezze DEMO', 'Mezze DEMO', 'De Estambul a Marrakech.', 'From Istanbul to Marrakech.', '#2f8f9e', ar, '12 €', 'hummus', 'falafel', 'Árabe y turca')

# ---------------------------------------------------------------- escritura
os.makedirs(P('presets', 'demo'), exist_ok=True)
for pid, p in P_.items():
    p['config']['modules'] = {k: v for k, v in p['config']['modules'].items() if v}
    json.dump(p, open(P('presets', 'demo', pid.upper() + '.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)

cat = {"generado": "scripts/build-demo-presets.py", "modelo": "Nano Banana 2 (nano_banana_flash), Higgsfield · y las imágenes de los motores del proyecto (familias motor-*)", "demo": True, "familias": {}}
for it in man:
    if it['id'] not in jobs: continue
    j = jobs[it['id']]; f = it['family']
    cat['familias'].setdefault(f, []).append({"id": it['id'], "es": it['es'], "en": it['en'], "file": j.get('file'), "sha256": j.get('sha256'),
                                              "job": j.get('job'), "motor": it.get('tags', {}).get('engine')})
    sp = j.get('sinPlato')  # versión recortada sin plato (Medidor, Rayos X): también va a la biblioteca
    if sp: cat['familias'][f].append({"id": it['id'] + '-sin-plato', "es": it['es'] + ' (sin plato)', "en": it['en'] + ' (no plate)', "file": sp['file'],
                                      "sha256": sp['sha256'], "job": j.get('job'), "motor": it.get('tags', {}).get('engine'), "de": it['id']})
# ---------------------------------------------------------------- imágenes de los motores (14/12/2026)
# La biblioteca también ofrece TODAS las imágenes que usan los motores del proyecto (pizzas, horno, kebab,
# media órbita, sala inmersiva...), una familia por motor: «motor-<carpeta>». Quedan fuera sólo las piezas
# técnicas que no sirven solas: capas de profundidad (-fondo/-medio/-primer/-huecos/-mueble/-sujeto),
# decorados sueltos (-decor-), fuentes y auditorías, previsualizaciones (_preview) y capturas de pantalla.
import re
SKIP_DIR = re.compile(r'/(sources?|_procedencia|audit)/', re.I)
SKIP_FILE = re.compile(r'(^_preview|-(fondo|medio|primer|huecos|mueble|sujeto)\.|-decor-|^captura de pantalla)', re.I)
IMG = ('.webp', '.png', '.jpg', '.jpeg', '.avif')
def pretty(s):
    s = re.sub(r'\.(webp|png|jpe?g|avif)$', '', s, flags=re.I)
    s = re.sub(r'\.(webp|png|jpe?g|avif)$', '', s, flags=re.I)
    s = re.sub(r'[-_]+', ' ', s).strip()
    return s[:1].upper() + s[1:].lower() if s.isupper() else s[:1].upper() + s[1:]
def slug(s): return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
for top in sorted(os.listdir(P('assets'))):
    base = P('assets', top)
    if top == 'biblioteca' or not os.path.isdir(base): continue
    found = []
    for root, dirs, files in os.walk(base):
        dirs.sort()
        rel_root = os.path.relpath(root, ROOT).replace(os.sep, '/')
        if SKIP_DIR.search(rel_root + '/'): continue
        for fn in sorted(files):
            if not fn.lower().endswith(IMG) or SKIP_FILE.search(fn): continue
            rel = rel_root + '/' + fn
            sub = [x for x in rel_root.split('/')[2:] if x not in ('runtime',)]
            name = pretty(fn) + (f" ({' · '.join(sub)})" if sub else '')
            e = {"id": slug(rel[len('assets/'):]), "es": name, "en": name, "file": rel,
                 "sha256": hashlib.sha256(open(P(rel), 'rb').read()).hexdigest(), "motor": top, "origen": "motor"}
            # imágenes generadas para un motor (p. ej. heroes WOW, 25/12): su carpeta trae PROVENANCE.json con el job
            pj = os.path.join(root, 'PROVENANCE.json')
            if os.path.exists(pj):
                pz = json.load(open(pj, encoding='utf-8')).get('piezas', {}).get(re.sub(r'\.[a-z]+$', '', fn), {})
                if pz.get('generacion', {}).get('job'):
                    e.update({"job": pz['generacion']['job'], "modelo": pz['generacion'].get('model'), "procedencia": rel_root + '/PROVENANCE.md',
                              "es": pz.get('es') or name, "en": pz.get('en') or name})
            found.append(e)
    if found: cat['familias']['motor-' + top] = found
# ---------------------------------------------------------------- carpetas de la biblioteca con procedencia propia (27/12/2026)
# Lo que se genera para un lote vive en su carpeta de assets/biblioteca con nombres claros y un PROVENANCE.json
# (piezas: archivo, es, en, sha256, generacion). Las fotos entran como una familia más; los sonidos, en «sonidos».
own = []
for d in sorted(os.listdir(P('assets', 'biblioteca'))):
    pj = P('assets', 'biblioteca', d, 'PROVENANCE.json')
    if d.startswith('_') or not os.path.exists(pj): continue
    own.append(d)
    rows = []
    for pid, z in load(pj)['piezas'].items():
        rel = f"assets/biblioteca/{d}/{z['archivo']}"
        sha = hashlib.sha256(open(P(rel), 'rb').read()).hexdigest()
        assert sha == z['sha256'], f'{rel}: el archivo no es el de su procedencia'
        rows.append({"id": f"{d}-{pid}", "es": z['es'], "en": z['en'], "file": rel, "sha256": sha, "origen": "biblioteca", "job": z['generacion']['job'],
                     "modelo": z['generacion']['model'], "procedencia": f"assets/biblioteca/{d}/PROVENANCE.md", **({"bucle": z['bucle']} if z.get('bucle') else {})})
    if d == 'sonidos': cat['sonidos'] = rows
    elif d.startswith('musica'): cat['musica'] = rows
    else: cat['familias'][d] = rows
cat['presets'] = {pid: {"file": f"presets/demo/{pid.upper()}.json", "modulos": sorted(p['config']['modules'])} for pid, p in P_.items()}
json.dump(cat, open(P('assets', 'biblioteca', 'catalogo.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)

for f, items in cat['familias'].items():
    d = P('assets', 'biblioteca', f)
    if not os.path.isdir(d) or f in own: continue  # las carpetas con PROVENANCE.json traen ya su PROVENANCE.md
    L = [f"# PROVENANCE · {f}", "", "Imágenes DEMO generadas con Nano Banana 2 (Higgsfield, `nano_banana_flash`). No son fotos de un restaurante real.",
         "Prompt exacto: `_procedencia/prompts-corregidos-y-descartes.json` si existe la entrada; si no, `_procedencia/manifiesto-plan.json`.",
         "Postproceso, URL y sha256 completos: `_procedencia/trabajos.json`.", "", "| id | job | sha256 (12) | prompt |", "|---|---|---|---|"]
    for e in items:
        src = 'corregido' if e['id'] in corr else 'manifiesto'
        L.append(f"| {e['id']} | `{e['job']}` | `{(e['sha256'] or '')[:12]}` | {src} |")
    open(os.path.join(d, 'PROVENANCE.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(L) + '\n')
print(len(P_), 'presets ·', sum(len(v) for v in cat['familias'].values()), 'imágenes y', len(cat.get('sonidos', [])), 'sonidos en el catálogo')
