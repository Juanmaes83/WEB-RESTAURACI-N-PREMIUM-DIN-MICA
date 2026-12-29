"""Monta tu bol (3.4, 28/12/2026). Todo modelado desde cero, sin IA y sin medios de fuera, visto desde arriba con cámara sin perspectiva.
     blender -b --factory-startup -P tools/monta-bol.blender.py -- <carpeta> [muestras] [px por cm] [qué,qué…]
   Salen: mesa · caja (bol vacío dentro de su caja) · tapa-0…tapa-15 · base-<x> (el bol lleno, en el mismo encuadre que «caja») · bandeja-<x> · monton-<x> (lo que cae en el bol)
   · bote-<x> · lluvia-<x> (lo que se espolvorea, mismo encuadre que el bol). Si se corta, sigue por donde iba. Medidas en centímetros.
   Los trozos caen con la física de Blender, para que el montón sea natural. Ver docs/MONTA-TU-BOL.md"""
import bpy,bmesh,sys,os,math,random,json
from mathutils import Vector,Matrix,noise,Euler
a=sys.argv[sys.argv.index('--')+1:]
OUT=a[0];SAM=int(a[1]) if len(a)>1 else 128;PX=float(a[2]) if len(a)>2 else 44;QUE=a[3].split(',') if len(a)>3 else None;os.makedirs(OUT,exist_ok=True);tau=math.tau
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.samples=SAM;c.use_denoising=True;c.max_bounces=8;c.sample_clamp_indirect=6;c.use_adaptive_sampling=True;c.adaptive_threshold=.012
try:
    pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='OPTIX';pr.get_devices()
    if any(d.type=='OPTIX' for d in pr.devices):
        for d in pr.devices:d.use=d.type=='OPTIX'
        c.device='GPU';print('GPU',flush=True)
except Exception as e:print('sin GPU',e,flush=True)
s.view_settings.view_transform='Filmic';s.view_settings.look='Medium High Contrast';s.render.image_settings.file_format='PNG';s.render.film_transparent=True
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(1,.95,.89,1);bg.inputs[1].default_value=.42
link=lambda o:(s.collection.objects.link(o),o)[1]
def area(loc,size,power,color):
    l=bpy.data.lights.new('l','AREA');l.size=size;l.energy=power;l.color=color;o=link(bpy.data.objects.new('l',l));o.location=loc;o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
area((-34,30,46),16,52000,(1,.95,.87));area((40,-18,40),30,9000,(.88,.94,1))
cam=bpy.data.cameras.new('c');cam.type='ORTHO';co=link(bpy.data.objects.new('c',cam));co.location=(0,0,80);s.camera=co;cam.clip_end=300
# ── materiales ──
class Mat:
    def __init__(q,name,color=(1,1,1),rough=.5,**k):
        q.m=bpy.data.materials.new(name);q.m.use_nodes=True;q.t=q.m.node_tree;q.N,q.L=q.t.nodes,q.t.links;q.b=q.N['Principled BSDF'];q.b.inputs['Base Color'].default_value=(*color,1);q.b.inputs['Roughness'].default_value=rough;q._o=None
        for n,v in k.items():q.b.inputs[n.replace('_',' ')].default_value=v
    def n(q,t,**k):
        x=q.N.new('ShaderNode'+t)
        for a_,v in k.items():setattr(x,a_,v)
        return x
    @property
    def o(q):
        # cada trozo, su propio dibujo: las coordenadas se mueven con un número al azar por objeto
        if not q._o:
            t=q.n('TexCoord');i=q.n('ObjectInfo');v=q.n('VectorMath',operation='ADD');m=q.n('VectorMath',operation='SCALE');m.inputs['Scale'].default_value=37;cb=q.n('CombineXYZ');[q.L.new(i.outputs['Random'],cb.inputs[k]) for k in range(3)];q.L.new(cb.outputs[0],m.inputs[0]);q.L.new(t.outputs['Object'],v.inputs[0]);q.L.new(m.outputs[0],v.inputs[1]);q._o=v.outputs[0]
        return q._o
    def ruido(q,esc,det=6,rug=.6,dis=0):x=q.n('TexNoise');x.inputs['Scale'].default_value=esc;x.inputs['Detail'].default_value=det;x.inputs['Roughness'].default_value=rug;x.inputs['Distortion'].default_value=dis;q.L.new(q.o,x.inputs['Vector']);return x.outputs[0]
    def onda(q,esc,dis,det=2,giro=(0,0,0),local=False):
        x=q.n('TexWave');x.inputs['Scale'].default_value=esc;x.inputs['Distortion'].default_value=dis;x.inputs['Detail'].default_value=det;x.inputs['Detail Scale'].default_value=1.2;m=q.n('Mapping');m.inputs['Rotation'].default_value=giro;q.L.new(q.o,m.inputs[0]);q.L.new(m.outputs[0],x.inputs[0]);return x.outputs[1]
    def rampa(q,src,pts):
        r=q.n('ValToRGB');e=r.color_ramp.elements
        while len(e)<len(pts):e.new(.5)
        for i,(p,cc) in enumerate(pts):e[i].position=p;e[i].color=(*cc,1) if not isinstance(cc,(int,float)) else (cc,cc,cc,1)
        q.L.new(src,r.inputs[0]);return r.outputs[0]
    def pon(q,d,sock):q.L.new(sock,q.b.inputs[d]);return q
    def bump(q,src,fu,dist):x=q.n('Bump');x.inputs['Strength'].default_value=fu;x.inputs['Distance'].default_value=dist;q.L.new(src,x.inputs['Height']);q.L.new(x.outputs[0],q.b.inputs['Normal']);return q
    def carne(q,w_,sc,r=(1,.35,.2)):q.b.inputs['Subsurface Weight'].default_value=w_;q.b.inputs['Subsurface Scale'].default_value=sc;q.b.inputs['Subsurface Radius'].default_value=r;return q
    def jugo(q,w_=.5,r=.12):q.b.inputs['Coat Weight'].default_value=w_;q.b.inputs['Coat Roughness'].default_value=r;return q
    def mezcla(q,f,a_,b_,modo='MIX'):x=q.n('Mix',data_type='RGBA',blend_type=modo);(q.L.new(f,x.inputs[0]) if not isinstance(f,(int,float)) else setattr(x.inputs[0],'default_value',f));[q.L.new(v,x.inputs[k]) if not isinstance(v,tuple) else setattr(x.inputs[k],'default_value',(*v,1)) for k,v in ((6,a_),(7,b_))];return x.outputs[2]
    def suerte(q,pts):return q.rampa(q.n('ObjectInfo').outputs['Random'],pts)
def atr(q,name):x=q.n('Attribute');x.attribute_name=name;return x.outputs['Color']
# ── formas ──
def obj(name,bm,m,suave=True):
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();[me.materials.append(x) for x in (m if isinstance(m,list) else [m])]
    if suave:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return me
