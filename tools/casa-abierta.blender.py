"""La casa abierta (29/12/2026): un restaurante inventado, entero y sin techo, para la visita. Modelado desde cero, sin IA y sin medios de fuera. En metros.
     blender -b --factory-startup -P tools/casa-abierta.blender.py -- <carpeta> <casa|salas|vuelos|paseos|prueba> [muestras] [ancho] [lista]
   casa: las ocho vistas desde arriba (día o noche · toldo abierto o recogido · horno encendido o apagado)      · lista: dia-t1-h1,noche-t0-h1…
   vuelos: del aire a los ojos en cada sala, de día y de noche                                                   · lista: sala,barra…  o  sala-noche:0,31
   paseos: a pie de una sala a la siguiente, y por la escalera a la terraza
   El techo solo existe visto desde abajo: desde el aire se mira por él y desde dentro se ven sus vigas. Si se corta, sigue por donde iba. Ver docs/LA-CASA-ABIERTA.md"""
import bpy,bmesh,sys,os,math,json
import numpy as np
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];OUT,QUE=a[:2];SAM=int(a[2]) if len(a)>2 else 64;ANCHO=int(a[3]) if len(a)>3 else 1280;LISTA=a[4].split(',') if len(a)>4 and a[4] else [];os.makedirs(OUT,exist_ok=True)
rng=np.random.default_rng(29);R=lambda x,y:float(rng.uniform(x,y));tau=math.tau
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.samples=SAM;c.use_adaptive_sampling=True;c.adaptive_threshold=.02;c.max_bounces=12;c.diffuse_bounces=4;c.glossy_bounces=4;c.transmission_bounces=12;c.transparent_max_bounces=24;c.sample_clamp_indirect=6;c.use_denoising=True;c.caustics_reflective=False;c.caustics_refractive=False;s.render.use_persistent_data=True
try:
    pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='OPTIX';pr.get_devices()
    if any(d.type=='OPTIX' for d in pr.devices):
        for d in pr.devices:d.use=d.type=='OPTIX'
        c.device='GPU';c.denoiser='OPTIX';print('GPU',flush=True)
except Exception as e:print('sin GPU',e,flush=True)
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB'
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True
COL=bpy.context.collection
def link(o,p=None):COL.objects.link(o);o.parent=p;return o
# ── materiales ──
class Mat:
    def __init__(q,name,col=(.8,.8,.8),rough=.6,metal=0,**k):
        q.m=bpy.data.materials.new(name);q.m.use_nodes=True;q.N=q.m.node_tree.nodes;q.L=q.m.node_tree.links;q.b=q.N['Principled BSDF'];q.b.inputs['Base Color'].default_value=(*col,1);q.b.inputs['Roughness'].default_value=rough;q.b.inputs['Metallic'].default_value=metal
        for x,v in k.items():q.b.inputs[x.replace('_',' ')].default_value=v
    def n(q,t,**k):
        x=q.N.new('ShaderNode'+t)
        for i,v in k.items():
            if i in x.inputs:x.inputs[i].default_value=v
            else:setattr(x,i,v)
        return x
    def co(q,esc=(1,1,1),rot=0,obj=False):
        t=q.n('TexCoord') if obj else q.n('NewGeometry');m=q.n('Mapping');m.inputs['Scale'].default_value=esc;m.inputs['Rotation'].default_value=rot if isinstance(rot,tuple) else (0,0,rot);q.L.new(t.outputs['Object' if obj else 'Position'],m.inputs[0]);return m.outputs[0]
    def ruido(q,v,esc,det=5,rug=.55):x=q.n('TexNoise',Scale=esc,Detail=det,Roughness=rug);q.L.new(v,x.inputs['Vector']);return x.outputs['Fac']
    def rampa(q,f,st):
        r=q.n('ValToRGB');e=r.color_ramp.elements
        while len(e)<len(st):e.new(.5)
        for x,(p,k) in zip(e,st):x.position=p;x.color=(*k,1)
        q.L.new(f,r.inputs[0]);return r.outputs[0]
    def mezcla(q,f,A,B,modo='MIX'):
        x=q.n('Mix',data_type='RGBA',blend_type=modo);q.L.new(f,x.inputs[0]) if hasattr(f,'links') else setattr(x.inputs[0],'default_value',f)
        for i,v in ((6,A),(7,B)):q.L.new(v,x.inputs[i]) if hasattr(v,'links') else setattr(x.inputs[i],'default_value',(*v,1))
        return x.outputs[2]
    def color(q,v):q.L.new(v,q.b.inputs['Base Color']);return q
    def rug(q,f,lo,hi):x=q.n('MapRange');x.inputs[3].default_value=lo;x.inputs[4].default_value=hi;q.L.new(f,x.inputs[0]);q.L.new(x.outputs[0],q.b.inputs['Roughness']);return q
    def bump(q,h,f=.3,d=.004):
        x=q.n('Bump',Strength=f,Distance=d);q.L.new(h,x.inputs['Height']);y=q.b.inputs['Normal']
        if y.links:q.L.new(y.links[0].from_socket,x.inputs['Normal'])
        q.L.new(x.outputs[0],y);return q
def yeso(name,col):
    m=Mat(name,col,.86);p=m.co();g=m.ruido(p,1.1,6);f=m.ruido(p,38,4);m.color(m.mezcla(g,tuple(x*.86 for x in col),tuple(min(1,x*1.06) for x in col)));return m.bump(g,.35,.03).bump(f,.25,.003).m
def tabla(name,A,B,ancho=.14,largo=1.7,rot=0,rough=(.28,.5),obj=False):
    m=Mat(name);p=m.co((1,1,1),rot,obj);b=m.n('TexBrick',offset=.37,Scale=1.0);b.inputs['Brick Width'].default_value=largo;b.inputs['Row Height'].default_value=ancho;b.inputs['Mortar Size'].default_value=.0022;b.inputs['Color1'].default_value=(*A,1);b.inputs['Color2'].default_value=(*B,1);b.inputs['Mortar'].default_value=(.02,.012,.008,1);m.L.new(p,b.inputs['Vector'])
    e=m.n('Mapping');e.inputs['Scale'].default_value=(1.3,26,26);m.L.new(p,e.inputs[0]);v=m.ruido(e.outputs[0],2.2,7,.62);m.color(m.mezcla(.55,b.outputs[0],m.rampa(v,[(.3,(.42,.42,.42)),(.62,(1,1,1))]),'MULTIPLY'));m.rug(v,*rough);return m.bump(v,.12,.002).bump(b.outputs['Fac'],-.5,.003).m
def veta(name,A,B,rough=(.3,.5),esc=1):
    m=Mat(name);p=m.co((1.6*esc,22*esc,22*esc),0,True);v=m.ruido(p,1.8,7,.6);m.color(m.rampa(v,[(.28,A),(.7,B)]));m.rug(v,*rough);return m.bump(v,.12,.0015).m
def losa(name,A,B,lado,junta=(.55,.5,.44),rough=(.35,.6),off=0,alto=None,pie=False):
    m=Mat(name);p=m.co((1,1,1),(math.pi/2,0,0) if pie else 0);b=m.n('TexBrick',offset=off,Scale=1.0);b.inputs['Brick Width'].default_value=lado;b.inputs['Row Height'].default_value=alto or lado;b.inputs['Mortar Size'].default_value=.006;b.inputs['Color1'].default_value=(*A,1);b.inputs['Color2'].default_value=(*B,1);b.inputs['Mortar'].default_value=(*junta,1);m.L.new(p,b.inputs['Vector']);g=m.ruido(p,7,6);m.color(m.mezcla(.5,b.outputs[0],m.rampa(g,[(.25,(.6,.58,.56)),(.7,(1,1,1))]),'MULTIPLY'));m.rug(g,*rough);return m.bump(b.outputs['Fac'],-.6,.004).bump(g,.2,.002).m
