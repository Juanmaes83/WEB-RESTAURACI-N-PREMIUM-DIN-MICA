"""Papeles de La Entrada y pared de La Cuerda, con relieve que se ve (28/12/2026).
Cada material es un mapa de alturas propio (ruido, trama y fibras una a una) iluminado con luz rasante desde arriba a la izquierda, y encaja consigo mismo.
Los papeles, sin IA y sin fotos de nadie. La pared parte de nuestro render de cal (tools/cuerda-pinza-papel.blender.py). Uso: python3 tools/texturas-relieve.py [carpeta] [render-de-la-pared.webp]   (numpy y Pillow)"""
import sys,json,hashlib,pathlib
import numpy as np
from PIL import Image,ImageDraw
out=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else 'assets/biblioteca/entrada-cuerda');out.mkdir(parents=True,exist_ok=True)
def freq(h,w):
    fy=np.fft.fftfreq(h)[:,None]*h;fx=np.fft.rfftfreq(w)[None,:]*w;return fy,fx
def noise(h,w,lo,hi,rng,ax=1,ay=1):
    "ruido que encaja: solo ondas de entre lo y hi píxeles de largo; ax y ay lo estiran"
    fy,fx=freq(h,w);k=np.hypot(fy/h*ay,fx/w*ax);S=np.fft.rfft2(rng.standard_normal((h,w)))
    with np.errstate(divide='ignore'):L=np.where(k>0,1/np.maximum(k,1e-9),1e9)
    m=np.exp(-(lo/L)**4)*np.exp(-(L/hi)**4);n=np.fft.irfft2(S*m,(h,w));return n/n.std()
def blur(a,s):
    h,w=a.shape;fy,fx=freq(h,w);return np.fft.irfft2(np.fft.rfft2(a)*np.exp(-2*(np.pi*s)**2*((fy/h)**2+(fx/w)**2)),(h,w))
def fibres(h,w,n,L,wid,rng,ang=None,curl=.25):
    "fibras sueltas, curvadas, que siguen por el otro lado al salirse"
    im=Image.new('L',(w,h),0);d=ImageDraw.Draw(im)
    for _ in range(n):
        x,y=rng.uniform(0,w),rng.uniform(0,h);a=rng.uniform(0,2*np.pi) if ang is None else rng.normal(ang,.25);l=rng.uniform(.4,1)*L;k=rng.normal(0,curl);p=[(x,y)]
        for _ in range(12):a+=k/2+rng.normal(0,.06);x+=np.cos(a)*l/12;y+=np.sin(a)*l/12;p.append((x,y))
        v=int(rng.uniform(110,255));wd=max(1,int(rng.uniform(.6,1.3)*wid))
        for ox in (-w,0,w):
            for oy in (-h,0,h):
                q=[(a+ox,b+oy) for a,b in p]
                if max(a for a,_ in q)>0 and min(a for a,_ in q)<w and max(b for _,b in q)>0 and min(b for _,b in q)<h:d.line(q,fill=v,width=wd,joint='curve')
    return np.asarray(im,float)/255
def light(H,v,az=225,cav=.35,rad=5):
    "luz rasante más sombra en los huecos; media 1 y variación v, para que todos se noten lo mismo"
    a=np.radians(az);g=-((np.roll(H,-1,1)-np.roll(H,1,1))*np.cos(a)+(np.roll(H,-1,0)-np.roll(H,1,0))*np.sin(a));g/=g.std();c=H-blur(H,rad);c=np.clip(c/c.std(),-3,1.5);s=g*(1-cav)+c*cav
    s=np.tanh(s/2.4)*2.4;return 1+(s-s.mean())/s.std()*v
def save(name,rgb,size,q):
    a=np.clip(rgb,0,255).astype('uint8');im=Image.fromarray(a).resize(size,Image.LANCZOS) if a.shape[1]!=size[0] else Image.fromarray(a);im.save(out/(name+'.webp'),quality=q,method=6);g=np.asarray(im.convert('L'),float);print(name,im.size,(out/(name+'.webp')).stat().st_size,'variación',round(g.std(),1),'media',round(g.mean(),1))
C=lambda s:np.array([int(s[i:i+2],16) for i in (0,2,4)],float);paint=lambda col,s:C(col)*s[...,None]
N=1536;Z=(1024,1024);R=lambda k:np.random.default_rng(k)
def algodon():
    r=R(1);H=noise(N,N,9,34,r)*1.0+noise(N,N,30,120,r)*.8+noise(N,N,3,8,r)*.22;F=blur(fibres(N,N,520,150,3,r),.9);s=light(H*1.5+F*4.2,.052);rgb=paint('e9dfcd',s);T=fibres(N,N,60,120,2,r);return rgb*(1-.22*blur(T,.7)[...,None]*np.array([.6,.8,1]))
def kraft():
    r=R(2);H=noise(N,N,4,16,r,1,2.2)*.8+noise(N,N,40,160,r)*.5;F=blur(fibres(N,N,2600,90,2,r,ang=0),.7);s=light(H+F*3,.055);rgb=paint('bd9565',s);D=blur(fibres(N,N,900,46,2,r),.6);W=blur(fibres(N,N,700,60,2,r),.6);rgb*=1-.42*D[...,None];return rgb+W[...,None]*np.array([52,48,40])
def negra():
    r=R(3);H=noise(N,N,8,30,r)+noise(N,N,3,8,r)*.3;F=blur(fibres(N,N,700,120,3,r),.9);s=light(H*1.5+F*3,.15);rgb=paint('322f2c',s);sp=np.clip(s-1.1,0,1);rgb+=sp[...,None]*np.array([80,73,64]);return rgb+blur(fibres(N,N,200,70,2,r),.6)[...,None]*np.array([26,24,21])
