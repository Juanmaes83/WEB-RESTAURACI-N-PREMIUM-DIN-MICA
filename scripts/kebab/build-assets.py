#!/usr/bin/env python3
"""Class 53 · Del asador al rollo: prepara los medios para la web.

Uso: python3 scripts/kebab/build-assets.py <carpeta-con-los-png> [salida=assets/kebab]
(después: python3 scripts/kebab/provenance.py)

· Fondos opacos (asador vacío y encimera): 1920×1080 WebP.
· Textura de la carne: se hace CONTINUA en horizontal (el borde derecho se funde con el izquierdo)
  para envolver el cilindro que gira en CSS sin costura visible.
· Recortes RGBA (cuchillo, láminas, ingredientes y los panes): se limpian motas de alfa sueltas
  (componentes pequeños, como `clean-rgba` de la skill nano-banana-parallax), se recortan a la
  silueta más un margen y se exportan en WebP con alfa. Los pares de pan (`<pan>-abierto` y
  `<pan>-cerrado`) se recortan con la MISMA caja para que, si están registrados, sigan alineados.
  Escribe `registro.json` con el ancla de cada recorte (centro y anchura de la silueta) y el IoU
  de cada par de panes.
"""
import json, sys, hashlib
from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage

SRC = Path(sys.argv[1])
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else 'assets/kebab')
OUT.mkdir(parents=True, exist_ok=True)
CUTOUTS = {'cuchillo': 700, 'laminas': 900, 'lechuga': 760, 'tomate': 760, 'cebolla': 760, 'lombarda': 760}
BREADS = {'pita': ('pita-abierta', 'pita-cerrada'), 'durum': ('durum-abierto', 'durum-cerrado')}
report = {}

def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()

def background(name):
    im = Image.open(SRC / f'{name}.png').convert('RGB')
    w, h = im.size
    tw = round(h * 16 / 9)
    if tw < w:
        x = (w - tw) // 2; im = im.crop((x, 0, x + tw, h))
    im = im.resize((1920, 1080), Image.LANCZOS)
    out = OUT / f'{name}.webp'
    im.save(out, 'WEBP', quality=72, method=6)
    report[name] = {'file': str(out), 'size': [1920, 1080], 'bytes': out.stat().st_size, 'sha256Png': sha(SRC / f'{name}.png')}

def texture(name, height=640):
    im = Image.open(SRC / f'{name}.png').convert('RGB')
    w, h = im.size
    im = im.resize((round(w * height / h), height), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32)
    W = a.shape[1]; ov = round(W * 0.18)
    # el tramo final se funde con el inicio: al repetir, el último píxel enlaza con el primero
    t = np.linspace(0, 1, ov)[None, :, None]
    head = a[:, :ov]; tail = a[:, W - ov:]
    blended = tail * (1 - t) + head * t
    seam = np.concatenate([a[:, ov:W - ov], blended], axis=1)
    out = OUT / f'{name}.webp'
    Image.fromarray(seam.clip(0, 255).astype(np.uint8)).save(out, 'WEBP', quality=74, method=6)
    report[name] = {'file': str(out), 'size': [seam.shape[1], seam.shape[0]], 'bytes': out.stat().st_size,
                    'seamless': 'x', 'sha256Png': sha(SRC / f'{name}.png')}

def clean(alpha):
    """quita motas: sólo quedan los componentes con ≥ 0,5 % del área del mayor"""
    m = alpha > 24
    lab, n = ndimage.label(m)
    if n > 1:
        sizes = ndimage.sum(m, lab, range(1, n + 1))
        keep = np.isin(lab, 1 + np.where(sizes >= sizes.max() * 0.005)[0])
        alpha = np.where(ndimage.binary_dilation(keep, iterations=3), alpha, 0)
    alpha = alpha.copy(); alpha[alpha < 10] = 0
    return alpha

def cut(names, maxw, key=None):
    ims = {n: np.array(Image.open(SRC / f'{n}.png').convert('RGBA')) for n in names}
    for a in ims.values():
        a[..., 3] = clean(a[..., 3]); a[a[..., 3] == 0, :3] = 0
    masks = {n: a[..., 3] > 24 for n, a in ims.items()}
    union = np.logical_or.reduce(list(masks.values()))
    ys, xs = np.where(union); H, W = union.shape
    pad = round(0.025 * max(W, H))
    x0, y0 = max(0, xs.min() - pad), max(0, ys.min() - pad)
    x1, y1 = min(W, xs.max() + pad + 1), min(H, ys.max() + pad + 1)
    cw, ch = x1 - x0, y1 - y0
    scale = min(1, maxw / cw); size = (round(cw * scale), round(ch * scale))
    for n, a in ims.items():
        c = Image.fromarray(a[y0:y1, x0:x1]).resize(size, Image.LANCZOS)
        f = OUT / f'{n}.webp'
        c.save(f, 'WEBP', quality=80, method=6, exact=False)
        m = masks[n][y0:y1, x0:x1]; yy, xx = np.where(m)
        anchor = {'x': round(((xx.min() + xx.max()) / 2) / cw, 3), 'y': round(((yy.min() + yy.max()) / 2) / ch, 3),
                  'size': round((xx.max() - xx.min()) / cw, 3), 'h': round((yy.max() - yy.min()) / ch, 3)}
        report[n] = {'file': str(f), 'size': list(size), 'bytes': f.stat().st_size, 'anchor': anchor, 'sha256Png': sha(SRC / f'{n}.png')}
    if key and len(names) == 2:
        a, b = masks[names[0]], masks[names[1]]
        report[key] = {'pair': list(names), 'iou': round(float((a & b).sum() / (a | b).sum()), 4)}

for b in ('asador', 'encimera'):
    background(b)
texture('textura')
for n, mw in CUTOUTS.items():
    cut([n], mw)
for k, pair in BREADS.items():
    cut(list(pair), 1000, key=k)
(OUT / 'registro.json').write_text(json.dumps(report, indent=2, ensure_ascii=False) + '\n')
print(json.dumps({k: (v.get('anchor'), v.get('iou'), v.get('bytes')) for k, v in report.items()}, ensure_ascii=False))
