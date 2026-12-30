#!/usr/bin/env python3
"""Las letras, servidas desde casa (V4, 30/12/2026).

Baja de Google Fonts las MISMAS letras que pedia la web, una sola vez y en el ordenador de quien trabaja, y escribe:
  assets/fuentes/<familia>/<corte>-<huella>.woff2   el archivo, sin tocar
  assets/fuentes/<familia>/OFL.txt                  su licencia
  assets/fuentes/css/<nombre>.css                   la hoja, con los mismos pesos, tramos y display:swap

Para anadir una letra: una linea en HOJAS, `python3 -I scripts/letras-en-casa.py` y usar la hoja.
De las japonesas solo se guardan los tramos latinos: ningun texto nuestro lleva kanji, y un nombre en kanji sale con la letra del telefono.
"""
import hashlib, re, subprocess
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent / 'assets/fuentes'
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
TEXTO, NUMEROS = 'Instrument+Sans:wght@400..600', 'Barlow+Condensed:wght@600;700'
HOJAS = {
    'web': ['DM+Sans:wght@300;400;500;600', 'Italiana'],
    'italiana': ['Italiana'],
    'playfair': ['Playfair+Display:wght@400..700'],
    'entrada': ['Anton', 'Caveat:wght@500;700', 'Playfair+Display:wght@600;800'],
    'producto': ['Anton', 'DM+Sans:wght@400;500;700;900'],
    'comercial': ['Archivo:wdth,wght@75..125,400..900'],
    'momentos': [NUMEROS, 'Caveat+Brush', TEXTO],
    'pantalla': [NUMEROS, 'Caveat+Brush', TEXTO, 'Playfair+Display:wght@400..700'],
    'enlace': [NUMEROS, TEXTO, 'Playfair+Display:wght@400..700'],
    'cocina': [NUMEROS, TEXTO],
    'movil': [NUMEROS, 'Instrument+Sans:wght@400..700'],
    'fiesta': [TEXTO, 'Playfair+Display'],
    'libro': ['Caveat:wght@500', TEXTO, 'Playfair+Display'],
    'carta-pop': ['Bowlby+One', 'Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800'],
    'carta-premium': ['Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400..600', 'Jost:wght@300..600', TEXTO, 'Schibsted+Grotesk:wght@400..700'],
    'katana': ['Dela+Gothic+One', 'Shippori+Mincho:wght@500;600', 'Zen+Kaku+Gothic+New:wght@400;500;700'],
}
def baja(url):
    return subprocess.check_output(['curl', '-sSf', '--retry', '3', '-A', UA, url])
def main():
    archivos, familias = {}, set()
    (RAIZ / 'css').mkdir(parents=True, exist_ok=True)
    for hoja, pide in HOJAS.items():
        css = baja('https://fonts.googleapis.com/css2?' + '&'.join('family=' + f for f in pide) + '&display=swap').decode()
        sale = [f'/* {", ".join(f.split(":")[0].replace("+", " ") for f in pide)} · licencia OFL · la escribe scripts/letras-en-casa.py */']
        for tramo, regla in re.findall(r'/\* (.*?) \*/\s*(@font-face \{.*?\})', css, re.S):
            if tramo.startswith('['): continue
            familia = re.search(r"font-family: '(.*?)'", regla)[1]
            carpeta = familia.lower().replace(' ', '-')
            url = re.search(r'url\((https://fonts\.gstatic\.com/.*?)\)', regla)[1]
            if url not in archivos:
                datos = baja(url)
                assert datos[:4] == b'wOF2', url
                destino = RAIZ / carpeta / f'{tramo}-{hashlib.sha256(datos).hexdigest()[:8]}.woff2'
                destino.parent.mkdir(exist_ok=True)
                destino.write_bytes(datos)
                archivos[url] = f'../{carpeta}/{destino.name}'
            familias.add((familia, carpeta))
            sale.append(re.sub(r'\s+', ' ', regla.replace(url, archivos[url])).replace("format('woff2')", 'format("woff2")').replace('; }', '}'))
        (RAIZ / 'css' / f'{hoja}.css').write_text('\n'.join(sale) + '\n')
    for familia, carpeta in sorted(familias):
        licencia = baja(f'https://raw.githubusercontent.com/google/fonts/main/ofl/{familia.lower().replace(" ", "")}/OFL.txt')
        assert b'SIL OPEN FONT LICENSE' in licencia.upper(), familia
        (RAIZ / carpeta / 'OFL.txt').write_bytes(licencia)
if __name__ == '__main__':
    main()