def dado(name,x,y,z,m,r=.16,mueve=.05,sd=0,cuts=9):
    """bloque con cantos redondos y sin costuras: una rejilla que se pega a la caja redondeada"""
    H=Vector((x/2,y/2,z/2));r=min(r,min(H)*.9);bm=bmesh.new();bmesh.ops.create_cube(bm,size=2);bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=cuts,use_grid_fill=True)
    for v in bm.verts:
        p=Vector([math.copysign(1-(1-abs(c_))**1.7,c_)*h_ for c_,h_ in zip(v.co,H)]);q=Vector([max(-(h_-r),min(h_-r,c_)) for c_,h_ in zip(p,H)]);d=p-q
        if d.length>1e-6:p=q+d.normalized()*r
        n_=p*1.1+Vector((sd*3.1,sd*7.7,0));p+=p.normalized()*(noise.noise(n_)*mueve*1.6+noise.noise(n_*3.3)*mueve*.5);p.x+=noise.noise(n_*.6)*mueve*2;v.co=p
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);return obj(name,bm,m)
def bola(name,x,y,z,m,f=None,seg=28):
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=1)
    for v in bm.verts:
        p=v.co.copy();
        if f:p=f(p)
        v.co=Vector((p.x*x,p.y*y,p.z*z))
    return obj(name,bm,m)
def disco(name,r,h,m,f=None,seg=72,anillos=14,canto=.04):
    """rodaja con canto redondeado; «col» guarda la distancia al centro para pintarla"""
    bm=bmesh.new();ly=bm.verts.layers.float_color.new('col');pr_=[(r*i/anillos*(1-canto/r),h/2) for i in range(anillos+1)]+[(r,h/2-canto),(r,-h/2+canto)]+[(r*i/anillos*(1-canto/r),-h/2) for i in range(anillos,-1,-1)];L=[]
    for rr,z in pr_:
        if rr<1e-6:L.append([bm.verts.new((0,0,z))]);continue
        L.append([bm.verts.new((rr*math.cos(t),rr*math.sin(t),z)) for t in [i/seg*tau for i in range(seg)]])
    for A,B in zip(L,L[1:]):
        for i in range(seg):
            j=(i+1)%seg;q=[A[i%len(A)],B[i%len(B)],B[j%len(B)],A[j%len(A)]];q=[v for k,v in enumerate(q) if v not in q[:k]]
            if len(q)>2:bm.faces.new(q)
    for v in bm.verts:
        d=v.co.xy.length/r;v[ly]=(d,(math.atan2(v.co.y,v.co.x)/tau)%1,abs(v.co.z)/(h/2),1)
        if f:v.co=f(v.co)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);return obj(name,bm,m)
def tubo(name,ps,r,m,punta=True,seg=10,aplana=1):
    """tubo a lo largo de unos puntos, con grosor variable: r(u)"""
    bm=bmesh.new();ly=bm.verts.layers.float_color.new('col');n=len(ps);ps=[Vector(p) for p in ps];up=Vector((0,0,1));L=[];rf=r if callable(r) else (lambda u:r*(min(1,math.sin(min(u,1-u)*math.pi*4+.25)) if punta and min(u,1-u)<.12 else 1))
    for i,p in enumerate(ps):
        t=(ps[min(n-1,i+1)]-ps[max(0,i-1)]).normalized();x=t.cross(up);x=x.normalized() if x.length>1e-4 else Vector((1,0,0));y=x.cross(t);k=rf(i/(n-1));L.append([bm.verts.new(p+x*math.cos(q/seg*tau)*k+y*math.sin(q/seg*tau)*k*aplana) for q in range(seg)])
    for A,B in zip(L,L[1:]):
        for i in range(seg):bm.faces.new((A[i],A[(i+1)%seg],B[(i+1)%seg],B[i]))
    bm.faces.new(L[0][::-1]);bm.faces.new(L[-1])
    for i,A in enumerate(L):
        for q,v in enumerate(A):v[ly]=(i/(n-1),q/seg,0,1)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);return obj(name,bm,m)
def torno(name,pts,m,seg=128,f=None):
    bm=bmesh.new();L=[]
    for rr,z in pts:L.append([bm.verts.new((0,0,z))] if rr<1e-6 else [bm.verts.new((rr*math.cos(i/seg*tau),rr*math.sin(i/seg*tau),z)) for i in range(seg)])
    for A,B in zip(L,L[1:]):
        for i in range(seg):
            j=(i+1)%seg;q=[A[i%len(A)],A[j%len(A)],B[j%len(B)],B[i%len(B)]];q=[v for k,v in enumerate(q) if v not in q[:k]]
            if len(q)>2:bm.faces.new(q)
    if f:
        for v in bm.verts:v.co=f(v.co)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);return obj(name,bm,m)
def cuadro(w_,h_,r,n=14):
    return [(sx*(w_/2-r)+r*math.cos(t),sy*(h_/2-r)+r*math.sin(t)) for sx,sy,t0 in ((1,1,0),(-1,1,1),(-1,-1,2),(1,-1,3)) for t in [(t0+k/n)*math.pi/2 for k in range(n+1)]]
def vaso(name,perfil,m,r):
    """como un torno, pero de planta cuadrada con esquinas redondas. perfil: (medio lado, altura)"""
    bm=bmesh.new();L=[[bm.verts.new((x,y,z)) for x,y in cuadro(2*l,2*l,min(r,l*.95))] for l,z in perfil];n=len(L[0])
    for A,B in zip(L,L[1:]):
        for i in range(n):bm.faces.new((A[i],A[(i+1)%n],B[(i+1)%n],B[i]))
    bm.faces.new(L[-1]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);return obj(name,bm,m)
def lamina(name,w_,h_,m,f,nx=26,ny=40):
    bm=bmesh.new();ly=bm.verts.layers.float_color.new('col');V=[[bm.verts.new(f(i/nx,j/ny)) for i in range(nx+1)] for j in range(ny+1)]
    for j in range(ny):
        for i in range(nx):bm.faces.new((V[j][i],V[j][i+1],V[j+1][i+1],V[j+1][i]))
    for j,A in enumerate(V):
        for i,v in enumerate(A):v[ly]=(i/nx,j/ny,0,1)
    return obj(name,bm,m)
pon=lambda me,loc,rot=(0,0,0),esc=1:(lambda o:(setattr(o,'location',loc),setattr(o,'rotation_euler',rot),setattr(o,'scale',(esc,)*3 if isinstance(esc,(int,float)) else esc),o)[3])(link(bpy.data.objects.new(me.name,me)))
# ── la comida ──
R=random.Random(4)
def m_salmon():
    q=Mat('salmon',rough=.30);v=q.rampa(q.onda(.62,3.2,3,(.5,.9,.35)),[(0,(.80,.17,.045)),(.72,(.86,.23,.07)),(.90,(.95,.55,.36)),(1,(.96,.66,.48))]);q.pon('Base Color',q.mezcla(q.rampa(q.ruido(2.4),[(.35,0.0),(.75,.45)]),v,(.90,.31,.12)));return q.carne(.45,.35).jugo(.55,.16).bump(q.ruido(7,5),.25,.05).m
def m_atun():
    q=Mat('atun',rough=.28);v=q.rampa(q.onda(.8,2.4,3,(.4,1.0,.2)),[(0,(.27,.013,.018)),(.8,(.36,.022,.026)),(1,(.44,.05,.048))]);q.pon('Base Color',v);return q.carne(.4,.3).jugo(.6,.14).bump(q.ruido(8,5),.25,.05).m
