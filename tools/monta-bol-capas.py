"""Monta tu bol: pasa los renders de tools/monta-bol.blender.py a los archivos de la web.
     python -X utf8 -I tools/monta-bol-capas.py <carpeta de los renders>
   Escribe assets/biblioteca/monta-tu-bol/*.webp, medidas.json y su procedencia. Las sombras se difuminan antes del borde
   del recuadro: si no, un montón encima del arroz enseñaría una esquina recta. Ver docs/MONTA-TU-BOL.md"""
import sys,json,hashlib
from pathlib import Path
import numpy as np
from PIL import Image
SRC=Path(sys.argv[1]);OUT=Path(__file__).resolve().parent.parent/'assets/biblioteca/monta-tu-bol';OUT.mkdir(parents=True,exist_ok=True)
M=json.loads((SRC/'medidas.json').read_text())
LADO={'mesa':1600,'bandeja':300,'monton':330,'bote':360}
paso=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def sombra(im,tipo):
    """solo toca lo que es sombra (negro y a medias): el ingrediente queda como está"""
    a=im.astype(np.float32);h,w=a.shape[:2];y,x=np.mgrid[0:h,0:w];u=(x+.5)/w*2-1;v=(y+.5)/h*2-1
    if tipo=='monton':k=1-paso((np.hypot(u,v)*M['monton']/2-2.5)/1.7);k=k*.85
    else:k=1-paso((np.maximum(abs(u),abs(v))-.84)/.16)
    luz=a[...,:3].max(-1);s=1-paso((luz-10)/26);s=np.where(a[...,3]>=250,0,s);a[...,3]*=1-s*(1-k);return np.clip(a,0,255).astype(np.uint8)
ES={'salmon':('Salmón','Salmon'),'atun':('Atún','Tuna'),'pollo':('Pollo a la plancha','Grilled chicken'),'tofu':('Tofu dorado','Golden tofu'),'langostino':('Langostinos','Prawns'),'aguacate':('Aguacate','Avocado'),'edamame':('Edamame','Edamame'),'pepino':('Pepino','Cucumber'),'mango':('Mango','Mango'),'zanahoria':('Zanahoria','Carrot'),'rabano':('Rábano','Radish'),'maiz':('Maíz','Sweetcorn'),'cebolla-morada':('Cebolla morada','Red onion'),'wakame':('Wakame','Wakame'),'tomate':('Tomate cherry','Cherry tomato'),
 'arroz':('Arroz de sushi','Sushi rice'),'arroz-integral':('Arroz integral','Brown rice'),'quinoa':('Quinoa','Quinoa'),'mezclum':('Mezclum de hojas','Mixed leaves'),'sesamo':('Sésamo','Sesame'),'cebollino':('Cebollino','Chives'),'nori':('Nori','Nori'),'cebolla-crujiente':('Cebolla crujiente','Crispy onion'),'soja':('Soja','Soy sauce'),'mayo-picante':('Mayonesa picante','Spicy mayo'),'sesamo-tostado':('Salsa de sésamo tostado','Toasted sesame sauce'),'aguacate-lima':('Salsa de aguacate y lima','Avocado lime sauce')}
T={'bandeja':('en su bandeja, visto desde arriba','in its tray, seen from above'),'monton':('montón para el bol','portion for the bowl'),'base':('base que llena el bol','base that fills the bowl'),'lluvia':('espolvoreado sobre el bol','sprinkled over the bowl'),'bote':('en biberón de cocina','in a squeeze bottle')}
def nombre(n):
    if n in ('mesa','caja','bandeja-vacia'):return {'mesa':('Mesa de piedra oscura','Dark stone counter'),'caja':('Bol vacío dentro de su caja de cartón','Empty bowl in its cardboard box'),'bandeja-vacia':('Bandeja de acero vacía','Empty steel tray')}[n]
    p,_,r=n.partition('-')
    if p=='tapa':return (f'Tapa de cartón al cerrarse, posición {int(r)+1} de 16',f'Cardboard lid closing, position {int(r)+1} of 16')
    return (f'{ES[r][0]}: {T[p][0]}',f'{ES[r][1]}: {T[p][1]}')
P={};peso=0;sha=lambda b:hashlib.sha256(b).hexdigest()
for f in OUT.glob('*.webp'):f.unlink()
for f in sorted(SRC.glob('*.png')):
    if '.tmp' in f.name:continue
    n=f.stem;tipo=n.split('-')[0];im=Image.open(f)
    if n!='mesa':
        im=im.convert('RGBA')
        if tipo in ('monton','bandeja','bote'):im=Image.fromarray(sombra(np.asarray(im),tipo),'RGBA')
    else:im=im.convert('RGB')
    L=LADO.get(tipo)
    if L and im.width>L:im=im.resize((L,round(im.height*L/im.width)),Image.LANCZOS)
    if n in('base-arroz','bandeja-arroz'):   # el arroz blanco salía gris: más claro y un punto cálido, como a la luz de una barra
        a=np.asarray(im.convert('RGBA'),float);c=255*np.clip(a[...,:3]/255*(1.0,.985,.945),0,1)**.74;im=Image.fromarray(np.dstack([c,a[...,3]]).round().astype('uint8'),'RGBA')
    o=OUT/(n+'.webp');im.save(o,quality=84,alpha_quality=88,method=6);b=o.read_bytes();peso+=len(b);es,en=nombre(n);P[n]={'archivo':o.name,'es':es,'en':en,'sha256':sha(b),'generacion':{'model':'Blender 5 · Cycles','job':'tools/monta-bol.blender.py'}}
(OUT/'medidas.json').write_text(json.dumps(M)+'\n',encoding='utf-8',newline='\n')
(OUT/'PROVENANCE.json').write_text(json.dumps({'piezas':P},ensure_ascii=False,indent=1)+'\n',encoding='utf-8',newline='\n')
print(len(P),'imágenes',round(peso/1e6,2),'MB')