CAL=yeso('cal',(.80,.74,.64));CALB=yeso('calb',(.86,.83,.77));VERDE=yeso('verde',(.10,.17,.13));CORTE=Mat('corte',(.33,.075,.035),.8).m;MESA=yeso('peana',(.70,.64,.55))
ROBLE=tabla('roble',(.42,.25,.12),(.56,.36,.19));BARRO=losa('barro',(.42,.17,.085),(.55,.25,.13),.30);BLANCO=losa('blanco',(.62,.62,.58),(.70,.70,.66),.20,(.3,.3,.29));BARROT=losa('barrot',(.50,.24,.13),(.60,.32,.19),.40)
NOGAL=veta('nogal',(.055,.026,.013),(.17,.085,.042));MADERA=veta('madera',(.22,.115,.05),(.42,.25,.125));VIGA=veta('viga',(.10,.052,.026),(.25,.14,.07),(.5,.8),.5)
NEGRO=Mat('negro',(.018,.017,.016),.42,.6).m;LATON=Mat('laton',(.72,.46,.18),.36,1).m;PORC=Mat('porc',(.86,.84,.79),.18,Coat_Weight=.5).m;SERV=Mat('serv',(.40,.07,.04),.92,Sheen_Weight=.08).m;LINO=Mat('lino',(.80,.77,.70),.92,Sheen_Weight=.3)
p_=LINO.co((240,240,240));LINO.bump(LINO.ruido(p_,2,2),.3,.0008);LINO=LINO.m
CUERO=Mat('cuero',(.19,.066,.03),.46);CUERO.bump(CUERO.ruido(CUERO.co((60,60,60)),2,4),.2,.001);CUERO=CUERO.m
ACERO=Mat('acero',(.62,.62,.61),.3,1);ACERO.bump(ACERO.ruido(ACERO.co((2,2,160)),2,3),.06,.0006);ACERO=ACERO.m
VID=Mat('vidrio',(1,1,1),.02,Transmission_Weight=1,IOR=1.45).m;VIDRIERA=Mat('vidriera',(.94,.97,.95),.02,Transmission_Weight=1,IOR=1.04).m
def deja_luz(m,k=.93):
    N,L=m.node_tree.nodes,m.node_tree.links;o=N['Material Output'];x=N.new('ShaderNodeMixShader');t=N.new('ShaderNodeBsdfTransparent');t.inputs[0].default_value=(k,k,k,1);l=N.new('ShaderNodeLightPath');g=N.new('ShaderNodeMath');g.operation='MAXIMUM';L.new(l.outputs['Is Shadow Ray'],g.inputs[0]);L.new(l.outputs['Is Diffuse Ray'],g.inputs[1]);L.new(g.outputs[0],x.inputs[0]);L.new(N['Principled BSDF'].outputs[0],x.inputs[1]);L.new(t.outputs[0],x.inputs[2]);L.new(x.outputs[0],o.inputs[0]);return m
deja_luz(VID);deja_luz(VIDRIERA)
PIEDRA=Mat('piedra',(.8,.8,.8),.2,Coat_Weight=.3);p_=PIEDRA.co();PIEDRA.color(PIEDRA.rampa(PIEDRA.ruido(p_,3.2,9,.7),[(.42,(.70,.67,.62)),(.50,(.36,.32,.28)),(.56,(.76,.73,.68))]));PIEDRA=PIEDRA.m
LADR=losa('ladr',(.34,.11,.055),(.47,.19,.10),.24,(.52,.46,.39),(.7,.9),.5,.075,True);HOLLIN=Mat('hollin',(.02,.016,.013),.95).m;TIERRA=Mat('tierra',(.05,.03,.018),1).m;MACETA=yeso('maceta',(.45,.20,.11))
def hoja(name,A,B):
    m=Mat(name,A,.62,Specular_IOR_Level=.25,Subsurface_Weight=.25,Subsurface_Scale=.01);o=m.n('ObjectInfo');g=m.ruido(m.co(),9,3);m.color(m.rampa(g,[(.3,A),(.7,B)]));return m.m
NUCLEO=yeso('nucleo',(.03,.065,.018));OLIVO=hoja('olivo',(.10,.14,.06),(.25,.30,.17));SETO=hoja('seto',(.055,.14,.03),(.20,.32,.09));BUGA=hoja('buga',(.42,.02,.13),(.70,.06,.26))
def luz_mat(name,col,f):m=Mat(name,(0,0,0),1);m.b.inputs['Emission Color'].default_value=(*col,1);m.b.inputs['Emission Strength'].default_value=f;return m
BOMB=luz_mat('bombilla',(1,.62,.28),0);BRASA=luz_mat('brasa',(1,.28,.05),0);VELA=luz_mat('vela',(1,.55,.2),0)
# toldo a rayas, deja pasar luz
TOLDO=Mat('toldo',(.8,.76,.66),.9,Subsurface_Weight=.3);g_=TOLDO.n('SeparateXYZ');TOLDO.L.new(TOLDO.n('NewGeometry').outputs['Position'],g_.inputs[0]);mt=TOLDO.n('Math',operation='MULTIPLY');mt.inputs[1].default_value=5.4;TOLDO.L.new(g_.outputs[0],mt.inputs[0]);fr=TOLDO.n('Math',operation='FRACT');TOLDO.L.new(mt.outputs[0],fr.inputs[0]);gt=TOLDO.n('Math',operation='GREATER_THAN');gt.inputs[1].default_value=.5;TOLDO.L.new(fr.outputs[0],gt.inputs[0]);TOLDO.color(TOLDO.mezcla(gt.outputs[0],(.78,.73,.63),(.40,.085,.045)));TOLDO=TOLDO.m
# techo de una sola cara: opaco desde abajo, no está desde arriba
CIERRA=[]
def unacara(m):
    n=m.copy();n.name=m.name+'-techo';N,L=n.node_tree.nodes,n.node_tree.links;o=N['Material Output'];b=N['Principled BSDF'];x=N.new('ShaderNodeMixShader');y=N.new('ShaderNodeMixShader');t=N.new('ShaderNodeBsdfTransparent');g=N.new('ShaderNodeNewGeometry');l=N.new('ShaderNodeLightPath');v=N.new('ShaderNodeValue');q=N.new('ShaderNodeMath');q.operation='MAXIMUM';w_=N.new('ShaderNodeMath');w_.operation='MULTIPLY'
    L.new(l.outputs['Is Shadow Ray'],q.inputs[0]);L.new(l.outputs['Is Diffuse Ray'],q.inputs[1]);L.new(q.outputs[0],w_.inputs[0]);L.new(v.outputs[0],w_.inputs[1]);L.new(g.outputs['Backfacing'],x.inputs[0]);L.new(b.outputs[0],x.inputs[1]);L.new(t.outputs[0],x.inputs[2]);L.new(w_.outputs[0],y.inputs[0]);L.new(x.outputs[0],y.inputs[1]);L.new(t.outputs[0],y.inputs[2]);L.new(y.outputs[0],o.inputs[0]);CIERRA.append(v.outputs[0]);return n
# ── formas ──
def malla(name,V,F,m,smooth=False,p=None):
    d=bpy.data.meshes.new(name);d.from_pydata([tuple(v) for v in V],[],F);[d.materials.append(x) for x in (m if isinstance(m,list) else [m])];d.update()
    if smooth:d.polygons.foreach_set('use_smooth',[True]*len(d.polygons))
    return link(bpy.data.objects.new(name,d),p)
def caja(x0,x1,y0,y1,z0,z1,m,bis=.004,p=None,tapa=None):
    V=[(x,y,z) for z in(z0,z1) for y in(y0,y1) for x in(x0,x1)];o=malla('caja',V,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],[m,tapa] if tapa else m,p=p)
    if tapa:o.data.polygons[1].material_index=1
    if bis:b=o.modifiers.new('b','BEVEL');b.width=bis;b.segments=2;b.limit_method='ANGLE';b.harden_normals=True;o.data.polygons.foreach_set('use_smooth',[True]*6)
    return o
def torno(name,prof,m,n=28,p=None):
    V=[(r*math.cos(t),r*math.sin(t),z) for r,z in prof for t in np.linspace(0,tau,n,endpoint=False)];k=len(prof);F=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(k-1) for j in range(n)];o=malla(name,V,F,m,True,p);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();o.data.set_sharp_from_angle(angle=math.radians(38));return o
def tubo(pts,r,m,p=None,cerrado=False,res=3):
    d=bpy.data.curves.new('t','CURVE');d.dimensions='3D';d.bevel_depth=r;d.bevel_resolution=res;d.use_fill_caps=True;q=d.splines.new('NURBS' if len(pts)>3 else 'POLY');q.points.add(len(pts)-1)
    for x,v in zip(q.points,pts):x.co=(*v,1)
    if len(pts)>3:q.order_u=3;q.use_endpoint_u=not cerrado
    q.use_cyclic_u=cerrado;d.materials.append(m);return link(bpy.data.objects.new('t',d),p)
