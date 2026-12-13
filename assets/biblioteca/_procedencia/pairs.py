# recorte común para parejas entera/partida: misma caja para las dos, así se superponen
import sys,json,os,hashlib
import numpy as np,cv2
from PIL import Image
from rembg import new_session,remove
import os as _o
B=_o.environ.get('BIB_WORK','bib-work')  # carpeta de trabajo (raw/, manifest.json, jobs.json);OUT='assets/biblioteca/chocolateria'
jobs=json.load(open(B+'/jobs.json'));s=new_session('birefnet-general-lite')
for base in ['chocolate-negro','chocolate-leche-avellana','chocolate-blanco-frambuesa','chocolate-naranja','turron-alicante','chocolate-sal']:
    ims={k:Image.open(f'{B}/raw/{base}-{k}.png').convert('RGB') for k in ('entera','partida')}
    g={k:cv2.cvtColor(np.array(v),cv2.COLOR_RGB2GRAY).astype(np.float32) for k,v in ims.items()}
    (dx,dy),_=cv2.phaseCorrelate(g['entera'],g['partida'])
    al={}
    for k,v in ims.items():
        a=np.array(remove(v,session=s))[:,:,3].astype(np.float32)
        lab=cv2.cvtColor(np.array(v),cv2.COLOR_RGB2LAB).astype(np.float32)
        c=np.concatenate([lab[:40,:40].reshape(-1,3),lab[:40,-40:].reshape(-1,3),lab[-40:,:40].reshape(-1,3),lab[-40:,-40:].reshape(-1,3)]).mean(0)
        d=np.sqrt(((lab-c)**2).sum(2))          # distancia al gris del fondo
        bgl=(d<9)
        if base in ('chocolate-negro','chocolate-naranja','chocolate-leche-avellana'):
            # tableta oscura: todo lo claro y neutro dentro de la máscara es fondo o brillo del fondo
            bgl|=(lab[:,:,0]>100)&(np.abs(lab[:,:,1]-128)<7)&(np.abs(lab[:,:,2]-128)<9)
        bgl=bgl.astype(np.uint8)
        bgl=cv2.morphologyEx(bgl,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
        keep=1-cv2.GaussianBlur(bgl.astype(np.float32),(0,0),1.0)
        al[k]=(a*keep).clip(0,255).astype(np.uint8)
    u=np.maximum(al['entera'],al['partida']);ys,xs=np.where(u>24)
    x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;w,h=x1-x0,y1-y0;pad=int(max(w,h)*.03)
    x0,y0=max(0,x0-pad),max(0,y0-pad);x1,y1=min(u.shape[1],x1+pad),min(u.shape[0],y1+pad)
    for k in ('entera','partida'):
        rgba=np.dstack([np.array(ims[k]),al[k]])[y0:y1,x0:x1]
        im=Image.fromarray(rgba,'RGBA');sc=900/im.width;im=im.resize((900,round(im.height*sc)),Image.LANCZOS)
        dst=f'{OUT}/{base}-{k}.webp';im.save(dst,'WEBP',quality=84,method=6);d=open(dst,'rb').read()
        iid=f'{base}-{k}';jobs[iid].update({'post':'recorte local de fondo (rembg · BiRefNet general lite) con la MISMA caja para la tableta entera y la partida, para que se superpongan; 900 px de ancho, WebP calidad 84 con transparencia','size':list(im.size),'bytes':len(d),'sha256':hashlib.sha256(d).hexdigest()})
    print(base,'desfase',round(dx,1),round(dy,1),'tamaño',im.size)
json.dump(jobs,open(B+'/jobs.json','w'),indent=1,ensure_ascii=False)
