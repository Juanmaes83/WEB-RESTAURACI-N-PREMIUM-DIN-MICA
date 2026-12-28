"""F6 · de los renders de tools/tocadiscos.blender.py a las capas que usa la página:
     python tools/tocadiscos-capas.py <carpeta de renders>
   base.webp (mesa y plato) · vinilo.webp (el anillo y el eje; la galleta queda hueca) · brazo.webp (tira de fotogramas con su sombra) · medidas.json"""
import sys,json
from pathlib import Path
import numpy as np
from PIL import Image
src=Path(sys.argv[1]);out=Path(__file__).resolve().parents[1]/'assets/biblioteca/tocadiscos';out.mkdir(parents=True,exist_ok=True);m=json.loads((src/'brazo.json').read_text())
base=Image.open(src/'base.png').convert('RGB');W,H=m['ancho'],m['alto'];s=base.width/W;px=lambda x,y:((x+W/2)*s,(H/2-y)*s);base.save(out/'base.webp',quality=86,method=6)
cx,cy=px(*m['centro']);half=(m['vinilo']+.012)*s;box=[round(cx-half),round(cy-half),round(cx+half),round(cy+half)];v=Image.open(src/'vinilo.png').convert('RGB').crop(box)
y,x=np.mgrid[0:v.height,0:v.width]+.5;r=np.hypot(x+box[0]-cx,y+box[1]-cy)/s;edge=lambda d:np.clip(d*s+.5,0,1)
a=np.minimum(edge(m['vinilo']-r),edge(r-m['galleta']));a=np.maximum(a,edge(.036-r))
# la sombra del eje sobre la galleta: lo que oscurece el render respecto al papel
g=np.asarray(v).astype(float).mean(2);ring=(r>.2)&(r<.4);ref=np.median(g[ring]);sh=np.clip(1-g/ref-.03,0,.8)*(r<.2);a=np.maximum(a,sh);rgb=np.asarray(v).copy();rgb[(r>=.037)&(r<.2)]=(20,12,6)
Image.fromarray(np.dstack([rgb,(a*255).astype(np.uint8)]),'RGBA').save(out/'vinilo.webp',quality=88,method=6)
f=[Image.open(src/f'brazo-{k:02d}.png').convert('RGBA') for k in range(m['n'])];k=.6;w,h=round(f[0].width*k),round(f[0].height*k);strip=Image.new('RGBA',(w*len(f),h))
for i,q in enumerate(f):strip.paste(q.resize((w,h),Image.LANCZOS),(i*w,0))
strip.save(out/'brazo.webp',quality=84,method=6)
p=m['eje'];b=[p[0]-2.0,p[0]+1.2,p[1]-3.0,p[1]+1.0]  # el recorte del brazo, como en el render
pct=lambda v:round(v*100,3)
j={'plato':{'x':pct((m['centro'][0]+W/2)/W),'y':pct((H/2-m['centro'][1])/H),'vinilo':pct((box[2]-box[0])/base.width),'galleta':pct(2*m['galleta']/W)},'brazo':{'x':pct((b[0]+W/2)/W),'y':pct((H/2-b[3])/H),'w':pct((b[1]-b[0])/W),'h':pct((b[3]-b[2])/H),'ejex':pct(2.0/3.2),'ejey':pct(1.0/4.0),'paso':m['paso'],'n':m['n'],'inicio':round(m['inicio'],2),'fin':round(m['fin'],2)},'aspecto':[W,H]}
(out/'medidas.json').write_text(json.dumps(j));print(j);print({q.name:q.stat().st_size for q in out.iterdir()})
import re,hashlib
root=out.parents[2];js=root/'tocadiscos.js';t=js.read_text(encoding='utf-8');js.write_text(re.sub(r'/\*medidas\*/.*?/\*fin\*/',lambda _:'/*medidas*/'+json.dumps(j,separators=(',',':'))+'/*fin*/',t),encoding='utf-8')
piezas={n:{'archivo':n+'.webp','ancho':(q:=Image.open(out/(n+'.webp'))).width,'alto':q.height,'bytes':(out/(n+'.webp')).stat().st_size,'sha256':hashlib.sha256((out/(n+'.webp')).read_bytes()).hexdigest()} for n in ('base','vinilo','brazo')}
NOMBRES={'base':('Tocadiscos sobre la mesa, sin disco ni brazo','Turntable on the table, without record or arm'),'vinilo':('Disco de vinilo con la etiqueta en blanco (recorte)','Vinyl record with a blank label (cut-out)'),'brazo':('Brazo del tocadiscos en 13 posiciones, con su sombra (recorte)','Tonearm in 13 positions, with its shadow (cut-out)')}
for k,z in piezas.items():z.update(es=NOMBRES[k][0],en=NOMBRES[k][1],generacion={'model':'Blender 5.3 · Cycles','job':'tools/tocadiscos.blender.py'})
(out/'PROVENANCE.json').write_text(json.dumps({'fecha':'2026-12-28','lote':'F6 · El tocadiscos de las noches','origen':'Render propio: modelo 3D escrito desde cero en tools/tocadiscos.blender.py (Blender 5.3 · Cycles, vista cenital) y separado en capas con tools/tocadiscos-capas.py','ia':False,'terceros':'Ninguno. No reproduce ningún modelo ni marca real','licencia':'Obra propia de la plataforma','piezas':piezas},ensure_ascii=False,indent=1)+'\n',encoding='utf-8')
