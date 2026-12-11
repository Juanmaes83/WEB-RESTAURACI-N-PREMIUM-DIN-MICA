"""Registro foto → primer fotograma del clip (escala sx, sy y desplazamiento), sólo numpy + PIL.
Modelo: el fotograma (1280×720) muestra la foto escalada por (sx, sy) respecto a 'llenar el marco'
y desplazada (tx, ty) px. Búsqueda gruesa con correlación de fase y refinado local."""
import sys, json
import numpy as np
from PIL import Image

def gray(im, size):
    return np.asarray(im.convert('L').resize(size, Image.LANCZOS), dtype=np.float64)

def warp(photo, sx, sy, tx, ty, size=(1280, 720)):
    """la foto escalada para LLENAR el marco (estirada), por (sx,sy) alrededor del centro, y desplazada"""
    W, H = size
    w, h = round(W * sx), round(H * sy)
    big = photo.resize((w, h), Image.LANCZOS)
    out = Image.new(photo.mode, size)
    out.paste(big, (round((W - w) / 2 + tx), round((H - h) / 2 + ty)))
    return out

def phase(a, b):
    A = np.fft.fft2(a - a.mean()); B = np.fft.fft2(b - b.mean())
    R = A * np.conj(B); R /= np.abs(R) + 1e-9
    r = np.fft.ifft2(R).real
    y, x = np.unravel_index(np.argmax(r), r.shape)
    if y > r.shape[0] / 2: y -= r.shape[0]
    if x > r.shape[1] / 2: x -= r.shape[1]
    return x, y, r.max()

def err(photo, frame, sx, sy, tx, ty):
    w = np.asarray(warp(photo, sx, sy, tx, ty).convert('RGB'), dtype=np.float64)
    f = np.asarray(frame.convert('RGB'), dtype=np.float64)
    m = 40  # sin bordes
    return np.abs(w - f)[m:-m, m:-m].mean()

def register(photo_p, frame_p):
    photo = Image.open(photo_p).convert('RGB'); frame = Image.open(frame_p).convert('RGB')
    S = (320, 180); f = gray(frame, S)
    best = None
    for sx in np.arange(.9, 1.16, .01):
        for sy in np.arange(.9, 1.16, .01):
            w = gray(warp(photo, sx, sy, 0, 0), S)
            x, y, c = phase(f, w)
            if best is None or c > best[0]: best = (c, sx, sy, x * 4, y * 4)
    _, sx, sy, tx, ty = best
    e = err(photo, frame, sx, sy, tx, ty)
    step = [.004, .004, 2, 2]
    for _ in range(40):  # descenso por coordenadas
        improved = False
        for i in range(4):
            for d in (-1, 1):
                p = [sx, sy, tx, ty]; p[i] += d * step[i]
                e2 = err(photo, frame, *p)
                if e2 < e: e, (sx, sy, tx, ty), improved = e2, p, True
        if not improved:
            step = [s / 2 for s in step]
            if step[0] < .0005: break
    return dict(sx=round(float(sx), 4), sy=round(float(sy), 4), tx=round(float(tx), 1), ty=round(float(ty), 1), err=round(float(e), 2),
                stretched=round(float(err(photo, frame, 1, 1, 0, 0)), 2))

if __name__ == '__main__':
    out = {}
    for n in sys.argv[1:]:
        out[n] = register(f'{n}.png', f'f0-{n}.png'); print(n, out[n], flush=True)
    old = json.load(open('reg.json')) if __import__('os').path.exists('reg.json') else {}
    old.update(out); json.dump(old, open('reg.json', 'w'), indent=1)