def m_pollo():
    q=Mat('pollo',rough=.5);g=q.n('TexCoord').outputs['Normal'];x=q.n('SeparateXYZ');q.L.new(g,x.inputs[0]);z=q.n('Math',operation='ABSOLUTE');q.L.new(x.outputs[2],z.inputs[0]);mu=q.n('Math',operation='MULTIPLY');q.L.new(z.outputs[0],mu.inputs[0]);q.L.new(q.rampa(q.ruido(1.6,7,.65),[(.28,.2),(.62,1.0)]),mu.inputs[1]);do=q.rampa(mu.outputs[0],[(.10,(.72,.50,.29)),(.34,(.62,.31,.10)),(.66,(.40,.15,.035)),(.95,(.16,.052,.016))]);q.pon('Base Color',do);return q.carne(.25,.25).jugo(.25,.3).bump(q.ruido(5,8,.7),.5,.09).m
def m_tofu():
    q=Mat('tofu',rough=.6);q.pon('Base Color',q.rampa(q.ruido(1.5,7,.62),[(.30,(.80,.60,.32)),(.52,(.74,.43,.14)),(.74,(.50,.22,.05))]));return q.carne(.3,.3).bump(q.ruido(9,8,.75),.6,.07).m
def m_mango():
    q=Mat('mango',rough=.3);q.pon('Base Color',q.rampa(q.onda(.5,5,4,(.2,.6,.1)),[(0,(.93,.40,.015)),(1,(.97,.56,.05))]));return q.carne(.6,.6,(1,.5,.12)).jugo(.55,.12).bump(q.onda(1.4,4,4,(.2,.6,.1)),.18,.05).m
def m_edamame():
    q=Mat('edamame',rough=.36);q.pon('Base Color',q.mezcla(q.ruido(1.5),q.suerte([(0,(.23,.42,.06)),(.5,(.31,.50,.09)),(1,(.42,.57,.15))]),(.36,.55,.12)));return q.carne(.4,.3,(.6,1,.25)).jugo(.35,.2).bump(q.ruido(6,4),.10,.04).m
def m_maiz():
    q=Mat('maiz',rough=.28);q.pon('Base Color',q.suerte([(0,(.92,.52,.02)),(.5,(.95,.63,.05)),(1,(.96,.72,.13))]));return q.carne(.5,.25,(1,.6,.15)).jugo(.5,.12).bump(q.ruido(4,3),.12,.05).m
def m_zanahoria():
    q=Mat('zanahoria',rough=.42);q.pon('Base Color',q.mezcla(q.ruido(3),q.suerte([(0,(.80,.21,.008)),(1,(.90,.32,.02))]),(.88,.28,.015)));return q.carne(.35,.2,(1,.4,.1)).jugo(.25,.25).bump(q.ruido(14,5),.3,.03).m
def m_rodaja(name,pts,sem=None,**k):
    q=Mat(name,rough=k.get('rough',.3));x=q.n('SeparateColor');q.L.new(atr(q,'col'),x.inputs[0]);d=q.n('Math',operation='ADD');q.L.new(x.outputs[0],d.inputs[0]);r_=q.n('MapRange');r_.inputs[3].default_value=-.035;r_.inputs[4].default_value=.035;q.L.new(q.ruido(2.2),r_.inputs[0]);q.L.new(r_.outputs[0],d.inputs[1]);v=q.rampa(d.outputs[0],pts);q.sep=x
    if sem:v=sem(q,v)
    q.pon('Base Color',v);return q.carne(k.get('sss',.4),.35,k.get('rad',(.7,1,.4))).jugo(.5,.12).bump(q.ruido(8,5),.2,.03).m
def pepitas(q,v):
    """las semillas del pepino: gotas claras en un anillo, dentro de tres gajos"""
    an=q.n('Math',operation='MULTIPLY');q.L.new(q.sep.outputs[1],an.inputs[0]);an.inputs[1].default_value=21;fr=q.n('Math',operation='PINGPONG');q.L.new(an.outputs[0],fr.inputs[0]);fr.inputs[1].default_value=.5;a_=q.rampa(fr.outputs[0],[(.26,0.0),(.36,1.0)]);b=q.rampa(q.sep.outputs[0],[(.36,0.0),(.42,1.0),(.60,1.0),(.66,0.0)]);mu=q.mezcla(1.0,a_,b,'MULTIPLY');return q.mezcla(mu,v,(.80,.80,.55))
def m_cebolla():
    q=Mat('cebolla',rough=.26);x=q.n('SeparateColor');q.L.new(atr(q,'col'),x.inputs[0]);q.pon('Base Color',q.mezcla(q.ruido(2),q.rampa(x.outputs[1],[(0,(.30,.02,.13)),(.22,(.55,.10,.30)),(.45,(.86,.70,.76)),(.75,(.86,.68,.75)),(1,(.32,.025,.14))]),(.62,.28,.44)));return q.carne(.4,.2,(1,.5,.7)).jugo(.5,.1).m
def m_wakame():
    q=Mat('wakame',rough=.22);q.pon('Base Color',q.mezcla(q.ruido(2.5),q.suerte([(0,(.015,.11,.018)),(.6,(.04,.22,.03)),(1,(.11,.33,.05))]),(.03,.18,.03)));return q.carne(.3,.15,(.5,1,.3)).jugo(.8,.07).m
def m_hoja(a_,b,ner):
    q=Mat('hoja',rough=.42);x=q.n('SeparateColor');q.L.new(atr(q,'col'),x.inputs[0]);d=q.n('Math',operation='SUBTRACT');q.L.new(x.outputs[0],d.inputs[0]);d.inputs[1].default_value=.5;ab=q.n('Math',operation='ABSOLUTE');q.L.new(d.outputs[0],ab.inputs[0])
    su=q.n('Math',operation='MULTIPLY_ADD');q.L.new(ab.outputs[0],su.inputs[0]);su.inputs[1].default_value=-1.1;q.L.new(x.outputs[1],su.inputs[2]);m9=q.n('Math',operation='MULTIPLY');q.L.new(su.outputs[0],m9.inputs[0]);m9.inputs[1].default_value=8;pp=q.n('Math',operation='PINGPONG');q.L.new(m9.outputs[0],pp.inputs[0]);pp.inputs[1].default_value=.5
    base=q.mezcla(q.ruido(1.2),a_,b);base=q.mezcla(q.rampa(pp.outputs[0],[(0,.5),(.09,0.0)]),base,ner);q.pon('Base Color',q.mezcla(q.rampa(ab.outputs[0],[(0,1.0),(.035,0.0)]),base,ner));return q.carne(.25,.15,(.5,1,.25)).jugo(.25,.2).bump(q.ruido(4,6),.35,.08).m
