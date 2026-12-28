"""Tela y papel del Libro de tu Celebración (lote D, 28/12/2026). Propios, calculados con numpy: sin IA y sin archivos de terceros.
     python tools/materiales-libro.py assets/biblioteca/celebraciones
   tela.webp: lino en gris neutro, para teñirlo con el color del local. hoja.webp: papel de álbum. Los dos se repiten sin junta."""
import sys,numpy as np
from PIL import Image
OUT=sys.argv[1];rng=np.random.default_rng(28)
def smooth(a,s,ax):
    n=a.shape[ax];f=np.fft.fftfreq(n);k=np.exp(-2*(np.pi*f*s)**2);sh=[1]*a.ndim;sh[ax]=n;return np.fft.ifft(np.fft.fft(a,axis=ax)*k.reshape(sh),axis=ax).real
def noise(n,sx,sy):
    a=smooth(smooth(rng.standard_normal((n,n)),sx,1),sy,0);return a/a.std()
def light(h,k):
    dx=np.roll(h,-1,1)-np.roll(h,1,1);dy=np.roll(h,-1,0)-np.roll(h,1,0);n=np.sqrt(1+(k*dx)**2+(k*dy)**2);return (.5*k*dx+.62*k*dy+.6)/n/.6
def tela(n=1024,hilos=128):
    p=n/hilos;y,x=np.mgrid[0:n,0:n].astype(float)
    x2=x+noise(n,3,90)*.55;y2=y+noise(n,90,3)*.55               # ningún hilo es recto
    ix=np.floor(x2/p).astype(int)%hilos;iy=np.floor(y2/p).astype(int)%hilos
    gx=.78+.17*rng.standard_normal(hilos)[ix]+noise(n,2,40)*.05;gy=.78+.17*rng.standard_normal(hilos)[iy]+noise(n,40,2)*.05   # gruesos y finos
    u=(x2/p%1-.5)*2;v=(y2/p%1-.5)*2;over=(ix+iy)%2==0
    warp=np.sqrt(np.clip(1-(u/np.clip(gx,.4,1.05))**2,0,1));weft=np.sqrt(np.clip(1-(v/np.clip(gy,.4,1.05))**2,0,1))
    a=warp*(.62+.38*np.where(over,np.cos(v*1.5),-.25));b=weft*(.62+.38*np.where(over,-.25,np.cos(u*1.5)))
    h=smooth(smooth(np.maximum(a,b),.7,1),.7,0);tw=rng.standard_normal(hilos)[ix];tf=rng.standard_normal(hilos)[iy];tone=.055*np.where(a>b,tw,tf)
    c=light(h,1.5)*(.55+.45*np.clip(h,0,1)**.6)*(1+tone)+noise(n,.6,.6)*.012;return np.clip(c/c.mean()*.62,0,1)
def hoja(n=1024):
    h=noise(n,1.1,1.1)*.05+noise(n,4,4)*.10+noise(n,18,18)*.10;c=light(h,.2);return np.clip(.965*c/c.mean()+noise(n,60,60)*.004,0,1)
t=tela();Image.fromarray((t*255).astype('uint8')).convert('RGB').save(OUT+'/tela.webp',quality=86,method=6)
g=hoja();Image.fromarray(np.clip(np.stack([g*1.0,g*.992,g*.97],-1)*255,0,255).astype('uint8')).save(OUT+'/hoja.webp',quality=84,method=6)
