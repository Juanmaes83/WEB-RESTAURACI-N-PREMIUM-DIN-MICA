"""Los envases: pasa los renders de tools/envases.blender.py a los archivos de la web.
     python3 tools/envases-capas.py <carpeta con un directorio por tipo y mesa/mesa.png> [tipo ...]
   Por tipo escribe assets/biblioteca/envases/_fotogramas/<tipo>/ (el guion bajo: son piezas técnicas, no fotos para el buscador): NN.webp (envase con su sombra), NNm.webp (tres máscaras apiladas a media
   medida: cartón por fuera, por dentro y zona impresa, en la transparencia) y zonas.json. Además mesa.webp. Ver docs/LA-CAJA-QUE-SE-ABRE.md"""
import sys,json,shutil
from pathlib import Path
import numpy as np
from PIL import Image
SRC=Path(sys.argv[1]);OUT=Path(__file__).resolve().parent.parent/'assets/biblioteca/envases';TIPOS=sys.argv[2:] or [p.name for p in sorted(SRC.iterdir()) if (p/'zonas.json').exists()]
OUT.mkdir(parents=True,exist_ok=True)
if (SRC/'mesa/mesa.png').exists():Image.open(SRC/'mesa/mesa.png').convert('RGB').save(OUT/'mesa.webp',quality=86,method=6)
for t in TIPOS:
    d=OUT/'_fotogramas'/t;d.mkdir(parents=True,exist_ok=True);shutil.copy(SRC/t/'zonas.json',d/'zonas.json');peso=0
    # solo máscaras (SOLO_MASCARAS=1 en Blender): las fotos que ya están en la web se quedan
    if not any((SRC/t).glob('[0-9][0-9].png')):
        for p in sorted((SRC/t).glob('[0-9][0-9]m.png')):
            m=np.asarray(Image.open(p).convert('RGB'));h,w=m.shape[:2];tira=np.concatenate([np.asarray(Image.fromarray(m[...,i]).resize((w//2,h//2),Image.LANCZOS)) for i in range(3)]);o=np.zeros((*tira.shape,4),np.uint8);o[...,3]=np.where(tira<10,0,np.where(tira>245,255,tira));Image.fromarray(o,'RGBA').save(d/(p.stem+'.webp'),lossless=True,method=6)
        print(t,'solo máscaras');continue
    for p in sorted((SRC/t).glob('[0-9][0-9].png')):
        im=np.asarray(Image.open(p).convert('RGBA')).astype(np.float32);m=np.asarray(Image.open(p.with_name(p.stem+'m.png')).convert('RGB')).astype(np.float32)
        # el cartón, un punto más blanco: así el color elegido se ve como es, y no apagado
        k=np.clip((m[...,0]+m[...,1])/255,0,1)[...,None];rgb=im[...,:3];luz=255*(1-np.exp(-rgb/255*1.95))/(1-np.exp(-1.95));im[...,:3]=rgb*(1-k)+luz*k
        Image.fromarray(np.clip(im,0,255).astype(np.uint8),'RGBA').save(d/(p.stem+'.webp'),quality=82,alpha_quality=80,method=6)
        h,w=m.shape[:2];tira=np.concatenate([np.asarray(Image.fromarray(m[...,i].astype(np.uint8)).resize((w//2,h//2),Image.LANCZOS)) for i in range(3)]);o=np.zeros((*tira.shape,4),np.uint8);o[...,3]=np.where(tira<10,0,np.where(tira>245,255,tira))
        Image.fromarray(o,'RGBA').save(d/(p.stem+'m.webp'),lossless=True,method=6);peso+=(d/(p.stem+'.webp')).stat().st_size+(d/(p.stem+'m.webp')).stat().st_size
    print(t,len(list(d.glob('??.webp'))),'fotogramas',round(peso/1e6,2),'MB')
# procedencia: al catálogo van el envase abierto y el cerrado de cada tipo; `huella` cubre todos sus archivos
import hashlib
N={'restaurante':('Caja de restaurante','Restaurant box'),'pizza':('Caja de pizza','Pizza box'),'hamburguesa':('Caja de hamburguesa','Burger box'),'wok':('Cubo asiático','Noodle box'),'sushi':('Caja de sushi','Sushi box'),'india':('Caja de curris y naan','Curry and naan box'),'pasteleria':('Caja de pastelería','Pastry box'),'bolsa':('Bolsa de papel','Paper bag')}
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();G={'model':'Blender 5 · Cycles','job':'tools/envases.blender.py'};P={};H={}
if (OUT/'mesa.webp').exists():P['mesa']={'archivo':'mesa.webp','es':'Mesa de madera con luz cálida, para los envases','en':'Wooden table in warm light, for the packaging','sha256':sha(OUT/'mesa.webp'),'generacion':G}
for t,(es,en) in N.items():
    d=OUT/'_fotogramas'/t
    if not (d/'44.webp').exists():continue
    for f,a,b in (('20','abierta y servida','open and filled'),('44','cerrada, sin imprimir','closed, unprinted')):P[f'{t}-{f}']={'archivo':f'_fotogramas/{t}/{f}.webp','es':f'{es}, {a}','en':f'{en}, {b}','sha256':sha(d/(f+'.webp')),'generacion':G}
    H[t]=hashlib.sha256(''.join(sha(p) for p in sorted(d.iterdir())).encode()).hexdigest()
(OUT/'PROVENANCE.json').write_text(json.dumps({'piezas':P,'huella':H},ensure_ascii=False,indent=1)+'\n',encoding='utf-8')