ORO=lambda n,a_,b,e=5:(lambda q:(q.pon('Base Color',q.rampa(q.ruido(e,6),[(.32,a_),(.68,b)])),q.carne(.25,.1).bump(q.ruido(12,5),.4,.03).m)[1])(Mat(n,rough=.42))
def grano(name,cols,rough=.38,sss=.45,sc=.14):q=Mat(name,rough=rough);q.pon('Base Color',q.suerte(cols));return q.carne(sss,sc,(1,.92,.8)).jugo(.25,.25).bump(q.ruido(9,3),.12,.02).m
def gamba(m,ma):
    r=lambda u:.10+.50*math.sin(min(1,u*1.28+.16)*math.pi*.80)**.8*(1-.55*u) if u<.92 else .13
    ps=[(1.15*math.cos(t)*(1+.12*t),1.15*math.sin(t),.0) for t in [.1+u/40*4.3 for u in range(41)]];return tubo('gamba',ps,lambda u:max(.06,r(u)*(1+.05*math.cos(u*tau*7))),m,seg=22)
def m_gamba():
    q=Mat('gamba',rough=.3);x=q.n('SeparateColor');q.L.new(atr(q,'col'),x.inputs[0]);mu=q.n('Math',operation='MULTIPLY');q.L.new(x.outputs[0],mu.inputs[0]);mu.inputs[1].default_value=14;pp=q.n('Math',operation='PINGPONG');ad=q.n('Math',operation='ADD');q.L.new(mu.outputs[0],ad.inputs[0]);q.L.new(q.ruido(1.5),ad.inputs[1]);q.L.new(ad.outputs[0],pp.inputs[0]);pp.inputs[1].default_value=1;q.pon('Base Color',q.rampa(pp.outputs[0],[(.05,(.86,.24,.08)),(.40,(.90,.45,.26)),(.80,(.93,.76,.63))]));return q.carne(.5,.35).jugo(.6,.12).bump(q.ruido(5,4),.15,.05).m
def hoja(sd,m,L=5.2,W=2.6,ond=.45,lob=0):
    g=random.Random(sd);k=g.random()*50
    def f(u,v):
        x=(u-.5)*2;an=math.sin(min(1,v*1.02+.02)*math.pi)**.62*(1-.25*v)*W/2*(1+lob*math.sin(v*21+k));bo=abs(x)**2.2;y=(v-.5)*L
        return Vector((x*an,y,ond*bo*math.sin(v*17+k+x*2)*.75+.38*abs(x)*an+.35*math.sin(v*2.6+k)+noise.noise(Vector((x*2+k,v*5,k)))*.22))
    me=lamina('hoja',W,L,m,f);return me
