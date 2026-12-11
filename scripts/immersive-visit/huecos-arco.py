"""Corte O · borde del arco central de la sala (LÚMINA).

La máscara del corte M2 (huecos.py) dibuja el arco como una curva geométrica y quita el
hierro con `bars`; en la clave sólo sobrevivían las filas casi enteras del marco, con los
extremos en escalón: en móvil se veía una línea oscura y dentada arriba del arco.

Aquí se busca, rayo a rayo, el borde INTERIOR del marco de hierro de la foto, se suaviza y
se corta la máscara actual con esa curva. Sólo cierra hueco (nunca abre): el marco queda
entero y continuo a lo largo de todo el arco, como ya lo están sus montantes verticales.

Uso: python huecos-arco.py <assets/immersive-visit> [salida.webp] [chk.png]
"""
import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter

A = sys.argv[1].rstrip('/\\') + '/'
OUT = sys.argv[2] if len(sys.argv) > 2 else A + 'sala-huecos.webp'
CHK = sys.argv[3] if len(sys.argv) > 3 else None
W, H = 1920, 1072
# el mismo arco que huecos.py: C = arch(.405,.168,.611,.30,.686)
x0, y0, x1, ys, y1 = .405, .168, .611, .30, .686
cx = (x0 + x1) / 2 * W; rx = (x1 - x0) / 2 * W; ry = (ys - y0) * H; cy = ys * H

f = np.array(Image.open(A + 'sala-fondo.webp').convert('RGB')).astype(np.float32)
lum = f @ np.array([.299, .587, .114], np.float32)
old = np.array(Image.open(A + 'sala-huecos.webp'))
if old.shape[0:2] != (H, W): raise SystemExit('tamaño inesperado')
alpha_old = old[..., 3].astype(np.float32)

DARK = 30          # hierro: muy oscuro (el cielo nocturno de la foto ronda 32-45)
def point(t, d):   # d > 0 hacia dentro, en px a lo largo del radio
    return cx - (rx - d) * np.cos(t), cy - (ry - d) * np.sin(t)

angles = np.radians(np.arange(0, 180.5, .5))
inner = []
for t in angles:
    ds = np.arange(-14, 44, .5)
    v = np.array([lum[int(round(min(H - 1, max(0, y)))), int(round(min(W - 1, max(0, x))))]
                  for x, y in (point(t, d) for d in ds)])
    dk = v < DARK
    # primera racha oscura de al menos 2 px: el marco; su final es el borde interior
    i, end = 0, None
    while i < len(ds):
        if dk[i]:
            j = i
            while j + 1 < len(ds) and dk[j + 1]: j += 1
            if ds[j] - ds[i] >= 2: end = ds[j]; break
            i = j + 1
        else: i += 1
    inner.append(np.nan if end is None else end + .5)
inner = np.array(inner)
# huecos (sin marco detectado) por interpolación; luego mediana y media móviles
idx = np.arange(len(inner)); ok = ~np.isnan(inner)
inner = np.interp(idx, idx[ok], inner[ok])
k = 15
pad = np.pad(inner, k, mode='edge')
med = np.array([np.median(pad[i:i + 2 * k + 1]) for i in range(len(inner))])
pad = np.pad(med, 6, mode='edge')
sm = np.convolve(pad, np.ones(13) / 13, mode='valid')

# El arco real no está centrado en el geométrico: cerca de los arranques los rayos cruzan
# el olivo (también oscuro). Ahí se mide por filas, desde fuera hacia dentro: el primer
# tramo oscuro que empieza cerca del borde exterior es el montante; su final, el borde.
A_LO, A_HI = 30, 150
POST_W = 9          # el montante mide 8 px en la foto (columnas 783-790 y 1172-1178)
def side(y, xs, start_max):
    v = lum[y, xs] < DARK
    i = 0
    while i < len(xs) and not v[i]: i += 1
    if i >= len(xs) or abs(xs[i] - xs[0]) > start_max: return np.nan
    j = i
    while j + 1 < len(xs) and v[j + 1] and j - i < POST_W - 1: j += 1
    return xs[j] + (.5 if xs[1] > xs[0] else -.5)
def smooth_rows(v, k=7):
    idx = np.arange(len(v)); ok = ~np.isnan(v)
    v = np.interp(idx, idx[ok], v[ok]); p = np.pad(v, k, mode='edge')
    return np.array([np.median(p[i:i + 2 * k + 1]) for i in range(len(v))])
sel = (np.degrees(angles) >= A_LO) & (np.degrees(angles) <= A_HI)
pts = [point(t, d) for t, d in zip(angles[sel], sm[sel])]
yl0 = int(round(pts[0][1])); yr0 = int(round(pts[-1][1])); yb = int(y1 * H)
xl_out = int(x0 * W) - 6; xr_out = int(x1 * W) + 6
rows_l = np.arange(yl0, yb + 1); rows_r = np.arange(yr0, yb + 1)
xl = smooth_rows(np.array([side(y, np.arange(xl_out, xl_out + 120), 40) for y in rows_l]))
xr = smooth_rows(np.array([side(y, np.arange(xr_out, xr_out - 120, -1), 40) for y in rows_r]))
# empalme suave con la curva en las primeras filas
for arr, p0 in ((xl, pts[0][0]), (xr, pts[-1][0])):
    n = min(12, len(arr))
    arr[:n] = p0 + (arr[:n] - p0) * np.linspace(0, 1, n)
poly = ([(x, y) for x, y in zip(xl[::-1], rows_l[::-1])] + pts +
        [(x, y) for x, y in zip(xr, rows_r)])
lx, rxp = float(np.median(xl[len(xl)//2:])), float(np.median(xr[len(xr)//2:]))
# supermuestreo x4 para un borde suave
S = 4
m = Image.new('L', (W * S, H * S), 0)
ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in poly], fill=255)
inside = np.array(m.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
# zona afectada: sólo el arco central, de la clave a la base
region = np.zeros((H, W), bool)
region[: int(y1 * H) + 1, int(x0 * W) - 4: int(x1 * W) + 5] = True
hole_old = 1 - alpha_old / 255
hole_new = np.where(region, np.minimum(hole_old, inside), hole_old)
alpha = Image.fromarray(np.clip((1 - hole_new) * 255 + .5, 0, 255).astype(np.uint8))
alpha = alpha.filter(ImageFilter.GaussianBlur(.6))
alpha = np.where(region, np.array(alpha), alpha_old.astype(np.uint8))
rgba = Image.merge('RGBA', [Image.new('L', (W, H), 255)] * 3 + [Image.fromarray(alpha)])
rgba.save(OUT, 'WEBP', lossless=True, quality=100, method=6)

if CHK:
    t = Image.open(A + 'terraza.webp').convert('RGB').resize((W, H))
    fo = Image.fromarray(f.astype(np.uint8))
    comp = Image.composite(fo, t, Image.fromarray(alpha))
    box = (740, 150, 1220, 420)
    comp.crop(box).resize((960, 540), Image.LANCZOS).save(CHK)

print(json.dumps({
    'clave_px': round(float(sm[len(sm) // 2]), 1),
    'lados_x': [round(lx, 1), round(rxp, 1)],
    'hueco_antes_pct': round(float(hole_old.mean() * 100), 3),
    'hueco_despues_pct': round(float((1 - alpha / 255).mean() * 100), 3)}))
