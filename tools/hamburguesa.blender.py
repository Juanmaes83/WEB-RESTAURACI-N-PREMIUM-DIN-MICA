"""La hamburguesa al scroll (28/12/2026). Modelada desde cero, sin IA y sin medios de fuera. Rehecha dos veces: a Juan le parecía de plástico, y después pidió mejorar lechuga, tomate, carne y queso.
     python3 tools/hamburguesa.blender.py -- <carpeta> [muestras] [ancho] [mesa|cerca|capas|blend]
   «capas» saca cada ingrediente solo y con transparencia (suelto y montado), la salsa creciendo, el bote, el queso fundiéndose por fases, la mesa y la peana. Si se corta, sigue por donde iba.
   Lo que la hace de verdad, mirado en fotos reales: corteza satinada y con abolladuras; carne picada fundida, con grietas y jugo; queso fino que calca la carne;
   hojas anchas con nervios que dejan pasar la luz; una sola luz dura y sombra donde las piezas se tocan. Medidas en centímetros. Ver docs/LA-HAMBURGUESA-AL-SCROLL.md"""
import bpy,sys,os,math
import numpy as np
from mathutils import Vector,Matrix
a=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
OUT=a[0];SAM=int(a[1]) if len(a)>1 else 64;ANCHO=int(a[2]) if len(a)>2 else 900;QUE=a[3] if len(a)>3 else 'mesa';os.makedirs(OUT,exist_ok=True);tau=math.tau;rng=np.random.default_rng(11)
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.samples=SAM;c.max_bounces=10;c.transmission_bounces=6;c.transparent_max_bounces=8;c.sample_clamp_indirect=8;c.use_denoising=True;c.use_adaptive_sampling=True;c.adaptive_threshold=.015
# con tarjeta gráfica va muchas veces más rápido; sin ella, el procesador de siempre
try:
    pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='OPTIX';pr.get_devices()
    if any(d.type=='OPTIX' for d in pr.devices):
        for d in pr.devices:d.use=d.type=='OPTIX'
        c.device='GPU';print('GPU',flush=True)
except Exception as e:print('sin GPU',e,flush=True)
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True
link=lambda o:(bpy.context.collection.objects.link(o),o)[1]
ss=lambda a_,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,np.float32)-a_)/(b-a_),0,1))
mix=lambda A,B,t:A*(1-t)+B*t
# ── ruido, todo de una vez ──
PERM=np.random.default_rng(3).permutation(4096).astype(np.int32);PERM=np.concatenate([PERM,PERM]);GR=np.random.default_rng(4).normal(size=(4096,3)).astype(np.float32);GR/=np.linalg.norm(GR,axis=1,keepdims=True);RND=np.random.default_rng(5).random((4096,3)).astype(np.float32)
H=lambda i,j,k:PERM[PERM[PERM[i&4095]+(j&4095)&4095]+(k&4095)&4095]
def per(x,y,z,f=1.0,seed=0):
    x,y,z=[(np.asarray(q,np.float32)*f+seed*d).astype(np.float32) for q,d in ((x,17.13),(y,9.71),(z,5.37))];x,y,z=np.broadcast_arrays(x,y,z);i,j,k=[np.floor(q).astype(np.int32) for q in (x,y,z)];u,v,w_=x-i,y-j,z-k;F=lambda t:t*t*t*(t*(t*6-15)+10);fu,fv,fw=F(u),F(v),F(w_);o=0
    for di in (0,1):
        for dj in (0,1):
            for dk in (0,1):
                g=GR[H(i+di,j+dj,k+dk)];o=o+(g[...,0]*(u-di)+g[...,1]*(v-dj)+g[...,2]*(w_-dk))*(fu if di else 1-fu)*(fv if dj else 1-fv)*(fw if dk else 1-fw)
    return o*1.6
def fbm(x,y,z,f=1.0,o=4,seed=0,g=.5,cresta=False):
    v=0;k=1.0;n=0
    for q in range(o):p=per(x,y,z,f,seed+q*3);v=v+k*((1-2*np.abs(p)) if cresta else p);n+=k;f*=2.07;k*=g
    return v/n if cresta else v
def cel(x,y,z,f=1.0,seed=0):
    """distancias a las dos semillas más cercanas y un número por celda"""
    x,y,z=np.broadcast_arrays(*[np.asarray(q,np.float32)*f+seed*7.7 for q in (x,y,z)]);i,j,k=[np.floor(q).astype(np.int32) for q in (x,y,z)];d1=np.full(x.shape,9.,np.float32);d2=d1.copy();idn=np.zeros(x.shape,np.float32)
    for di in (-1,0,1):
        for dj in (-1,0,1):
            for dk in (-1,0,1):
                h=H(i+di,j+dj,k+dk);r=RND[h];d=np.sqrt((i+di+r[...,0]-x)**2+(j+dj+r[...,1]-y)**2+(k+dk+r[...,2]-z)**2);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));idn=np.where(m,r[...,0]*7.3%1,idn);d1=np.where(m,d,d1)
    return d1,d2,idn
# ── materiales: el color, el brillo y el jugo van en los puntos de la malla ──
class Mat:
    def __init__(q,name,**k):
        q.m=bpy.data.materials.new(name);q.m.use_nodes=True;q.t=q.m.node_tree;q.N,q.L=q.t.nodes,q.t.links;q.b=q.N['Principled BSDF']
        for n,v in k.items():q.b.inputs[n.replace('_',' ')].default_value=(*v,1) if n=='Base_Color' else v
    def n(q,t,**k):
        x=q.N.new('ShaderNode'+t)
        for a_,v in k.items():setattr(x,a_,v)
        return x
    def at(q,name,sal='Color'):x=q.n('Attribute');x.attribute_name=name;return x.outputs[sal]
    def pon(q,d,sock):q.L.new(sock,q.b.inputs[d])
    def ruido(q,esc,det=6,rug=.6):
        if not hasattr(q,'_o'):q._o=q.n('TexCoord').outputs['Object']
        x=q.n('TexNoise');x.inputs['Scale'].default_value=esc;x.inputs['Detail'].default_value=det;x.inputs['Roughness'].default_value=rug;q.L.new(q._o,x.inputs['Vector']);return x.outputs[0]
    def bump(q,alt,fu,dist,sobre=None):
        x=q.n('Bump');x.inputs['Strength'].default_value=fu;x.inputs['Distance'].default_value=dist;q.L.new(alt,x.inputs['Height'])
        if sobre:q.L.new(sobre,x.inputs['Normal'])
        return x.outputs[0]
    def rad(q,r):q.b.inputs['Subsurface Radius'].default_value=r;return q
def malla(name,V,m,col=None,rug=None,extra=None,anillo=False,cierra=None):
    """V: (filas, columnas, 3). anillo: la última columna se une con la primera"""
    nj,ni=V.shape[:2];I=np.arange(nj*ni,dtype=np.int32).reshape(nj,ni);J=np.concatenate([I,I[:,:1]],1) if anillo else I;F=np.stack([J[:-1,:-1],J[:-1,1:],J[1:,1:],J[1:,:-1]],-1).reshape(-1,4);me=bpy.data.meshes.new(name);me.vertices.add(nj*ni);me.vertices.foreach_set('co',V.astype(np.float32).ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(len(F),dtype=np.int32)*4);me.update(calc_edges=True)
    if col is not None:
        q=np.ones((nj*ni,4),np.float32);q[:,:3]=np.clip(np.broadcast_to(col,(nj,ni,3)).reshape(-1,3),0,1);me.attributes.new('col','FLOAT_COLOR','POINT').data.foreach_set('color',q.ravel())
    for k,v in dict(rug=rug,**(extra or {})).items():
        if v is not None:me.attributes.new(k,'FLOAT','POINT').data.foreach_set('value',np.broadcast_to(v,(nj,ni)).astype(np.float32).ravel())
    me.polygons.foreach_set('use_smooth',np.ones(len(F),bool));me.materials.append(m);me.validate();return link(bpy.data.objects.new(name,me))