def aguacate_rodaja(m,g=.42):
    """media luna: por dentro amarilla donde estuvo el hueso, por fuera verde"""
    bm=bmesh.new();n=44;k=12;ly=bm.verts.layers.float_color.new('col');C=[]
    for sg in (1,-1):
        G=[]
        for i in range(n+1):
            t=math.pi*(-.02+1.04*i/n);fi=[]
            for j in range(k+1):
                d=j/k;ri=1.02+.06*math.sin(t*2);ro=2.35+.42*math.cos(t)*1.0;r_=ri*(1-d)+ro*d;pz=math.sin(max(.0,min(1,i/n))*math.pi)**.35;r_=ri+(ro-ri)*d*pz+(0 if pz>.99 else 0);v=bm.verts.new((r_*math.cos(t),r_*math.sin(t),sg*g/2*(1-.35*max(0,(d-.85)/.15)**2-.35*max(0,(.12-d)/.12)**2)));v[ly]=(d,i/n,0,1);fi.append(v)
            G.append(fi)
        for i in range(n):
            for j in range(k):bm.faces.new((G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]))
        C.append(G)
    A,B=C
    for i in range(n):
        for j in (0,k):bm.faces.new((A[i][j],A[i+1][j],B[i+1][j],B[i][j]))
    for i in (0,n):
        for j in range(k):bm.faces.new((A[i][j],A[i][j+1],B[i][j+1],B[i][j]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    for v in bm.verts:v.co+=Vector((0,0,noise.noise(v.co*1.3)*.05))
    return obj('aguacate',bm,m)
# ── caer: la física pone cada trozo donde caería ──
def caer(mallas,n,forma,seed=1,alto=1.0,giro=None,lado=3.9,radio=2.65,pasos=110):
    """forma: 'bandeja' (cuadrada) o 'monton' (redondo). Devuelve los objetos quietos"""
    g=random.Random(seed);col=bpy.data.collections.new('rb');bpy.ops.rigidbody.world_add();W=s.rigidbody_world;W.collection=col;W.substeps_per_frame=12;W.solver_iterations=20;W.point_cache.frame_end=pasos+5;mu=[]
    def pared(loc,dim,rz=0,rx=0):
        me=bpy.data.meshes.new('p');bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,verts=bm.verts,vec=dim);bm.to_mesh(me);bm.free();o=pon(me,loc,Euler((rx,0,rz)));col.objects.link(o);o.rigid_body.type='PASSIVE';o.rigid_body.collision_shape='BOX';o.rigid_body.friction=.7;mu.append(o)
    pared((0,0,-.5),(40,40,1))
    if forma=='bandeja':
        for sx,sy in ((1,0),(-1,0),(0,1),(0,-1)):pared((sx*(lado+.5),sy*(lado+.5),14),(1 if sx else 2*lado+2,1 if sy else 2*lado+2,28))
    else:
        for i in range(18):t=i/18*tau;pared(((radio+.5)*math.cos(t),(radio+.5)*math.sin(t),9),(1,radio*.42,18),t)
    O=[]
    for i in range(n):
        me=mallas[i%len(mallas)];ex=(lado if forma=='bandeja' else radio)*.72;p=(g.uniform(-ex,ex),g.uniform(-ex,ex)) if forma=='bandeja' else (lambda t,r:(r*math.cos(t),r*math.sin(t)))(g.random()*tau,ex*(.45 if i%3==0 or i>n*.6 else 1)*math.sqrt(g.random()))
        o=pon(me,(*p,1.0+i*alto),giro(g) if giro else (g.random()*6,g.random()*6,g.random()*6),g.uniform(.88,1.1));col.objects.link(o);b=o.rigid_body;b.mass=.05;b.friction=.75;b.restitution=.02;b.collision_shape='CONVEX_HULL';b.use_margin=True;b.collision_margin=.0;b.linear_damping=.12;b.angular_damping=.3;O.append(o)
    s.gravity=(0,0,-60)
    for f in range(1,pasos+1):s.frame_set(f)
    dg=bpy.context.evaluated_depsgraph_get();M=[o.evaluated_get(dg).matrix_world.copy() for o in O]
    bpy.ops.rigidbody.world_remove()
    for o in mu:bpy.data.objects.remove(o)
    for o,m in zip(O,M):
        if o.rigid_body:
            with bpy.context.temp_override(object=o,active_object=o,selected_objects=[o]):bpy.ops.rigidbody.object_remove()
        o.matrix_world=m
    bpy.data.collections.remove(col);s.frame_set(1)
    dentro=lambda p:max(abs(p.x),abs(p.y))<lado+.6 if forma=='bandeja' else p.xy.length<radio+.35
    return [o for o in O if o.location.z>-.4 and dentro(o.location) or bpy.data.objects.remove(o)]
def sembrar(mallas,n,forma,seed,z=lambda r:0,grosor=.35,plano=.35,radio=6.6,lado=3.85,borde=None):
    """granos: muchos, tumbados y en varias capas, sin física"""
    g=random.Random(seed)
    for i in range(n):
        if forma=='bandeja':x,y=g.uniform(-lado,lado),g.uniform(-lado,lado);r=max(abs(x),abs(y))/lado
        else:t,q=g.random()*tau,radio*math.sqrt(g.random());x,y=q*math.cos(t),q*math.sin(t);r=q/radio
        pon(mallas[i%len(mallas)],(x,y,z(r)+noise.noise(Vector((x*.55+seed,y*.55,0)))*.28+g.uniform(-grosor,.05)),(g.gauss(0,plano),g.gauss(0,plano),g.random()*tau),g.uniform(.86,1.12))
def suelo(forma,m,z,radio=6.75,lado=4.0):
    if forma=='bandeja':me=lamina('s',1,1,m,lambda u,v:Vector(((u-.5)*2*lado,(v-.5)*2*lado,z(max(abs(u-.5),abs(v-.5))*2)-.22)),40,40)
    else:me=torno('s',[(0,z(0)-.22)]+[(radio*i/16,z(i/16)-.22) for i in range(1,17)],m)
    pon(me,(0,0,0))
# ── recetas: qué cae y cuánto, en la bandeja (B) y en el montón (M) ──
def r_dados(mk,x,y,z,nb=62,nm=22,mv=.07):
    def f(forma):
        m=mk();caer([dado('d%d'%i,x*(1+.12*(i%3-1)),y*(1-.1*(i%2)),z,m,.17,mv,i) for i in range(6)],nb if forma=='bandeja' else nm,forma,3 if forma=='bandeja' else 8)
    return f
def r_gamba(forma):
    m=m_gamba();caer([gamba(m,m)],26 if forma=='bandeja' else 8,forma,5,1.4,lambda g:(g.gauss(0,.3),g.gauss(0,.3),g.random()*6))
def r_edamame(forma):
    m=m_edamame();f=lambda p:Vector((p.x*(1+.10*p.y*p.y),p.y,p.z*(1-.16*math.exp(-(p.y*3.4)**2)*(1 if p.z>0 else .6))));caer([bola('e%d'%i,.66+.05*i,.40,.33,m,f) for i in range(3)],190 if forma=='bandeja' else 78,forma,6,.32)
def r_maiz(forma):
    m=m_maiz();f=lambda p:Vector((p.x*(1-.28*p.z),p.y*(1-.22*p.z),p.z+(.10 if p.z>.7 else 0)*-1));caer([bola('m%d'%i,.40,.32+.03*i,.46,m,f,22) for i in range(3)],330 if forma=='bandeja' else 135,forma,7,.22)
def r_zanahoria(forma):
    m=m_zanahoria();caer([dado('z%d'%i,.17,.17,3.0+.5*i,m,.03,.03,i,2) for i in range(5)],150 if forma=='bandeja' else 46,forma,9,.25,lambda g:(math.pi/2+g.gauss(0,.14),g.gauss(0,.3),g.random()*6),pasos=120)
def r_pepino(forma):
    m=m_rodaja('pepino',[(0,(.62,.74,.42)),(.30,(.66,.78,.46)),(.66,(.58,.74,.36)),(.88,(.42,.63,.20)),(.945,(.13,.30,.05)),(1,(.02,.085,.018))],pepitas);caer([disco('p%d'%i,1.42+.07*i,.26,m,lambda v:Vector((v.x*1.03,v.y,v.z+.05*math.sin(v.x*1.2)))) for i in range(3)],50 if forma=='bandeja' else 16,forma,4,.5,lambda g:(g.gauss(0,.25),g.gauss(0,.25),g.random()*6))
def r_rabano(forma):
    m=m_rodaja('rabano',[(0,(.86,.80,.80)),(.55,(.90,.86,.86)),(.86,(.90,.80,.82)),(.93,(.70,.05,.17)),(1,(.52,.012,.075))],None,rad=(1,.8,.8),rough=.22);caer([disco('r%d'%i,1.18+.08*i,.10,m,lambda v,i=i:Vector((v.x,v.y,v.z+.10*(v.x*v.x-v.y*v.y*.4)*(1 if i%2 else .5))),canto=.03) for i in range(4)],80 if forma=='bandeja' else 20,forma,4,.4,lambda g:(g.gauss(0,.3),g.gauss(0,.3),g.random()*6))
def r_tomate(forma):
    pie=Mat('piel',(.62,.018,.008),.12);pie.carne(.4,.4,(1,.2,.08)).jugo(.8,.04);car=m_rodaja('tomatec',[(0,(.80,.24,.10)),(.24,(.86,.30,.14)),(.34,(.62,.06,.015)),(.72,(.68,.075,.02)),(.82,(.80,.15,.06)),(1,(.68,.03,.012))],lambda q,v:q.mezcla(q.mezcla(1.0,q.rampa((lambda pp:(q.L.new((lambda m_:(q.L.new(q.sep.outputs[1],m_.inputs[0]),setattr(m_.inputs[1],'default_value',7),m_.outputs[0])[2])(q.n('Math',operation='MULTIPLY')),pp.inputs[0]),setattr(pp.inputs[1],'default_value',.5),pp.outputs[0])[2])(q.n('Math',operation='PINGPONG')),[(.30,0.0),(.40,1.0)]),q.rampa(q.sep.outputs[0],[(.42,0.0),(.48,1.0),(.62,1.0),(.70,0.0)]),'MULTIPLY'),v,(.87,.66,.28)),rad=(1,.2,.08),rough=.12)
    g=random.Random(3)
    def medio(k):
        d=disco('t',1.02,.10,car);b=bola('t',1.05,1.02,1.12,pie.m,lambda p:Vector((p.x,p.y,min(p.z,.03))),44);bm=bmesh.new();bm.from_mesh(b);n0=len(bm.faces);bm.from_mesh(d);bm.faces.ensure_lookup_table()
        for f_ in bm.faces[n0:]:f_.material_index=1
        return obj('tom',bm,[pie.m,car])
    caer([medio(0)],30 if forma=='bandeja' else 11,forma,12,1.1,lambda q:(q.gauss(0,.45) if q.random()<.78 else math.pi+q.gauss(0,.3),q.gauss(0,.45),q.random()*6))
def r_aguacate(forma):
    q=Mat('aguacate',rough=.36);x=q.n('SeparateColor');q.L.new(atr(q,'col'),x.inputs[0]);d=q.n('Math',operation='ADD');q.L.new(x.outputs[0],d.inputs[0]);r_=q.n('MapRange');r_.inputs[3].default_value=-.05;r_.inputs[4].default_value=.05;q.L.new(q.ruido(1.4),r_.inputs[0]);q.L.new(r_.outputs[0],d.inputs[1]);q.pon('Base Color',q.rampa(d.outputs[0],[(0,(.70,.62,.20)),(.35,(.66,.68,.23)),(.72,(.47,.60,.13)),(.93,(.24,.43,.045)),(1,(.13,.28,.025))]));q.carne(.4,.4,(.8,1,.3)).jugo(.35,.22).bump(q.ruido(3,4),.18,.05);me=[aguacate_rodaja(q.m,.40+.03*i) for i in range(3)]
    def abanico(cx,cy,n,rz,z0):
        for i in range(n):k=i-(n-1)/2;v=Matrix.Rotation(rz,4,'Z')@Matrix.Translation((k*.62,-.10*k*k*.3,z0+.62+.02*i))@Matrix.Rotation(-.12*k,4,'Z')@Matrix.Rotation(-.62,4,'Y')@Matrix.Rotation(-math.pi/2,4,'Z');o=pon(me[i%3],(0,0,0));o.matrix_world=Matrix.Translation((cx,cy,0))@v@Matrix.Scale(.86,4)
    if forma=='bandeja':
        for j in range(3):abanico(.1*(j%2),2.55-j*2.6,9,.04*(j-1),.15+.0*j)
    else:abanico(0,0,6,.25,0)
def r_cebolla(forma):
    m=m_cebolla();g=random.Random(5);me=[]
    for i in range(9):
        r=g.uniform(1.1,2.1);an=g.uniform(1.7,3.0);me.append(tubo('c',[(r*math.cos(t)-r*.75,r*math.sin(t)*.82,.16*math.sin(t*3+i)) for t in [an*(u/26-.5) for u in range(27)]],lambda u:.115+.03*math.sin(u*math.pi),m,seg=12,aplana=1.9))
    N,L=(95,3.0) if forma=='bandeja' else (26,1.45)
    for i in range(N):t,q=g.random()*tau,L*math.sqrt(g.random());x,y=(g.uniform(-L,L),g.uniform(-L,L)) if forma=='bandeja' else (q*math.cos(t),q*math.sin(t));h_=(1.5 if forma=='bandeja' else 1.35*(1-(q/L)**2*.8));pon(me[i%9],(x,y,.2+h_*i/N),(g.gauss(0,.28),g.gauss(0,.28),g.random()*6),g.uniform(.8,1.05))
def r_wakame(forma):
    m=m_wakame();g=random.Random(8);me=[];ro=Mat('guindilla',(.55,.015,.008),.2);ro.jugo(.6,.1);se=grano('sesamo',[(0,(.80,.64,.40)),(1,(.90,.78,.55))])
    for i in range(14):
        k=g.random()*20;x=y=z=0;d=g.random()*6;ps=[]
        for u in range(46):d+=.42*noise.noise(Vector((u*.16,k,0)))+.10*math.sin(u*.33+k);x+=.115*math.cos(d);y+=.115*math.sin(d);z=.26*math.sin(u*.31+k);ps.append((x,y,z))
        cx=sum(p[0] for p in ps)/46;cy=sum(p[1] for p in ps)/46;me.append(tubo('w',[(p[0]-cx,p[1]-cy,p[2]) for p in ps],lambda u:.085+.03*math.sin(u*23),m,seg=8,aplana=.55))
    N,L=(260,3.4) if forma=='bandeja' else (95,1.65)
    for i in range(N):t,q=g.random()*tau,L*math.sqrt(g.random());x,y=(g.uniform(-L,L),g.uniform(-L,L)) if forma=='bandeja' else (q*math.cos(t),q*math.sin(t));h_=(1.5 if forma=='bandeja' else 1.6*(1-(q/L)**2*.85));pon(me[i%14],(x,y,.12+h_*i/N),(g.gauss(0,.35),g.gauss(0,.35),g.random()*6),g.uniform(.75,1.1))
    sm=bola('s',.17,.10,.055,se,lambda p:Vector((p.x,p.y*(1-.35*p.x),p.z)),14);gm=dado('g',.34,.11,.05,ro.m,.02,.02)
    for i in range(70 if forma=='bandeja' else 22):t,q=g.random()*tau,L*math.sqrt(g.random());x,y=(g.uniform(-L,L),g.uniform(-L,L)) if forma=='bandeja' else (q*math.cos(t),q*math.sin(t));pon(sm if i%3 else gm,(x,y,(1.78 if forma=='bandeja' else 1.75*(1-(q/L)**2*.8)+.10)),(g.gauss(0,.4),g.gauss(0,.4),g.random()*6))
Z=lambda forma,h:(lambda r:(h*(1-.25*r**4)) if forma=='bandeja' else (h*(1-.42*r**3)))
def arroz(name,cols,rx=.36,ry=.125,rz=.115,dens=1):
    def f(forma):
        m=grano(name,cols,.34,.5);me=[bola(name+str(i),rx*(1+.08*(i-2)),ry,rz,m,lambda p,i=i:Vector((p.x,p.y+.10*p.x*p.x*(i-2)*.6,p.z)),14) for i in range(5)];q=Mat(name+'f',tuple(x*.72 for x in cols[0][1]),.6);z=Z(forma,1.15);suelo(forma,q.m,z);sembrar(me,int((6800 if forma!='bandeja' else 4300)*dens),forma,3,z)
    return f
def quinoa(forma):
    m=grano('quinoa',[(0,(.62,.44,.22)),(.55,(.74,.58,.33)),(.72,(.66,.50,.28)),(.74,(.30,.055,.03)),(.88,(.36,.08,.045)),(.90,(.035,.022,.018)),(1,(.05,.03,.024))],.42,.4,.08);m.node_tree.nodes;ge=grano('germen',[(0,(.86,.76,.56)),(1,(.92,.84,.66))],.4);A=bola('q',.125,.125,.09,m,None,14);B=tubo('ge',[(.13*math.cos(t),.13*math.sin(t),.02) for t in [k*.35 for k in range(15)]],.022,ge,seg=6);z=Z(forma,1.1);q=Mat('qf',(.40,.27,.12),.6);suelo(forma,q.m,z);n=9500 if forma!='bandeja' else 6200;sembrar([A],n,forma,3,z,.22,.6);sembrar([B],n//3,forma,9,lambda r:z(r)+.03,.12,.6)
def mezclum(forma):
    M=[m_hoja((.045,.19,.018),(.09,.30,.03),(.42,.55,.20)),m_hoja((.10,.33,.03),(.20,.45,.06),(.55,.66,.30)),m_hoja((.09,.012,.022),(.16,.035,.04),(.42,.10,.13)),m_hoja((.03,.13,.02),(.06,.22,.03),(.36,.48,.18))];g=random.Random(6);me=[hoja(i,M[i%4],g.uniform(4.0,5.6),g.uniform(1.8,2.8),.34,.10 if i%4==2 else .05) for i in range(12)];q=Mat('hf',(.004,.014,.003),.9);z=Z(forma,.9);suelo(forma,q.m,z);N=120 if forma!='bandeja' else 52;L=5.9 if forma!='bandeja' else 2.7
    for i in range(N):
        t,r=g.random()*tau,L*math.sqrt(g.random());x,y=(g.uniform(-L,L),g.uniform(-L,L)) if forma=='bandeja' else (r*math.cos(t),r*math.sin(t));pon(me[i%12],(x,y,.5+1.1*i/N),(g.gauss(0,.24),g.gauss(0,.24),g.random()*6),(.85 if forma=='bandeja' else 1)*g.uniform(.62,.9))
# ── lo que se espolvorea ──
def ll_sesamo(n,P):
    A=grano('sb',[(0,(.78,.62,.38)),(1,(.90,.79,.57))]);B=grano('sn',[(0,(.012,.010,.009)),(1,(.03,.025,.022))],.3,.05);f=lambda p:Vector((p.x,p.y*(1-.38*p.x),p.z));me=[bola('s1',.17,.10,.055,A,f,14),bola('s2',.165,.095,.055,B,f,14)]
    for i in range(n):x,y,z,g=P();pon(me[i%2 if i%5 else 0],(x,y,z+.05),(g.gauss(0,.25),g.gauss(0,.25),g.random()*6))
def ll_cebollino(n,P):
    q=Mat('ceb',rough=.35);q.pon('Base Color',q.suerte([(0,(.05,.22,.02)),(.6,(.13,.36,.04)),(1,(.30,.50,.12))]));q.carne(.35,.1,(.5,1,.3)).jugo(.3,.2);me=[torno('ce',[(.14,-h),(.20,-h),(.215,0),(.20,h),(.14,h),(.13,0),(.14,-h)],q.m,20,lambda v,k=k:Vector((v.x*(1+k),v.y,v.z))) for h,k in ((.09,.15),(.14,.3),(.07,0))]
    for i in range(n):x,y,z,g=P();pon(me[i%3],(x,y,z+.10),(g.gauss(0,.7),g.gauss(0,.7),g.random()*6))
def ll_nori(n,P):
    q=Mat('nori',(.010,.020,.010),.32);q.pon('Base Color',q.rampa(q.ruido(5,6),[(.35,(.006,.012,.007)),(.7,(.022,.045,.020))]));q.bump(q.ruido(9,6),.6,.03);g0=random.Random(2);me=[]
    for i in range(7):k=g0.random()*20;me.append(lamina('n',1,1,q.m,lambda u,v,k=k:Vector(((u-.5)*.20+.16*math.sin(v*4+k),(v-.5)*3.1,.18*math.sin(v*6+k)+.05*math.sin(u*4+v*9))),4,30))
    for i in range(n//4):x,y,z,g=P();pon(me[i%7],(x*.72,y*.72,z+.20+.5*i/(n/4)),(g.gauss(0,.22),g.gauss(0,.22),g.random()*6))
def ll_crujiente(n,P):
    m=ORO('cr',(.46,.17,.03),(.78,.42,.12));g0=random.Random(3);me=[]
    for i in range(9):r=g0.uniform(.22,.62);an=g0.uniform(1.4,4.2);k=g0.random()*9;me.append(tubo('cr',[(r*math.cos(t)*(1+.2*math.sin(t*3+k)),r*math.sin(t),.12*math.sin(t*2+k)) for t in [an*u/20 for u in range(21)]],lambda u,k=k:.065+.025*math.sin(u*14+k),m,seg=9,aplana=.7))
    for i in range(int(n*.75)):x,y,z,g=P();pon(me[i%9],(x*.92,y*.92,z+.12+.35*i/n),(g.gauss(0,.45),g.gauss(0,.45),g.random()*6))
LL={'sesamo':(ll_sesamo,420),'cebollino':(ll_cebollino,105),'nori':(ll_nori,170),'cebolla-crujiente':(ll_crujiente,150)}
def en_bandeja(k):
    f,_=LL[k];g=random.Random(5);n={'sesamo':2600,'cebollino':1000,'nori':640,'cebolla-crujiente':620}[k];i=[0]
    def P():i[0]+=1;x,y=g.uniform(-3.7,3.7),g.uniform(-3.7,3.7);return (x/(.72 if k=='nori' else 1)*(.72 if k=='nori' else 1),y,1.0+.5*noise.noise(Vector((x*.4,y*.4,3)))+g.uniform(-.35,0),g)
    q=Mat('b',{'sesamo':(.45,.36,.22),'cebollino':(.04,.15,.02),'nori':(.008,.014,.008),'cebolla-crujiente':(.35,.14,.03)}[k],.7);suelo('bandeja',q.m,lambda r:.95);f(n,P)
def en_lluvia(k):
    f,n=LL[k];g=random.Random(17)
    def P():
        while True:
            x,y=g.gauss(0,3.0),g.gauss(0,3.0)
            if math.hypot(x,y)<6.1:return x,y,0.0,g
    f(n,P)
COSAS={'salmon':r_dados(m_salmon,1.55,1.45,1.35),'atun':r_dados(m_atun,1.5,1.45,1.35),'pollo':r_dados(m_pollo,2.0,1.35,1.0,54,20,.12),'tofu':r_dados(m_tofu,1.45,1.45,1.35,60,21,.05),'langostino':r_gamba,'aguacate':r_aguacate,'edamame':r_edamame,'pepino':r_pepino,'mango':r_dados(m_mango,1.35,1.3,1.2,74,28,.09),'zanahoria':r_zanahoria,'rabano':r_rabano,'maiz':r_maiz,'cebolla-morada':r_cebolla,'wakame':r_wakame,'tomate':r_tomate}
BASES={'arroz':arroz('arroz',[(0,(.80,.76,.67)),(1,(.90,.87,.80))]),'arroz-integral':arroz('integral',[(0,(.44,.27,.12)),(.6,(.60,.41,.21)),(1,(.70,.53,.32))],.40,.115,.105),'quinoa':quinoa,'mezclum':mezclum}
SALSAS={'soja':((.030,.010,.005),.05),'mayo-picante':((.86,.30,.11),.0),'sesamo-tostado':((.62,.42,.20),.0),'aguacate-lima':((.42,.56,.14),.0)}
# ── cacharros ──
def acero():q=Mat('acero',(.62,.62,.61),.42,Metallic=1);q.pon('Roughness',q.rampa(q.ruido(3,8,.7),[(.3,.36),(.7,.54)]));return q.bump(q.ruido(30,3),.05,.01).m
def bandeja():pon(vaso('band',[(5.15,1.95),(5.20,2.05),(5.12,2.12),(4.55,2.12),(4.40,2.06),(4.32,1.90),(4.20,.35),(4.02,.10),(3.7,0)],acero(),1.15),(0,0,-.05))
def carton(name,col,ro=.78):q=Mat(name,col,ro);q.pon('Base Color',q.mezcla(q.rampa(q.ruido(7,8,.75),[(.35,.0),(.75,.5)]),col,tuple(x*.72 for x in col)));return q.bump(q.ruido(16,6),.10,.02).m
ZB=.55  # el fondo del bol dentro de la caja
def bol():
    m=carton('bol',(.80,.75,.66),.55);pon(torno('bol',[(0,ZB),(4.9,ZB),(5.3,ZB+.10),(7.45,ZB+5.0),(7.52,ZB+5.15),(7.72,ZB+5.24),(7.95,ZB+5.16),(7.98,ZB+4.98),(7.84,ZB+4.86),(7.60,ZB+4.7),(5.5,ZB)],m,200),(0,0,0))
L_=9.6
def caja():
    k=carton('kraft',(.50,.32,.17));bm=bmesh.new();pon(vaso('caja',[(L_+.02,6.2),(L_-.03,6.24),(L_-.11,6.24),(L_-.16,6.2),(L_-.18,.1),(L_-.25,.02)],k,.25),(0,0,0))
    pa=Mat('papel',(.86,.82,.74),.62);pa.carne(.3,.1,(1,.9,.7)).bump(pa.ruido(2.2,7,.62),.5,.35)
    def f(u,v):x,y=(u-.5)*2*(L_-.35),(v-.5)*2*(L_-.35);e=max(abs(x),abs(y))/(L_-.35);return Vector((x,y,.12+.30*abs(noise.noise(Vector((x*.55,y*.55,1))))+.22*abs(noise.noise(Vector((x*1.5,y*1.5,4))))+2.6*max(0,(e-.84)/.16)**1.6*(1+.5*noise.noise(Vector((x*.5,y*.5,9))))))
    pon(lamina('papel',1,1,pa.m,f,130,130),(0,0,0))
def tapa(an):
    k=carton('kraft',(.50,.32,.17));e=link(bpy.data.objects.new('e',None));e.location=(0,L_,6.24);e.rotation_euler=(an,0,0);n=.10  # an<0: abierta hacia arriba y hacia atrás
    o=pon(dado('tapa',2*L_+.1,2*L_+.05,n,k,.03,0,0,1),(0,-L_,n/2));o.data.polygons.foreach_set('use_smooth',[False]*len(o.data.polygons));o.parent=e
    o=pon(dado('sol',2*L_-.6,1.6,.06,k,.02,0,0,1),(0,-2*L_,-.72),(math.pi/2-.10,0,0));o.data.polygons.foreach_set('use_smooth',[False]*len(o.data.polygons));o.parent=e
def bote(k):
    col,_=SALSAS[k];q=Mat('salsa',col,.22);q.carne(.35 if k!='soja' else .05,.6,(1,.6,.4)).jugo(1,.05);t=Mat('tapon',(.80,.78,.74) if k!='soja' else (.72,.70,.66),.35);t.carne(.4,.5,(1,.95,.9)).jugo(.4,.15)
    e=link(bpy.data.objects.new('e',None))
    for me in (torno('cu',[(0,-6.2),(2.1,-6.2),(2.42,-6.0),(2.5,-5.6),(2.5,2.6),(2.38,3.1),(1.95,3.5),(1.8,3.7)],q.m,96),torno('ta',[(1.98,3.45),(2.02,3.5),(2.02,4.3),(1.9,4.45),(1.05,4.6),(.80,4.9),(.34,8.0),(.20,8.1),(.16,8.05),(0,7.9)],t.m,96,lambda v:v*1 if not 3.5<v.z<4.3 else Vector((v.x*(1+.02*math.cos(math.atan2(v.y,v.x)*30)),v.y*(1+.02*math.cos(math.atan2(v.y,v.x)*30)),v.z)))):o=pon(me,(0,0,0));o.parent=e
    e.location=(0,0,2.5);e.rotation_euler=(math.pi/2,0,-math.pi/4)   # tumbado: la boca mira abajo a la izquierda
# ── hacer cada foto ──
def limpia():
    for o in [o for o in bpy.data.objects if o.type not in('LIGHT','CAMERA')]:bpy.data.objects.remove(o)
    for x in (bpy.data.meshes,bpy.data.materials,bpy.data.collections):
        for q in [q for q in x if not q.users]:x.remove(q)
def cazador(z=0,r=60):o=pon(lamina('caza',1,1,Mat('caza',(.5,.5,.5)).m,lambda u,v:Vector(((u-.5)*r,(v-.5)*r,z)),2,2),(0,0,0));o.is_shadow_catcher=True;return o
def foto(n,ancho,alto,hacer,cy=0,opaca=False):
    f=os.path.join(OUT,n+'.png')
    if QUE and not any(n==q or n.startswith(q+'-') or q in n.split('-',1)[1:] for q in QUE):return
    if os.path.exists(f):return
    limpia()
    try:hacer()
    except Exception as e:
        import traceback;traceback.print_exc();print('FALLO',n,flush=True);return
    s.render.film_transparent=not opaca;s.render.image_settings.color_mode='RGB' if opaca else 'RGBA';cam.ortho_scale=max(ancho,alto);co.location=(0,cy,80);s.render.resolution_x=round(ancho*PX);s.render.resolution_y=round(alto*PX);s.render.filepath=f+'.tmp.png';bpy.ops.render.render(write_still=True);os.replace(f+'.tmp.png',f);print('FOTO',n,flush=True)
def esconde(f):
    """lo que ya estaba (caja y bol) da sombra y luz, y recorta, pero no sale en la foto"""
    a_=set(bpy.data.objects);f()
    for o in set(bpy.data.objects)-a_:o.is_holdout=True
def mesa():
    q=Mat('piedra',rough=.5);n1=q.ruido(.10,10,.66);n2=q.ruido(1.3,8,.7);q.pon('Base Color',q.mezcla(.35,q.rampa(n1,[(.30,(.020,.020,.021)),(.52,(.040,.039,.038)),(.75,(.066,.062,.058))]),q.rampa(n2,[(.35,(.018,.018,.018)),(.72,(.085,.080,.074))])));q.pon('Roughness',q.rampa(n2,[(.3,.34),(.7,.60)]));q.bump(q.ruido(2.2,9,.72),.30,.10);pon(lamina('mesa',1,1,q.m,lambda u,v:Vector(((u-.5)*90,(v-.5)*90,0)),2,2),(0,0,0))
json.dump(dict(px_cm=PX,bol=dict(ancho=24,alto=27,cy=1.5,radio=6.9,tapa=2*L_,bisagra=L_),bandeja=12.6,monton=9.2,bote=17),open(os.path.join(OUT,'medidas.json'),'w'))
foto('mesa',44,30,mesa,opaca=True)
foto('caja',24,27,lambda:(cazador(),caja(),bol()),1.5)
NT=16
for i in range(NT):foto(f'tapa-{i}',24,27,lambda:(cazador(),esconde(lambda:(caja(),bol())) if i<NT-1 else caja(),tapa(math.radians(-104+104*i/(NT-1)))),1.5)
for k,f in BASES.items():
    def llena(f=f):
        esconde(lambda:(caja(),bol()));a_=set(bpy.data.objects);f('bol')
        for o in set(bpy.data.objects)-a_:o.location.z+=ZB+2.5
    foto('base-'+k,24,27,llena,1.5);foto('bandeja-'+k,12.6,12.6,lambda:(cazador(-.05),bandeja(),f('bandeja')))
for k,f in COSAS.items():foto('bandeja-'+k,12.6,12.6,lambda:(cazador(-.05),bandeja(),f('bandeja')));foto('monton-'+k,9.2,9.2,lambda:(cazador(),f('monton')))
for k in LL:foto('bandeja-'+k,12.6,12.6,lambda:(cazador(-.05),bandeja(),en_bandeja(k)));foto('lluvia-'+k,24,27,lambda:(cazador(),en_lluvia(k)),1.5)
for k in SALSAS:foto('bote-'+k,17,17,lambda:(cazador(),bote(k)))
foto('bandeja-vacia',12.6,12.6,lambda:(cazador(-.05),bandeja()))
print('BOL LISTO',flush=True)