OCULTO=bpy.data.collections.new('moldes')
def molde(objs):
    """junta piezas en una malla que luego se repite sin gastar memoria"""
    dg=bpy.context.evaluated_depsgraph_get();V=[];F=[];M=[];I=[];S=[]
    for o in objs:
        e=o.evaluated_get(dg);d=e.to_mesh();b=len(V);T=o.matrix_world;V+=[tuple(T@v.co) for v in d.vertices];ms=[x.original for x in d.materials]
        for f in d.polygons:
            F.append(tuple(b+i for i in f.vertices));x=ms[f.material_index] if ms else None
            if x not in M:M.append(x)
            I.append(M.index(x));S.append(f.use_smooth)
        e.to_mesh_clear()
    d=bpy.data.meshes.new('molde');d.from_pydata(V,[],F);[d.materials.append(x) for x in M];d.polygons.foreach_set('material_index',I);d.polygons.foreach_set('use_smooth',S);d.update();d.set_sharp_from_angle(angle=math.radians(38))
    for o in objs:bpy.data.objects.remove(o,do_unlink=True)
    return d
def pon(d,x,y,z=0,rz=0,e=1,p=None):o=link(bpy.data.objects.new('c',d),p);o.location=(x,y,z);o.rotation_euler=(0,0,rz);o.scale=(e,e,e);return o
bpy.context.view_layer.update()
# silla: asiento de cuero, respaldo de madera curvada
def _silla():
    q=[torno('as',[(0,.445),(.19,.445),(.205,.455),(.205,.475),(.19,.492),(.10,.498),(0,.498)],CUERO,28),torno('ar',[(.19,.40),(.212,.40),(.212,.45),(.19,.45),(.19,.40)],NOGAL,28)]
    for x,y in((.15,.15),(-.15,.15)):q.append(tubo([(x*1.18,y*1.2,0),(x,y,.43)],.0145,NOGAL))
    q.append(tubo([(-.20,-.185,0),(-.176,-.15,.45),(-.175,-.20,.72),(-.10,-.235,.86),(.10,-.235,.86),(.175,-.20,.72),(.176,-.15,.45),(.20,-.185,0)],.0155,NOGAL))
    q.append(tubo([(-.115,-.17,.47),(-.12,-.215,.68),(-.06,-.235,.785),(.06,-.235,.785),(.12,-.215,.68),(.115,-.17,.47)],.010,NOGAL));bpy.context.view_layer.update();return molde(q)
SILLA=_silla()
def _taburete():
    q=[torno('as',[(0,.72),(.17,.72),(.18,.735),(.18,.765),(.165,.785),(0,.788)],CUERO,28),torno('ani',[(.19,.262),(.20,.262),(.20,.274),(.19,.274),(.19,.262)],LATON,28)]
    for k in range(4):t=k*tau/4+.78;q.append(tubo([(.21*math.cos(t),.21*math.sin(t),0),(.13*math.cos(t),.13*math.sin(t),.72)],.012,NEGRO))
    bpy.context.view_layer.update();return molde(q)
TABU=_taburete()
PLATO=molde([torno('pl',[(0,.006),(.075,.006),(.085,.010),(.128,.021),(.131,.024),(.128,.026),(.084,.015),(0,.012)],PORC,40)])
def vaso(fuera,g=.0011,n=26):
    '''perfil suave de cristal: por fuera hacia arriba y, por dentro, de vuelta'''
    k=[];P=[np.array(x) for x in fuera];P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]
    for i in range(1,len(P)-2):
        for t in np.linspace(0,1,5,endpoint=False):a_,b,c_,d=P[i-1:i+3];k.append(.5*((2*b)+(c_-a_)*t+(2*a_-5*b+4*c_-d)*t*t+(3*b-a_-3*c_+d)*t**3))
    return k+[P[-2]]
_c=vaso([(.0045,.090),(.018,.099),(.034,.118),(.0415,.145),(.040,.178),(.0345,.208)]);_d=[(max(0,q[0]-.0011),q[1]+(.0011 if q[1]<.125 else 0)) for q in _c]
COPA=molde([torno('co',[(0,.0004),(.034,.0004),(.0352,.0016),(.030,.0030),(.012,.0060),(.0050,.0120),(.0040,.030),(.0040,.080)]+[tuple(q) for q in _c]+[(.0340,.2086)]+[tuple(q) for q in _d[::-1] if q[0]>.004]+[(0,.0935)],VID,40)])
VASO=molde([torno('va',[(0,.0004),(.0285,.0004),(.030,.0020),(.0355,.088),(.0349,.0888),(.0342,.088),(.0288,.009),(.026,.0070),(0,.0065)],VID,36)])
def chapa(P,g,m,z=0,curva=0):
    n=len(P);V=[(x,y,z+k*g+curva*max(0,y-.03)**2) for k in(0,1) for x,y in P];return malla('ch',V,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],m)
def cuchillo(x):return chapa([(x-.0045,-.10),(x+.0045,-.10),(x+.0038,.0),(x+.0075,.012),(x+.0085,.06),(x+.005,.10),(x-.002,.112),(x-.0042,.01)],.0022,LATON,.002)
def tenedor(x):
    P=[(x-.0045,-.10),(x+.0045,-.10),(x+.0026,.02),(x+.0095,.045)]
    for k in(1,0,-1):c_=x+k*.0075;P+=[(c_+.0018,.098),(c_-.0018,.098)]+([(c_-.0024,.058),(c_-.0051,.058)] if k>-1 else [])
    return chapa(P+[(x-.0095,.045),(x-.0026,.02)],.0018,LATON,.002,.9)
def _serv():
    q=[caja(-.045,.045,-.09,.09,0,.012,SERV,.004)];q+=[cuchillo(.068),tenedor(-.068)];bpy.context.view_layer.update();return molde(q)
SERVI=_serv()
def _vela():
    q=[torno('v',[(0,.0004),(.033,.0004),(.0345,.002),(.036,.075),(.0353,.0758),(.0346,.075),(.032,.006),(0,.005)],VID,36),torno('c',[(0,.008),(.029,.008),(.029,.038),(0,.038)],PORC,16),torno('l',[(0,.040),(.006,.046),(.0055,.056),(0,.072)],VELA.m,8)];bpy.context.view_layer.update();return molde(q)
VELAS=_vela()
def cubierto(x,y,z,rz):
    ca,sa=math.cos(rz),math.sin(rz);f=lambda u,v:(x+u*ca-v*sa,y+u*sa+v*ca)
    pon(PLATO,*f(0,0),z,rz);pon(SERVI,*f(.21,0),z,rz+R(-.06,.06));pon(COPA,*f(.12,.19),z);pon(VASO,*f(.02,.22),z)
def silla(x,y,rz,z=0):pon(SILLA,x+R(-.03,.03),y+R(-.03,.03),z,rz+R(-.13,.13))
def mesa_r(x,y,n=4,r=.42,z=0,giro=0):
    torno('t',[(0,.722),(r-.015,.722),(r,.732),(r,.748),(r-.012,.755),(0,.755)],MADERA,56).location=(x,y,z);torno('p',[(0,0),(.23,0),(.235,.012),(.05,.035),(.032,.07),(.032,.68),(.10,.722),(0,.722)],NEGRO,28).location=(x,y,z)
    for k in range(n):
        t=giro+k*tau/n;silla(x+math.cos(t)*(r+.24),y+math.sin(t)*(r+.24),t+math.pi/2,z);cubierto(x+math.cos(t)*(r-.15),y+math.sin(t)*(r-.15),z+.755,t+math.pi/2)
    pon(VELAS,x,y,z+.755)
def mesa_c(x,y,L=1.3,A=.75,z=0,rot=False,n=2):
    P=link(bpy.data.objects.new('m',None));P.location=(x,y,z);P.rotation_euler=(0,0,math.pi/2 if rot else 0);caja(-L/2,L/2,-A/2,A/2,.72,.755,MADERA,.006,P)
    for u in(-1,1):caja(u*(L/2-.10)-.03,u*(L/2-.10)+.03,-A/2+.06,A/2-.06,0,.02,NEGRO,.003,P);caja(u*(L/2-.10)-.02,u*(L/2-.10)+.02,-.03,.03,.02,.72,NEGRO,.003,P)
    q=math.pi/2 if rot else 0
    for k in range(n):
        u=(k+.5)/n*L-L/2
        for v,g in((-1,0),(1,math.pi)):
            f=lambda X,Y:(x+X*math.cos(q)-Y*math.sin(q),y+X*math.sin(q)+Y*math.cos(q));silla(*f(u,v*(A/2+.22)),q+g,z);cubierto(*f(u,v*(A/2-.17)),z+.755,q+g)
    pon(VELAS,x,y,z+.755)