def lino():
    r=R(4);y,x=np.mgrid[0:N,0:N];p=N/128;jx=noise(N,N,60,400,r,1,6)*1.3;jy=noise(N,N,60,400,r,6,1)*1.3
    u=2*np.pi*(x+jy)/p;v=2*np.pi*(y+jx)/p;tw=1+.35*noise(N,N,30,300,r,.2,4);tw2=1+.35*noise(N,N,30,300,r,4,.2)
    ch=(np.floor((x+jy)/p)+np.floor((y+jx)/p))%2;warp=np.abs(np.sin(u/2))**.7*tw;weft=np.abs(np.sin(v/2))**.7*tw2
    H=np.where(ch==0,warp*1.0+.25*weft,weft*1.0+.25*warp);H=blur(H,.8)*2.6+noise(N,N,3,9,r)*.18
    s=light(H,.062,cav=.6,rad=8);return paint('ece0c8',s*(1+.035*noise(N,N,20,500,r,.12,5))*(1+.035*noise(N,N,20,500,r,5,.12)))
def verjurado():
    r=R(5);y,x=np.mgrid[0:N,0:N];n=96;H=np.abs(np.sin(np.pi*y*n/N+noise(N,N,80,500,r)*.10))**.8*1.5*(1+.18*noise(N,N,30,260,r));c=np.exp(-((x%(N/6)-N/12)/3.2)**2);H=H-c*1.5+noise(N,N,4,18,r)*.42+blur(fibres(N,N,260,130,3,r),.9)*1.3
    return paint('efe5cf',light(H,.05,az=250,cav=.45,rad=9)*(1-.04*c))
def pergamino():
    "aguas anchas y suaves, vetas de piel y poros finos"
    r=R(6);cl=noise(N,N,160,900,r)*.75+noise(N,N,50,240,r)*.35;a=noise(N,N,110,620,r)+.12*noise(N,N,24,90,r);gy,gx=np.gradient(a);v=np.exp(-(a/(np.hypot(gy,gx)*2.2+1e-6))**2)*np.clip(noise(N,N,120,700,r)*.6+.5,0,1);v=blur(v,1.4)
    H=noise(N,N,6,22,r)*.55+noise(N,N,24,90,r)*.9+v*3;s=light(H,.042);t=np.clip(cl*.2+.45,0,1)[...,None];rgb=(C('efdfbb')*(1-t)+C('d9bb85')*t)*s[...,None];return rgb*(1-.16*v[...,None]*np.array([.7,.9,1.1]))
def pared(foto):
    "parte del render de cal que ya teníamos y le da lo que le faltaba: grano que se ve, pasadas de llana en arco y picaduras"
    h,w=1152,2048;r=R(17);a=np.asarray(Image.open(foto).convert('RGB').resize((w,h),Image.LANCZOS),float);g=a.mean(2);arcs=np.zeros((h,w))
    for _ in range(300):  # la llana barre en arco: deja rayas finas y casi paralelas, nunca un pliegue
        cx,cy=int(r.uniform(0,w)),int(r.uniform(0,h));q=r.normal(-.5,.45);L,W=r.uniform(120,300),r.uniform(26,70);R0=r.uniform(420,900)*r.choice([-1,1]);m=int(L*1.35);dy,dx=np.mgrid[-m:m,-m:m];u=dx*np.cos(q)+dy*np.sin(q);d=-dx*np.sin(q)+dy*np.cos(q)+u*u/(2*R0)
        raya=np.convolve(r.standard_normal(66),[.25,.5,.25],'valid')*r.uniform(.4,1);arcs[np.ix_((np.arange(-m,m)+cy)%h,(np.arange(-m,m)+cx)%w)]+=np.exp(-(u/L)**4-(d/W)**4)*np.interp(d,np.linspace(-W*1.3,W*1.3,64),raya)
    H=arcs*1.5+noise(h,w,4,12,r)*.34+noise(h,w,12,46,r)*.55+(g-blur(g,40))/8;po=(r.random((h,w))>.99996).astype(float);po=sum(blur(po,q)*q*q for q in (1.3,2.4));po=np.clip(po/po.max()*2,0,1);H-=po*4
    s=light(H,.05,az=228,cav=.4,rad=10);low=blur(g,46);low=1+(low/low.mean()-1)*1.25;return C('e2ceb1')*(s*low)[...,None]*(1-.18*po[...,None])
J={'papel':(algodon,Z,84),'papel-kraft':(kraft,Z,80),'papel-negra':(negra,Z,86),'papel-lino':(lino,Z,80),'papel-verjurado':(verjurado,Z,84),'papel-pergamino':(pergamino,Z,84),}
if len(sys.argv)>2:J['pared']=(lambda:pared(sys.argv[2]),(2048,1152),82)
for k,(f,z,q) in J.items():save(k,f(),z,q)
p=out/'PROVENANCE.json'
if p.exists():
    j=json.loads(p.read_text(encoding='utf-8'))
    for k in (k for k in J if k in j['piezas']):j['piezas'][k].update(sha256=hashlib.sha256((out/(k+'.webp')).read_bytes()).hexdigest(),generacion={'model':'Blender 5.2 y Python · numpy' if k=='pared' else 'Python · numpy','job':'tools/texturas-relieve.py'})
    p.write_text(json.dumps(j,ensure_ascii=False,indent=1)+'\n',encoding='utf-8')
