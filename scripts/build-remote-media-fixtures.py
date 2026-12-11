#!/usr/bin/env python3
"""Regenera tests/fixtures/remote-media/ a partir de las fotos REALES de cloudfront.

Solo para pruebas (ver tests/support/local-resources.mjs). Necesita red hasta
d8j0ntlcm91z4.cloudfront.net y Pillow (pip install pillow).

  python3 scripts/build-remote-media-fixtures.py            # regenera las que ya están
  python3 scripts/build-remote-media-fixtures.py --scan     # además añade las URLs nuevas del repo

Cada copia es la misma foto con las mismas dimensiones (encuadre, proporción y tamaño
natural intactos), recomprimida a WebP. Si el original de una URL ha cambiado (sha256),
lo dice.
"""
import hashlib, io, json, os, re, subprocess, sys, urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIX = os.path.join(ROOT, 'tests', 'fixtures', 'remote-media')
MAN = os.path.join(FIX, 'manifest.json')
QUALITY = 78
RX = re.compile(r'https://d8j0ntlcm91z4\.cloudfront\.net/[^"\' )]+')


def repo_urls():
    out = subprocess.run(['git', 'grep', '-hoE', RX.pattern, '--', '*.js', '*.json', '*.html', '*.css'],
                         cwd=ROOT, capture_output=True, text=True).stdout
    return sorted({u for u in out.split() if not u.startswith('https://d8j0ntlcm91z4.cloudfront.net/"')})


def used_in(name):
    out = subprocess.run(['git', 'grep', '-lF', name, '--', '*.js', '*.json', '*.html', '*.css'],
                         cwd=ROOT, capture_output=True, text=True).stdout
    return sorted(p for p in out.split() if not p.startswith('tests/fixtures/'))


def main():
    man = json.load(open(MAN, encoding='utf-8'))
    known = {f['url']: f for f in man['files']}
    urls = list(known)
    if '--scan' in sys.argv:
        urls = sorted(set(urls) | set(repo_urls()))
    files = []
    for url in urls:
        raw = urllib.request.urlopen(url, timeout=60).read()
        sha = hashlib.sha256(raw).hexdigest()
        old = known.get(url)
        if old and old.get('originalSha256') != sha:
            print(f'AVISO: el original cambió: {url}')
        im = Image.open(io.BytesIO(raw))
        name = os.path.basename(url.split('?')[0])
        out = os.path.splitext(name)[0] + '.webp'
        im.save(os.path.join(FIX, out), 'WEBP', quality=QUALITY, method=6)
        files.append({'original': name, 'url': url, 'file': out, 'width': im.size[0], 'height': im.size[1],
                      'originalBytes': len(raw), 'originalSha256': sha, 'usedIn': used_in(name)})
        print(f'{out}  {im.size[0]}×{im.size[1]}  {os.path.getsize(os.path.join(FIX, out)) // 1024} KB')
    man['files'] = files
    man['quality'] = QUALITY
    with open(MAN, 'w', encoding='utf-8') as fh:
        json.dump(man, fh, ensure_ascii=False, indent=2)
        fh.write('\n')


if __name__ == '__main__':
    main()