# hojas: un cuadro doblado, repartido por el aire
def planta(x,y,z,forma,n,m,tam=.05,sd=1):
    g=np.random.default_rng(sd);V=[];F=[]
    for k in range(n):
        p=np.array(forma(g))+(x,y,z);d=g.normal(size=3);d/=np.linalg.norm(d);u=np.cross(d,g.normal(size=3));u/=np.linalg.norm(u);v=np.cross(d,u);L=tam*g.uniform(.6,1.25);A=L*.34;b=len(V);V+=[p-u*L,p+v*A+d*A*.3,p+u*L,p-v*A+d*A*.3];F+=[(b,b+1,b+2),(b,b+2,b+3)]
    return malla('h',V,F,m)
def olivo(x,y,z,h=1.5,sd=1,mac=.26):
    torno('mac',[(0,0),(mac*.72,0),(mac,.42),(mac*1.06,.42),(mac*1.06,.47),(mac*.92,.47),(mac*.9,.42),(0,.42)],MACETA,36).location=(x,y,z);torno('ti',[(0,.42),(mac*.9,.42)],TIERRA,20).location=(x,y,z);g=np.random.default_rng(sd);C=[]
    tubo([(x,y,z+.4),(x+.04,y+.02,z+.4+h*.25),(x-.03,y,z+.4+h*.5),(x+.02,y,z+.4+h*.7)],.026,VIGA)
    for k in range(9):
        t=k*2.4;e=np.array([math.cos(t)*.34,math.sin(t)*.34,.4+h*(.62+.06*k*g.uniform(.6,1.1))]);C.append(e);tubo([(x,y,z+.4+h*.45),tuple(np.array([x,y,z])+e*(.6,.6,.9)),tuple(np.array([x,y,z])+e)],.008,VIGA)
    planta(x,y,z,lambda q:C[q.integers(len(C))]+q.normal(size=3)*(.17,.17,.14),2600,OLIVO,.034,sd)
def seto(x0,x1,y0,y1,z,h,sd,m=SETO,n=22000):
    L=min(x1-x0,y1-y0)*.18;return [caja(x0+L,x1-L,y0+L,y1-L,z+.3,z+h-.13,NUCLEO,.03),caja(x0,x1,y0,y1,z,z+.46,MACETA,.012),planta(0,0,0,lambda q:(q.uniform(x0,x1)+q.normal()*.05,q.uniform(y0,y1)+q.normal()*.05,z+.42+(h-.42)*q.beta(1.3,1.1)),n,m,.05,sd)]
# ── la casa ── x: izquierda a derecha · y: hacia el fondo. Falta la pared de delante, que es por donde se mira
H=3.0;G=.22
caja(-60,70,-60,70,-.5,-.30,MESA,0)
caja(-.22,14.22,-.55,9.22,-.30,-.02,CALB,.01)
caja(0,6.2,0,9,-.02,0,ROBLE,0);caja(6.2,9.8,0,9,-.02,0,BARRO,0);caja(9.8,14,4,9,-.02,0,BLANCO,0);caja(9.8,14,0,4,-.02,0,ROBLE,0)
def pared(x0,x1,y0,y1,m=CAL,z0=0,z1=H,huecos=()):
    """pared con huecos (a lo largo: u0,u1,z0,z1)"""
    X=x1-x0>y1-y0;u0,u1=(x0,x1) if X else (y0,y1);f=lambda a,b,c_,d,t:caja(*((a,b,y0,y1) if X else (x0,x1,a,b)),c_,d,m,.006,tapa=CORTE if t else None);k=u0
    for a,b,c_,d in sorted(huecos):
        if a>k:f(k,a,z0,z1,1)
        if c_>z0:f(a,b,z0,c_,0)
        if d<z1:f(a,b,d,z1,1)
        k=b
    if k<u1:f(k,u1,z0,z1,1)
pared(-G,14+G,9,9+G,huecos=[(1.0,2.2,1.0,2.3),(3.6,4.8,1.0,2.3)])
pared(-G,0,0,9,huecos=[(1.0,2.9,2.28,2.86),(3.9,5.8,2.28,2.86),(7.35,8.45,2.2,H)]);HT=4.55
pared(-G,0,6.98,9.0,CAL,H,HT,[(7.35,8.45,H,4.32)]);pared(-G,2.95,9,9+G,CAL,H,HT)
caja(-.26,.04,7.29,7.35,ZT0:=2.2,4.38,NOGAL,.004);caja(-.26,.04,8.45,8.51,ZT0,4.38,NOGAL,.004);caja(-.26,.04,7.29,8.51,4.32,4.38,NOGAL,.004)
pared(14,14+G,0,9,huecos=[(1.2,2.8,1.0,2.3)])
for x0,x1,y in((1.0,2.2,9.11),(3.6,4.8,9.11)):caja(x0,x1,y-.012,y+.012,1.0,2.3,VIDRIERA,0);[caja(q-.02,q+.02,y-.03,y+.03,1.0,2.3,NEGRO,.002) for q in(x0+.02,(x0+x1)/2,x1-.02)]
for y0,y1,x,z0,z1 in((1.0,2.9,-.11,2.28,2.86),(3.9,5.8,-.11,2.28,2.86),(1.2,2.8,14.11,1.0,2.3)):caja(x-.012,x+.012,y0,y1,z0,z1,VIDRIERA,0);[caja(x-.03,x+.03,q-.02,q+.02,z0,z1,NEGRO,.002) for q in(y0+.02,(y0+y1)/2,y1-.02)]
ESPEJO=Mat('espejo',(.86,.84,.80),.035,1).m
for y in(1.68,3.03,4.38,5.68):caja(.0,.022,y-.36,y+.36,1.16,1.94,LATON,.004);caja(.022,.026,y-.335,y+.335,1.185,1.915,ESPEJO,0)
# detrás de las ventanas, un seto (solo se ve desde dentro)
FUERA=[seto(-.5,14.5,11.2,11.7,-.3,2.7,31,n=44000),seto(16.2,16.7,-.5,6,-.3,2.6,32,n=24000)]
# zócalo de madera de la sala y banco corrido
for y0,y1 in((0,7.2),):
    caja(0,.03,y0,y1,0,.88,NOGAL,.003);[caja(.03,.042,y-.004,y+.004,.02,.86,NEGRO,0) for y in np.arange(y0+.15,y1,.15)]
caja(.04,.58,.4,6.9,0,.42,NOGAL,.01);caja(.06,.58,.4,6.9,.42,.50,CUERO,.03);caja(.04,.16,.4,6.9,.56,.98,CUERO,.03)
for y in(1.0,2.35,3.7,5.05,6.3):
    caja(.72,1.40,y-.36,y+.36,.722,.755,MADERA,.006);torno('p',[(0,0),(.2,0),(.2,.012),(.03,.04),(.03,.70),(.09,.722)],NEGRO,24).location=(1.06,y,0);silla(1.66,y,math.pi/2);cubierto(1.24,y,.755,math.pi/2);cubierto(.88,y,.755,-math.pi/2);pon(VELAS,1.06,y-.22,.755)
for x,y,n,g in((3.0,1.5,4,.4),(4.9,1.35,4,.1),(3.1,3.6,4,.8),(4.95,3.7,4,.3),(3.0,5.7,4,.2),(4.9,6.0,4,.6)):mesa_r(x,y,n,.46,0,g)
mesa_c(3.4,8.0,2.0,.8,0,False,3)
# escalera a la terraza
ZT=2.2;NE=12
for k in range(NE):caja(.02+1.05*0,1.0,7.35-0,8.45,ZT*(k)/NE,ZT*(k+1)/NE,CALB,.004) if False else caja(3.1-.0-k*.255-2.8+2.8-.28 if False else (2.95-(k+1)*.246),2.95-k*.246+.02,8.45-.0,8.98,0 if k<2 else ZT*(k-1.2)/NE,ZT*(k+1)/NE,CALB,.004,tapa=MADERA) if False else None
for k in range(NE):
    z=ZT*(k+1)/NE;x1=2.62-k*.205;caja(x1-.23,x1,7.42,8.38,z-.19 if k>1 else 0,z,CALB,.004);caja(x1-.24,x1+.015,7.42,8.38,z,z+.028,MADERA,.005)