def normales(V,anillo=True):
    du=(np.roll(V,-1,1)-np.roll(V,1,1)) if anillo else np.gradient(V,axis=1);dv=np.gradient(V,axis=0);n=np.cross(du,dv);l=np.linalg.norm(n,axis=-1,keepdims=True);return n/np.maximum(l,1e-9)
def perfil(pts,n):
    P=np.array(pts,np.float32);q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(len(P)-1):
        A,B,C,D=q[i:i+4];t=np.linspace(0,1,40,endpoint=False)[:,None];o.append(.5*(2*B+(C-A)*t+(2*A-5*B+4*C-D)*t*t+(3*B-A-3*C+D)*t**3))
    o=np.vstack(o+[P[-1:]]);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(o,axis=0),axis=1))];x=np.linspace(0,d[-1],n);return np.maximum(np.interp(x,d,o[:,0]),0),np.interp(x,d,o[:,1])
def solido(pts,nj,ni):
    r,z=perfil(pts,nj);t=np.linspace(0,tau,ni,endpoint=False,dtype=np.float32);return np.stack([r[:,None]*np.cos(t),r[:,None]*np.sin(t),np.broadcast_to(z[:,None],(nj,ni))],-1).astype(np.float32),r[:,None]*np.ones(ni,np.float32),z[:,None]*np.ones(ni,np.float32),t[None]*np.ones((nj,1),np.float32)
def coloca(o,x=0,y=0,z=0,rx=0,ry=0,rz=0):o.location=(x,y,z);o.rotation_euler=(rx,ry,rz);return o
# ── el pan ──
def mat_pan():
    q=Mat('pan',Subsurface_Weight=.10,Subsurface_Scale=.18,Specular_IOR_Level=.34,Coat_Weight=.0).rad((1,.55,.28));q.pon('Base Color',q.at('col'));q.pon('Roughness',q.at('rug','Fac'));q.pon('Normal',q.bump(q.ruido(46,8,.72),.28,.022,q.bump(q.ruido(13,5,.6),.16,.05)));return q.m
def corteza(V,dor,R):
    """color de horno: cada punto, según lo que se ha tostado, con motas, burbujas secas y grietas finas"""
    x,y,z=V[...,0],V[...,1],V[...,2];dor=dor+.13*fbm(x,y,z,.55,4,1)+.07*fbm(x,y,z,3.2,4,2);P=np.array([[0,.80,.60,.36],[.22,.78,.50,.22],[.45,.66,.32,.095],[.68,.46,.165,.036],[.88,.27,.078,.016],[1.1,.13,.036,.010]]);col=np.stack([np.interp(dor,P[:,0],P[:,k]) for k in (1,2,3)],-1).astype(np.float32)
    d1,d2,_=cel(x+.25*fbm(x,y,z,1.1,3,4),y+.25*fbm(x,y,z,1.1,3,5),z*2.2,1.25,2);gr=ss(.035,.0,d2-d1)*ss(.20,.45,fbm(x,y,z,.7,3,6)+.12);poro=ss(.24,.12,cel(x,y,z,6.5,3)[0]);mota=ss(.55,.85,fbm(x,y,z,7,3,7)+.35)
    col=col*(1-.13*gr[...,None])*(1-.20*poro[...,None])*(1-.16*mota[...,None]);col*=(1+.10*fbm(x,y,z,14,3,8))[...,None];return col,gr,poro
def sesamo(V,N,mask,n,seed,esc=1.):
    q=Mat('sesamo',Roughness=.46,Subsurface_Weight=.25,Subsurface_Scale=.05,Specular_IOR_Level=.4);r=q.n('ObjectInfo').outputs['Random'];x=q.n('ValToRGB');e=x.color_ramp.elements;e.new(.55);e.new(.9)
    for k,(p,col) in enumerate([(0,(.80,.66,.42)),(.5,(.72,.53,.29)),(.88,(.60,.38,.17)),(1,(.34,.17,.06))]):e[k].position=p;e[k].color=(*col,1)
    q.L.new(r,x.inputs[0]);q.pon('Base Color',x.outputs[0]);t=np.linspace(0,tau,18,endpoint=False);u=np.linspace(0,math.pi,14)[:,None];l=np.sin(u)**.9*(1+.42*np.cos(u));S=np.stack([.078*l*np.cos(t),-.165*np.cos(u)*np.ones_like(t),.036*l*np.sin(t)+.006*np.cos(2*t)],-1);o=malla('ses',S,q.m,anillo=True);me=o.data;bpy.data.objects.remove(o)
    g=np.random.default_rng(seed);cand=np.argwhere(mask);cor=fbm(V[...,0],V[...,1],V[...,2],.75,3,9);P=[];k=0
    while len(P)<n and k<40000:
        k+=1;j,i=cand[g.integers(len(cand))];p=V[j,i]
        # a corros, como caen, y más densas arriba; el área de cada celda corrige el muestreo
        if g.random()>np.clip(.45+1.5*cor[j,i],.04,1)*min(1,math.hypot(p[0],p[1])/4.6+.02):continue
        if any(((p-b)**2).sum()<.165**2 for b in P):continue
        P.append(p);nn=Vector(N[j,i]+g.normal(size=3)*.10).normalized();h=link(bpy.data.objects.new('s',me));h.matrix_world=Matrix.Translation(Vector(p)+nn*float(g.uniform(-.006,.022)))@nn.to_track_quat('Z','Y').to_matrix().to_4x4()@Matrix.Rotation(g.random()*tau,4,'Z')@Matrix.Rotation(g.normal()*.16,4,'X')@Matrix.Scale(esc*float(g.uniform(.82,1.14)),4)
def pan_arriba(nj=760,ni=1500):
    V,r,z,t=solido([(5.0,.10),(5.28,.22),(5.52,.75),(5.42,1.45),(4.95,2.30),(4.05,3.10),(2.75,3.66),(1.35,3.92),(0,3.98)],nj,ni);x,y=V[...,0],V[...,1];N=normales(V);N*=np.sign((N*V).sum(-1).mean());aro=ss(0,1.2,r)
    d=.26*fbm(x,y,z,.22,2,20)*aro+.13*fbm(x,y,z,.52,3,21)*aro+.030*fbm(x,y,z,1.7,3,22);arr=fbm(x*1.0,y*1.0,z*3.6,.9,3,23,cresta=True);d-=.085*ss(.62,.93,arr)*ss(2.6,.5,z)       # abolladuras y arrugas de enfriarse, cerca del corte
    dor=.12+.70*ss(.35,2.0,z+.40*fbm(x,y,0,.42,3,24))+.12*ss(2.2,3.9,z);col,gr,po=corteza(V,dor,5.4);d-=.007*gr+.012*po;V2=V+N*d[...,None];col=mix(col,np.array([.80,.63,.40],np.float32),(ss(.55,.12,z+.12*fbm(x,y,z,2.4,3,25))*.75)[...,None]);rug=.66-.13*ss(.3,.75,dor)+.12*fbm(x,y,z,2.6,3,26)
    o=malla('pan_arriba',V2,mat_pan(),col,np.clip(rug,.32,.85),anillo=True);sesamo(V2,N,(z>1.15)&(r>.02),235,31);miga('miga_arriba',5.02,.10,-1);return o
