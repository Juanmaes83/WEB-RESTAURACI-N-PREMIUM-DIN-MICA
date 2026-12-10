"""Class 38 · Muro de la carta · LÚMINA: vistas frontales limpias.

Parte de las fotos propias `assets/depth-carousel/dish-0N.webp` (plato visto desde arriba,
820×820 RGBA). Esas fotos traen una mancha gris semitransparente horneada alrededor del
plato (pensada para el carrusel de profundidad). En el muro cada figura lleva su propia
sombra de contacto, así que aquí se conserva sólo el plato:

  1. máscara del plato: píxeles con alfa ≥ 235, la mayor región conexa, sin huecos;
  2. borde suave: erosión de 1 px y desenfoque gaussiano de 1,1 px;
  3. recorte cuadrado centrado en el plato (radio × 1,04) y escalado a 720×720.

No se genera ni se inventa nada: es la misma foto, la misma cámara y el mismo plato.
Uso (desde la raíz; requiere Pillow, numpy y scipy):
    python3 scripts/build-menu-wall-lumina-plates.py assets/depth-carousel assets/menu-wall/lumina
"""
from PIL import Image, ImageFilter
import numpy as np, sys
from scipy import ndimage as nd

src, out = sys.argv[1], sys.argv[2]
for i in range(1, 7):
    a = np.array(Image.open(f'{src}/dish-0{i}.webp').convert('RGBA'))
    m = a[..., 3] >= 235
    lab, n = nd.label(m)
    sizes = nd.sum(m, lab, range(1, n + 1))
    plate = nd.binary_fill_holes(lab == 1 + int(np.argmax(sizes)))
    plate = nd.binary_erosion(plate, iterations=1)
    alpha = np.array(Image.fromarray((plate * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.1)))
    b = a.copy()
    b[..., 3] = np.minimum(alpha, a[..., 3])
    ys, xs = np.where(plate)
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    r = max(xs.max() - xs.min(), ys.max() - ys.min()) / 2
    pad = int(round(r * 1.04))
    box = (int(cx - pad), int(cy - pad), int(cx + pad), int(cy + pad))
    Image.fromarray(b).crop(box).resize((720, 720), Image.LANCZOS).save(f'{out}/dish-0{i}-plato.webp', quality=86, method=6)
    print(f'dish-0{i}: recorte {box}, radio {round(r)} px')
