"""Class 38 · Muro de la carta · LÚMINA: vistas frontales limpias.

Versión 2 (10/12/2026). La versión 1 partía de `assets/depth-carousel/dish-0N.webp`, pero esa
capa es el plato SIN la comida: el carrusel de profundidad pinta la comida en otra capa
(`dish-0N-food.webp`). El recorte salía con agujeros transparentes en la comida (entre un
28 % y un 44 % del centro del plato). Ahora se parte de la foto original completa de cada
plato (la misma que usa la carta, `dishes[].image`, 2048×2048, fondo casi negro):

  1. máscara: luminancia > 115, apertura de 3 px, mayor región conexa, sin huecos
     (la comida queda dentro aunque sea oscura);
  2. borde: erosión de 3 px (quita la línea oscura del canto) y desenfoque gaussiano de 1,2 px;
  3. recorte cuadrado centrado en el plato (radio equivalente × 1,04) y escalado a 720×720.

No se genera ni se inventa nada: es la misma foto, la misma cámara y el mismo plato.
Uso (desde la raíz; requiere Pillow, numpy y scipy). ORIGEN es una carpeta con
dish-01.png … dish-06.png descargadas de `dishes[].image`; también vale
tests/fixtures/remote-media con sus nombres (ver PROVENANCE.json):
    python3 scripts/build-menu-wall-lumina-plates.py ORIGEN assets/menu-wall/lumina
"""
from PIL import Image, ImageFilter
import numpy as np, sys
from scipy import ndimage as nd

src, out = sys.argv[1], sys.argv[2]
for i in range(1, 7):
    a = np.array(Image.open(f'{src}/dish-0{i}.png').convert('RGB'))
    lum = a.mean(-1)
    m = nd.binary_opening(lum > 115, iterations=3)
    lab, n = nd.label(m)
    sizes = nd.sum(m, lab, range(1, n + 1))
    plate = nd.binary_fill_holes(lab == 1 + int(np.argmax(sizes)))
    inner = nd.binary_erosion(plate, iterations=3)
    alpha = np.array(Image.fromarray((inner * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2)))
    ys, xs = np.nonzero(plate)
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    r = max(xs.max() - xs.min(), ys.max() - ys.min()) / 2
    pad = int(round(r * 1.04))
    box = (int(cx - pad), int(cy - pad), int(cx + pad), int(cy + pad))
    rgba = np.dstack([a, alpha])
    Image.fromarray(rgba).crop(box).resize((720, 720), Image.LANCZOS).save(f'{out}/dish-0{i}-plato.webp', quality=86, method=6)
    c = alpha[int(cy) - int(r * .6):int(cy) + int(r * .6), int(cx) - int(r * .6):int(cx) + int(r * .6)]
    print(f'dish-0{i}: recorte {box}, radio {round(r)} px, centro opaco {round(100 * (c >= 250).mean(), 1)} %')
