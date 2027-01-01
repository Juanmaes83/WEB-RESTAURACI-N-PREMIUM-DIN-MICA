"""B65 · los materiales del brindis, a partir de fotos que ya eran nuestras. Repetirlo da los mismos archivos: python3 tools/material-brindis.py
- bebidas-champagne/flauta-vacia.webp: la misma copa sin cava. Los reflejos del borde se continúan hacia abajo.
- celebraciones/brindis-ancho.webp y brindis-alto.webp: el salón de noche, desenfocado como con un objetivo."""
from PIL import Image
import numpy as np
B='assets/biblioteca/'

def vacia():
    i=Image.open(B+'bebidas-champagne/flauta.webp').convert('RGBA');A=np.asarray(i).astype(float);W=A.shape[1]
    g=A[...,:3]@[.299,.587,.114]*.95;al=A[...,3];out=g.copy();oa=al.copy()
    src=(A[66:96,:,:3]@[.299,.587,.114]).mean(0);srca=al[66:96].mean(0)
    borde=lambda y:np.where(al[y]>40)[0][[0,-1]]
    L0,R0=borde(80)
    for y in range(92,505):
        l,r=borde(y);xs=np.arange(l,r+1);u=L0+(xs-l)/(r-l)*(R0-L0);f=1-.5*min(1,max(0,(y-96)/300))
        v=np.interp(u,np.arange(W),src);va=np.interp(u,np.arange(W),srca);k=min(1,(y-92)/6)*min(1,max(0,(505-y)/60));d=np.minimum(xs-l,r-xs)
        out[y,xs]=out[y,xs]*(1-k)+k*v*(.45+.55*f);oa[y,xs]=oa[y,xs]*(1-k)+k*np.where(d<5,al[y,xs],va*f*.9)
    Image.fromarray(np.dstack([out,out,np.minimum(255,out*1.02),oa]).clip(0,255).astype('uint8'),'RGBA').save(B+'bebidas-champagne/flauta-vacia.webp',quality=86,method=6)

def fondo(foto,sale,ancho,brillo=.5):
    i=Image.open(f'assets/momentos/{foto}.webp').convert('RGB');i=i.resize((ancho,i.height*ancho//i.width))
    a=(np.asarray(i).astype(float)/255)**2.2;a=a+4*np.clip(a-.72,0,1)
    r=int(ancho*.012);disco=np.hypot(*np.mgrid[-r:r+1,-r:r+1])<=r;H,W=a.shape[:2]
    f=np.zeros((H+4*r,W+4*r));f[:2*r+1,:2*r+1]=disco/disco.sum();F=np.fft.rfft2(np.roll(f,(-r,-r),(0,1)))
    b=np.stack([np.fft.irfft2(np.fft.rfft2(np.pad(a[...,c],2*r,'edge'))*F,s=f.shape)[2*r:-2*r,2*r:-2*r] for c in range(3)],-1)
    y,x=np.mgrid[0:H,0:W];luz=1-.55*np.clip(np.hypot((x/W-.5)*1.5,(y/H-.45)*1.5),0,1)**1.6
    b=np.clip(b*brillo*luz[...,None],0,1)**(1/2.2);Image.fromarray((b*255).astype('uint8')).save(f'{B}celebraciones/{sale}.webp',quality=80,method=6)

vacia();fondo('sala-ancha','brindis-ancho',1600,1.15);fondo('sala-alta','brindis-alto',900)
