"""CLASS 28 — recortes de MAREA para la Carta sincronizada.

Parte de imágenes que ya son del proyecto (assets/half-orbit/dishes-transparent, ver
su README) y las deja listas para la web: recorte al contenido opaco, borde máximo
640 px, WebP con transparencia. No genera ni descarga nada.

    python -I scripts/synced-catalog/build-marea-packshots.py
"""
import os
from PIL import Image

SRC = 'assets/half-orbit/dishes-transparent'
OUT = 'assets/synced-catalog/marea'
PICK = {                       # salida            ← fichero del proyecto
    'almejas':  'ALMEJAS A LA MARINERA.png',
    'pulpo':    'PULGO A LA GALLEGA.png',
    'calamar':  'CALAMAR A LA ROMANA.png',
    'pescado':  'PESCADO.png',
    'croquetas':'CROQUETAS.png',
}
os.makedirs(OUT, exist_ok=True)
for name, fn in PICK.items():
    im = Image.open(os.path.join(SRC, fn)).convert('RGBA')
    a = im.getchannel('A').point(lambda v: 0 if v < 8 else v)
    im.putalpha(a)
    box = a.getbbox()
    pad = int(max(im.size) * .02)
    box = (max(0, box[0]-pad), max(0, box[1]-pad), min(im.width, box[2]+pad), min(im.height, box[3]+pad))
    im = im.crop(box)
    im.thumbnail((640, 640), Image.LANCZOS)
    p = os.path.join(OUT, f'{name}.webp')
    im.save(p, 'WEBP', quality=86, method=6)
    print(f'{name:10s} {im.size} {os.path.getsize(p)//1024}KB')
