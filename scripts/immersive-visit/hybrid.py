"""Montaje hÃ­brido de los planos (corte M).
Nano Banana 3 aporta el MATE de cada plano (alfa nativo) y el RELLENO de lo que queda oculto
detrÃ¡s; los pÃ­xeles visibles salen de la foto original aprobada. AsÃ­ la escena quieta es la
foto original, y al moverse se ve lo que habÃ­a detrÃ¡s (relleno de NB3).
  fondo  = original fuera de los objetos (con margen), relleno NB3 bajo ellos (borde fundido)
  medio  = alfa NB3; color original salvo donde lo tapa el primer plano (ahÃ­, NB3)
  primer = alfa NB3; color original
DespuÃ©s, limpieza de alfa de la skill nano-banana-parallax (clean-rgba: motas aisladas fuera,
color de relleno en los pÃ­xeles transparentes)."""
import sys, json, hashlib
import numpy as np
from PIL import Image, ImageFilter
W, H = 1920, 1072
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def rgb(p): return np.asarray(Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS), dtype=np.float32)
def rgba(p): return np.asarray(Image.open(p).convert('RGBA').resize((W, H), Image.LANCZOS), dtype=np.float32)
def feather(mask, grow=5, soft=3):
    im = Image.fromarray((mask * 255).astype(np.uint8), 'L')
    if grow: im = im.filter(ImageFilter.MaxFilter(2 * grow + 1))
    if soft: im = im.filter(ImageFilter.GaussianBlur(soft))
    return np.asarray(im, dtype=np.float32)[..., None] / 255
def despeckle(a, radius=6, min_frac=22 / 169):
    m = Image.fromarray(((a > 10) * 255).astype(np.uint8), 'L').filter(ImageFilter.BoxBlur(radius))
    frac = np.asarray(m, dtype=np.float32) / 255
    return np.where((a > 0) & (frac < min_frac), 0, a)
def run(scene, outdir, prefix, grow=5, added=()):
    """added: planos que NO están en la foto (un elemento nuevo de primer término): su color sale de NB3"""
    O = rgb(f'{scene}-orig.png')
    F = rgb(f'{scene}-lejos.png')
    Mi, Pi = rgba(f'{scene}-medio.png'), rgba(f'{scene}-primer.png')
    am, ap = despeckle(Mi[..., 3]), despeckle(Pi[..., 3])
    apf = np.zeros_like(ap) if 'primer' in added else ap  # huella del primer plano en la foto
    # restos: lo que NB3 quitó del fondo junto a un objeto pero que su mate no recoge (patas de
    # silla, bajos de un abrigo) se queda pegado al fondo y «se despega» al moverse; se promueve
    # al plano más cercano que lo toca, con los píxeles originales
    D = np.abs(F - O).mean(2)
    D = np.asarray(Image.fromarray(D.clip(0, 255).astype(np.uint8), 'L').filter(ImageFilter.GaussianBlur(2)), dtype=np.float32)
    def near(a, r):
        return np.asarray(Image.fromarray(((a > 10) * 255).astype(np.uint8), 'L').filter(ImageFilter.MaxFilter(2 * r + 1))) > 0
    E = (D > 30) & ~(am > 10) & ~(apf > 10)
    E = np.asarray(Image.fromarray((E * 255).astype(np.uint8), 'L').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(5))) > 0
    promoted = {}
    for name, a in (('primer', apf), ('medio', am)):
        zone = E & near(a, 36)
        soft = np.asarray(Image.fromarray((zone * 255).astype(np.uint8), 'L').filter(ImageFilter.GaussianBlur(1.2)), dtype=np.float32)
        promoted[name] = round(float(100 * zone.mean()), 2)
        if name == 'primer': ap = np.maximum(ap, soft); apf = np.maximum(apf, soft)
        else: am = np.maximum(am, soft * (ap < 128))
        E = E & ~zone
    wf = feather(((am > 10) | (apf > 10)).astype(np.float32), grow)
    fondo = O * (1 - wf) + F * wf
    wm = feather((apf > 10).astype(np.float32), grow)
    medio = O * (1 - wm) + Mi[..., :3] * wm
    primer = Pi[..., :3] if 'primer' in added else O
    bleed = np.clip(F.reshape(-1, 3).mean(0) * .35, 0, 255)
    files = {}
    def save(name, arr, alpha=None, q=84):
        p = f'{outdir}/{prefix}-{name}.webp'
        if alpha is None:
            Image.fromarray(arr.clip(0, 255).astype(np.uint8), 'RGB').save(p, 'WEBP', quality=q, method=6)
        else:
            a = alpha.astype(np.uint8); c = arr.clip(0, 255).astype(np.uint8).copy(); c[a == 0] = bleed.astype(np.uint8)
            Image.fromarray(np.dstack([c, a]), 'RGBA').save(p, 'WEBP', quality=q, method=6)
        files[name] = {'file': p, 'sha256': sha(p), 'bytes': len(open(p, 'rb').read())}
    save('fondo', fondo, q=82); save('medio', medio, am); save('primer', primer, ap)
    # compuesto en reposo (decodificado de los WebP, como lo verÃ¡ el navegador)
    comp = Image.open(files['fondo']['file']).convert('RGBA')
    for k in ('medio', 'primer'): comp.alpha_composite(Image.open(files[k]['file']).convert('RGBA'))
    c = np.asarray(comp.convert('RGB'), dtype=np.float32)
    d = np.abs(O - c).mean(2)
    files['rest'] = {'mean': round(float(d.mean()), 2), 'over40': round(float(100 * (d > 40).mean()), 2),
                     'promoted': promoted, 'cover': {'medio': round(float(100 * (am > 128).mean()), 1), 'primer': round(float(100 * (ap > 128).mean()), 1)}}
    comp.convert('RGB').resize((960, 536)).save(f'comp-{scene}.png')
    return files
if __name__ == '__main__':
    scene, outdir, prefix = sys.argv[1:4]
    r = run(scene, outdir, prefix, added=tuple(sys.argv[4].split(',')) if len(sys.argv) > 4 else ())
    json.dump(r, open(f'export-{scene}.json', 'w'), indent=1)
    print(scene, json.dumps(r['rest']), {k: v['bytes'] for k, v in r.items() if k != 'rest'})
