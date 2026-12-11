"""CLASS 27 — STAGED PLATING · runtime builder.

Takes the raw Blender renders (render-pieces.py) and writes the runtime set:

  assets/staged-plating/<set>/<piece>.webp      cropped to the alpha silhouette
  assets/staged-plating/<set>/manifest.json     size of every piece in scene units

Every piece is rendered at the SAME pixels-per-unit, so `units` is a physical size:
the engine can size a tuna slice relative to the plate without any hand calibration.

  python -I scripts/staged-plating/build-runtime.py --raw <raw-dir> --set lumina
"""
import argparse, json, os
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('--raw', required=True)
ap.add_argument('--set', required=True)
ap.add_argument('--quality', type=int, default=88)
a = ap.parse_args()

root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
src = os.path.join(a.raw, a.set)
dst = os.path.join(root, 'assets', 'staged-plating', a.set)
os.makedirs(dst, exist_ok=True)
render = json.load(open(os.path.join(src, 'render-manifest.json')))
ppu = render['ppu']
ALPHA_FLOOR = 6          # the plate's shadow catcher leaves a sub-visible haze: clear it
MAX_EDGE = {'plate': 1200}

out = {'set': a.set, 'ppu': ppu, 'elevation': render['elevation'], 'pieces': {}}
for name, meta in render['pieces'].items():
    im = Image.open(os.path.join(src, name + '.png')).convert('RGBA')
    r, g, b, al = im.split()
    al = al.point(lambda v: 0 if v <= ALPHA_FLOOR else v)
    if meta['ingredient'] == 'plate':
        # The shadow catcher spreads a faint, very wide shadow. Keep the contact shadow
        # only: fade alpha outside an ellipse 8% larger than the opaque plate body.
        body = al.point(lambda v: 255 if v > 200 else 0).getbbox()
        cx, cy = (body[0] + body[2]) / 2, (body[1] + body[3]) / 2 + (body[3] - body[1]) * 0.04
        rx, ry = (body[2] - body[0]) / 2 * 1.06, (body[3] - body[1]) / 2 * 1.14
        mask = Image.new('L', im.size, 0)
        mp = mask.load()
        for y in range(im.height):
            dy = ((y - cy) / ry) ** 2
            for x in range(0, im.width):
                d = ((x - cx) / rx) ** 2 + dy
                mp[x, y] = 255 if d <= 0.86 else (0 if d >= 1 else int(255 * (1 - d) / 0.14))
        from PIL import ImageChops
        al = ImageChops.multiply(al, mask)
    im = Image.merge('RGBA', (r, g, b, al))
    box = al.getbbox()
    pad = int(round(max(box[2] - box[0], box[3] - box[1]) * 0.02))
    box = (max(0, box[0] - pad), max(0, box[1] - pad), min(im.width, box[2] + pad), min(im.height, box[3] + pad))
    im = im.crop(box)
    units_w, units_h = im.width / ppu, im.height / ppu
    edge = MAX_EDGE.get(name, 560)
    if max(im.size) > edge:
        k = edge / max(im.size)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    path = os.path.join(dst, name + '.webp')
    im.save(path, 'WEBP', quality=a.quality, method=6)
    out['pieces'][name] = {
        'file': f'assets/staged-plating/{a.set}/{name}.webp',
        'ingredient': meta['ingredient'],
        'px': [im.width, im.height],
        'units': [round(units_w, 3), round(units_h, 3)],
        'kb': round(os.path.getsize(path) / 1024, 1),
    }
    print(f"{name:10s} {im.width:4d}x{im.height:<4d} {units_w:6.2f}u {out['pieces'][name]['kb']:6.1f}KB")

json.dump(out, open(os.path.join(dst, 'manifest.json'), 'w'), indent=2)
print('wrote', dst)