def miga(name,R,z0,lado,nj=420,ni=1100):
    """el corte: miga tostada en la plancha, con alvéolos y el borde rasgado"""
    r=np.linspace(.001,1,nj,dtype=np.float32)[:,None];t=np.linspace(0,tau,ni,endpoint=False,dtype=np.float32)[None];X,Y=np.cos(t),np.sin(t);RR=R+.10*fbm(X*2,Y*2,z0,2,4,40);rr=r*RR;x,y=rr*X,rr*Y;d1,_,_=cel(x,y,0*x,2.6,6);d3,_,_=cel(x,y,0*x,6.5,8);po=ss(.46,.12,d1)*ss(-.1,.3,fbm(x,y,0,1.2,3,41));p2=ss(.40,.10,d3);al=.09*fbm(x,y,0,.8,4,42)-.13*po-.05*p2;to=np.clip(.50+.8*fbm(x,y,0,.9,5,43)+.25*ss(.75,1,r)-.45*po,0,1)[...,None];col=mix(np.array([.80,.60,.34]),mix(np.array([.62,.33,.10]),np.array([.20,.075,.018]),ss(.62,1,to)),ss(.2,.75,to))
    q=Mat('miga',Subsurface_Weight=.25,Subsurface_Scale=.15,Roughness=.82,Specular_IOR_Level=.25).rad((1,.6,.3));q.pon('Base Color',q.at('col'));q.pon('Normal',q.bump(q.ruido(30,8,.75),.6,.035));V=np.stack([x,y,z0+lado*al*(1)],-1);return malla(name,V,q.m,col,anillo=True)
def pan_abajo(nj=520,ni=1500):
    V,r,z,t=solido([(0,0),(3.4,0),(4.75,.05),(5.30,.34),(5.52,.86),(5.45,1.34),(5.22,1.66),(5.0,1.78)],nj,ni);x,y=V[...,0],V[...,1];N=normales(V);N*=np.sign((N*(V-[0,0,1])).sum(-1).mean());d=.20*fbm(x,y,z,.26,2,50)*ss(0,1,r)+.10*fbm(x,y,z,.6,3,51)*ss(0,1,r)+.03*fbm(x,y,z,1.9,3,52);d-=.07*ss(.62,.93,fbm(x,y,z*3.4,.9,3,53,cresta=True))*ss(.8,1.5,z)
    dor=.74-.60*ss(.25,1.25,z+.35*fbm(x,y,0,.5,3,54));col,gr,po=corteza(V,dor,5.4);d-=.007*gr+.012*po;col=mix(col,np.array([.80,.63,.40],np.float32),(ss(1.25,1.7,z+.12*fbm(x,y,z,2.4,3,55))*.75)[...,None]);o=malla('pan_abajo',V+N*d[...,None],mat_pan(),col,np.clip(.60+.12*fbm(x,y,z,2.6,3,56),.4,.85),anillo=True);miga('miga_abajo',5.02,1.80,1);return o
# ── la carne ──
ALTO_C=2.05
def carne_malla(nj=900,ni=2200):
    V,r,z,t=solido([(0,0),(3.6,.02),(4.95,.12),(5.50,.52),(5.62,1.02),(5.42,1.55),(4.85,1.93),(3.6,2.05),(0,2.05)],nj,ni);x,y=V[...,0],V[...,1];cx,cy=np.cos(t),np.sin(t);N=normales(V);N*=np.sign((N*(V-[0,0,1.])).sum(-1).mean());aro=ss(0,1,r)
    fo=.34*fbm(cx,cy,0,1.05,3,60)*ss(2,5,r)                       # el contorno no es redondo
    wx,wy,wz=[.42*fbm(x,y,z,.95,3,61+k) for k in range(3)];xx,yy,zz=x+wx,y+wy,z+wz*.8
    a1,a2,i1=cel(xx,yy,zz*1.45,.82,1);b1,b2,i2=cel(xx+.2*wx,yy+.2*wy,zz*1.3,2.1,2);e1=ss(.12,.0,a2-a1);e2=ss(.12,.0,b2-b1);cr=fbm(xx,yy,zz*1.7,1.5,3,64,.5,cresta=True)
    gru=ss(-.22,.42,a2-a1);gr2=ss(-.28,.40,b2-b1);d=.30*fbm(xx,yy,zz,.60,2,90)+.23*(gru-.7)+.060*(gr2-.7)-.10*e1*ss(-.1,.35,fbm(x,y,z,.8,2,65))+.055*(cr-.45)+.026*fbm(x,y,z,5.0,4,66)-.030*ss(.30,.08,cel(x,y,z,4.6,7)[0])
    lado=ss(.05,.4,z)*ss(2.02,1.75,z)*.35+.65;V2=V+N*(d*lado*aro)[...,None]+np.stack([cx*fo,cy*fo,.10*fbm(x,y,0,.33,2,67)*aro],-1);return V2,N,d,e1,e2,r,z,x,y
def carne():
    V,N,d,e1,e2,r,z,x,y=CARNE;alto=ss(-.24,.17,d);g=fbm(x,y,z,2.6,5,70);B=np.array([.046,.019,.009],np.float32);M_=np.array([.150,.060,.026],np.float32);C=np.array([.285,.130,.058],np.float32);k=np.clip(alto+.35*g,0,1)[...,None];col=mix(mix(B,M_,ss(.05,.55,k)),C,ss(.6,1.05,k)*.75)
    rojo=ss(.0,.45,fbm(x,y,z,.8,3,71))[...,None]*.45;col=col*(1-rojo)+col*np.array([1.25,.78,.66],np.float32)*rojo;tuesta=ss(-.10,.34,fbm(x,y,z,.95,4,72)+.35*ss(1.5,2.05,z)+.25*ss(.4,0,z))[...,None];col=mix(col,np.array([.030,.013,.006],np.float32),tuesta*.74);grasa=ss(.40,.62,fbm(x,y,z,4.2,3,73)+.18)[...,None]*(1-tuesta);col=mix(col,np.array([.50,.33,.18],np.float32),grasa*.42)
    jugo=ss(.0,.42,fbm(x,y,z,1.15,4,74)+.25*e1);rug=np.clip(.72-.40*jugo+.12*g,.20,.9);q=Mat('carne',Subsurface_Weight=.16,Subsurface_Scale=.16,Specular_IOR_Level=.5).rad((1,.25,.12));q.pon('Base Color',q.at('col'));q.pon('Roughness',q.at('rug','Fac'));j=q.at('jugo','Fac');mu=q.n('Math',operation='MULTIPLY');mu.inputs[1].default_value=.34;q.L.new(j,mu.inputs[0]);q.pon('Coat Weight',mu.outputs[0]);q.b.inputs['Coat Roughness'].default_value=.17;q.pon('Normal',q.bump(q.ruido(30,7,.7),.30,.022,q.bump(q.ruido(8,5,.6),.30,.05)));return malla('carne',V,q.m,col,rug,{'jugo':jugo},anillo=True)
