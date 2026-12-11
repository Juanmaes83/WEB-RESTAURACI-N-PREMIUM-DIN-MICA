"""CLASS 30 — RELATO DE PROCESO · recorte local de las capas DEMO

Quita el fondo blanco de las dos fuentes generadas con Nano Banana 2.1
(assets/process-story/sources/*-nb21.png) y escribe capas RGBA propias de este motor en
assets/process-story/layers/. No toca assets/anatomy (lo usa la Anatomía).

Método (sólo Pillow + numpy, reproducible):
  1. Candidato a fondo = píxel casi blanco y casi sin color (min(R,G,B) >= 228 y
     max-min <= 16). El sujeto (tomate rojo, cebolla morada y rosa) tiene siempre más color.
  2. A 1/4 de resolución se etiquetan las zonas candidatas: es fondo la que toca el borde
     o la que es grande (los huecos de los aros de cebolla). Los brillos pequeños de la
     pulpa del tomate quedan dentro del sujeto.
  3. Desde ese fondo se crece por píxeles claros, casi neutros y LISOS (sombra del suelo y
     reflejos en los huecos); la carne cortada de la cebolla tiene textura y no se toca.
  4. A resolución completa, el borde se suaviza en una franja de 2 px con un alfa sacado
     de la distancia al blanco, y se descontamina el color (sin halo blanco).
  5. Se recorta al contenido con un margen y se reduce a 1024 px de lado mayor.

Uso:  python -I scripts/process-story/cutout-sources.py
"""
import hashlib, json, os, sys
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'assets', 'process-story', 'sources')
OUT = os.path.join(ROOT, 'assets', 'process-story', 'layers')
JOBS = [('tomato-slices-nb21.png', 'tomato-slices.png'), ('onion-rings-nb21.png', 'onion-rings.png')]
MIN_T, CHROMA_T = 228, 16
SCALE = 4              # etiquetado a 1/4
HOLE_MIN = 120         # px a 1/4 (≈1.900 px a tamaño real): huecos de cebolla, no brillos
MAX_SIDE = 1024
SOFT_MIN, SOFT_RATIO, SOFT_DETAIL = 195, .16, 5   # sombra/reflejo claro, casi neutro y liso


def shift_max(m, r):
    out = m.copy()
    for _ in range(r):
        p = np.pad(out, 1)
        out = p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
    return out


def label_background(cand_small):
    h, w = cand_small.shape
    seen = np.zeros_like(cand_small, dtype=bool)
    bg = np.zeros_like(cand_small, dtype=bool)
    for sy in range(h):
        for sx in range(w):
            if not cand_small[sy, sx] or seen[sy, sx]:
                continue
            comp, border = [], False
            q = deque([(sy, sx)]); seen[sy, sx] = True
            while q:
                y, x = q.popleft(); comp.append((y, x))
                if y in (0, h - 1) or x in (0, w - 1):
                    border = True
                for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                    if 0 <= ny < h and 0 <= nx < w and cand_small[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True; q.append((ny, nx))
            if border or len(comp) >= HOLE_MIN:
                ys, xs = zip(*comp)
                bg[list(ys), list(xs)] = True
    return bg


def cutout(src_path):
    rgb = np.asarray(Image.open(src_path).convert('RGB')).astype(np.float32)
    mn, mx = rgb.min(2), rgb.max(2)
    cand = (mn >= MIN_T) & (mx - mn <= CHROMA_T)
    h, w = cand.shape
    small = cand.reshape(h // SCALE, SCALE, w // SCALE, SCALE).mean((1, 3)) > .5
    bg_small = label_background(small)
    bg_up = np.repeat(np.repeat(bg_small, SCALE, 0), SCALE, 1)
    bg = cand & shift_max(bg_up, SCALE + 2)          # el contorno lo deciden los píxeles reales
    # sombra suave del suelo y reflejos neutros en los huecos: se crece desde el fondo por
    # píxeles claros, casi neutros y LISOS (la carne cortada de la cebolla tiene textura)
    grey = Image.fromarray(rgb.astype(np.uint8)).convert('L')
    lum = np.asarray(grey, np.float32)
    detail = np.asarray(Image.fromarray(((lum - np.asarray(grey.filter(ImageFilter.GaussianBlur(3)), np.float32)) ** 2)
                                        .clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4)), np.float32)
    soft_bg = (mn >= SOFT_MIN) & ((mx - mn) / np.maximum(mx, 1) <= SOFT_RATIO) & (detail < SOFT_DETAIL)
    grow = bg | soft_bg
    for _ in range(800):
        nxt = shift_max(bg, 1) & grow
        if (nxt == bg).all():
            break
        bg = nxt
    alpha = np.where(bg, 0., 1.)
    # franja de borde: 2 px de sujeto pegados al fondo → alfa por distancia al blanco
    band = shift_max(bg, 2) & ~bg
    soft = np.clip((255. - mn) / 60., 0., 1.)
    alpha[band] = np.maximum(soft[band], .0)
    a3 = np.clip(alpha, 1e-3, 1.)[..., None]
    fg = np.clip((rgb - (1 - a3) * 255.) / a3, 0, 255)  # descontaminar el blanco
    out = np.dstack([fg, alpha * 255.]).round().astype(np.uint8)
    im = Image.fromarray(out, 'RGBA')
    ys, xs = np.nonzero(alpha > .02)
    pad = 12
    im = im.crop((max(0, xs.min() - pad), max(0, ys.min() - pad), min(w, xs.max() + pad + 1), min(h, ys.max() + pad + 1)))
    k = MAX_SIDE / max(im.size)
    if k < 1:
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    return im, {'background_px': int(bg.sum()), 'holes_or_bg_components_ratio': round(float(bg.mean()), 4)}


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    report = []
    for src, dst in JOBS:
        im, stats = cutout(os.path.join(SRC, src))
        path = os.path.join(OUT, dst)
        im.save(path, optimize=True)
        report.append({'file': 'assets/process-story/layers/' + dst, 'from': 'assets/process-story/sources/' + src,
                       'size': list(im.size), 'sha256': sha(path), **stats})
    json.dump(report, sys.stdout, indent=2)
