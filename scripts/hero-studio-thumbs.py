# Hero en Studio (26/12/2026) · convierte las capturas de scripts/hero-studio-thumbs.mjs en las miniaturas del selector.
#   python -I scripts/hero-studio-thumbs.py <carpeta de capturas>
# Escribe assets/heroes-wow/miniaturas/<hero>.webp (480x300, WebP calidad 80) y su PROVENANCE.json / PROVENANCE.md.
# Son capturas del propio motor con medios de demo del repo: nada generado con IA, nada de terceros.
import hashlib, json, os, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.abspath(sys.argv[1])
OUT = os.path.join(ROOT, 'assets', 'heroes-wow', 'miniaturas')
os.makedirs(OUT, exist_ok=True)
meta = json.load(open(os.path.join(SRC, 'momentos.json'), encoding='utf-8'))
NAMES = {'portal': 'Portal QR', 'banquete': 'Levitating Banquet', 'ciclon': 'Pizza Cyclone', 'catedral': 'Fire Cathedral',
         'oceano': 'Ocean in the Room', 'bigbang': 'Burger Big Bang', 'eclipse': 'Coffee Eclipse', 'vermut': 'Vermut Solar',
         'supernova': 'Champagne Supernova', 'caleidoscopio': 'Dessert Kaleidoscope', 'mercado': 'Neon Night Market',
         'estaciones': 'Four Seasons in a Glass', 'amanecer': 'Bakery Sunrise', 'avalancha': 'Fresh Avalanche',
         'chef': 'Invisible Chef', 'liquido': 'Liquid Typography', 'acuario': 'Living Aquarium', 'huerta': 'Living Orchard',
         'libro': 'Secret Recipe Book'}
PRESETS = {'milenario': 'Milenario', 'abuela': 'Abuela', 'grimorio': 'Grimorio'}
piezas = {}
for key, preset in meta['trabajos']:
    name = key + ('-' + preset if preset else '')
    im = Image.open(os.path.join(SRC, name + '.png')).convert('RGB').resize((480, 300), Image.LANCZOS)
    dst = os.path.join(OUT, name + '.webp')
    im.save(dst, 'WEBP', quality=80, method=6)
    data = open(dst, 'rb').read()
    titulo = NAMES[key] + (' · ' + PRESETS[preset] if preset else '')
    p, t = meta['momentos'][key]
    piezas[name] = {"archivo": f"assets/heroes-wow/miniaturas/{name}.webp", "tamano": [480, 300], "bytes": len(data),
                    "sha256": hashlib.sha256(data).hexdigest(), "es": f"Miniatura · {titulo}", "en": f"Thumbnail · {titulo}",
                    "captura": {"pagina": f"hero-portada.html?hero={key}" + (f"&preset={preset}" if preset else ''),
                                "viewport": meta['viewport'], "progreso": p, "reloj": t}}
prov = {"descripcion": "Hero en Studio (26/12/2026): miniaturas del selector «Hero de portada». Son capturas deterministas del propio motor "
                       "de heroes (paintAt), sin textos, con los medios de demo del repo. No se ha generado nada con IA ni se usa nada de terceros.",
        "herramientas": {"captura": "scripts/hero-studio-thumbs.mjs (Playwright, Chromium)", "conversion": "scripts/hero-studio-thumbs.py (Pillow)"},
        "postproceso_local": "Pillow: 1280x800 → 480x300 (Lanczos), WebP calidad 80",
        "medios_de_origen": "los de cada hero, con su procedencia: ver docs/HEROES-WOW.md y docs/HEROES-WOW-LOTES.md",
        "piezas": piezas}
json.dump(prov, open(os.path.join(OUT, 'PROVENANCE.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
L = ["# PROVENANCE · heroes-wow/miniaturas", "", prov['descripcion'], "", "| Miniatura | Página capturada | Progreso | Bytes |", "|---|---|---|---|"]
for n, x in piezas.items():
    L.append(f"| `{n}.webp` | `{x['captura']['pagina']}` | {x['captura']['progreso']} | {x['bytes']} |")
open(os.path.join(OUT, 'PROVENANCE.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(L) + '\n')
print(len(piezas), 'miniaturas', sum(x['bytes'] for x in piezas.values()), 'bytes')
