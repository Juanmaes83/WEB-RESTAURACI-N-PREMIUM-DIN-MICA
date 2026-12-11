"""Class 40 · Luz rasante: mapas de normales listos para el motor.

Entrada: por cada plato, su recorte (RGBA, el de assets/menu-wall/<marca>/) y el mapa de
normales que Nano Banana 2.1 generó a partir de ese mismo recorte (PNG 1024×1024, ver
assets/relight/PROVENANCE.json). Salida: assets/relight/<marca>/<plato>-normal.webp, 720×720.

Qué hace:
  1. escala el mapa a 720×720 (el recorte se subió a 720×720 sobre gris neutro);
  2. CONVENCIÓN: el prompt pedía OpenGL (+Y arriba), pero el modelo no siempre la respeta.
     Se decide por integrabilidad: con la convención correcta el campo de pendientes
     (-nx/nz, -ny/nz) casi no tiene rotacional; con el verde invertido, sí. Si gana la
     convención DirectX, se invierte el canal verde. Todo sale en OpenGL;
  3. renormaliza cada normal y aplana (128,128,255) fuera del plato usando el alfa del recorte.

Reproducible: mismas entradas, mismos bytes.
Uso: python3 scripts/build-relight-normals.py RAW_DIR
     (RAW_DIR con <marca>-<plato>.png descargados de las URL de PROVENANCE.json)
"""
from PIL import Image
import numpy as np, sys, json, os
from scipy import ndimage as nd

RAW = sys.argv[1]
ITEMS = [('lumina', f'dish-0{i}', f'assets/menu-wall/lumina/dish-0{i}-plato.webp') for i in range(1, 7)] + \
        [('marea', n, f'assets/menu-wall/marea/{n}.webp') for n in ('almejas', 'calamar', 'croquetas', 'pescado', 'pulpo', 'tartar-atun')]

def curl(M, sy):
    nz = np.clip(M[..., 2], .2, 1)
    p = -M[..., 0] / nz
    dzdrow = sy * M[..., 1] / nz
    c = np.gradient(p, axis=0) - np.gradient(dzdrow, axis=1)
    return float(np.abs(c)[64:-64, 64:-64].mean())

report = {}
for brand, name, cut in ITEMS:
    raw = Image.open(f'{RAW}/{brand}-{name}.png').convert('RGB')
    small = np.array(raw.resize((512, 512), Image.LANCZOS)).astype(float) / 127.5 - 1
    small = nd.gaussian_filter(small, (1.5, 1.5, 0))
    gl, dx = curl(small, 1), curl(small, -1)
    flip = dx < gl
    N = np.array(raw.resize((720, 720), Image.LANCZOS)).astype(float) / 127.5 - 1
    if flip:
        N[..., 1] *= -1
    N[..., 2] = np.clip(N[..., 2], .05, 1)
    N /= np.linalg.norm(N, axis=-1, keepdims=True)
    a = np.array(Image.open(cut).convert('RGBA').resize((720, 720), Image.LANCZOS))[..., 3:4].astype(float) / 255
    flat = np.array([0, 0, 1.0])
    N = N * a + flat * (1 - a)
    N /= np.linalg.norm(N, axis=-1, keepdims=True)
    out = np.clip(np.round((N + 1) * 127.5), 0, 255).astype('uint8')
    os.makedirs(f'assets/relight/{brand}', exist_ok=True)
    dst = f'assets/relight/{brand}/{name}-normal.webp'
    Image.fromarray(out).save(dst, quality=92, method=6)
    report[dst] = {'convencionDetectada': 'DirectX (verde invertido)' if flip else 'OpenGL',
                   'rotacionalOpenGL': round(gl, 4), 'rotacionalDirectX': round(dx, 4)}
    print(dst, report[dst])
json.dump(report, open(f'{RAW}/convention-report.json', 'w'), ensure_ascii=False, indent=1)
