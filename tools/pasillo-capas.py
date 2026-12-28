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
# procedencia, para el catálogo de la biblioteca
Q={'ext':('Pared exterior del pasillo con la luz de su cuadro','Outer hall wall lit by its picture lamp'),'int':('Pared interior del pasillo con la luz de su cuadro','Inner hall wall lit by its picture lamp'),'ext0':('Pared exterior del pasillo, a oscuras','Outer hall wall, unlit'),'int0':('Pared interior del pasillo, a oscuras','Inner hall wall, unlit'),'suelo':('Suelo de madera del pasillo, con su luz','Wooden hall floor with its light'),'techo':('Techo del pasillo, con su luz','Hall ceiling with its light'),'cuadro':('Marco de nogal con filo dorado y paspartú','Walnut frame with gilt edge and mat'),'laton':('Esfera de latón, para el brillo de las lámparas','Brass sphere, for the shine of the lamps')}
g={'model':'Blender 5.3 · Cycles','job':'tools/pasillo.blender.py'};P={}
for n,(es,en) in Q.items():
    f=O/f'{n}.webp';w,h=Image.open(f).size;P[n]={'archivo':f.name,'ancho':w,'alto':h,'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'es':es,'en':en,'generacion':g}
(O/'PROVENANCE.json').write_text(json.dumps({'fecha':'2026-12-28','lote':'El pasillo de los recuerdos','origen':'Render propio: pasillo modelado desde cero en tools/pasillo.blender.py (Blender 5.3 · Cycles), con la luz real de cada lámpara calculada sobre paredes, suelo, techo y marco; pasado a la web con tools/pasillo-capas.py','ia':False,'terceros':'Ninguno','licencia':'Obra propia de la plataforma','piezas':P},ensure_ascii=False,indent=1)+'\n',encoding='utf-8')
print({f.name:f.stat().st_size for f in sorted(O.glob('*.webp'))},E)
