"""Montaje híbrido del plano SUJETO (corte M2): las personas en su propio plano.
Entradas: la foto original aprobada, los planos ya publicados (medio y primer, corte M) y dos
generaciones de Nano Banana 3: `-sujeto` (sólo las personas, alfa nativo) y `-mueble` (el
mobiliario del plano medio SIN las personas, con lo que tapaban reconstruido).
  sujeto = alfa NB3 (limitado a donde estaba el plano medio); color de la foto original, salvo
           donde lo tapa el primer plano (ahí, NB3)
  mueble = alfa NB3; color del plano medio publicado, salvo bajo las personas (ahí, el relleno
           NB3, con borde fundido)
  restos = lo que pintaba el plano medio y no recoge ninguno de los dos: al sujeto si está junto
           a él; si no, al mueble, con sus píxeles originales.
La escena quieta sigue siendo la foto original (se comprueba el compuesto en reposo)."""
import sys, json, hashlib
import numpy as np
from PIL import Image, ImageFilter
W, H = 1920, 1072
A = sys.argv[4] if len(sys.argv) > 4 else 'C:/Users/temp123/repos/wt-m2/assets/immersive-visit'
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def rgba(p): return np.asarray(Image.open(p).convert('RGBA').resize((W, H), Image.LANCZOS), dtype=np.float32)
def rgb(p): return rgba(p)[..., :3]
def mask_img(m): return Image.fromarray((m * 255).astype(np.uint8), 'L')
def feather(mask, grow=4, soft=2.5):
    im = mask_img(mask.astype(np.float32))
    if grow: im = im.filter(ImageFilter.MaxFilter(2 * grow + 1))
    if soft: im = im.filter(ImageFilter.GaussianBlur(soft))
    return np.asarray(im, dtype=np.float32)[..., None] / 255
def near(m, r): return np.asarray(mask_img(m).filter(ImageFilter.MaxFilter(2 * r + 1))) > 0
def despeckle(a, radius=6, min_frac=22 / 169):
    m = mask_img(a > 10).filter(ImageFilter.BoxBlur(radius))
    return np.where((a > 0) & (np.asarray(m, dtype=np.float32) / 255 < min_frac), 0, a)
def grow_within(seed, inside, steps=8):
    """reconstrucción geodésica: crece la semilla sin salirse de `inside` (sin scipy)"""
    m = seed & inside
    for _ in range(steps):
        n = near(m, 1) & inside
        if n.sum() == m.sum(): break
        m = n
    return m
