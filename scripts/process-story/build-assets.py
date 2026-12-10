"""CLASS 30 — RELATO DE PROCESO · medios de demostración

Compone, con recortes propios del repositorio, una foto por etapa: cada una con su
encuadre, su fondo y su luz, como las tomaría un fotógrafo en cocina. El protagonista
(la carne) cae en un sitio y a un tamaño distintos en cada foto; el motor lo registra.

  LÚMINA · hamburguesa de la casa: 5 fotos compuestas a partir de assets/anatomy.
  MAREA  · arroz del domingo: 2 fotografías reales con fondo (assets/half-orbit),
           sin recortar; el registro se midió sobre la paellera.

Uso:  python -I scripts/process-story/build-assets.py
Escribe assets/process-story/{lumina,marea}/*.webp y anchors.json (centro y anchura del
protagonista en cada foto, en fracciones de la imagen).
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'assets', 'anatomy', 'runtime', 'burger-clasica')
OUT = os.path.join(ROOT, 'assets', 'process-story')
W, H = 1600, 1000


def layer(name, width):
    im = Image.open(os.path.join(SRC, name + '.png')).convert('RGBA')
    return im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)


def backdrop(kind):
    im = Image.new('RGB', (W, H))
    px = im.load()
    if kind == 'dark':
        cx, cy = W * .55, H * .5
        for y in range(H):
            for x in range(0, W):
                d = min(1, (((x - cx) / (W * .62)) ** 2 + ((y - cy) / (H * .7)) ** 2) ** .5)
                g = (1 - d) ** 1.6
                px[x, y] = (int(22 + 70 * g), int(15 + 30 * g), int(11 + 12 * g))
    else:
        top, bot = {'cream': ((242, 234, 219), (229, 217, 198)),
                    'wood': ((236, 222, 201), (214, 193, 164)),
                    'warm': ((245, 236, 221), (234, 220, 200))}[kind]
        for y in range(H):
            t = y / (H - 1)
            c = tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3))
            for x in range(W):
                px[x, y] = c
    return im.convert('RGBA')


def shadow(im, box, strength=110, blur=26):
    x0, y0, x1, y1 = box
    sh = Image.new('L', im.size, 0)
    ImageDraw.Draw(sh).ellipse(box, fill=strength)
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    dark = Image.new('RGBA', im.size, (20, 12, 6, 255))
    im.paste(dark, (0, 0), sh)


def put(im, lay, cx, cy, shade=True):
    x, y = round(cx - lay.width / 2), round(cy - lay.height / 2)
    if shade:
        shadow(im, (x + lay.width * .08, y + lay.height * .72, x + lay.width * .92, y + lay.height * 1.04))
    im.alpha_composite(lay, (x, y))
    return x, y


def patty_box(lay, x, y, band=(0, 1)):
    """caja de la carne dentro de una capa ya colocada: píxeles marrón oscuro opacos,
    buscados en la franja vertical `band` de la capa (en la hamburguesa entera, la de la carne)"""
    a = lay.load()
    xs, ys = [], []
    for j in range(int(lay.height * band[0]), int(lay.height * band[1]), 2):
        for i in range(0, lay.width, 2):
            r, g, b, al = a[i, j]
            if al > 200 and r < 120 and g < 85 and b < 70 and r > g:
                xs.append(i); ys.append(j)
    xs.sort(); ys.sort()
    q = lambda v, f: v[int(len(v) * f)]
    x0, x1, y0, y1 = q(xs, .01), q(xs, .99), q(ys, .01), q(ys, .99)
    return x + x0, y + y0, x + x1, y + y1


def anchor_of(box):
    x0, y0, x1, y1 = box
    return {'x': round((x0 + x1) / 2 / W, 4), 'y': round((y0 + y1) / 2 / H, 4), 'size': round((x1 - x0) / W, 4)}


def save(im, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.convert('RGB').save(path, 'WEBP', quality=88, method=6)


def lumina():
    anchors = {}
    # 01 · elegir: el mercado sobre la mesa, la carne pequeña; a la izquierda, mesa libre
    im = backdrop('cream')
    put(im, layer('lettuce', 380), 1000, 250)
    put(im, layer('top-bun', 280), 1360, 330)
    put(im, layer('onion-tomato', 300), 1060, 690)
    put(im, layer('cheese', 250), 700, 830)
    put(im, layer('tomato', 220), 1390, 640)
    p = layer('patty', 300)
    x, y = put(im, p, 700, 520)
    anchors['01-elegir'] = anchor_of(patty_box(p, x, y))
    save(im, os.path.join(OUT, 'lumina', '01-elegir.webp'))

    # 02 · marcar: plancha, la carne grande y a la derecha, luz de brasa
    im = backdrop('dark')
    glow = Image.new('L', (W, H), 0)
    ImageDraw.Draw(glow).ellipse((560, 640, 1260, 840), fill=150)
    im.paste(Image.new('RGBA', (W, H), (255, 110, 30, 255)), (0, 0), glow.filter(ImageFilter.GaussianBlur(70)))
    p = layer('patty', 640)
    x, y = put(im, p, 910, 520)
    anchors['02-marcar'] = anchor_of(patty_box(p, x, y))
    save(im, os.path.join(OUT, 'lumina', '02-marcar.webp'))

    # 03 · fundir: queso sobre la carne, todavía en el fuego
    im = backdrop('dark')
    p = layer('patty', 520)
    x, y = put(im, p, 760, 560)
    anchors['03-fundir'] = anchor_of(patty_box(p, x, y))
    put(im, layer('cheese', 540), 760, 470, shade=False)
    save(im, os.path.join(OUT, 'lumina', '03-fundir.webp'))

    # 04 · montar: sobre la tabla, aún sin la tapa
    im = backdrop('wood')
    board = layer('bottom-bun-board', 820)
    put(im, board, 760, 700)
    put(im, layer('sauce', 360), 760, 600, shade=False)
    p = layer('patty', 440)
    x, y = put(im, p, 760, 560, shade=False)
    anchors['04-montar'] = anchor_of(patty_box(p, x, y))
    put(im, layer('cheese', 460), 760, 500, shade=False)
    put(im, layer('lettuce', 420), 760, 420, shade=False)
    put(im, layer('tomato', 300), 760, 360, shade=False)
    save(im, os.path.join(OUT, 'lumina', '04-montar.webp'))

    # 05 · servir: la hamburguesa entera, a la derecha
    im = backdrop('warm')
    hero = layer('hero', 760)
    x, y = put(im, hero, 1020, 520)
    anchors['05-servir'] = anchor_of(patty_box(hero, x, y, band=(.55, .82)))
    save(im, os.path.join(OUT, 'lumina', '05-servir.webp'))
    return anchors


def marea():
    """dos fotos reales, con su fondo de pizarra; sólo se reescalan a 1600 de ancho"""
    src = os.path.join(ROOT, 'assets', 'half-orbit', 'dishes-transparent')
    out = {}
    # paellera medida a mano sobre cada foto (borde exterior del aro, sin asas)
    for name, file, a in [('arroz-a-banda', 'ARROZ A BANDA.png', {'x': .5512, 'y': .4555, 'size': .6611}),
                          ('paella-vieiras', 'PAELLA CON VIERAS.png', {'x': .5226, 'y': .4655, 'size': .6600})]:
        im = Image.open(os.path.join(src, file)).convert('RGB')
        im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
        save(im, os.path.join(OUT, 'marea', name + '.webp'))
        out[name] = a
    return out


if __name__ == '__main__':
    result = {'lumina': lumina(), 'marea': marea()}
    with open(os.path.join(OUT, 'anchors.json'), 'w', encoding='utf-8') as f:
        json.dump(result, f, indent=2)
    json.dump(result, sys.stdout, indent=2)
