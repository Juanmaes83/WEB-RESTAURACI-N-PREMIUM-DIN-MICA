"""La hamburguesa al scroll · de los renders a la biblioteca (28/12/2026).
     python3 -I tools/hamburguesa-capas.py <carpeta de renders> <foto montada.png>
   Recorta cada ingrediente a lo que ocupa, lo guarda en dos tamaños (g/ y m/), apunta su sitio en centímetros en medidas.json, copia esas medidas
   dentro de hamburguesa.js y rehace PROVENANCE.json y PROVENANCE.md. No toca el color."""
import sys,json,math,hashlib,re
from pathlib import Path
import numpy as np
from PIL import Image
R=Path(sys.argv[1]);MONT=Path(sys.argv[2]);RAIZ=Path(__file__).resolve().parent.parent;D=RAIZ/'assets/biblioteca/hamburguesa'
cam=json.loads((R/'camara.json').read_text());W0,K=cam['ancho'],cam['px_cm'];CENTRO=4.25*math.cos(math.radians(cam['elev']))
NOM={'pan-abajo':('Pan de abajo','Bottom bun'),'salsa':('Salsa','Sauce'),'lechuga':('Lechuga','Lettuce'),'tomate':('Tomate','Tomato'),'carne':('Carne','Beef patty'),'queso':('Queso','Cheese'),'cebolla':('Cebolla','Onion'),'pepinillo':('Pepinillo','Pickle'),'pan-arriba':('Pan de arriba','Top bun'),'bote':('Bote de salsa','Sauce bottle'),'chorro':('Chorro de salsa','Sauce stream'),'peana':('Peana de madera','Wooden stand'),'mesa':('Mesa','Table')}
for q in ('g','m'):(D/q).mkdir(parents=True,exist_ok=True)
P={};peso={'g':0,'m':0}
def guarda(im,q,n,cal):
    f=D/q/(n+'.webp');im.save(f,'WEBP',quality=cal,alpha_quality=92,method=6);peso[q]+=f.stat().st_size
for f in sorted(R.glob('*.png')):
    n=f.stem
    if n.endswith('.tmp'):continue
    im=Image.open(f);w,h=im.size;k_=w/(W0*(4.4 if n.startswith('mesa') else 1));K_=K*k_;cx,cy=w/2,h/2
    if n=='bote':cy+=.16*w
    if n.startswith('mesa'):
        a=np.asarray(im.convert('RGB'));x=np.linspace(0,1,w)[None];y=np.linspace(0,1,h)[:,None];s=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1));al=s(x/.10)*s((1-x)/.10)*s(y/.16)*s((1-y)/.10);im=Image.fromarray(np.dstack([a,(al*255).astype(np.uint8)]),'RGBA');b=(0,0,w,h)
    else:
        a=np.asarray(im);ys,xs=np.where(a[...,3]>2);b=(max(0,xs.min()-2),max(0,ys.min()-2),min(w,xs.max()+3),min(h,ys.max()+3));im=im.crop(b)
        if n!='chorro' and (b[0]==0 or b[2]==w or b[1]==0 or b[3]==h):print('OJO: toca el borde',n,b,(w,h))
    P[n]=[round(float(v),3) for v in ((b[0]-cx)/K_,CENTRO+(cy-b[1])/K_,(b[2]-b[0])/K_,(b[3]-b[1])/K_)]
    cal=80 if n.startswith('mesa') else 86;guarda(im,'g',n,cal);guarda(im.resize((max(1,round(im.width*.56)),max(1,round(im.height*.56))),Image.LANCZOS),'m',n,cal-2)
# la foto fija: la hamburguesa montada, con los bordes fundidos para que siente bien en cualquier pantalla
im=Image.open(MONT).convert('RGB');w,h=im.size;x=np.linspace(0,1,w)[None];y=np.linspace(0,1,h)[:,None];s=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1));al=s(x/.09)*s((1-x)/.09)*s(y/.05)*s((1-y)/.10);Image.fromarray(np.dstack([np.asarray(im),(al*255).astype(np.uint8)]),'RGBA').save(D/'montada.webp','WEBP',quality=84,method=6)
M={'elev':cam['elev'],'piezas':P};(D/'medidas.json').write_text(json.dumps(M,indent=1,ensure_ascii=False)+'\n',encoding='utf-8',newline='\n')
js=RAIZ/'hamburguesa.js';t=js.read_bytes().decode();t=re.sub(r'/\*medidas\*/.*?/\*fin\*/',lambda _:'/*medidas*/'+json.dumps(M,separators=(',',':'))+'/*fin*/',t,flags=re.S);js.write_bytes(t.encode())
def nombre(n):
    base=next(k for k in sorted(NOM,key=len,reverse=True) if n.startswith(k));r=n[len(base):].strip('-');q={'suelto':(', sola',' on its own'),'montado':(', en su sitio',' in place'),'frio':(', con el queso sin fundir',' with cold cheese'),'0':(', vacía',', empty'),'1':(', con la sombra de la hamburguesa',' with the burger’s shadow'),'':('','')}.get(r)
    if not q:q=(f', inclinada {r[1:]}°',f' tilted {r[1:]}°') if r[0]=='g' else (f', paso {int(r[1:])+1}',f', step {int(r[1:])+1}')
    return [NOM[base][0]+q[0],NOM[base][1]+q[1]]
pz={}
for f in sorted(D.rglob('*.webp')):
    k=f.relative_to(D).as_posix();n=nombre(f.stem) if f.stem!='montada' else ['Hamburguesa montada','Burger, built'];w,h=Image.open(f).size;chica=k.startswith('m/');pz[k[:-5].replace('/','-')]={'archivo':k,'ancho':w,'alto':h,'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'es':n[0]+(' (móvil)' if chica else ''),'en':n[1]+(' (phone)' if chica else ''),'generacion':{'model':'Blender 5.2 · Cycles','job':'tools/hamburguesa.blender.py'}}
(D/'PROVENANCE.json').write_text(json.dumps({'fecha':'2026-12-28','lote':'La hamburguesa al scroll','origen':'Render propio: hamburguesa modelada desde cero en tools/hamburguesa.blender.py (Blender 5.2 · Cycles) y recortada con tools/hamburguesa-capas.py. Es de demostración: no es el plato de ningún local','ia':False,'terceros':'Ninguno','licencia':'Obra propia de la plataforma','piezas':pz},indent=1,ensure_ascii=False)+'\n',encoding='utf-8',newline='\n')
(D/'PROVENANCE.md').write_text('# Hamburguesa · procedencia\n\nRender propio del 28/12/2026 con Blender (Cycles): `tools/hamburguesa.blender.py`, recortado con `tools/hamburguesa-capas.py`.\n\n- Sin IA. Sin texturas, modelos ni fotos de fuera.\n- Es una hamburguesa de **demostración**: no es el plato de ningún local.\n- `montada.webp` es la foto entera. `g/` y `m/` guardan cada ingrediente, en grande y para móvil. `medidas.json` dice dónde va cada uno, en centímetros.\n',encoding='utf-8',newline='\n')
print(len(P),'piezas · g',round(peso['g']/1e6,2),'MB · m',round(peso['m']/1e6,2),'MB')