# ── el queso: calca la carne, porque sale de ella ──
def suave(A,k,eje):
    n=int(k*3)|1;x=np.arange(n)-n//2;g=np.exp(-.5*(x/k)**2);g/=g.sum();o=np.zeros_like(A)
    if eje==1:
        for i,q in zip(x,g):o+=q*np.roll(A,i,1)
    else:
        P=np.concatenate([np.repeat(A[:1],n//2,0),A,np.repeat(A[-1:],n//2,0)])
        for i,q in enumerate(g):o+=q*P[i:i+A.shape[0]]
    return o
def queso(giro=.70,L=4.62,fase=1):
    """fase 1: fundido, calca la carne. fase 0: la loncha fría, casi plana. Entre medias se dobla sin estirarse"""
    V,_,_,_,_,r,z,_,_=CARNE;V=V[::-3,::3];S=V.copy()                                   # de arriba al centro hacia abajo
    for _ in range(2):S=suave(suave(S,5,0),7,1)
    nj,ni=S.shape[:2];lar=np.concatenate([np.zeros((1,ni)),np.cumsum(np.linalg.norm(np.diff(S,axis=0),axis=-1),0)]);t=np.arctan2(S[nj//2,:,1],S[nj//2,:,0])+giro;C,Sn=np.abs(np.cos(t)),np.abs(np.sin(t));borde=L/((C**9+Sn**9)**(1/9));borde=np.minimum(borde,L*1.34);X,Y=np.cos(t),np.sin(t)
    gota=ss(.10,.55,fbm(X,Y,0,2.9,2,80))*ss(5.2,6.4,borde);borde=borde+.07*fbm(X,Y,1,2.2,3,81)+gota*.22*fase+.30;K=420;u=np.linspace(0,1,K)[:,None];s_=u*borde[None];G=np.zeros((K,ni,3),np.float32);NN=normales(S);NN*=np.sign((NN*(S-[0,0,1.])).sum(-1).mean());Q=np.zeros_like(G);so=((V-S)*NN).sum(-1)
    for _ in range(3):so=np.maximum.reduce([np.roll(so,q,1) for q in (-3,0,3)]);so=np.maximum.reduce([so]+[np.concatenate([np.repeat(so[:1],q,0),so[:-q]]) for q in (2,4)]+[np.concatenate([so[q:],np.repeat(so[-1:],q,0)]) for q in (2,4)])
    so=suave(suave(np.maximum(so,0)[...,None],5,0),6,1)[...,0];S=S+NN*so[...,None]
    for i in range(ni):
        for k in range(3):G[:,i,k]=np.interp(s_[:,i],lar[:,i],S[:,i,k]);Q[:,i,k]=np.interp(s_[:,i],lar[:,i],NN[:,i,k])
    Q/=np.maximum(np.linalg.norm(Q,axis=-1,keepdims=True),1e-6)
    if fase<1:
        d=np.diff(G,axis=0);l=np.linalg.norm(d,axis=-1,keepdims=True);hz=np.stack([np.cos(t-giro),np.sin(t-giro),np.zeros(ni)],-1)[None];d=d/np.maximum(l,1e-9)*fase+hz*(1-fase);d/=np.maximum(np.linalg.norm(d,axis=-1,keepdims=True),1e-9);F_=G[:1]+np.concatenate([np.zeros((1,ni,3)),np.cumsum(d*l,0)]);den=np.hypot(G[...,0],G[...,1])<4.6;F_[...,2]+=max(0,float((G[...,2]-F_[...,2])[den].max()))*.8;G=F_.astype(np.float32);Q=Q*fase+np.array([0,0,1.])*(1-fase);Q/=np.linalg.norm(Q,axis=-1,keepdims=True)
    x,y,z_=G[...,0],G[...,1],G[...,2];bola=np.exp(-((s_-borde[None]+.16)/.13)**2);g_=.125+.012*fbm(x,y,z_,.7,3,82)+.012*bola*(1+gota[None]);sube=.02+.05*ss(.0,.4,fbm(x,y,z_,.55,2,83))
    fin=np.sqrt(np.clip((borde[None]-s_)/.028,0,1));A=G+Q*(sube+g_*fin)[...,None];Bj=G+Q*(sube*.6)[...,None];W=np.concatenate([A,Bj[::-1]]);xx,yy,zz=W[...,0],W[...,1],W[...,2];m1=fbm(xx,yy,zz,.8,4,84);col=mix(np.array([.77,.325,.026],np.float32),np.array([.83,.400,.048],np.float32),ss(-.3,.4,m1)[...,None]);aceite=ss(.05,.4,fbm(xx,yy,zz,1.6,4,85));q=Mat('queso',Subsurface_Weight=.22,Subsurface_Scale=.12,Specular_IOR_Level=.42).rad((1,.50,.10));q.pon('Base Color',q.at('col'));q.pon('Roughness',q.at('rug','Fac'));q.pon('Normal',q.bump(q.ruido(34,6,.7),.16,.012,q.bump(q.ruido(5,4,.5),.14,.04)))
    return malla('queso',W,q.m,col*(1+.05*fbm(xx,yy,zz,9,3,86))[...,None],.50-.17*aceite*fase+.05*fbm(xx,yy,zz,3,3,87),anillo=True)
# ── hojas: anchas, con sus nervios, cayendo por el borde del pan ──
def mat_hoja():
    q=Mat('hoja',Roughness=.40,Specular_IOR_Level=.42);col=q.at('col');q.pon('Base Color',col);q.pon('Roughness',q.at('rug','Fac'));nor=q.bump(q.ruido(20,7,.7),.30,.03);q.pon('Normal',nor);tr=q.n('BsdfTranslucent');mu=q.n('Mix',data_type='RGBA',blend_type='MULTIPLY');mu.inputs[0].default_value=1;q.L.new(col,mu.inputs[6]);mu.inputs[7].default_value=(1.35,1.45,.55,1);q.L.new(mu.outputs[2],tr.inputs[0]);q.L.new(nor,tr.inputs['Normal']);mx=q.n('MixShader');mx.inputs[0].default_value=.52;q.L.new(q.b.outputs[0],mx.inputs[1]);q.L.new(tr.outputs[0],mx.inputs[2]);q.L.new(mx.outputs[0],q.N['Material Output'].inputs[0]);return q.m
def hoja(M,seed,ang,largo,ancho,z0,cae,ri=4.7,nj=620,ni=760):
    u=np.linspace(0,1,nj,dtype=np.float32)[:,None];v=np.linspace(-1,1,ni,dtype=np.float32)[None];an=ancho*(np.sin(np.clip(u,0,1)**.62*math.pi*.93+.07)**.62);p=np.arctan2(v*np.ones_like(u),(u-.45)*2*np.ones_like(v));con=1+.05*fbm(np.cos(p),np.sin(p),seed,1.7,2,seed)+.016*fbm(np.cos(p),np.sin(p),seed,9,2,seed+1);X=u*largo*np.ones_like(v)*(1+(con-1)*u);Y=v*an*con;e=np.maximum(np.abs(v)**2.6*ss(.12,.5,u),u**5*np.ones_like(v))
    w1=.12*fbm(X,Y,seed,1.1,3,seed+2);q=(X-np.abs(Y)*.85+w1*2.4)/1.25;lad=np.where(Y>0,.0,.5);q=q+lad;f=np.abs(q-np.round(q))*1.25;sec=ss(.085,.0,f)*ss(1.02,.6,np.abs(v)*np.ones_like(u))*ss(.02,.12,np.abs(Y));cen=ss(.16*(1.25-u),.0,np.abs(Y+.35*w1));d1,d2,_=cel(X+w1,Y+w1,0*X+seed,2.3,seed);ter=.7*ss(.055,0,d2-d1);nerv=np.clip(np.maximum(cen,np.maximum(sec*.75,ter*.34)),0,1)
    r=X-1.2;lib=ss(ri-.5,ri+1.1,np.hypot(X,Y));cp,sp=np.cos(p),np.sin(p);b_=np.clip(e,0,1);amp=.46*per(cp,sp,seed+3+0*u,1.9,seed+4)*b_+.62*per(cp,sp,seed+u*.4,4.6,seed+5)*b_**1.6+.46*per(cp,sp,seed+u*.5,10.5,seed+6)*b_**3+.17*per(cp,sp,seed+u*.5,23,seed+7)*b_**5;rr=np.hypot(X,Y);Z=z0+lib*amp*1.35+.10*fbm(X,Y,seed,.6,2,seed+7)-cae*1.05*np.tanh(np.maximum(rr-ri,0)**1.5*.42)+(.085*fbm(X,Y,seed,1.9,2,seed+30)+.045*(.42-d1))*(1-nerv)*ss(0,.2,u)+.035*cen-.016*ter-.012*sec;X=X-lib*.60*np.minimum(amp*amp,1.2)+lib*.22*per(cp,sp,seed+9+0*u,10.5,seed+8)*b_**3;Y=Y+lib*.22*per(cp,sp,seed+19+0*u,10.5,seed+9)*b_**3
    x=X*math.cos(ang)-Y*math.sin(ang);y=X*math.sin(ang)+Y*math.cos(ang);k=np.clip(.30+.62*np.hypot(X,Y)/largo+.35*fbm(X,Y,seed,.7,4,seed+8),0,1)[...,None];col=mix(mix(np.array([.66,.70,.36],np.float32),np.array([.27,.43,.062],np.float32),ss(.25,.7,k)),np.array([.105,.255,.022],np.float32),ss(.72,1.15,k));col=mix(col,np.array([.55,.62,.27],np.float32),(nerv*.55)[...,None]);col*=(1+.16*fbm(X,Y,seed,6,4,seed+9))[...,None];rug=np.clip(.38+.16*fbm(X,Y,seed,2,3,seed+10)-.06*nerv,.22,.7)
    col=mix(col,np.array([.50,.64,.13],np.float32),(ss(.72,1,b_)*.45)[...,None]);o=malla('hoja',np.stack([x,y,Z],-1),M,col,rug);m=o.modifiers.new('g','SOLIDIFY');m.thickness=.032;return o
def lechuga(z):
    M=mat_hoja()
    for k,(ang,l,an,dz,cae) in enumerate([(-1.98,6.75,4.5,.12,.85),(-.80,6.75,4.4,.04,.95),(.35,6.8,4.0,.06,.7),(1.7,6.7,4.0,.0,.8),(2.95,6.9,4.1,.08,.6),(-2.75,6.7,3.9,.0,1.0),(-1.38,6.55,4.3,.20,.65)]):hoja(M,90+k*13,ang,l,an,z+dz,cae)
# ── rodajas ──
def disco(name,R,g,color,m,seed,lob=.03,riz=0,nj=300,ni=900,**k):
    """rodaja con canto: cara de arriba y de abajo con su dibujo. color(x,y,r,cara)->col,alt,rug"""
    r1=np.linspace(0,1,nj,dtype=np.float32)[:,None];t=np.linspace(0,tau,ni,endpoint=False,dtype=np.float32)[None];X,Y=np.cos(t),np.sin(t);RR=R*(1+lob*fbm(X,Y,seed,1.3,2,seed)*2+riz*np.sin(t*24)*.5);gg=lambda x,y:g*(1+.30*fbm(x,y,seed,.35,2,seed+1));f=.045*g;B=[]
    for cara in (1,-1):
        rr=r1*(RR-f);x,y=rr*X,rr*Y;col,alt,rug=color(x,y,r1*np.ones_like(t),cara);B.append((np.stack([x,y,(gg(x,y)*.5)*cara+cara*alt],-1),col,rug*np.ones_like(x)))
    a_=np.linspace(-1,1,26,dtype=np.float32)[1:-1][:,None];rr=RR-f+f*np.sqrt(1-a_**2*.98)+.10*g*(1-a_**2);x,y=rr*X,rr*Y;can,_,rg=color(x,y,np.full_like(x,1.2),0);lado=(np.stack([x,y,-a_*gg(x,y)*.5],-1),can,rg*np.ones_like(x));S=[B[0],lado,(B[1][0][::-1],B[1][1][::-1],B[1][2][::-1])];V=np.concatenate([q[0] for q in S]);V[...,2]+=.05*fbm(V[...,0],V[...,1],seed,.4,2,seed+2)*2;return malla(name,V,m,np.concatenate([q[1] for q in S]),np.concatenate([q[2] for q in S]),anillo=True)
def mat_agua(name,ssw,sss,rad,coat=.35):
    q=Mat(name,Subsurface_Weight=ssw,Subsurface_Scale=sss,Specular_IOR_Level=.5,Coat_Weight=coat,Coat_Roughness=.08).rad(rad);q.pon('Base Color',q.at('col'));q.pon('Roughness',q.at('rug','Fac'));q.pon('Normal',q.bump(q.ruido(17,6,.65),.22,.03));return q.m
def tomate(z):
    M=mat_agua('tomate',.55,.55,(1,.26,.10),.20)
    def color(sd):
        g=np.random.default_rng(sd);t0=g.random()*tau;K=int(g.integers(6,8))
        def f(x,y,r,cara):
            n1=fbm(x,y,sd,.8,4,sd);n2=fbm(x,y,sd,7,3,sd+1)
            if cara==0:t=np.arctan2(y,x);ve=fbm(np.cos(t)*3.1,np.sin(t)*3.1,sd,2.6,3,sd+5);pu=ss(.30,.10,cel(x,y,0*x+sd,9,sd)[0])*.5;return mix(mix(np.array([.40,.026,.011],np.float32),np.array([.66,.155,.045],np.float32),ss(-.35,.65,n1+.28*ve)[...,None]),np.array([.74,.33,.12],np.float32),(pu*ss(-.35,.3,n1))[...,None]),0,np.clip(.33+.16*n1+.10*ve,.18,.6)
            t=np.arctan2(y,x);fa=((t-t0+.22*n1)/tau*K)%1;hu=ss(.42,.33,np.abs(fa-.5))*ss(.30,.40,r+.03*n1)*ss(.85,.78,r+.02*n1);col=np.array([.60,.085,.035],np.float32)*(1+.18*n1+.10*n2)[...,None]*np.ones(3,np.float32);ra=.5+.5*np.sin(t*70+5*n1);col=mix(col,np.array([.78,.27,.14],np.float32),(ra*.34*ss(.25,.6,r)*ss(-.3,.4,n1+.2))[...,None]);col=mix(col,np.array([.80,.38,.23],np.float32),(ss(.30,.05,r+.05*n1)*.75)[...,None]);col=mix(col,np.array([.42,.050,.010],np.float32)*(1+.4*n1)[...,None],hu[...,None]*.9);alt=-.075*hu+.012*n2+.02*n1
            for k in range(K):
                for _ in range(8):
                    tt=t0+(k+.5+g.uniform(-.28,.28))/K*tau;rr=g.uniform(.42,.76)*3.0;cx,cy=rr*math.cos(tt),rr*math.sin(tt);u=(x-cx)*math.cos(tt)+(y-cy)*math.sin(tt);v=-(x-cx)*math.sin(tt)+(y-cy)*math.cos(tt);e=(u/.15)**2+(v/(.082*(1+.4*np.clip(u/.15,-1,1))))**2;q=np.clip((1-e)*2.5,0,1)*hu;col=mix(col,np.array([.72,.46,.17],np.float32),(q*.85)[...,None]);alt=alt+.06*np.sqrt(np.clip(1-e,0,1))*hu
            pi=ss(.965,.985,r)[...,None];return mix(col,np.array([.40,.02,.01],np.float32),pi),alt,np.clip(.30-.14*hu+.14*n1,.08,.6)
        return f
    for k,(x,y,dz,rx,ry,R,g) in enumerate([(-2.35,-1.65,.05,.15,.05,3.1,.40),(2.25,-1.95,.16,.18,-.09,3.0,.37),(.2,2.2,.26,-.05,.02,3.1,.44)]):coloca(disco('tom',R,g,color(200+k),M,200+k),x,y,z+dz+.3,rx,ry,k*1.3)
def pepinillo(z):
    M=mat_agua('pepinillo',.45,.25,(.8,1,.25),.45)
    def color(sd):
        def f(x,y,r,cara):
            n1=fbm(x,y,sd,1.3,4,sd);n2=fbm(x,y,sd,9,3,sd+1)
            if cara==0:return mix(np.array([.105,.125,.014],np.float32),np.array([.22,.215,.03],np.float32),ss(-.3,.4,n1+.5*n2)[...,None]),0,np.clip(.30+.1*n1,.15,.6)
            col=mix(np.array([.40,.37,.075],np.float32),np.array([.29,.285,.040],np.float32),ss(.35,.8,r)[...,None])*(1+.25*n1+.12*n2)[...,None];se=ss(.32,.14,cel(x*1.0,y,0*x+sd,2.6,sd)[0])*ss(.62,.42,r)*ss(.08,.2,r);col=mix(col,np.array([.50,.45,.17],np.float32),(se*.6)[...,None]);return mix(col,np.array([.115,.135,.016],np.float32),ss(.93,.98,r)[...,None]),.03*se+.012*n2+.015*np.sin(r*30),np.clip(.26+.12*n1,.1,.6)
        return f
    for k,(x,y,dz,rx,ry) in enumerate([(-2.7,-2.6,.0,.16,.10),(.5,-3.35,.10,.22,-.04),(3.1,-2.3,.02,.12,-.16),(1.5,1.6,.05,0,0)]):coloca(disco('pep',1.75+.12*math.sin(k*2),.32,color(300+k),M,300+k,.02,.035),x,y,z+dz+.16,rx,ry,k*1.7)
def cebolla(z):
    M=mat_agua('cebolla',.55,.45,(1,.75,.85),.30)
    def aro(R,e,g,sd):
        t=np.linspace(0,tau,900,endpoint=False,dtype=np.float32)[None];u=np.linspace(0,tau,65,dtype=np.float32)[:,None];X,Y=np.cos(t),np.sin(t);RR=R*(1+.10*fbm(X,Y,sd,.9,2,sd));ee=e*(1+.35*fbm(X,Y,sd,1.6,2,sd+1));gg=g*(1+.25*fbm(X,Y,sd,1.1,2,sd+2));cu,su=np.cos(u),np.sin(u);px=np.sign(cu)*np.abs(cu)**.65*ee/2;pz=np.sign(su)*np.abs(su)**.55*gg/2;rr=RR+px+.05*su*1;V=np.stack([rr*X,rr*Y,pz+.30*fbm(X,Y,sd,.8,2,sd+3)],-1);ve=fbm(X*R,Y*R,su*.15,5.5,3,sd+4);p=np.clip(ss(.35,1,cu*np.ones_like(t))+.18*ve,0,1)[...,None];col=mix(np.array([.78,.70,.68],np.float32),mix(np.array([.52,.17,.31],np.float32),np.array([.21,.022,.085],np.float32),ss(.55,1,p)),ss(.08,.6,p))*(1+.10*ve)[...,None];return malla('aro',V,M,col,np.clip(.26+.12*ve,.1,.5),anillo=True)
    for k,(x,y,dz,R,rx,ry) in enumerate([(-1.5,-1.3,.02,3.35,.05,.04),(-1.4,-1.35,.06,2.85,.07,.05),(1.9,-1.9,.16,2.9,.12,-.08),(2.0,-1.75,.16,2.4,.10,-.07),(.3,1.6,.2,3.0,-.05,.02),(.2,-2.6,.34,2.3,.17,.04)]):coloca(aro(R,.30,.30,400+k*7),x,y,z+dz+.16,rx,ry,k*1.1)
def salsa(z,e=1,chorrea=1.,vueltas=0.):
    """chorrea: cuánto cuelga por el borde · vueltas: relieve de la espiral que deja la boca del bote"""
    ni,nj=1100,260;t=np.linspace(0,tau,ni,endpoint=False,dtype=np.float32)[None];u=np.linspace(0,1,nj,dtype=np.float32)[:,None];X,Y=np.cos(t),np.sin(t);b=(4.9+.55*fbm(X,Y,0,1.5,3,500))*e;go=ss(.12,.55,fbm(X,Y,0,2.4,2,501))*1.3*chorrea*ss(.8,1,e);s_=u*(b+go+.35);r=np.minimum(s_,b+.30);ca=np.maximum(s_-b,0);r=np.where(ca>0,b+.32*np.sin(np.minimum(ca/.34,math.pi/2)),s_);zc=-.34*(1-np.cos(np.minimum(ca/.34,math.pi/2)))-np.maximum(ca-.53,0);x,y=r*X,r*Y;gr=.20*np.sqrt(np.clip((1-u)/.05,0,1))*(1+.5*fbm(x,y,0,.8,3,502));V=np.stack([x+.0*x,y,z+zc+gr],-1);V[...,0]+=X*gr*(ca>0)*.8;V[...,1]+=Y*gr*(ca>0)*.8
    if vueltas:rr=r+.10*fbm(x,y,0,.7,3,503);V[...,2]+=vueltas*(np.abs(np.cos(math.pi*(rr/.92-t/tau)))**.7-.6)*ss(b-.05,b-.7,r)*ss(0,.5,r)
    es=ss(.20,.08,cel(x,y,zc,3.1,9)[0])[...,None];col=mix(np.array([.80,.40,.17],np.float32),np.array([.36,.10,.03],np.float32),es*.7);q=mat_agua('salsa',.4,.3,(1,.5,.25),.25);return malla('salsa',V,q,col,.24,anillo=True)
def gotas(objs,n,seed,arriba=.15):
    q=Mat('agua',Base_Color=(1,1,1),Roughness=.0,IOR=1.33,Transmission_Weight=1.0);u=np.linspace(0,math.pi,16)[:,None];t=np.linspace(0,tau,24,endpoint=False)[None];me=[];g=np.random.default_rng(seed);bpy.context.view_layer.update()
    for k in range(4):
        z=np.cos(u)*np.ones_like(t);S=np.stack([np.sin(u)*np.cos(t)*(1+.16*np.cos(t*2+k)+.08*np.cos(t*3)),np.sin(u)*np.sin(t),np.where(z>0,z*.62,z*.12)],-1).astype(np.float32);o=malla('g',S,q.m,anillo=True);me.append(o.data);bpy.data.objects.remove(o)
    for o in objs:
        m=len(o.data.vertices);P=np.empty(m*3,np.float32);N=np.empty(m*3,np.float32);o.data.vertices.foreach_get('co',P);o.data.vertices.foreach_get('normal',N);M=np.array(o.matrix_world);P=P.reshape(-1,3)@M[:3,:3].T+M[:3,3];N=N.reshape(-1,3)@M[:3,:3].T
        if o.name.startswith('hoja'):N*=np.sign(N[:,2:3]+1e-6)
        C=np.flatnonzero((P[:,1]<-3.2)&(np.hypot(P[:,0],P[:,1])>4.2)&(N[:,1]<.25)&(N[:,2]>-arriba))
        if len(C)<9:continue
        for i in g.choice(C,n):
            nn=Vector(N[i]);e=float(np.clip(g.gamma(1.8,.036)+.022,0,.17));h=link(bpy.data.objects.new('g',me[g.integers(4)]));h.matrix_world=Matrix.Translation(Vector(P[i]))@nn.to_track_quat('Z','Y').to_matrix().to_4x4()@Matrix.Rotation(g.random()*tau,4,'Z')@Matrix.Scale(e,4)
def bote():
    """el bote de la salsa, boca abajo: plástico que deja ver lo que lleva"""
    V,r_,z_,_=solido([(.17,0),(.21,.04),(.24,.5),(.55,2.2),(.80,2.9),(.95,3.0),(1.0,3.15),(1.0,3.5),(1.75,3.75),(2.15,4.2),(2.25,5),(2.22,8),(2.28,10.6),(2.05,11.1),(0,11.2)],420,220);bo=z_<3.55;col=np.where(bo[...,None],np.array([.72,.62,.46],np.float32),mix(np.array([.70,.25,.075],np.float32),np.array([.80,.33,.115],np.float32),ss(-.4,.5,fbm(V[...,0],V[...,1],z_,.5,3,900))[...,None]));ro=.10*ss(.35,.5,np.abs(((z_-3.0)*7)%1-.5)*2)*((z_>2.95)&(z_<3.5));V[...,0]*=1+ro*.25;V[...,1]*=1+ro*.25;q=Mat('bote',Subsurface_Weight=.35,Subsurface_Scale=.25,Specular_IOR_Level=.5,Coat_Weight=.35,Coat_Roughness=.12).rad((1,.45,.2));q.pon('Base Color',q.at('col'));q.pon('Roughness',q.at('rug','Fac'));q.pon('Normal',q.bump(q.ruido(2.2,4,.5),.12,.05));return malla('bote',V,q.m,col,.30+.05*fbm(V[...,0],V[...,1],z_,3,3,901),anillo=True)
def chorro(h=6.):
    t=np.linspace(0,tau,60,endpoint=False)[None];u=np.linspace(0,1,300)[:,None];r_=.19*(1+.10*fbm(u*9,0*u,0*u,1,3,910));V=np.stack([r_*np.cos(t)+.03*np.sin(u*7),r_*np.sin(t),np.broadcast_to(u*h,(300,60))],-1).astype(np.float32);return malla('chorro',V,mat_agua('chorro',.4,.3,(1,.5,.25),.25),np.array([.80,.40,.17],np.float32),.2,anillo=True)
def peana():
    V,r_,z_,t=solido([(0,-1.5),(6.6,-1.5),(7.05,-1.42),(7.15,-1.2),(7.15,-.22),(7.05,-.05),(6.8,0),(0,0)],420,900);x,y=V[...,0],V[...,1];ve=fbm(x*.12,y*1.1,z_*.8,1.1,5,620);an=np.sin((np.hypot(x-2,y*1.0+1)+.5*fbm(x,y,z_,.4,3,621))*5.2);col=mix(np.array([.105,.046,.020],np.float32),np.array([.30,.150,.066],np.float32),ss(-.8,.9,.5*an+.9*ve)[...,None]);q=Mat('peana',Specular_IOR_Level=.42);q.pon('Base Color',q.at('col'));q.pon('Roughness',q.at('rug','Fac'));q.pon('Normal',q.bump(q.ruido(9,8,.7),.22,.03));return malla('peana',V,q.m,col,np.clip(.52+.1*ve,.3,.8),anillo=True)
# ── la escena: tabla, migas, fondo lejano y una sola luz ──
def tabla(z,lado=26,nx=1100):
    n=1100;x,y=np.meshgrid(np.linspace(-lado,lado,nx,dtype=np.float32),np.linspace(-46,30,n,dtype=np.float32));ve=fbm(x*.09,y*1.0,0,1.1,5,600);fi=fbm(x*.16,y*5,0,1.6,4,601);an=np.sin((y+1.6*fbm(x*.07,y*.35,0,1,3,602))*3.1);col=mix(np.array([.060,.026,.012],np.float32),np.array([.19,.090,.040],np.float32),ss(-.7,.9,ve+.45*an*.6+.4*fi)[...,None]);ju=np.minimum(np.abs((y+4.6)%9.2-4.6),9);col*=(1-.8*ss(.10,.02,ju))[...,None];ma=ss(.25,.6,fbm(x,y,0,.35,3,603));V=np.stack([x,y,z+.03*ve+.02*fi-.14*ss(.14,.02,ju)],-1);q=Mat('tabla',Specular_IOR_Level=.42);q.pon('Base Color',q.at('col'));q.pon('Roughness',q.at('rug','Fac'));q.pon('Normal',q.bump(q.ruido(9,8,.7),.25,.04));return malla('tabla',V,q.m,col,np.clip(.60-.20*ma+.1*fi,.28,.8))
def migas(z,n=70):
    g=np.random.default_rng(8);q=Mat('migas',Base_Color=(.42,.24,.095),Roughness=.9,Subsurface_Weight=.2,Subsurface_Scale=.05);u=np.linspace(0,math.pi,12)[:,None];t=np.linspace(0,tau,18,endpoint=False)[None]
    for k in range(5):
        S=np.stack([np.sin(u)*np.cos(t),np.sin(u)*np.sin(t),np.cos(u)*np.ones_like(t)],-1).astype(np.float32);S*=(1+.55*fbm(S[...,0],S[...,1],S[...,2],1.6,3,700+k))[...,None];o=malla('m',S,q.m,anillo=True);me=o.data;bpy.data.objects.remove(o)
        for _ in range(n//5):
            r=5.4+abs(g.normal())*3.2;t_=g.random()*tau;h=link(bpy.data.objects.new('m',me));e=float(g.gamma(1.6,.022)+.015);h.location=(r*math.cos(t_),r*math.sin(t_),z+e*.5);h.scale=(e,e*float(g.uniform(.6,1)),e*float(g.uniform(.5,.9)));h.rotation_euler=tuple(g.random(3)*6)
def area(e,tx,ty,pos,mira,col):
    l=bpy.data.lights.new('l','AREA');l.shape='RECTANGLE';l.energy=e;l.size=tx;l.size_y=ty;l.color=col;o=link(bpy.data.objects.new('l',l));o.location=pos;o.rotation_euler=(Vector(mira)-Vector(pos)).to_track_quat('-Z','Y').to_euler();return o
def luces():
    # una ventana a la izquierda y algo atrás; un reflector flojo delante; el resto, oscuridad
    area(52000,9,13,(-34,9,23),(0,-1,3.5),(1,.93,.84));area(2500,26,16,(20,-36,12),(0,0,3),(1,.90,.80));area(24000,5,14,(24,28,19),(0,0,5),(1,.80,.58));b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(1,.70,.46,1);b.inputs[1].default_value=.010
def fondo(ancho=False):
    """una sala lejana, fuera de foco: lámparas cálidas"""
    g=np.random.default_rng(21);LAMP=[]
    for _ in range(26):
        q=bpy.data.materials.new('luz');q.use_nodes=True;n=q.node_tree;e=n.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(1,float(g.uniform(.42,.68)),float(g.uniform(.14,.34)),1);e.inputs[1].default_value=float(g.uniform(1.5,9));n.links.new(e.outputs[0],n.nodes['Material Output'].inputs[0]);u=np.linspace(0,math.pi,8)[:,None];t=np.linspace(0,tau,14,endpoint=False)[None];S=np.stack([np.sin(u)*np.cos(t),np.sin(u)*np.sin(t),np.cos(u)*np.ones_like(t)],-1);o=malla('l',S,q,anillo=True);o.scale=(1.1,)*3;o.location=(float(g.uniform(-46,46)),float(g.uniform(120,190)),float(g.uniform(-6,40)));o.visible_diffuse=o.visible_glossy=False;LAMP.append((q,o.data))
    if ancho:  # la sala sigue a los lados, con menos lámparas
        for k in range(20):
            q,me=LAMP[int(g.integers(len(LAMP)))];o=link(bpy.data.objects.new('l',me));o.scale=(1.1,)*3;o.location=(float(g.uniform(56,150))*(1 if k%2 else -1),float(g.uniform(120,190)),float(g.uniform(-6,34)));o.visible_diffuse=o.visible_glossy=False
def camara(z=4.25,elev=9.5,dist=64,mm=138,f=8):
    cam=bpy.data.cameras.new('c');o=link(bpy.data.objects.new('c',cam));s.camera=o;e=math.radians(elev);o.location=(0,-dist*math.cos(e),z+dist*math.sin(e));o.rotation_euler=(math.pi/2-e,0,0);cam.lens=mm;cam.sensor_width=36;cam.clip_end=2000;cam.dof.use_dof=True;cam.dof.focus_distance=dist-4.6;cam.dof.aperture_fstop=f*.01*1.0;cam.dof.aperture_blades=9
CARNE=carne_malla()
def tapa():
    n0=set(bpy.data.objects);pan_arriba();E=link(bpy.data.objects.new('tapa',None))
    for o in set(bpy.data.objects)-n0-{E}:
        m=o.matrix_world.copy();o.parent=E;o.matrix_world=m
    return coloca(E,.10,.05,5.98,.035,.028,.6)
def capas():
    """cada ingrediente en su sitio de la hamburguesa montada, con la misma luz y la misma cámara: así la página solo tiene que subirlos y bajarlos"""
    import json
    O=lambda:set(bpy.data.objects);G={}
    def grupo(n,f):
        a_=O();f();G[n]=O()-a_;print(n,len(G[n]),flush=True)
    def con_gotas(f,pre,n,seed,*k):
        a_=O();f();gotas([o for o in O()-a_ if o.name.startswith(pre)],n,seed,*k)
    FQ=[.34,.44,.53,.62,.70,.78,.85,.91,.96,1];FS=[.18,.42,.66,.86,1]
    import time;t0=time.time();dice=lambda m:print(f'{time.time()-t0:.0f}s',m,flush=True)
    grupo('tabla',lambda:(tabla(-.02,62,2400),migas(0)));grupo('peana',peana);grupo('pan-abajo',pan_abajo)
    for i,e in enumerate(FS):grupo(f'salsa{i}',lambda:salsa(1.82,e,.16,.13))
    grupo('lechuga',lambda:con_gotas(lambda:lechuga(2.02),'hoja',34,5));grupo('tomate',lambda:con_gotas(lambda:tomate(2.35),'tom',42,6,.6));grupo('carne',lambda:coloca(carne(),.05,-.05,2.98,.018,-.015))
    for i,e in enumerate(FQ):grupo(f'queso{i}',lambda:coloca(queso(fase=e),.05,-.05,2.98,.018,-.015))
    grupo('cebolla',lambda:cebolla(5.18));grupo('pepinillo',lambda:pepinillo(5.62));grupo('pan-arriba',tapa);grupo('bote',lambda:coloca(bote(),0,0,3.2,.0,.10));grupo('chorro',lambda:coloca(chorro(),0,0,1.9));luces();a_=O();fondo(True);LUCES=O()-a_;dice('todo modelado')
    camara();cam=s.camera;W0=ANCHO;q5,sa='queso9','salsa4';PILA=['pan-abajo',sa,'lechuga','tomate','carne',q5,'cebolla','pepinillo','pan-arriba']
    def foto(n,ve,sombra=(),piso='tabla',fondo_=False,ancho=1,alto=.80,sube=0,gira=0,centro=0,esc=1,tapan=()):
        # «tapan»: vecinas que no se ven, pero recortan lo que queda metido dentro de ellas
        f=os.path.join(OUT,n+'.png')
        if os.path.exists(f):return
        base={};ve=set(ve);todo=ve|set(sombra)
        for g,os_ in G.items():
            on=g in todo or g==piso
            for o in os_:o.hide_render=not on;o.is_holdout=g in tapan;o.visible_camera=g in ve or g in tapan or (fondo_ and g==piso)
        for o in LUCES:o.hide_render=not fondo_
        if gira:
            M=Matrix.Translation((0,0,centro))@Matrix.Rotation(math.radians(gira),4,'X')@Matrix.Translation((0,0,-centro))
            for g in ve:
                for o in G[g]:
                    if o.parent is None:base[o]=o.matrix_world.copy();o.matrix_world=M@o.matrix_world
        s.render.film_transparent=not fondo_;s.render.image_settings.color_mode='RGB' if fondo_ else 'RGBA';cam.data.sensor_width=36*ancho;s.render.resolution_x=int(W0*ancho*esc);s.render.resolution_y=int(W0*alto*esc);cam.data.shift_y=sube;s.render.filepath=f+'.tmp.png';bpy.ops.render.render(write_still=True);os.replace(f+'.tmp.png',f)
        for o,m in base.items():o.matrix_world=m
        print('FOTO',n,flush=True)
    s.view_settings.view_transform='Filmic';s.view_settings.look='Medium High Contrast';s.render.use_persistent_data=True;s.render.image_settings.file_format='PNG'
    r_=ANCHO;json.dump(dict(ancho=r_,px_cm=138/36/64*r_,elev=9.5),open(os.path.join(OUT,'camara.json'),'w'))
    # lo imprescindible primero: con esto la página ya funciona
    for n,k in (('pan-abajo','pan-abajo'),('salsa',sa),('lechuga','lechuga'),('tomate','tomate'),('carne','carne'),('queso','queso0'),('cebolla','cebolla'),('pepinillo','pepinillo'),('pan-arriba','pan-arriba')):
        foto(n+'-suelto',[k])
        if n!='queso':foto(n+'-montado',[k],[x for x in PILA if x!=k],tapan=['pan-abajo'] if n=='salsa' else ())
    foto('carne-frio',['carne'],[x for x in PILA if x not in('carne',q5)]+['queso0'])
    for i in range(10):foto(f'queso-f{i}',[f'queso{i}'],[x for x in PILA if x!=q5])
    foto('mesa-0',[],fondo_=True,ancho=4.4,alto=1.5,esc=.46);foto('mesa-1',[],PILA,fondo_=True,ancho=4.4,alto=1.5,esc=.46)
    for i in range(4):foto(f'salsa-f{i}',[f'salsa{i}'],['pan-abajo'])
    foto('bote',['bote'],sube=.16,alto=1.0);foto('chorro',['chorro']);foto('peana',['peana'],PILA,piso=None,alto=.95)
    # y al abrirse, los ingredientes planos se inclinan hacia quien mira
    for g in (4,8,12,16):
        for n,k,z in (('lechuga','lechuga',2.3),('tomate','tomate',2.6),('queso','queso0',5.1),('cebolla','cebolla',5.35),('pepinillo','pepinillo',5.75),('salsa',sa,1.95)):foto(f'{n}-g{g}',[k],gira=g,centro=z,esc=.75,alto=.95,piso=None)  # sin mesa: al inclinarse, las hojas la atravesarían
if QUE=='capas':capas();print('CAPAS LISTAS',flush=True);sys.exit(0)
if QUE in('mesa','cerca','blend'):
    if QUE!='blend':tabla(-.02);migas(0)
    pan_abajo();salsa(1.82);lechuga(2.02);tomate(2.35)
    for o in (carne(),queso()):coloca(o,.05,-.05,2.98,.018,-.015)
    cebolla(5.18);pepinillo(5.62);tapa();gotas([o for o in bpy.data.objects if o.name.startswith('hoja')],34,5);gotas([o for o in bpy.data.objects if o.name.startswith('tom')],42,6,.6);luces();fondo();camara(**(dict(z=3.35,elev=9.5,mm=250) if QUE=='cerca' else {}))
if QUE=='blend':  # solo la hamburguesa, para meterla en otra escena (la caja de llevar)
    for o in [o for o in bpy.data.objects if o.type in('LIGHT','CAMERA') or o.name.split('.')[0]=='l']:bpy.data.objects.remove(o)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.abspath(OUT),'hamburguesa.blend'),compress=False);print('BLEND LISTO',flush=True);sys.exit(0)
s.render.resolution_x=ANCHO;s.render.resolution_y=int(ANCHO*.80);s.view_settings.view_transform='Filmic';s.view_settings.look='Medium High Contrast';s.view_settings.exposure=.0;s.render.filepath=os.path.join(OUT,QUE+'.png');bpy.ops.render.render(write_still=True);print('FOTO',QUE,flush=True)
