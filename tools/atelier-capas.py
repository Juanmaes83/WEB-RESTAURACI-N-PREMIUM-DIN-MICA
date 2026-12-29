"""De los PNG de tools/atelier.blender.py a la biblioteca: ocho paredes en webp, el marco suelto de la portada y su procedencia.
   python -X utf8 tools/atelier-capas.py <carpeta de los PNG>"""
import sys,json,hashlib
from pathlib import Path
import numpy as np
from PIL import Image
S=Path(sys.argv[1]);O=Path(__file__).resolve().parents[1]/'assets/biblioteca/atelier';O.mkdir(parents=True,exist_ok=True)
ES={'marco':'con marco hondo de roble y fondo de lino','lisa':'sin marco'};EN={'marco':'with a deep oak frame and linen backing','lisa':'with no frame'}
LE={'luz':('con la luz del cuadro encendida','with the picture light on'),'penumbra':('en penumbra','in the dark')};VI={'ancha':('apaisada','landscape'),'alta':('vertical','portrait')}
piezas={}
def guarda(im,n,es,en,q):
    f=O/(n+'.webp');im.convert('RGB').save(f,'WEBP',quality=q,method=6);piezas[n]={'archivo':f.name,'ancho':im.width,'alto':im.height,'bytes':f.stat().st_size,'es':es,'en':en,'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'generacion':{'model':'Blender 5.2 (Cycles)','job':'tools/atelier.blender.py'}};print(f.name,im.size,f.stat().st_size//1024,'KB')
for v in VI:
    for k in ES:
        for l in LE:guarda(Image.open(S/f'pared-{v}-{k}-{l}.png'),f'pared-{v}-{k}-{l}',f'Pared de yeso de una galería, {VI[v][0]}, {ES[k]}, {LE[l][0]}',f'Plaster gallery wall, {VI[v][1]}, {EN[k]}, {LE[l][1]}',93)
# el marco de la portada va sobre el papel de la página: se divide por la pared vacía y solo quedan el marco y su sombra
im,pa=(Image.open(S/f'pared-ancha-{k}-luz.png').convert('RGB') for k in ('marco','lisa'));W,H=im.size;m=W/5.2;c=(W*.38,H*.5)
caja=tuple(round(x) for x in (c[0]-.8*m,c[1]-.8*m,c[0]+.8*m,c[1]+.8*m));a,b=(np.asarray(x.crop(caja)).astype(float) for x in (im,pa))
guarda(Image.fromarray((np.clip(a/np.maximum(b,1),0,1)*np.array([232,229,223])).round().astype('uint8')),'marco','El marco de la galería, vacío y encendido','The empty gallery frame, lit',90)
(O/'PROVENANCE.json').write_text(json.dumps({'fecha':'2026-12-29','lote':'Atelier, piel de Carta Viva','origen':'Imágenes propias: escena modelada, iluminada y calculada en este repositorio. Sin fotos ni modelos de otros.','licencia':'propia','piezas':piezas},ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')
