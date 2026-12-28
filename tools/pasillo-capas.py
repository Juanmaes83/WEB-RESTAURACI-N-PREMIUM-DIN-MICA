"""Pasa la luz de tools/pasillo.blender.py a los archivos de la web.   python3 tools/pasillo-capas.py <carpeta con los .npy>
   Cada .webp guarda la luz como (luz/escala)^(1/2.2): la página deshace la cuenta y multiplica por el color de la pared. Escalas y medidas, en medidas.json.
   Escribe también las medidas dentro de pasillo-recuerdos.js, para que el render y la página no puedan decir cosas distintas."""
import sys,json,re,hashlib
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter
S=Path(sys.argv[1]);R=Path(__file__).resolve().parent.parent;O=R/'assets/biblioteca/pasillo';O.mkdir(parents=True,exist_ok=True);M=json.loads((S/'medidas.json').read_text());GRIS=.36;E={}
for n,yeso in (('ext',1),('int',1),('ext0',1),('int0',1),('techo',1),('suelo',0),('cuadro',0)):
    a=np.load(S/f'{n}.npy')/(GRIS if yeso else 1);e=float(np.percentile(a,99.7));E[n]=round(e,4);b=np.clip(a/e,0,1)**(1/2.2)
    im=Image.fromarray((b*255+.5).astype(np.uint8))
    # el grano del cálculo: se quita solo donde es grano (mediana de 3) y el dibujo del yeso y la madera se queda
    if n in('techo','ext0','int0'):im=im.filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    im.save(O/f'{n}.webp',quality=84,method=6)
lt=np.asarray(Image.open(S/'laton.png').convert('RGBA')).astype(float)/255;rgb=1-np.exp(-lt[...,:3]*1.6);h,w=rgb.shape[:2];Image.fromarray((np.clip(rgb,0,1)**(1/2.2)*255).astype(np.uint8)).resize((128,128),Image.LANCZOS).save(O/'laton.webp',quality=90,method=6)
M['luz']=E;(O/'medidas.json').write_text(json.dumps(M,indent=1)+'\n')
p=R/'pasillo-recuerdos.js'
if p.exists():
    t=p.read_text();n=re.sub(r'/\*medidas\*/.*?/\*fin\*/','/*medidas*/'+json.dumps(M,separators=(',',':'))+'/*fin*/',t,flags=re.S);p.write_text(n)
print({f.name:f.stat().st_size for f in sorted(O.glob('*.webp'))},E)
