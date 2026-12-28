# Lote E (28/12/2026) · la pared del letrero de «La pantalla del local»: revoco pintado a la llana con luz rasante.
# Código propio, sin IA ni fotos. Repetirlo da el mismo archivo.   python tools/materiales-sala.py
import numpy as np
from PIL import Image
W,H=1920,1080;R=np.random.default_rng(28)
def ruido(cx,cy):
    g=R.random((cy+3,cx+3));y=np.linspace(0,cy,H,endpoint=False);x=np.linspace(0,cx,W,endpoint=False);i=y.astype(int);j=x.astype(int);f=(y-i)[:,None];k=(x-j)[None];f=f*f*(3-2*f);k=k*k*(3-2*k)
    a=g[i][:,j]*(1-k)+g[i][:,j+1]*k;b=g[i+1][:,j]*(1-k)+g[i+1][:,j+1]*k;return a*(1-f)+b*f
# la llana deja pasadas largas y cruzadas; encima, grano de arena y algún poro
h=sum(ruido(cx,cy)*a for cx,cy,a in [(5,3,1.0),(12,7,.7),(9,40,.34),(46,12,.30),(70,44,.20),(170,98,.13),(420,236,.075)])
h+=R.normal(0,.016,(H,W));p=ruido(260,146);h-=np.clip(p-.86,0,1)*1.5
gy,gx=np.gradient(h*26);n=np.sqrt(gx**2+gy**2+1);luz=(gx*.42-gy*.72+.62)/n
v=np.clip(.66+(luz-.62)*.42,0,1)*(.94+.12*ruido(4,3))
t=np.stack([v*1.0,v*.985,v*.955],2);Image.fromarray((np.clip(t,0,1)*255).astype('uint8')).save('assets/biblioteca/sala/pared.webp',quality=58,method=6)
