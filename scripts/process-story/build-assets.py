"""CLASS 30 — RELATO DE PROCESO · medios de demostración

Compone, con recortes propios del repositorio, una foto por etapa: cada una con su
encuadre, su fondo y su luz, como las tomaría un fotógrafo en cocina. El protagonista
(la carne) cae en un sitio y a un tamaño distintos en cada foto; el motor lo registra.

  LÚMINA · hamburguesa de la casa: 5 fotos compuestas a partir de assets/anatomy.
  MAREA  · arroz del domingo: 2 fotografías reales con fondo (assets/half-orbit),
           sin recortar; el registro se midió sobre la paellera.

Uso:  python -I scripts/process-story/build-assets.py
Escribe assets/process-story/{lumina,marea}/*.webp y anchors.json (centro y anchura del
protagonista en cada foto y caja de todo el contenido, en fracciones de la imagen).
Antes: python -I scripts/process-story/cutout-sources.py (capas propias en layers/).
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'assets', 'anatomy', 'runtime', 'burger-clasica')
OUT = os.path.join(ROOT, 'assets', 'process-story')
# capas propias de este motor (DEMO Nano Banana 2.1, recortadas con cutout-sources.py)
OWN = os.path.join(OUT, 'layers')
W, H = 1600, 1000


def layer(name, width, squash=1.0):
    """capa recortada a `width` px; `squash` < 1 la aplana (rodajas tumbadas en la pila)"""
    own = os.path.join(OWN, name + '.png')
    im = Image.open(own if os.path.exists(own) else os.path.join(SRC, name + '.png')).convert('RGBA')
    return im.resize((width, round(im.height * width / im.width * squash)), Image.LANCZOS)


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


BOXES = []   # cajas (px) de todo lo colocado en la foto en curso: el «contenido» de la etapa


def put(im, lay, cx, cy, shade=True):
    x, y = round(cx - lay.width / 2), round(cy - lay.height / 2)
    if shade:
        shadow(im, (x + lay.width * .08, y + lay.height * .72, x + lay.width * .92, y + lay.height * 1.04))
    im.alpha_composite(lay, (x, y))
    b = lay.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    if b:
        BOXES.append((x + b[0], y + b[1], x + b[2], y + b[3]))
    return x, y


def content_of():
    """caja que envuelve TODO lo que se ve en la foto (fracciones), con un margen corto:
    el motor la usa para que la etapa quepa entera en el área segura"""
    m = 14
    x0 = max(0, min(b[0] for b in BOXES) - m); y0 = max(0, min(b[1] for b in BOXES) - m)
    x1 = min(W, max(b[2] for b in BOXES) + m); y1 = min(H, max(b[3] for b in BOXES) + m)
    BOXES.clear()
    return {'x0': round(x0 / W, 4), 'y0': round(y0 / H, 4), 'x1': round(x1 / W, 4), 'y1': round(y1 / H, 4)}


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
    anchors, content = {}, {}
    # 01 · elegir: el mercado sobre la mesa, la carne pequeña; a la izquierda, mesa libre.
    # Tomate en rodajas de hamburguesa y aros de cebolla sueltos (capas DEMO propias).
    im = backdrop('cream')
    put(im, layer('lettuce', 360), 1010, 270)
    put(im, layer('top-bun', 270), 1350, 330)
    put(im, layer('onion-rings', 300), 1060, 680)
    put(im, layer('cheese', 240), 720, 810)
    put(im, layer('tomato-slices', 250), 1370, 640)
    p = layer('patty', 300)
    x, y = put(im, p, 720, 520)
    anchors['01-elegir'] = anchor_of(patty_box(p, x, y))
    content['01-elegir'] = content_of()
    save(im, os.path.join(OUT, 'lumina', '01-elegir.webp'))

    # 02 · marcar: plancha, la carne grande y a la derecha, luz de brasa
    im = backdrop('dark')
    glow = Image.new('L', (W, H), 0)
    ImageDraw.Draw(glow).ellipse((560, 640, 1260, 840), fill=150)
    im.paste(Image.new('RGBA', (W, H), (255, 110, 30, 255)), (0, 0), glow.filter(ImageFilter.GaussianBlur(70)))
    p = layer('patty', 640)
    x, y = put(im, p, 910, 520)
    anchors['02-marcar'] = anchor_of(patty_box(p, x, y))
    content['02-marcar'] = content_of()
    save(im, os.path.join(OUT, 'lumina', '02-marcar.webp'))

    # 03 · fundir: queso sobre la carne, todavía en el fuego
    im = backdrop('dark')
    p = layer('patty', 520)
    x, y = put(im, p, 760, 560)
    anchors['03-fundir'] = anchor_of(patty_box(p, x, y))
    put(im, layer('cheese', 540), 760, 470, shade=False)
    content['03-fundir'] = content_of()
    save(im, os.path.join(OUT, 'lumina', '03-fundir.webp'))

    # 04 · montar: sobre la tabla y aún sin la tapa, en el MISMO orden que la 05:
    # pan con salsa → carne → queso → rodajas de tomate → aros de cebolla → lechuga
    im = backdrop('wood')
    board = layer('bottom-bun-board', 820)
    put(im, board, 760, 700)
    put(im, layer('sauce', 360), 760, 600, shade=False)
    p = layer('patty', 440)
    x, y = put(im, p, 760, 560, shade=False)
    anchors['04-montar'] = anchor_of(patty_box(p, x, y))
    put(im, layer('cheese', 460), 760, 500, shade=False)
    # la lechuga, aplanada y hacia el fondo de la pila, deja ver delante tomate y cebolla
    put(im, layer('tomato-slices', 430, squash=.5), 770, 466, shade=False)
    put(im, layer('onion-rings', 340, squash=.42), 748, 450, shade=False)
    put(im, layer('lettuce', 420, squash=.46), 760, 396, shade=False)
    content['04-montar'] = content_of()
    save(im, os.path.join(OUT, 'lumina', '04-montar.webp'))

    # 05 · servir: la hamburguesa entera, a la derecha
    im = backdrop('warm')
    hero = layer('hero', 760)
    x, y = put(im, hero, 1020, 520)
    anchors['05-servir'] = anchor_of(patty_box(hero, x, y, band=(.55, .82)))
    content['05-servir'] = content_of()
    save(im, os.path.join(OUT, 'lumina', '05-servir.webp'))
    return anchors, content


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
    anchors, content = lumina()
    # `content`: caja de TODO lo que se ve en cada foto (fracciones x0,y0,x1,y1). El motor la
    # usa para que la etapa quepa en el área segura; el ancla sigue siendo la carne.
    result = {'lumina': anchors, 'marea': marea(), 'content': {'lumina': content}}
    with open(os.path.join(OUT, 'anchors.json'), 'w', encoding='utf-8') as f:
        json.dump(result, f, indent=2)
    json.dump(result, sys.stdout, indent=2)
