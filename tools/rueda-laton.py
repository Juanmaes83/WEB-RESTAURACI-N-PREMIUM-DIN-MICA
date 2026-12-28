"""F5 · el dial de latón de «La rueda de los años». Propio, calculado con numpy: sin IA, sin fotos ni modelos de terceros.
   python tools/rueda-laton.py → assets/biblioteca/rueda-anos/dial-laton.webp

   Es el casquete de arriba de un disco torneado, visto desde arriba. En un metal torneado en círculo el brillo NO gira con la pieza:
   depende solo de la luz. Por eso el disco es una imagen quieta y encima giran los años grabados."""
import numpy as np
from pathlib import Path
from PIL import Image
R,W,H,S=1000,1800,640,2          # radio, ancho y alto del recorte; se calcula al doble y se reduce
rng=np.random.default_rng(1926)
def smooth(n,k):
    v=rng.standard_normal(n+4*k);g=np.exp(-.5*(np.arange(-2*k,2*k+1)/(k/1.2))**2);v=np.convolve(v,g/g.sum(),'same')[2*k:2*k+n];return v/(v.std()+1e-9)
M=70                              # margen para la sombra
y,x=np.mgrid[0:(H+M)*S,0:W*S].astype(np.float32);x=(x+.5)/S-W/2;y=(y+.5)/S-M-R
r=np.hypot(x,y);phi=np.arctan2(y,x)                      # y negativa: arriba
# ranuras del torno: ruido solo en el radio, con dos escalas, y alguna raya de uso
n=(R+4)*4;fine=smooth(n,2)*.55+smooth(n,9)*.35+smooth(n,60)*.35;gi=np.clip((r*4).astype(int),0,n-1);groove=fine[gi]
# abanicos de brillo: la luz cálida viene de arriba a la izquierda y hay una ventana tenue a la derecha
def fan(a,k,s):return s*np.exp(-((np.angle(np.exp(1j*(phi-np.radians(a)))))/np.radians(k))**2)
wob=.05*np.sin(phi*7+1.3)+.035*np.sin(phi*17+.4)
b=.34+fan(-118,13,.62)+fan(-112,34,.26)+fan(-62,9,.24)+fan(-68,30,.13)+fan(-150,16,.12)+wob
b=b*(1+.075*groove)+.012*groove
# perfil: canto biselado, dos canales torneados y banda satinada donde van los años
def ridge(r0,w,hi,lo):
    d=(r-r0)/w;lit=np.cos(phi-np.radians(-125));return np.exp(-d**2)*(hi*np.clip(lit*np.sign(d)*-1,-1,1))-lo*np.exp(-(d*1.8)**2)
b+=ridge(R-13,5,.5,.10)+ridge(R-34,2.6,.32,.30)+ridge(R-176,2.6,.32,.30)+ridge(R-186,2.2,.22,.22)
band=(r>R-172)&(r<R-38);b=np.where(band,b*.93+.035,b)
edge=np.clip((R-r)/9,0,1);b*=.45+.55*edge**.6          # el canto cae hacia la mesa
b*=1-.22*np.clip((y+R)/H,0,1)                             # más lejos de la lámpara, menos luz
b=np.clip(b,0,1.25)
dark,mid,hot=np.array([46,27,10.]),np.array([176,124,54.]),np.array([255,236,190.])
t=b[...,None];c=np.where(t<.55,dark+(mid-dark)*(t/.55)**1.08,mid+(hot-mid)*np.clip((t-.55)/.7,0,1)**.9)
spots=smooth(W*S*6,40)[(np.abs((phi*1500).astype(int)+gi*3))%(W*S*6)];c*=.86*(1-.035*np.clip(spots-.9,0,2))[...,None]   # pátina
a=np.clip((R-r)*S+.5,0,1)
# sombra sobre la mesa: luz de arriba a la izquierda
sh=np.hypot(x-10,y-16)-R;sa=np.where(sh>0,.62*np.exp(-np.clip(sh,0,None)/15),.62)
al=a+sa*(1-a);rgb=(c*a[...,None]+np.array([12,6,2.])*(sa*(1-a))[...,None])/np.maximum(al,1e-4)[...,None]
im=Image.fromarray(np.dstack([np.clip(rgb,0,255),al*255]).astype(np.uint8),'RGBA').resize((W,H+M),Image.LANCZOS)
out=Path(__file__).resolve().parents[1]/'assets/biblioteca/rueda-anos/dial-laton.webp';out.parent.mkdir(parents=True,exist_ok=True);im.save(out,quality=88,method=6);print(im.size,out.stat().st_size)
