"""Máscaras de aberturas registradas a la foto: alfa 0 en el hueco (se ve la zona de detrás),
255 en el resto. Se aplican sólo a la capa de fondo (o a la foto, si la escena es fija)."""
import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
A='C:/Users/temp123/AppData/Local/Temp/claude/s/563996645145/scratchpad/wt-conectada/assets/immersive-visit/'
OUT='C:/Users/temp123/AppData/Local/Temp/claude/s/563996645145/scratchpad/nb3/huecos/'
W,H=1920,1072
def poly(pts):
    m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon([(x*W,y*H) for x,y in pts],fill=255);return np.array(m)>0
def arch(x0,y0,x1,ys,y1,n=40):
    """arco de medio punto: lados verticales de ys a y1, clave en y0"""
    cx=(x0+x1)/2;rx=(x1-x0)/2;ry=ys-y0
    top=[(cx-rx*np.cos(t),ys-ry*np.sin(t)) for t in np.linspace(0,np.pi,n)]
    return poly([(x0,y1)]+top+[(x1,y1)])
def rect(x0,y0,x1,y1):return poly([(x0,y0),(x1,y0),(x1,y1),(x0,y1)])
def load(s):
    a=np.array(Image.open(A+f'{s}-fondo.webp').convert('RGB')).astype(np.float32)
    r,g,b=a[...,0],a[...,1],a[...,2];lum=.299*r+.587*g+.114*b;sat=a.max(-1)-a.min(-1)
    return a,lum,sat,r,g,b
def clean(h,open_px=1,close_px=2,min_area=60):
    m=Image.fromarray((h*255).astype(np.uint8))
    if close_px:m=m.filter(ImageFilter.MaxFilter(2*close_px+1)).filter(ImageFilter.MinFilter(2*close_px+1))
    if open_px:m=m.filter(ImageFilter.MinFilter(2*open_px+1)).filter(ImageFilter.MaxFilter(2*open_px+1))
    return np.array(m)>127
def bars(region,dark,frac=.55,grow=1,rowfrac=None):
    """barras rectas (marcos, parteluces, rejas): columnas o filas oscuras en casi toda la
    altura o anchura de la región; lo demás oscuro (siluetas de la foto) se rellena"""
    out=np.zeros_like(region)
    cnt=region.sum(0);dk=(dark&region).sum(0);cols=(cnt>0)&(dk>frac*np.maximum(cnt,1))
    out|=region&dark&cols[None,:]
    cnt=region.sum(1);dk=(dark&region).sum(1);rows=(cnt>0)&(dk>(rowfrac or frac)*np.maximum(cnt,1))
    out|=region&dark&rows[:,None]
    if grow:out=np.array(Image.fromarray((out*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2*grow+1)))>127
    return out
def save(s,hole,feather=1.2):
    alpha=Image.fromarray(((~hole)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(feather))
    rgba=Image.merge('RGBA',[Image.new('L',(W,H),255)]*3+[alpha])
    rgba.save(OUT+f'{s}-huecos.webp','WEBP',lossless=True,quality=100,method=6)
    a,_,_,_,_,_=load(s);v=Image.fromarray(a.astype(np.uint8)).convert('RGBA')
    red=Image.new('RGBA',(W,H),(255,0,40,170));v.paste(red,(0,0),Image.fromarray((hole*255).astype(np.uint8)))
    v.convert('RGB').resize((1200,670)).save(OUT+f'chk-{s}.png')
    return round(hole.mean()*100,2)
res={}
# ---- LÚMINA · fachada → sala: la rendija de la puerta entreabierta y los cristales de las dos ventanas
s='fachada';a,lum,sat,r,g,b=load(s)
door=poly([(.5015,.389),(.5198,.389),(.5198,.775),(.548,.784),(.548,.79),(.5015,.79)])
dark=lum<60
rl=rect(.171,.299,.273,.678);rr=rect(.727,.299,.833,.678)
winL=rl&~bars(rl,dark,.6); winR=rr&~bars(rr,dark,.6)
res[s]=save(s,clean(door|winL|winR,open_px=1,close_px=1))
# ---- LÚMINA · sala → terraza: el arco central (sin los marcos de las puertas de cristal) y los dos arcos laterales (sin la reja)
s='sala';a,lum,sat,r,g,b=load(s)
struct=(lum<48)&(sat<28)          # hierro y marcos: oscuros y neutros
C=arch(.405,.168,.611,.30,.686);L=arch(.272,.255,.349,.33,.556);RR=arch(.679,.255,.757,.33,.556)
c=C&~bars(C,struct,.5,rowfrac=.97);l=L&~bars(L,struct,.45,rowfrac=.9);rr=RR&~bars(RR,struct,.45,rowfrac=.9)
res[s]=save(s,clean(c|l|rr,open_px=1,close_px=1))
# ---- MAREA · barra → cocina (puerta del fondo) y → terraza (ventana azul)
s='marea-barra';a,lum,sat,r,g,b=load(s)
blue=(b>r+25)&(b>g+5)&(sat>40)
D=rect(.792,.212,.931,.705);door=D&~bars(D,blue,.5)
Wn=rect(.143,.205,.252,.43);win=Wn&~bars(Wn,blue|(lum<70),.5)
res[s]=save(s,clean(door,open_px=1,close_px=2)|clean(win,open_px=1,close_px=1))
# ---- MAREA · cocina → terraza del puerto (ventana)
s='marea-cocina';a,lum,sat,r,g,b=load(s)
Wn=rect(.848,.198,1.0,.425);win=Wn&~bars(Wn,lum<70,.55)
res[s]=save(s,clean(win,open_px=1,close_px=2))
print(json.dumps(res))
