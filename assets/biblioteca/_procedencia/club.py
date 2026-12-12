import numpy as np,cv2,os
from PIL import Image
from rembg import new_session,remove
import os as _o
B=_o.environ.get('BIB_WORK','bib-work')  # carpeta de trabajo (raw/, manifest.json, jobs.json);D='assets/anatomy/source/club-sandwich'
os.makedirs(D+'/layers',exist_ok=True);s=new_session('birefnet-general-lite')
for l in open(B+'/club.txt'):
    n=l.split()[0];im=Image.open(f'{B}/raw/club/{n}.png').convert('RGB').resize((1536,1024),Image.LANCZOS)
    a=np.array(remove(im,session=s))[:,:,3]
    k,lab,st,_=cv2.connectedComponentsWithStats((a>24).astype(np.uint8))
    if k>1:
        big=1+np.argmax(st[1:,cv2.CC_STAT_AREA]);keep=np.zeros_like(a)
        for i in range(1,k):
            if st[i,cv2.CC_STAT_AREA]>=st[big,cv2.CC_STAT_AREA]*.02: keep[lab==i]=1   # motas fuera, piezas reales dentro
        a=(a*keep).astype(np.uint8)
    out=Image.fromarray(np.dstack([np.array(im),a]),'RGBA')
    dst=f'{D}/hero.png' if n=='hero' else f'{D}/layers/layer-{n}.png'
    out.save(dst,optimize=True);print(n,out.getbbox())
