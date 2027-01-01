# B34 · El telón de la invitación, calculado con código propio (numpy). Repetirlo da las mismas imágenes: python3 tools/materiales-telon.py assets/biblioteca/celebraciones
#  pliegues como un relieve, luz de arriba a la izquierda y el brillo rasante del terciopelo. Gris: el color lo pone la fiesta
import numpy as np, sys
from PIL import Image
W,H=900,1500
def blur(a,s,ax):
    r=int(s*3);k=np.exp(-.5*(np.arange(-r,r+1)/s)**2);k/=k.sum();p=[(0,0),(0,0)];p[ax]=(r,r);b=np.pad(a,p,'wrap' if ax==1 else 'reflect');return np.apply_along_axis(lambda m:np.convolve(m,k,'valid'),ax,b)
def ruido(rng,sx,sy):
    a=rng.standard_normal((H//4,W//4));a=blur(blur(a,sx/4,1),sy/4,0);a/=a.std();return np.asarray(Image.fromarray(a.astype('f4')).resize((W,H),Image.BICUBIC))
def tela(seed=7,n=9):
    g=np.random.default_rng(seed);x=np.linspace(0,1,W)[None];y=np.linspace(0,1,H)[:,None]
    cae=.35+.65*y                                     # arriba prietos, abajo se abren
    u=x*n+.20*ruido(g,120,700)*cae+.05*ruido(g,60,500)
    amp=1+.28*ruido(g,90,900);h=(.5+.5*np.cos(2*np.pi*u))**1.25*amp+.30*(.5+.5*np.cos(2*np.pi*(u*2.03+.3+.1*ruido(g,80,600))))*(.4+.5*y)+.05*ruido(g,26,240)
    h=blur(h,4,1)*33
    gx=np.gradient(h,axis=1);gy=np.gradient(h,axis=0);nz=1/np.sqrt(gx**2+gy**2+1);nx,ny=-gx*nz,-gy*nz
    L=np.array([-.50,-.46,.74]);L/=np.linalg.norm(L);dif=np.clip(nx*L[0]+ny*L[1]+nz*L[2],0,1)
    hondo=(h-blur(h,38,1));ao=np.clip(.74+hondo/33*.62,.24,1.08)
    roza=(1-nz)**2.1                                   # terciopelo: brilla donde la tela se gira, no donde mira de frente
    pelo=g.standard_normal((H,W));pelo=blur(pelo,2.2,0)*2.0+g.standard_normal((H,W))*.5
    F=np.array([.62,-.2,.75]);F/=np.linalg.norm(F);rel=np.clip(nx*F[0]+ny*F[1]+nz*F[2],0,1)
    v=(.10+.44*dif**1.3+.15*rel**2+.62*roza*np.clip(.35+.9*(nx*L[0]+.35),0,1))*ao*(1+.05*pelo)
    v*=1.02-.34*y**1.7; return np.clip(v,0,1)

def fleco(w,a,seed=3):
    """cordones dorados: cada uno un cilindro retorcido, con su largo"""
    g=np.random.default_rng(seed);p=7.5;x=np.arange(w)[None]+.6*np.sin(np.arange(a)[:,None]/17+g.random()*6);k=np.floor(x/p).astype(int)%4096;f=(x/p)%1*2-1
    largo=a*(.90+.08*g.random(4096)[k]);y=np.arange(a)[:,None]*np.ones_like(x);n=np.sqrt(np.clip(1-f**2,0,1));luz=np.clip(-.5*f+.8*n,0,1)
    v=(.22+.62*luz**1.4+.35*luz**9)*(.82+.18*np.sin((y*1.1+f*3.0)+k*1.7))*(.78+.30*g.random(4096)[k]);v*=np.clip(.45+y/a*1.1,0,1)
    al=np.clip((1.02-np.abs(f))*6,0,1)*np.clip((largo-y)/2,0,1);return np.clip(v,0,1),al
def galon(w,a,seed=5):
    """la cinta cosida encima del fleco: espiga dorada"""
    g=np.random.default_rng(seed);x=np.arange(w)[None];y=np.arange(a)[:,None];d=np.abs(y-a/2);t=np.sin((x+d*1.1)*.55)*.5+.5;b=np.clip(1-(d/(a/2))**8,0,1);v=(.34+.5*t**.8)*(.55+.45*np.sqrt(np.clip(1-(d/(a/2))**2,0,1)))*(1+.1*g.standard_normal((a,w)));return np.clip(v*(.6+.4*b),0,1)
ORO=np.array([1.0,.74,.34])
def dora(v): return np.clip(v[...,None]*ORO*.98+np.clip(v-.7,0,1)[...,None]*np.array([.9,.9,.7]),0,1)
def pon(im,al,parte,pa,y):
    """pega con alfa en la fila y"""
    a=parte.shape[0];z=im[y:y+a];q=al[y:y+a];m=pa[:z.shape[0],:,None];im[y:y+a]=z*(1-m)+parte[:z.shape[0]]*m;al[y:y+a]=np.maximum(q,pa[:z.shape[0]])
if __name__=='__main__':
    O=sys.argv[1];v=tela();v=np.clip(v/np.quantile(v,.996),0,1);v[:,-70:]*=np.linspace(1,.72,70)[None]
    Image.fromarray((v*255).astype('u1')).convert('RGB').resize((780,1300),3).save(O+'/telon-tela.webp',quality=82,method=6)
    # el oro va aparte, con transparencia: no coge el color de la fiesta
    im=np.zeros((120,W,3));al=np.zeros((120,W));f,fa=fleco(W,98);som=.55+.45*blur(v[-120:],9,1)[:1]/v[-120:].max();pon(im,al,dora(f*np.clip(som*1.15,0,1)),fa,20);gl=galon(W,24);pon(im,al,dora(gl*np.clip(som*1.2,0,1)),np.ones((24,W)),0)
    Image.fromarray((np.dstack([im,al])*255).astype('u1'),'RGBA').save(O+'/telon-fleco.webp',quality=84,method=6)
    # bambalina: guirnaldas de tela recogida, cada una colgando entre dos puntos
    w,a=1000,330;x=np.arange(w)[None]/w*2%1;y=np.arange(a)[:,None];cae=4*x*(1-x);bajo=70+205*cae**.8;r=y/bajo;g=np.random.default_rng(11)
    nr=ruido(g,200,200)[:a,:w] if W>=w else np.pad(ruido(g,200,200)[:a],((0,0),(0,w-W)),'wrap')
    fase=r*6.2+.16*nr*np.sin(np.pi*x);hh=(.5+.5*np.cos(2*np.pi*fase))*np.clip(.35+r,0,1)*17+12*np.sqrt(np.clip(cae,0,1));hh=blur(hh,2,0);gx=np.gradient(hh,axis=1);gy=np.gradient(hh,axis=0);nz=1/np.sqrt(gx**2+gy**2+1);ly=np.clip((gy*.62+gx*.35+.68)*nz,0,1);roz=(1-nz)**2
    b=(.12+.58*ly**1.4+.5*roz)*(.62+.38*(.5+.5*np.cos(2*np.pi*fase)))*(1+.05*g.standard_normal((a,w)));b*=.55+.45*np.clip(cae*3,0,1);b=np.clip(b/np.quantile(b,.99),0,1);m=np.clip((bajo-y)/1.5,0,1)
    Image.fromarray((np.dstack([b,b,b,m])*255).astype('u1'),'RGBA').save(O+'/telon-bambalina.webp',quality=82,method=6)
    im=np.zeros((a+80,w,3));al=np.zeros((a+80,w));F2,FA=fleco(w,64,8);F2,G2=dora(F2),dora(galon(w,18,9))
    for k in range(w):
        y0=int(bajo[0,k])-9;im[y0+12:y0+76,k]=F2[:,k];al[y0+12:y0+76,k]=FA[:,k];im[y0:y0+18,k]=G2[:,k];al[y0:y0+18,k]=1
    Image.fromarray((np.dstack([im,al])*255).astype('u1'),'RGBA').save(O+'/telon-bambalina-oro.webp',quality=84,method=6)