for y in(7.40,8.40):tubo([(2.62,y,.95),(2.62-11*.205,y,ZT+.95)],.016,LATON);[tubo([(2.52-k*.205,y,ZT*(k+1)/NE),(2.52-k*.205,y,ZT*(k+1)/NE+.93)],.007,NEGRO) for k in range(0,12)]
# columnas y viga entre la sala y la entrada
for y in(2.2,5.0,7.4):caja(6.06,6.34,y-.14,y+.14,0,H,CAL,.02,tapa=CORTE)
# entrada: atril y planta
caja(6.75,7.25,1.6,2.0,0,1.05,NOGAL,.01);caja(6.70,7.30,1.55,2.05,1.05,1.09,MADERA,.006);pon(VELAS,6.85,1.8,1.09);olivo(6.42,3.6,0,1.35,4)
# ── la barra ──
caja(6.75,9.35,6.35,6.80,0,1.06,VERDE,.01);[torno('ca',[(.028,.05),(.028,1.02)],VERDE,10).__setattr__('location',(x,6.35,0)) for x in np.arange(6.79,9.34,.058)];caja(6.68,9.42,6.18,6.88,1.06,1.11,PIEDRA,.012);tubo([(6.75,6.22,.20),(9.35,6.22,.20)],.02,LATON)
for x in(7.05,7.65,8.25,8.85):pon(TABU,x,5.92,0,R(0,1))
caja(6.4,9.7,8.62,9.0,0,.92,NOGAL,.008);caja(6.38,9.72,8.58,9.0,.92,.96,PIEDRA,.006);caja(6.4,9.7,8.965,9.0,.96,2.75,VERDE,.0)
for z in(1.38,1.78,2.18):caja(6.45,9.65,8.72,8.97,z,z+.028,LATON,.004)
BOT=[]
for k,(cb,h,rr) in enumerate([((.02,.06,.025),.30,.037),((.22,.075,.012),.27,.042),((.72,.75,.70),.31,.036),((.25,.03,.02),.25,.045),((.05,.10,.16),.29,.038),((.55,.30,.06),.26,.043)]):
    g=Mat('bot%d'%k,cb,.06,Coat_Weight=1,Transmission_Weight=.8,IOR=1.3).m;q=[torno('b',[(0,0),(rr,0),(rr,h*.58),(rr*.9,h*.66),(rr*.36,h*.76),(rr*.34,h*.95),(rr*.42,h*.955),(rr*.42,h),(0,h)],g,20),torno('e',[(rr*1.015,h*.15),(rr*1.015,h*.45)],PORC if k%2 else SERV,20)];bpy.context.view_layer.update();BOT.append(molde(q))
for z in(.96,1.408,1.808,2.208):
    x=6.55
    while x<9.6:
        if z<1 and 7.4<x<8.7:x+=.1;continue
        pon(BOT[int(rng.integers(6))],x,8.83+R(-.03,.03),z,R(0,6),R(.9,1.08));x+=R(.095,.15)
