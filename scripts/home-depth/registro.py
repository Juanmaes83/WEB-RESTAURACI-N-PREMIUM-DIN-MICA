"""Registro de una capa de Nano Banana 3 sobre la foto de origen (escala + desplazamiento).
NB3 a veces reencuadra unos píxeles aunque se le pida el mismo encuadre (en Origen, un halo en
bandeja y gambas al componer). Se busca la escala s y el desplazamiento (dx, dy) que minimizan la
diferencia media con la foto en los píxeles de la capa (alfa > 128; en el plano lejano, la franja
superior de pared, que no tapa ningún objeto), de grueso a fino, y se reescribe la capa alineada
al tamaño de la foto. La original de NB3 se guarda como <capa>-nb3.png.
uso: registro.py <escena> <capa> [<capa> ...]"""
import sys, shutil, os
import numpy as np
from PIL import Image
def load(p, mode): return Image.open(p).convert(mode)
def warp(im, size, s, dx, dy):
    W, H = size
    # el centro de la capa va al centro de la foto + (dx, dy), escalado s respecto al tamaño de la foto
    a = im.width / (W * s); e = im.height / (H * s)
    c = im.width / 2 - a * (W / 2 + dx); f = im.height / 2 - e * (H / 2 + dy)
    return im.transform(size, Image.AFFINE, (a, 0, c, 0, e, f), resample=Image.BICUBIC)
def score(O, L, M):
    d = np.abs(O - L[..., :3]).mean(2)
    return float((d * M).sum() / max(M.sum(), 1))
def register(scene, layer):
    O_im = load(f'{scene}-orig.png', 'RGB'); size = O_im.size
    raw = f'{scene}-{layer}-nb3.png'
    if not os.path.exists(raw): shutil.copyfile(f'{scene}-{layer}.png', raw)
    L_im = load(raw, 'RGBA')
    best = (1e9, 1.0, 0.0, 0.0)
    for k, (scales, shifts) in enumerate([(np.arange(.96, 1.041, .01), np.arange(-48, 49, 8)),
                                          (None, np.arange(-8, 9, 2)), (None, np.arange(-2, 2.1, 1))]):
        q = [8, 4, 2][k]; sz = (size[0] // q, size[1] // q)
        O = np.asarray(O_im.resize(sz), dtype=np.float32)
        b0 = best
        sc = scales if scales is not None else b0[1] + np.array([-.006, -.003, 0, .003, .006]) / (k)
        for s in sc:
            for dx in (shifts + (b0[2] if k else 0)):
                for dy in (shifts + (b0[3] if k else 0)):
                    L = np.asarray(warp(L_im.resize(sz), sz, s, dx / q, dy / q), dtype=np.float32)
                    if layer == 'lejos':
                        M = np.zeros(L.shape[:2], np.float32); M[: sz[1] // 4] = 1
                    else:
                        M = (L[..., 3] > 128).astype(np.float32)
                    v = score(O, L, M)
                    if v < best[0]: best = (v, float(s), float(dx), float(dy))
    v, s, dx, dy = best
    out = warp(L_im, size, s, dx, dy)
    if layer == 'lejos': out = out.convert('RGB')
    out.save(f'{scene}-{layer}.png')
    before = score(np.asarray(O_im, np.float32), np.asarray(L_im.resize(size), np.float32),
                   (np.asarray(L_im.resize(size))[..., 3] > 128).astype(np.float32) if layer != 'lejos' else np.r_[np.ones((size[1] // 4, size[0])), np.zeros((size[1] - size[1] // 4, size[0]))].astype(np.float32))
    print(f'{scene}-{layer}: escala {s:.4f}, dx {dx:+.0f}, dy {dy:+.0f} px · diferencia {before:.1f} → {v:.1f}')
if __name__ == '__main__':
    for layer in sys.argv[2:]: register(sys.argv[1], layer)