def run(scene, outdir, mode='nb3'):
    O = rgb(f'{scene}-orig.png')
    F = rgba(f'{A}/{scene}-fondo.webp')[..., :3]
    Md, Pr = rgba(f'{A}/{scene}-medio.webp'), rgba(f'{A}/{scene}-primer.webp')
    Mu = rgba(f'{scene}-mueble.png')
    am_old, ap = Md[..., 3], Pr[..., 3]
    zone = near(am_old > 10, 14)                        # NB3 no añade nada fuera del plano medio
    amu = despeckle(Mu[..., 3]) * zone
    if mode == 'diff':
        # mate por DIFERENCIA (0 créditos): lo que pintaba el plano medio y el mueble sin personas
        # ya no tiene (o tiene con otro color, donde se ha reconstruido lo que la persona tapaba)
        D = np.abs(Md[..., :3] - Mu[..., :3]).mean(2)
        D = np.asarray(mask_img(D.clip(0, 255) / 255).filter(ImageFilter.GaussianBlur(1.5)), dtype=np.float32)
        cand = (am_old > 10) & (~(Mu[..., 3] > 10) | (D > 28))
        cand = np.asarray(mask_img(cand).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))) > 0
        cand = despeckle(cand * 255.0, radius=14, min_frac=.35) > 0
        cand = np.asarray(mask_img(cand).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7))) > 0
        asu = cand * am_old
        amu = amu * ~(np.asarray(mask_img(cand).filter(ImageFilter.MinFilter(5))) > 0)
    else:
        asu = despeckle(rgba(f'{scene}-sujeto.png')[..., 3]) * zone
    # restos del plano medio que ninguno recoge
    rest = (am_old > 10) & ~(asu > 10) & ~(amu > 10)
    rest = np.asarray(mask_img(rest).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))) > 0
    to_s = grow_within(rest & near(asu > 10, 3), rest)  # los restos unidos a una persona, con ella
    to_m = rest & ~to_s
    soft = lambda m: np.asarray(mask_img(m).filter(ImageFilter.GaussianBlur(1.2)), dtype=np.float32)
    asu = np.maximum(asu, soft(to_s) * (am_old / 255))
    amu = np.maximum(amu, soft(to_m) * (am_old / 255))
    # colores
    ws = feather(asu > 10)
    base = np.where((am_old > 10)[..., None], Md[..., :3], Mu[..., :3])
    mueble = base * (1 - ws) + Mu[..., :3] * ws
    # el color del plano medio publicado (la foto, salvo bajo el primer plano, donde ya es NB3)
    sujeto = np.where((am_old > 10)[..., None], Md[..., :3], O)
    bleed = np.clip(F.reshape(-1, 3).mean(0) * .35, 0, 255)
    files = {}
    def save(name, arr, alpha, q=84):
        p = f'{outdir}/{scene}-{name}.webp'
        a = alpha.clip(0, 255).astype(np.uint8); c = arr.clip(0, 255).astype(np.uint8).copy(); c[a == 0] = bleed.astype(np.uint8)
        Image.fromarray(np.dstack([c, a]), 'RGBA').save(p, 'WEBP', quality=q, method=6)
        files[name] = {'file': p, 'sha256': sha(p), 'bytes': len(open(p, 'rb').read())}
    save('mueble', mueble, amu); save('sujeto', sujeto, asu)
    # compuesto en reposo: fondo + mueble + sujeto + primer (orden de las capas)
    comp = Image.open(f'{A}/{scene}-fondo.webp').convert('RGBA').resize((W, H))
    for f in (files['mueble']['file'], files['sujeto']['file'], f'{A}/{scene}-primer.webp'):
        comp.alpha_composite(Image.open(f).convert('RGBA').resize((W, H)))
    old = Image.open(f'{A}/{scene}-fondo.webp').convert('RGBA').resize((W, H))
    for f in (f'{A}/{scene}-medio.webp', f'{A}/{scene}-primer.webp'):
        old.alpha_composite(Image.open(f).convert('RGBA').resize((W, H)))
    c, o = np.asarray(comp.convert('RGB'), dtype=np.float32), np.asarray(old.convert('RGB'), dtype=np.float32)
    d, d0 = np.abs(O - c).mean(2), np.abs(O - o).mean(2)
    files['rest'] = {'mean': round(float(d.mean()), 2), 'over40': round(float(100 * (d > 40).mean()), 2),
                     'antes': {'mean': round(float(d0.mean()), 2), 'over40': round(float(100 * (d0 > 40).mean()), 2)},
                     'cover': {'sujeto': round(float(100 * (asu > 128).mean()), 2), 'mueble': round(float(100 * (amu > 128).mean()), 2)},
                     'restos': {'sujeto': round(float(100 * to_s.mean()), 2), 'mueble': round(float(100 * to_m.mean()), 2)}}
    comp.convert('RGB').resize((960, 536)).save(f'comp4-{scene}.png')
    return files
if __name__ == '__main__':
    scene, outdir = sys.argv[1:3]
    r = run(scene, outdir, sys.argv[3] if len(sys.argv) > 3 else 'nb3')
    r['rest']['mode'] = sys.argv[3] if len(sys.argv) > 3 else 'nb3'
    json.dump(r, open(f'export-sujeto-{scene}.json', 'w'), indent=1)
    print(scene, json.dumps(r['rest']), {k: v['bytes'] for k, v in r.items() if k != 'rest'})