for k in range(9):pon(COPA,6.95+k*.10,6.72,1.11);pon(VASO,8.6+(k%5)*.085,6.66+(k//5)*.085,1.11)
caja(7.55,8.35,8.62,8.95,.96,1.36,ACERO,.03);[tubo([(x,8.60,1.16),(x,8.52,1.13)],.02,NEGRO) for x in(7.75,8.15)];pon(PLATO,8.45,6.45,1.11);torno('gr',[(0,0),(.05,0),(.05,.16),(.012,.18),(.012,.30),(0,.30)],LATON,20).location=(7.4,6.62,1.11)
# ── la cocina ──
pared(9.70,9.84,4.0,9.0,CAL,0,1.12);caja(9.62,9.92,4.0,9.0,1.12,1.17,PIEDRA,.01)
pared(9.84,14,3.93,4.07,CAL,0,1.05);caja(11.2,14,3.99,4.01,1.05,2.6,VIDRIERA,0);[caja(x-.02,x+.02,3.97,4.03,1.05,2.6,NEGRO,.002) for x in(9.86,11.2,12.6,13.98)];caja(9.84,14,3.97,4.03,2.57,2.61,NEGRO,.002)
# horno de leña: cúpula de ladrillo con la boca abierta
caja(11.0,12.9,7.55,9.0,0,.98,LADR,.01);caja(10.95,12.95,7.42,9.0,.98,1.04,PIEDRA,.012)
def cupula(cx,cy,cz,rx,ry,h,m,boca=.30,esp=0):
    V=[];F=[];n,k=64,24
    for i in range(k+1):
        for j in range(n):t=j/n*tau;f=i/k*math.pi/2;V.append((cx+rx*math.cos(f)*math.cos(t),cy+ry*math.cos(f)*math.sin(t),cz+h*math.sin(f)))
    for i in range(k):
        for j in range(n):
            q=[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j];mx=sum(V[v][0] for v in q)/4-cx;my=sum(V[v][1] for v in q)/4;mz=sum(V[v][2] for v in q)/4-cz
            if my<cy and (mx/boca)**2+(mz/(boca*1.05))**2<1:continue
            F.append(tuple(q))
    return malla('cu',V,F,m,True)
cupula(11.95,8.25,1.04,.86,.72,.80,yeso('cup',(.74,.68,.58)),.31);cupula(11.95,8.25,1.04,.78,.64,.70,HOLLIN,.29)
arco=[(11.95+.33*math.cos(t),7.60,1.04+.33*math.sin(t)) for t in np.linspace(0,math.pi,14)]
for i in range(13):
    p0,p1=Vector(arco[i]),Vector(arco[i+1]);o=caja(-.036,.036,-.10,.10,-.055,.055,LADR,.004);o.location=(p0+p1)/2;o.rotation_euler=(0,-math.atan2((p0+p1).z/2-1.04,(p0+p1).x/2-11.95)+math.pi/2,0)
torno('tiro',[(.11,1.80),(.11,3.0)],NEGRO,28).location=(11.95,8.45,0)
for k in range(6):o=tubo([(-.2,0,0),(.2,0,0)],.035,HOLLIN);o.location=(11.95+R(-.1,.1),8.45+R(-.12,.12),1.08+k*.03);o.rotation_euler=(0,R(-.1,.1),R(-.9,.9))
planta(11.95,8.42,1.06,lambda q:(q.normal()*.15,q.normal()*.10,abs(q.normal())*.05),260,BRASA.m,.022,8)
g_=np.random.default_rng(3);[torno('fl',[(0,0),(.035*e,.05*e),(.028*e,.13*e),(0,.27*e)],BRASA.m,10).__setattr__('location',(11.95+g_.normal()*.12,8.42+g_.normal()*.06,1.10)) for e in g_.uniform(.6,1.25,9)]
# muebles de acero, fogones, campana, ollas
caja(12.98,14,4.4,7.3,0,.88,ACERO,.01);caja(12.94,14,4.36,7.34,.88,.92,ACERO,.008);caja(9.84,10.75,8.3,9,0,.88,ACERO,.01);caja(9.84,10.8,8.26,9,.88,.92,ACERO,.008);caja(13.0,14,8.0,9.0,0,2.0,ACERO,.012)
caja(10.9,12.3,5.35,6.15,0,.88,ACERO,.01);caja(10.86,12.34,5.31,6.19,.88,.92,MADERA,.01)
for y in(4.9,5.5):
    for x in(13.25,13.7):torno('fu',[(0,.92),(.13,.92),(.13,.935),(.10,.94),(0,.94)],NEGRO,24).location=(x,y,0)
COBRE=Mat('cobre',(.72,.30,.15),.24,1).m
def olla(x,y,z,r,h,m):torno('ol',[(0,0),(r*.97,0),(r,.01),(r,h),(r*1.03,h+.004),(r*.965,h+.004),(r*.96,.012),(0,.012)],m,36).location=(x,y,z);[tubo([(x+u*r,y-.05,z+h*.75),(x+u*(r+.045),y-.04,z+h*.78),(x+u*(r+.045),y+.04,z+h*.78),(x+u*r,y+.05,z+h*.75)],.007,m) for u in(-1,1)]
olla(13.25,4.9,.94,.14,.17,COBRE);olla(13.68,5.5,.94,.17,.22,ACERO);olla(13.3,6.3,.92,.12,.12,COBRE)
V=[(12.95,4.4,2.0),(14,4.4,2.0),(14,6.2,2.0),(12.95,6.2,2.0),(13.45,4.7,2.55),(14,4.7,2.55),(14,5.9,2.55),(13.45,5.9,2.55)];malla('campana',V,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],ACERO)
tubo([(10.0,8.86,1.95),(10.85,8.86,1.95)],.012,LATON)
for k in range(5):
    x=10.08+k*.17;r=.055+.012*(k%3);o=torno('sa',[(0,0),(r,.0),(r*1.18,.035),(r*1.12,.035),(r*.95,.006),(0,.006)],COBRE,28);o.location=(x,8.84,1.62);o.rotation_euler=(math.pi/2,0,0);tubo([(x,8.84,1.62+r),(x,8.85,1.93)],.006,NEGRO)
for z in(1.45,):caja(9.86,10.8,8.78,8.98,z-.32,z-.295,MADERA,.004)
for k in range(12):pon(PLATO,10.1,8.6,.92+k*.014);pon(PLATO,10.42,8.62,.92+k*.014)
MASA=Mat('masa',(.80,.66,.46),.8,Subsurface_Weight=.3).m
for k in range(6):torno('ma',[(0,0),(.055,.004),(.062,.02),(.05,.042),(.02,.052),(0,.053)],MASA,24).location=(11.15+k%3*.17,5.6+k//3*.19,.92)
for k in range(9):o=torno('to',[(0,0),(.03,.006),(.038,.03),(.026,.055),(0,.056)],Mat('tomate',(.52,.03,.012),.25).m if k==0 else bpy.data.materials['tomate'],18);o.location=(12.02+k%3*.075+R(-.01,.01),5.62+k//3*.078,.92)
olla(11.95,5.95,.92,.10,.07,COBRE);planta(11.75,5.95,.95,lambda q:q.normal(size=3)*(.05,.05,.03),160,SETO,.03,12)
# ── el reservado: mesa larga con mantel ──
def mantel(x0,x1,y0,y1,z,caida):
    n,m=90,46;V=[];F=[];cx,cy=(x0+x1)/2,(y0+y1)/2;hx,hy=(x1-x0)/2,(y1-y0)/2
    for i in range(n+1):
        for j in range(m+1):
            u=(i/n*2-1)*(hx+caida);v=(j/m*2-1)*(hy+caida);dx=max(0,abs(u)-hx);dy=max(0,abs(v)-hy);d=math.hypot(dx,dy) if dx and dy else dx+dy;d=min(d,caida*1.12);t=(u+v*1.7)*7;on=.018*math.sin(t)*min(1,d/.12);px=math.copysign(min(abs(u),hx),u);py=math.copysign(min(abs(v),hy),v);X=cx+px+(math.copysign(.012+on*(dx>0),u) if dx else 0);Y=cy+py+(math.copysign(.012+on*(dy>0),v) if dy else 0);V.append((X,Y,z-max(0,d-.012)))
    for i in range(n):
        for j in range(m):q=i*(m+1)+j;F.append((q,q+m+1,q+m+2,q+1))
    return malla('mantel',V,F,LINO,True)
caja(10.55,13.45,1.35,2.35,.70,.752,MADERA,.004);[caja(x-.05,x+.05,1.5,2.2,0,.70,NOGAL,.01) for x in(10.9,13.1)];mantel(10.52,13.48,1.32,2.38,.757,.26)
for k in range(5):
    x=10.9+k*.55
    for y,g,yy in((1.10,0,1.50),(2.60,math.pi,2.20)):silla(x,y,g);cubierto(x,yy,.758,g)
for x,g in((10.24,-math.pi/2),(13.76,math.pi/2)):silla(x,1.85,g);cubierto(x+(.42 if x<12 else -.42),1.85,.758,g)
for x in(11.2,12.0,12.8):pon(VELAS,x,1.85,.758);planta(x+.38,1.85,.80,lambda q:q.normal(size=3)*(.10,.035,.02),220,OLIVO,.03,int(x*10))
olivo(13.62,3.55,0,1.5,9)
CUAD=[Mat('cu%d'%k,q,.8).m for k,q in enumerate([(.45,.12,.06),(.10,.17,.13),(.62,.42,.16)])]
for k,y in enumerate((.35,3.25)):caja(13.965,14.0,y-.24,y+.24,1.25,1.95,NEGRO,.004);caja(13.955,13.966,y-.19,y+.19,1.30,1.90,PORC,.0);o=torno('ci',[(0,0),(.11,0)],CUAD[k],40);o.location=(13.953,y,1.62);o.rotation_euler=(0,-math.pi/2,0);caja(13.950,13.954,y-.12,y+.12,1.40,1.46,CUAD[2],0)
# cuadros de la sala
for k,x in enumerate((2.5,3.08)):caja(x-.14,x+.14,8.965,9.0,1.35,1.85,NEGRO,.004);caja(x-.11,x+.11,8.955,8.966,1.39,1.81,PORC,0);o=torno('ci',[(0,0),(.07,0)],CUAD[k],36);o.location=(x,8.952,1.62);o.rotation_euler=(math.pi/2,0,0)
# ── la terraza, en alto ──
caja(-6.2,-G,2.0,9.22,-.30,ZT-.03,CALB,.02);caja(-6.2,-G,2.0,9.22,ZT-.03,ZT,BARROT,0)
[caja(-6.2+k*.0,-G,1.94,2.0,z,z+.02,CALB,0) for k,z in((0,ZT-.12),)]
o=caja(-3.9,-2.7,1.955,2.01,-.28,1.75,NOGAL,.01);[caja(-3.9+k*.2-.004,-3.9+k*.2+.004,1.95,1.956,-.25,1.72,NEGRO,0) for k in range(1,6)];olivo(-2.3,1.45,-.30,1.2,14,.24);olivo(-4.4,1.45,-.30,1.1,15,.24)
for y0,y1,x0,x1 in((9.0,9.22,-6.2,-G),(2.0,9.22,-6.2,-6.0)):caja(x0,x1,y0,y1,ZT,ZT+.95,CALB,.012,tapa=CALB)
seto(-5.95,-.4,8.62,8.95,ZT,2.35,21);seto(-5.98,-5.68,3.4,8.6,ZT,2.1,22,n=20000);planta(0,0,0,lambda q:(q.uniform(-5.9,-3.6),8.72+q.normal()*.13,ZT+q.uniform(1.2,2.6)),2600,BUGA,.034,23)
tubo([(-6.0,2.06,ZT+.98),(-.3,2.06,ZT+.98)],.02,NEGRO);tubo([(-6.0,2.06,ZT+.10),(-.3,2.06,ZT+.10)],.012,NEGRO);[tubo([(x,2.06,ZT),(x,2.06,ZT+.98)],.0075,NEGRO) for x in np.arange(-5.95,-.3,.115)]
for x,y,g in((-1.75,3.55,.3),(-4.45,3.7,.8),(-1.8,6.15,.6),(-4.4,6.4,.1)):mesa_r(x,y,4,.44,ZT,g)
for x,y in((-5.85,2.25),(-.45,2.3),(-.45,8.4),(-5.85,8.4)):tubo([(x,y,ZT),(x,y,ZT+2.75)],.028,NEGRO)
for q in(((-5.85,2.25),(-.45,2.3)),((-5.85,8.4),(-.45,8.4)),((-5.85,2.25),(-5.85,8.4)),((-.45,2.3),(-.45,8.4))):tubo([(*q[0],ZT+2.75),(*q[1],ZT+2.75)],.022,NEGRO)
BB=molde([torno('bo',[(0,-.052),(.018,-.046),(.026,-.03),(.018,-.008),(.010,0)],BOMB.m,14)]);PTS=[]
for x0,x1,y in((-5.85,-.45,3.0),(-5.85,-.45,4.7),(-5.85,-.45,6.4),(-5.85,-.45,8.0)):
    P=[(x0+(x1-x0)*t,y+.5*math.sin(t*3.1+y)*0,ZT+2.70-.28*4*t*(1-t)) for t in np.linspace(0,1,15)];tubo(P,.005,NEGRO);[pon(BB,*p) for p in P[1:-1]];PTS+=P[2:-1:3]
# toldo: abierto cubre las mesas de delante; recogido es un rollo en su barra
def toldo():
    n,m=40,26;V=[];F=[]
    for i in range(n+1):
        for j in range(m+1):x=-5.80+5.30*i/n;t=j/m;V.append((x,8.35-3.55*t,ZT+2.78-.05*math.sin(t*math.pi)-.012*math.sin(i*tau/ (n/ (5.3*5.4)) )*0-.03*t))
    for i in range(n):
        for j in range(m):q=i*(m+1)+j;F.append((q,q+m+1,q+m+2,q+1))
    o=malla('toldo',V,F,TOLDO,True);W=[(-5.80+5.30*i/120,4.80+.004,ZT+2.75-(.20+.03*abs(math.sin(i*tau/11))) if k else ZT+2.75) for i in range(121) for k in(0,1)];p=malla('faldon',W,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(120)],TOLDO,True);return [o,p]
ABIERTO=toldo();RECOGIDO=[tubo([(-5.80,8.35,ZT+2.80),(-.50,8.35,ZT+2.80)],.075,TOLDO)]
# ── techos con vigas, solo desde abajo ──
T1=unacara(CALB);T2=unacara(VIGA);[malla('techo',[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[(3,2,1,0)],T1) for x0,x1,y0,y1,z in((-.1,2.95,-.55,6.98,H-.001),(2.95,14.1,-.55,9.1,H-.001),(-.1,2.95,6.98,9.1,4.549))]
malla('caja',[(0,6.98,H),(2.95,6.98,H),(2.95,6.98,4.55),(0,6.98,4.55)],[(3,2,1,0)],unacara(CAL));malla('caja',[(2.95,6.98,H),(2.95,9,H),(2.95,9,4.55),(2.95,6.98,4.55)],[(3,2,1,0)],unacara(CAL))
def viga(x0,x1,y0,y1):V=[(x,y,z) for z in(H-.19,H-.002) for y in(y0,y1) for x in(x0,x1)];malla('v',V,[(0,2,3,1),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],T2)
VIGAS=[]
for x in np.arange(.5,14,.78):
    f_=6.98 if x<2.95 else 9;V=[(x-.07,-.5,H-.19),(x+.07,-.5,H-.19),(x+.07,f_,H-.19),(x-.07,f_,H-.19),(x-.07,-.5,H),(x+.07,-.5,H),(x+.07,f_,H),(x-.07,f_,H)];VIGAS.append(malla('v',V,[(3,2,1,0),(4,7,3,0),(1,2,6,5)],T2))
# las vigas y las lámparas no se ven desde el aire; de cerca sí (bajo() las enciende)
# ── luces ──
LAMP=[]
def lampara(x,y,z,r=.17,f=38,m=LATON):
    q=[torno('la',[(r,0),(r*.93,.055),(r*.62,.13),(r*.22,.17),(.02,.19),(.02,.21)],m,36)];q[0].location=(x,y,z);q.append(tubo([(x,y,z+.2),(x,y,H)],.004,NEGRO));b=pon(BB,x,y,z+.07,0,1.5);d=bpy.data.lights.new('l','POINT');d.color=(1,.66,.36);d.energy=0;d.shadow_soft_size=.045;o=link(bpy.data.objects.new('l',d));o.location=(x,y,z+.0);LAMP.append((d,f));return q
CABLES=[]
for x,y in((3.0,1.5),(4.9,1.35),(3.1,3.6),(4.95,3.7),(3.0,5.7),(4.9,6.0),(2.9,8.0),(3.9,8.0)):CABLES+=lampara(x,y,1.72,.17,30)
for x in(7.2,8.05,8.9):CABLES+=lampara(x,6.5,1.95,.11,22,VERDE)
for x in(11.1,12.0,12.9):CABLES+=lampara(x,1.85,1.70,.19,32)
for x,y in((11.6,5.75),(13.4,5.3)):CABLES+=lampara(x,y,2.05,.15,40,ACERO)
CABLES+=lampara(7.0,1.8,2.1,.14,22);CABLES+=lampara(8.3,3.2,2.2,.20,34)
for y in(.33,1.68,3.03,4.38,5.68):
    q=torno('ap',[(.045,0),(.052,.12),(.03,.15)],LATON,20);q.location=(.10,y+.67,1.55);d=bpy.data.lights.new('a','POINT');d.color=(1,.62,.32);d.energy=0;d.shadow_soft_size=.03;o=link(bpy.data.objects.new('a',d));o.location=(.20,y+.67,1.62);LAMP.append((d,9))
d=bpy.data.lights.new('ba','AREA');d.shape='RECTANGLE';d.size=3.0;d.size_y=.06;d.color=(1,.64,.34);d.energy=0;o=link(bpy.data.objects.new('ba',d));o.location=(8.05,8.66,2.72);LAMP.append((d,34))
for p in PTS:d=bpy.data.lights.new('g','POINT');d.color=(1,.62,.30);d.energy=0;d.shadow_soft_size=.03;o=link(bpy.data.objects.new('g',d));o.location=(p[0],p[1],p[2]-.06);LAMP.append((d,5.5))
FU=bpy.data.lights.new('f','POINT');FU.color=(1,.36,.09);FU.energy=0;FU.shadow_soft_size=.10;o=link(bpy.data.objects.new('f',FU));o.location=(11.95,8.15,1.34);FU2=bpy.data.lights.new('f2','AREA');FU2.size=.42;FU2.color=(1,.40,.12);FU2.energy=0;o=link(bpy.data.objects.new('f2',FU2));o.location=(11.95,7.62,1.22);o.rotation_euler=(math.radians(-82),0,0)
ESC=bpy.data.lights.new('esc','AREA');ESC.shape='RECTANGLE';ESC.size=14;ESC.size_y=2.9;o=link(bpy.data.objects.new('esc',ESC));o.location=(7,-1.1,1.55);o.rotation_euler=(math.pi/2,0,0);o.visible_camera=False;o.visible_glossy=False
def cierra(k,noche):
    '''k=0: en el aire, sin techo · k=1: dentro, con techo y la luz del escaparate'''
    for v in CIERRA:v.default_value=1-k
    ESC.energy=k*(8 if noche else 620);ESC.color=(.6,.7,1) if noche else (1,.95,.87);s.view_settings.exposure=(.55-.35*k) if noche else .30*k
SOL=bpy.data.lights.new('sol','SUN');SOL.angle=math.radians(1.2);SO=link(bpy.data.objects.new('sol',SOL));SO.rotation_euler=(math.radians(44),math.radians(-24),math.radians(-18))
NW=w.node_tree.nodes;LW=w.node_tree.links;BG=NW['Background']
lp=NW.new('ShaderNodeLightPath');tc=NW.new('ShaderNodeTexCoord');sx=NW.new('ShaderNodeSeparateXYZ');LW.new(tc.outputs['Generated'],sx.inputs[0]);rp=NW.new('ShaderNodeValToRGB');LW.new(sx.outputs[2],rp.inputs[0]);LW.new(rp.outputs[0],BG.inputs[0])
def estado(noche,toldo_=1,horno=1):
    e=rp.color_ramp.elements;q=((.0,(.012,.016,.035)),(.5,(.006,.012,.04))) if noche else ((.0,(.95,.86,.74)),(.5,(.40,.60,.92)))
    for x,(p,k) in zip(e,q):x.position=p;x.color=(*k,1)
    BG.inputs[1].default_value=.55 if noche else .85;SOL.energy=.05 if noche else 3.6;SOL.color=(.55,.68,1) if noche else (1,.90,.76)
    for d,f in LAMP:d.energy=f if noche else f*.16
    BOMB.b.inputs['Emission Strength'].default_value=26 if noche else 7;VELA.b.inputs['Emission Strength'].default_value=30 if noche else 12
    BRASA.b.inputs['Emission Strength'].default_value=16*horno;FU.energy=46*horno*(1 if noche else 1.3);FU2.energy=20*horno
    for o in ABIERTO:o.hide_render=not toldo_
    for o in RECOGIDO:o.hide_render=bool(toldo_)
    cierra(0,noche)
# ── cámaras ──
cam=bpy.data.cameras.new('c');CA=link(bpy.data.objects.new('c',cam));s.camera=CA;cam.sensor_width=36;cam.clip_start=.03
EXTRA=dict(copa=dict(p=(4.35,.45,1.05),m=(4.9,1.35,.80),f=50))
AIRE=dict(p=(6.6,-16.2,18.6),m=(3.95,4.25,.75),f=39.5)
SALAS=dict(
 sala=dict(p=(5.65,.25,1.55),m=(2.2,7.2,1.05),f=22,v=(5.4,-3.2,4.6)),
 barra=dict(p=(7.55,3.55,1.55),m=(8.2,8.6,1.25),f=23,v=(7.6,-2.6,4.8)),
 cocina=dict(p=(10.35,4.55,1.62),m=(12.25,8.4,1.12),f=21,v=(9.0,-1.2,4.9)),
 reservado=dict(p=(9.95,.20,1.62),m=(12.9,2.9,.95),f=21,v=(9.4,-3.6,4.4)),
 terraza=dict(p=(-.85,2.55,ZT+1.62),m=(-4.3,7.6,ZT+.95),f=21,v=(1.4,-2.8,7.4)))
def mira(p,m,f):CA.location=p;CA.rotation_euler=(Vector(m)-Vector(p)).to_track_quat('-Z','Y').to_euler();cam.lens=f
sua=lambda t:t*t*t*(t*(6*t-15)+10);mez=lambda A,B,t:tuple(x+(y-x)*t for x,y in zip(A,B))
def vuelo(k,t):
    d=SALAS[k];u=sua(t);A,V,B=AIRE['p'],d['v'],d['p'];p=mez(mez(A,V,u),mez(V,B,u),u);um=sua(min(1,t*1.12));return p,mez(AIRE['m'],d['m'],um),AIRE['f']+(d['f']-AIRE['f'])*u
# de sala en sala: puntos por los que se anda y hacia dónde se mira (tiempo, sitio, mirada)
PASEOS={'sala-barra':[(.34,(6.75,.95,1.56),(5.6,7.6,1.2)),(.68,(7.75,2.05,1.56),(7.4,8.6,1.22))],
 'barra-cocina':[(.45,(8.75,3.05,1.58),(9.6,8.4,1.2)),(.80,(9.98,3.72,1.66),(11.2,8.5,1.15))],
 'cocina-reservado':[(.22,(10.12,3.85,1.66),(11.6,7.6,1.12)),(.62,(9.72,1.9,1.6),(12.6,5.2,1.0))],
 'reservado-sala':[(.40,(8.55,-.25,1.6),(10.0,7.0,1.05)),(.74,(6.9,-.15,1.57),(4.6,7.6,1.05))],
 'sala-terraza':[(.20,(4.05,2.35,1.58),(2.0,7.9,1.35)),(.38,(3.05,7.05,1.62),(.6,8.0,2.3)),(.50,(2.35,7.9,2.05),(-.6,7.9,3.5)),(.66,(.35,7.9,3.78),(-3.4,7.3,3.35)),(.80,(-.95,7.35,3.82),(-4.2,5.6,3.1)),(.91,(-1.0,4.9,3.82),(-4.4,6.4,3.1))]}
def paseo(k,t):
    a_,b=k.split('-');A,B=SALAS[a_],SALAS[b];K=[(0,A['p'],A['m'])]+PASEOS[k]+[(1,B['p'],B['m'])];X=np.array([q[0] for q in K]);u=t+(sua(t)-t)*.75
    def h(j):
        Y=np.array([q[j] for q in K]);D=np.zeros_like(Y);d=np.diff(X)[:,None];m=np.diff(Y,axis=0)/d;D[1:-1]=(m[:-1]*d[1:]+m[1:]*d[:-1])/(d[1:]+d[:-1]);i=min(len(X)-2,int(np.searchsorted(X,u,'right')-1));L=X[i+1]-X[i];q=(u-X[i])/L
        return tuple((2*q**3-3*q*q+1)*Y[i]+(q**3-2*q*q+q)*L*D[i]+(-2*q**3+3*q*q)*Y[i+1]+(q**3-q*q)*L*D[i+1])
    return h(1),h(2),A['f']+(B['f']-A['f'])*sua(u)
def interior(dentro):
    for o in VIGAS+CABLES+[q for f in FUERA for q in f]:o.visible_camera=dentro
def pinta(f,w_,h_):
    if os.path.exists(f):return
    s.render.resolution_x=w_;s.render.resolution_y=h_;s.render.filepath=f;bpy.ops.render.render(write_still=True);print('hecho',f,flush=True)
NF=44;NP=dict.fromkeys(PASEOS,48);NP['sala-terraza']=84
def altura(p):return p[2]
SALAS_=dict(SALAS,**EXTRA)
if QUE=='prueba':
    for q in LISTA:
        k,m=q.split('-');estado(m=='noche');interior(k not in('aire','terraza'));cierra(0 if k in('aire','terraza') else 1,m=='noche');mira(*(AIRE['p'],AIRE['m'],AIRE['f']) if k=='aire' else (SALAS_[k]['p'],SALAS_[k]['m'],SALAS_[k]['f']));pinta(f'{OUT}/p-{q}.png',ANCHO,round(ANCHO*.625))
if QUE=='casa':
    interior(False);mira(AIRE['p'],AIRE['m'],AIRE['f'])
    for q in LISTA or [f'{m}-t{t}-h{h}' for m in('dia','noche') for t in(1,0) for h in(1,0)]:m,t,h=q.split('-');estado(m=='noche',int(t[1]),int(h[1]));pinta(f'{OUT}/casa-{q}.png',ANCHO,round(ANCHO*.625))
if QUE=='vuelos':
    for m in('dia','noche'):
        estado(m=='noche')
        for k in SALAS:
            sel=[q for q in LISTA if q.split(':')[0].split('-')[0]==k and ('-' not in q.split(':')[0] or q.split(':')[0].endswith(m))]
            if LISTA and not sel:continue
            fs=[int(x) for q in sel if ':' in q for x in q.split(':')[1].split('+')] or range(NF)
            os.makedirs(f'{OUT}/{k}-{m}',exist_ok=True)
            for i in fs:
                p,q_,f=vuelo(k,i/(NF-1));mira(p,q_,f);u=i/(NF-1);cierra(0 if k=='terraza' else sua(min(1,max(0,(u-.35)/.5))),m=='noche');interior(p[2]<H-.05 and k!='terraza');pinta(f'{OUT}/{k}-{m}/{i:02d}.png',ANCHO,round(ANCHO*.625))
if QUE=='paseos':
    for m in('dia','noche'):
        estado(m=='noche');interior(True)
        for k in PASEOS:
            sel=[q for q in LISTA if q.split(':')[0]==f'{k}-{m}']
            if LISTA and not sel:continue
            n=NP[k];os.makedirs(f'{OUT}/{k}-{m}',exist_ok=True)
            for i in [int(x) for q in sel if ':' in q for x in q.split(':')[1].split('+')] or range(n):
                t=i/(n-1);p,q_,f=paseo(k,t);mira(p,q_,f);g=1-sua(min(1,max(0,(t-.55)/.35))) if k=='sala-terraza' else 1;cierra(g,m=='noche')
                if k=='sala-terraza':interior(bool(p[0]>.1))
                pinta(f'{OUT}/{k}-{m}/{i:02d}.png',ANCHO,round(ANCHO*.625))
if QUE=='salas':
    for m in('dia','noche'):
        estado(m=='noche')
        for k in SALAS:interior(k!='terraza');cierra(0 if k=='terraza' else 1,m=='noche');mira(SALAS[k]['p'],SALAS[k]['m'],SALAS[k]['f']);pinta(f'{OUT}/{k}-{m}.png',ANCHO,round(ANCHO*.625))
# las esquinas de cada sala vistas desde el aire, para la página
from bpy_extras.object_utils import world_to_camera_view as wc
mira(AIRE['p'],AIRE['m'],AIRE['f']);s.render.resolution_x=1600;s.render.resolution_y=1000;bpy.context.view_layer.update()
Z=dict(sala=((0,0,6.2,9),0),barra=((6.2,4.6,9.7,9),0),cocina=((9.8,4,14,9),0),reservado=((9.8,0,14,4),0),terraza=((-6.2,2,-.2,9.2),ZT));D={}
for k,((x0,y0,x1,y1),z) in Z.items():D[k]=[[round(q.x,4),round(1-q.y,4)] for q in(wc(s,CA,Vector(v)) for v in((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)))]
json.dump(D,open(f'{OUT}/zonas.json','w'));print('ZONAS',json.dumps(D),flush=True)
