#!/usr/bin/env python3
"""Class 52 · Del obrador al horno: prepara los medios para la web.

Uso: python3 scripts/oven-journey/build-assets.py <carpeta-con-los-png> [salida=assets/oven-journey]
(después: python3 scripts/oven-journey/provenance.py)

· Fondos opacos (mesa, boca, interior y los ingredientes de cada producto): 1920×1080 WebP.
· Recortes RGBA (`<producto>-crudo.png` y `<producto>-horneado.png`): se recortan los DOS con la
  MISMA caja (la unión de sus siluetas más un margen), así siguen registrados entre sí; se limpian
  motas de alfa sueltas (como `clean-rgba` de la skill nano-banana-parallax) y se exportan en WebP
  con alfa. Escribe `registro.json` con el ancla de cada producto (centro y anchura de la silueta
  en fracciones de la imagen) para `modules.ovenJourney.products[].anchor`.
"""
import json, sys, hashlib
from pathlib import Path
from PIL import Image
import numpy as np

SRC = Path(sys.argv[1])
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else 'assets/oven-journey')
OUT.mkdir(parents=True, exist_ok=True)
BACKGROUNDS = ['mesa', 'boca', 'interior']
PRODUCTS = ['pizza', 'pan', 'croissant', 'lasana']
report = {}

def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()

def background(name):
    im = Image.open(SRC / f'{name}.png').convert('RGB')
    w, h = im.size
    tw = round(h * 16 / 9)              # recorte 16:9 centrado (el modelo entrega 2720×1530)
    if tw < w:
        x = (w - tw) // 2; im = im.crop((x, 0, x + tw, h))
    im = im.resize((1920, 1080), Image.LANCZOS)
    out = OUT / f'{name}.webp'
    im.save(out, 'WEBP', quality=72, method=6)
    report[name] = {'file': str(out), 'size': [1920, 1080], 'bytes': out.stat().st_size, 'sha256Png': sha(SRC / f'{name}.png')}

def clean_alpha(a):
    a = a.copy()
    a[a < 10] = 0                       # motas casi invisibles fuera
    return a

def product(name):
    ims = {k: Image.open(SRC / f'{name}-{k}.png').convert('RGBA') for k in ('crudo', 'horneado')}
    masks = [np.array(im.getchannel('A')) > 24 for im in ims.values()]
    union = masks[0] | masks[1]
    ys, xs = np.where(union)
    H, W = union.shape
    pad = round(0.03 * max(W, H))
    x0, y0 = max(0, xs.min() - pad), max(0, ys.min() - pad)
    x1, y1 = min(W, xs.max() + pad + 1), min(H, ys.max() + pad + 1)
    box = (x0, y0, x1, y1)
    cw = x1 - x0; ch = y1 - y0
    scale = min(1, 1100 / cw)
    size = (round(cw * scale), round(ch * scale))
    out = {}
    for k, im in ims.items():
        c = im.crop(box)
        arr = np.array(c); arr[..., 3] = clean_alpha(arr[..., 3]); arr[arr[..., 3] == 0, :3] = 0
        c = Image.fromarray(arr).resize(size, Image.LANCZOS)
        f = OUT / f'{name}-{k}.webp'
        c.save(f, 'WEBP', quality=80, method=6, exact=False)
        out[k] = {'file': str(f), 'bytes': f.stat().st_size, 'sha256Png': sha(SRC / f'{name}-{k}.png')}
    # ancla: silueta del crudo dentro del recorte
    m = masks[0][y0:y1, x0:x1]
    ys2, xs2 = np.where(m)
    anchor = {'x': round(((xs2.min() + xs2.max()) / 2) / cw, 3), 'y': round(((ys2.min() + ys2.max()) / 2) / ch, 3),
              'size': round((xs2.max() - xs2.min()) / cw, 3)}
    iou = float((masks[0] & masks[1]).sum() / union.sum())
    report[name] = {**out, 'size': list(size), 'anchor': anchor, 'iou': round(iou, 4)}

for b in BACKGROUNDS:
    background(b)
for p in PRODUCTS:
    background(f'{p}-ingredientes')
    product(p)
(OUT / 'registro.json').write_text(json.dumps(report, indent=2, ensure_ascii=False) + '\n')
print(json.dumps({k: (v.get('anchor'), v.get('iou'), v.get('bytes') or v.get('crudo', {}).get('bytes')) for k, v in report.items()}, ensure_ascii=False))
