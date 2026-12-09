"""CLASS 29 — CAMBIO DE SUPERFICIE · etiquetas planas y objetos

Las etiquetas se dibujan PLANAS (una vuelta completa del cilindro de izquierda a
derecha, u=0..1; el frente en reposo es u=0.5). El navegador las enrolla. Así un
restaurante puede subir su propia etiqueta desde el Studio sin pasar por Blender.

    python -I scripts/surface-swap/build-assets.py <dir-de-renders>
    (los renders salen de render-object.py: <dir>/tub/object.png|json, <dir>/tin/…)
"""
import json, os, shutil, sys
from PIL import Image, ImageDraw, ImageFont

FONTS = 'C:/Windows/Fonts' if os.name == 'nt' else '/usr/share/fonts'
def font(name, size):
    try: return ImageFont.truetype(os.path.join(FONTS, name), size)
    except OSError: return ImageFont.load_default(size)

W = 3072
OUT = 'assets/surface-swap'

def label(path, aspect, bg, ink, accent, house, kind, name, sub, number, notes):
    H = round(W / aspect)
    im = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(im)
    pad = H * .085
    # filetes arriba y abajo, de vuelta completa (se unen en u=0/1 sin costura)
    for y in (pad, H - pad):
        d.line([(0, y), (W, y)], fill=accent, width=max(2, H // 110))
    cx = W * .5
    serif = font('georgia.ttf', int(H * .25))
    sans = font('bahnschrift.ttf', int(H * .072))
    small = font('bahnschrift.ttf', int(H * .052))
    def ctext(t, y, f, fill, x=cx, spacing=0):
        if spacing:
            t = ' '.join(t)
        w = d.textlength(t, font=f); d.text((x - w / 2, y), t, font=f, fill=fill)
    ctext(f'{house} · {kind}'.upper(), H * .20, sans, accent, spacing=0)
    # el nombre: si no cabe en una línea, a dos
    words = name.split(' ')
    lines = [name] if d.textlength(name, font=serif) < W * .36 or len(words) < 2 else \
        [' '.join(words[:len(words) // 2 + len(words) % 2]), ' '.join(words[len(words) // 2 + len(words) % 2:])]
    fs = int(H * (.25 if len(lines) == 1 else .19)); serif = font('georgia.ttf', fs)
    y = H * (.34 if len(lines) == 1 else .30)
    for ln in lines:
        ctext(ln, y, serif, ink); y += fs * 1.05
    ctext(sub.upper(), H - pad - H * .15, sans, ink)
    # insignias a ±0,265 de vuelta del frente: en reposo quedan en el borde, comprimidas
    # por la curvatura; al girar pasan por delante (es lo que se ve en la referencia)
    for ux in (.235, .765):
        bx, by, r = W * ux, H * .5, H * .27
        d.ellipse([bx - r, by - r, bx + r, by + r], outline=ink, width=max(3, H // 90))
        d.ellipse([bx - r * .86, by - r * .86, bx + r * .86, by + r * .86], outline=accent, width=max(2, H // 160))
        ctext('N.º', by - r * .55, small, ink, x=bx)
        ctext(number, by - r * .30, font('georgia.ttf', int(r * .9)), ink, x=bx)
    # la espalda (u≈0..0.2 y 0.8..1): ingredientes, en columna estrecha
    f = small
    for k, side in enumerate((.10, .90)):
        yy = H * .26
        for t in notes:
            ctext(t.upper(), yy, f, ink, x=W * side); yy += H * .085
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=90, method=6)
    print(path, im.size, os.path.getsize(path) // 1024, 'KB')

RENDERS = sys.argv[1]
os.makedirs(f'{OUT}/objects', exist_ok=True)
geo = {}
for k in ('tub', 'tin'):
    g = json.load(open(os.path.join(RENDERS, k, 'object.json')))
    im = Image.open(os.path.join(RENDERS, k, 'object.png'))
    im.save(f'{OUT}/objects/{k}.webp', 'WEBP', lossless=True, method=6)
    geo[k] = g
    json.dump(g, open(f'{OUT}/objects/{k}.json', 'w'), indent=2)
    print(k, os.path.getsize(f'{OUT}/objects/{k}.webp') // 1024, 'KB')

ta, ti = geo['tub']['labelAspect'], geo['tin']['labelAspect']
L = [  # LÚMINA · helado artesano en tarrina
 ('lumina/avellana.webp', ta, '#c79a6a', '#2f1d12', '#f3e4cc', 'Lúmina', 'helado artesano', 'Avellana tostada', 'Piamonte IGP · 500 ml', '04', ['avellana', 'leche fresca', 'azúcar de caña', 'sal']),
 ('lumina/limon.webp', ta, '#ece08a', '#294222', '#6f8f3a', 'Lúmina', 'sorbete', 'Limón y albahaca', 'Limón de Murcia · 500 ml', '07', ['limón', 'albahaca', 'agua', 'azúcar']),
 ('lumina/cacao.webp', ta, '#37231a', '#f1e2cb', '#c08a52', 'Lúmina', 'helado artesano', 'Cacao 70 %', 'Origen Ecuador · 500 ml', '11', ['cacao 70 %', 'leche', 'nata', 'azúcar']),
 # MAREA · conservas en lata
 ('marea/sardinas.webp', ti, '#1f4e6b', '#f2e7d0', '#d9a441', 'Marea', 'conserva', 'Sardinas en aceite', 'Lonja de Dénia · 120 g', '01', ['sardina', 'aceite de oliva', 'sal']),
 ('marea/mejillones.webp', ti, '#8a2c22', '#f6ead6', '#e9c28a', 'Marea', 'conserva', 'Mejillones en escabeche', 'Rías Baixas · 115 g', '02', ['mejillón', 'aceite', 'vinagre', 'pimentón']),
 ('marea/bonito.webp', ti, '#e9dfc8', '#1b2b3a', '#b0412e', 'Marea', 'conserva', 'Bonito del norte', 'Costera de verano · 120 g', '03', ['bonito', 'aceite de oliva', 'sal']),
]
for row in L:
    label(f'{OUT}/{row[0]}', *row[1:])
