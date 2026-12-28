"""F3 · Los envases para llevar (lote F, encargo de Juan del 28/12): ocho envases del mismo sistema. Material 3D propio, sin IA.
   El cartón se calcula en blanco: el color, el logotipo, los textos y el QR se ponen en la página (caja.mjs), así que no hace falta un render por restaurante.
     blender -b --factory-startup -P tools/envases.blender.py -- <carpeta> <tipo> <pizza.webp> <mesa.webp> [fotogramas: 0-44 | 0,20,44 | medir] [muestras] [ancho]   (también con el módulo bpy)
   Tipos: restaurante pizza hamburguesa wok sushi india pasteleria bolsa · «mesa» calcula solo la mesa vacía
   Fotogramas: 0 vacío y abierto · 1-4 entra el papel · 5-20 entra lo de dentro · 20-44 se cierra (al revés, se abre)
   Por fotograma salen NN.png (envase con su sombra, sin mesa) y NNm.png (rojo: cartón por fuera; verde: por dentro; azul: zona donde se imprime).
   zonas.json: las esquinas de las tres zonas de impresión (F frente, T encima de la tapa, I dentro de la tapa), o null si no se ven. Ver docs/LA-CAJA-QUE-SE-ABRE.md"""
import bpy,bmesh,sys,math,random,os,json
from mathutils import Vector,Matrix,noise
from bpy_extras.object_utils import world_to_camera_view
a=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
OUT,TIPO,PIZZA,MESA=a[:4];FR=a[4] if len(a)>4 else '0-44';SAM=int(a[5]) if len(a)>5 else 48;RW=int(a[6]) if len(a)>6 else 960;N=45;LLENO=20
frames=[] if FR=='medir' else [int(x) for x in FR.split(',')] if '-' not in FR else list(range(int(FR.split('-')[0]),int(FR.split('-')[1])+1));os.makedirs(OUT,exist_ok=True)
random.seed(7);bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=SAM;s.cycles.use_denoising=True;s.render.use_persistent_data=True;s.cycles.max_bounces=6
# con tarjeta gráfica va muchas veces más rápido; sin ella, el procesador de siempre
try:
    pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='OPTIX';pr.get_devices()
    if any(d.type=='OPTIX' for d in pr.devices):
        for d in pr.devices:d.use=d.type=='OPTIX'
        s.cycles.device='GPU';print('GPU',flush=True)
except Exception as e:print('sin GPU',e,flush=True)
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(1,.92,.82,1);bg.inputs[1].default_value=.22
link=lambda o:(bpy.context.collection.objects.link(o),o)[1]
def area(loc,size,power,color,to):
    l=bpy.data.lights.new('l','AREA');l.size=size;l.energy=power;l.color=color;o=link(bpy.data.objects.new('l',l));o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
area((-5.5,3.5,6.5),2.6,950,(1,.90,.76),(0,0,.4));area((3.5,-6.5,4.5),4,330,(1,.93,.84),(0,0,.4));area((0,6,2.4),3,170,(1,.72,.44),(0,0,.8))
def mat(name,color,rough):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*color,1);b.inputs['Roughness'].default_value=rough;return m,b,m.node_tree.nodes,m.node_tree.links
def tex(N,L,co,kind,scale,detail=6,**k):
    t=N.new('ShaderNodeTex'+kind);t.inputs['Scale'].default_value=scale
    if kind=='Noise':t.inputs['Detail'].default_value=detail
    for q,v in k.items():t.inputs[q].default_value=v
    L.new(co,t.inputs['Vector']);return t
def bump(N,L,b,src,strength,dist,prev=None):
    p=N.new('ShaderNodeBump');p.inputs['Strength'].default_value=strength;p.inputs['Distance'].default_value=dist;L.new(src,p.inputs['Height'])
    if prev:L.new(prev.outputs[0],p.inputs['Normal'])
    L.new(p.outputs[0],b.inputs['Normal']);return p
def ramp(N,L,src,stops):
    r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements
    while len(e)<len(stops):e.new(.5)
    for q,(pos,c) in zip(e,stops):q.position=pos;q.color=(*c,1)
    L.new(src,r.inputs[0]);return r
def carton(name,base,wave=True):
    m,b,N,L=mat(name,base,.82);tc=N.new('ShaderNodeTexCoord').outputs['Object']
    st=N.new('ShaderNodeMapping');st.inputs['Scale'].default_value=(1,9,1);L.new(tc,st.inputs[0])
    f=tex(N,L,st.outputs[0],'Noise',38,8,Roughness=.7);g=tex(N,L,tc,'Noise',210,3);c=tuple(x*.74 for x in base);l=tuple(min(1,x*1.16) for x in base)
    r=ramp(N,L,f.outputs[0],[(.30,c),(.52,base),(.74,l)]);sp=ramp(N,L,g.outputs[0],[(.24,(.35,.22,.12)),(.33,(1,1,1))]);mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=.55;L.new(r.outputs[0],mx.inputs[6]);L.new(sp.outputs[0],mx.inputs[7]);L.new(mx.outputs[2],b.inputs['Base Color'])
    pr=bump(N,L,b,f.outputs[0],.25,.004)
    if wave:
        mp=N.new('ShaderNodeMapping');L.new(tc,mp.inputs[0]);v=tex(N,L,mp.outputs[0],'Wave',13,Distortion=.25);bump(N,L,b,v.outputs[1],.22,.006,pr)
    return m
def papel(name,color,trans=.25,rough=.6,fine=60):
    m,b,N,L=mat(name,color,rough);tc=N.new('ShaderNodeTexCoord').outputs['Object'];v=tex(N,L,tc,'Voronoi',5.5);v.feature='DISTANCE_TO_EDGE';n=tex(N,L,tc,'Noise',9,9,Distortion=1.2);p=bump(N,L,b,v.outputs[0],.35,.03);p=bump(N,L,b,n.outputs[0],.5,.03,p);bump(N,L,b,tex(N,L,tc,'Noise',fine,4).outputs[0],.12,.003,p)
    b.inputs['Transmission Weight'].default_value=0;b.inputs['Subsurface Weight'].default_value=trans;b.inputs['Subsurface Scale'].default_value=.05;return m
SEDA,sb,sN,sL=mat('seda',(.93,.88,.79),.55);sT=sN.new('ShaderNodeBsdfTranslucent');sT.inputs[0].default_value=(.95,.84,.68,1);sM=sN.new('ShaderNodeMixShader');sM.inputs[0].default_value=.34;sL.new(sb.outputs[0],sM.inputs[1]);sL.new(sT.outputs[0],sM.inputs[2]);sL.new(sM.outputs[0],sN['Material Output'].inputs[0]);bump(sN,sL,sb,tex(sN,sL,sN.new('ShaderNodeTexCoord').outputs['Object'],'Noise',26,6).outputs[0],.18,.006);PARAF=papel('parafinado',(.80,.70,.55),.2,.42);BLANCO=papel('blanco',(.88,.85,.79),.2,.5)
def simple(name,c,r,**k):
    m,b,N,L=mat(name,c,r)
    for q,v in k.items():b.inputs[q.replace('_',' ')].default_value=v
    return m
CORDEL,cb,cN,cL=mat('cordel',(.60,.43,.25),.95);ct=cN.new('ShaderNodeTexCoord').outputs['UV'];cm=cN.new('ShaderNodeMapping');cm.inputs['Scale'].default_value=(70,3,1);cm.inputs['Rotation'].default_value=(0,0,.5);cL.new(ct,cm.inputs[0]);cw=tex(cN,cL,cm.outputs[0],'Wave',1.6);bump(cN,cL,cb,cw.outputs[1],.9,.012)
HAYA,hb,hN,hL=mat('haya',(.70,.51,.31),.6);ht=hN.new('ShaderNodeTexCoord').outputs['Object'];hm=hN.new('ShaderNodeMapping');hm.inputs['Scale'].default_value=(1,14,14);hL.new(ht,hm.inputs[0]);hL.new(ramp(hN,hL,tex(hN,hL,hm.outputs[0],'Noise',2.4,6).outputs[0],[(.3,(.55,.37,.2)),(.7,(.80,.62,.41))]).outputs[0],hb.inputs['Base Color'])
ETIQ,eb,eN,eL=mat('etiqueta',(.93,.90,.84),.62);et0=eN.new('ShaderNodeTexCoord').outputs['Object'];bump(eN,eL,eb,tex(eN,eL,et0,'Noise',90,5).outputs[0],.10,.004)
# cartón neutro: blanco con su fibra; el color de marca se multiplica después
OUTM,INM,CANTO=carton('fuera',(.80,.80,.80)),carton('dentro',(.80,.80,.80)),carton('canto',(.62,.62,.62));ZONA=OUTM.copy();ZONA.name='zona';ZONAI=INM.copy();ZONAI.name='zonaI';KRAFT,DENTRO=OUTM,INM
TH=.05
def slab(name,poly,th=TH,parent=None,loc=(0,0,0),rot=(0,0,0),out=OUTM,inn=INM,bend=.012,pliegue=False):
    """poly en el plano XY; cara de abajo = fuera, cara de arriba = dentro"""
    bm=bmesh.new();v=[bm.verts.new((x,y,0)) for x,y in poly];f=bm.faces.new(v);bm.normal_update()
    if f.normal.z<0:f.normal_flip()
    r=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,verts=[q for q in r['geom'] if isinstance(q,bmesh.types.BMVert)],vec=(0,0,th));bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me=bpy.data.meshes.new(name)
    for q in bm.faces:q.material_index=0 if q.normal.z<-.5 else 1 if q.normal.z>.5 else 0 if pliegue and abs(q.normal.x)>.9 else 2
    bm.to_mesh(me);bm.free();o=link(bpy.data.objects.new(name,me))
    for q in (out,inn,CANTO):me.materials.append(q)
    be=o.modifiers.new('b','BEVEL');be.width=bend;be.segments=3;be.limit_method='ANGLE';o.location=loc;o.rotation_euler=rot;o.parent=parent;return o
def pivot(loc,parent=None):o=link(bpy.data.objects.new('p',None));o.location=loc;o.parent=parent;return o
W,D,Hh=3.4,2.5,1.02

rect=lambda w,h:[(-w/2,0),(w/2,0),(w/2,h),(-w/2,h)];P=math.pi/2;cl=lambda x:max(0,min(1,x));ez=lambda t:t*t*(3-2*t)
caja=pivot((0,0,0));piezas=[];zonas={};hojas=[];fuera=[]
def q4(o,cx,cy,w,h,z,ux=(1,0,0),uy=(0,1,0)):
    """zona imprimible: esquinas arriba-izq, arriba-der, abajo-der, abajo-izq, en el espacio del objeto o"""
    c,X,Y=Vector((cx,cy,z)),Vector(ux)*w/2,Vector(uy)*h/2;return o,[c-X+Y,c+X+Y,c+X-Y,c-X-Y]
def suave(o,ang=40):
    for f in o.data.polygons:f.use_smooth=True
    return o
def malla(name,verts,faces,m,parent=None,loc=(0,0,0)):
    me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();o=link(bpy.data.objects.new(name,me));o.data.materials.append(m);o.parent=parent;o.location=loc;return suave(o)
def torno(name,prof,m,parent=None,loc=(0,0,0),n=72,f=None):
    v=[];F=[]
    for i in range(n):
        an=i/n*math.tau
        for r,z in prof:p=Vector((r*math.cos(an),r*math.sin(an),z));v.append(f(p) if f else p)
    k=len(prof)
    for i in range(n):
        for j in range(k-1):F.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1))
    return malla(name,v,F,m,parent,loc)
def cae(o,l=None):piezas.append((o,len(piezas)));return o
# ── comida y papeles ──
PAN,pb,pN,pL=mat('pan',(.62,.30,.09),.42);pt=pN.new('ShaderNodeTexCoord').outputs['Object'];pr=ramp(pN,pL,tex(pN,pL,pt,'Noise',2.2,7).outputs[0],[(.32,(.42,.155,.035)),(.5,(.66,.31,.09)),(.72,(.82,.50,.20))]);pL.new(pr.outputs[0],pb.inputs['Base Color']);bump(pN,pL,pb,tex(pN,pL,pt,'Noise',26,6).outputs[0],.16,.01);pb.inputs['Subsurface Weight'].default_value=.18;pb.inputs['Subsurface Scale'].default_value=.06;pb.inputs['Coat Weight'].default_value=.35;pb.inputs['Coat Roughness'].default_value=.3
def comida(name,stops,scale=6,rough=.35,sss=.25,coat=.5,bs=20,bd=.012,bf=.35):
    m,b,N,L=mat(name,stops[0][1],rough);tc=N.new('ShaderNodeTexCoord').outputs['Object'];L.new(ramp(N,L,tex(N,L,tc,'Noise',scale,6).outputs[0],stops).outputs[0],b.inputs['Base Color']);bump(N,L,b,tex(N,L,tc,'Noise',bs,6).outputs[0],bf,bd);b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Scale'].default_value=.04;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.18;return m
FRITO=comida('frito',[(.3,(.74,.40,.08)),(.55,(.90,.62,.19)),(.75,(.93,.70,.30))],5,.5,.3,.25,40,.006)
CARNE=comida('carne',[(.3,(.055,.022,.012)),(.6,(.16,.065,.03)),(.8,(.25,.11,.05))],14,.5,.1,.35,18,.05,.8)
QUESO=comida('queso',[(.3,(.93,.50,.07)),(.7,(.97,.62,.14))],3,.35,.4,.4,30,.003,.1)
HOJA=comida('hoja',[(.3,(.09,.24,.025)),(.55,(.22,.44,.06)),(.75,(.48,.62,.18))],4,.4,.3,.3,16,.02)
ARROZ=comida('arroz',[(.3,(.80,.78,.72)),(.7,(.92,.90,.85))],9,.45,.5,.2,42,.03,.7)
NORI=comida('nori',[(.3,(.008,.014,.008)),(.7,(.025,.038,.02))],30,.5,0,.15,60,.01,.5)
SALMON=comida('salmon',[(.38,(.90,.22,.06)),(.5,(.95,.33,.12)),(.58,(.98,.62,.42))],3.2,.3,.45,.6,24,.004,.2)
AGUACATE=comida('aguacate',[(.3,(.45,.55,.11)),(.7,(.70,.72,.26))],3,.4,.4,.3,20,.004,.2)
CURRY=comida('curry',[(.3,(.42,.085,.006)),(.5,(.70,.21,.02)),(.72,(.85,.38,.06))],3.2,.22,.15,.9,7,.07,.7)
DAL=comida('dal',[(.3,(.60,.33,.02)),(.6,(.80,.53,.06)),(.8,(.88,.66,.16))],7,.28,.15,.8,16,.06,.8)
SAAG=comida('saag',[(.3,(.028,.065,.008)),(.6,(.07,.14,.02)),(.8,(.16,.24,.05))],8,.28,.1,.8,12,.07,.9)
NATA=comida('nata',[(.3,(.93,.88,.78)),(.7,(.97,.94,.88))],2,.35,.6,.35,8,.004,.1)
FIDEO=comida('fideo',[(.35,(.60,.30,.055)),(.6,(.80,.50,.14)),(.8,(.88,.64,.27))],2,.28,.35,.8,40,.002,.1)
ROJO=comida('rojo',[(.3,(.55,.03,.012)),(.7,(.78,.08,.025))],3,.22,.25,.8,20,.003,.1)
CHOCO=comida('choco',[(.3,(.045,.016,.007)),(.7,(.10,.038,.016))],3,.3,.05,.5,14,.004,.2)
NEGRO=simple('negro',(.018,.018,.02),.32);METAL=simple('metal',(.72,.72,.74),.28,Metallic=1);SESAMO=simple('sesamo',(.86,.72,.48),.5)
def cu(name,w,d,h,m,parent,loc,rz=0,r=.03,mueve=.0,sd=0):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,verts=bm.verts,vec=(w,d,h));bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(r,min(w,d,h)*.45),segments=3,affect='EDGES')
    if mueve:
        bmesh.ops.triangulate(bm,faces=bm.faces);bmesh.ops.subdivide_edges(bm,edges=bm.edges,cuts=3,use_grid_fill=True)
        for v in bm.verts:v.co+=v.co.normalized()*noise.noise(v.co*5+Vector((sd,sd,0)))*mueve
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=link(bpy.data.objects.new(name,me));me.materials.append(m);o.parent=parent;o.location=loc;o.rotation_euler=(0,0,rz) if not isinstance(rz,tuple) else rz;return suave(o)
def patatas(parent,cx,cy,w,d,z,n,sd=3,alto=.5):
    R=random.Random(sd)
    for i in range(n):o=cu('pt',.085,.085,R.uniform(.55,.95),FRITO,parent,(cx+R.uniform(-w,w)/2,cy+R.uniform(-d,d)/2,z+R.uniform(0,alto)),(R.uniform(-.55,.55),R.uniform(-.5,.5),R.uniform(0,3)),.012,.012,i)
def hamburguesa(parent,loc,r=.78):
    """la hamburguesa aprobada (tools/hamburguesa.blender.py … blend), si HAMBURGUESA dice dónde está; si no, una sencilla"""
    if os.environ.get('HAMBURGUESA'):
        with bpy.data.libraries.load(os.environ['HAMBURGUESA'],link=False) as (de,a_):a_.objects=list(de.objects)
        k=r/6.5;g=pivot(loc,parent);e=pivot((0,0,0),g);e.scale=(k,)*3;e.rotation_euler=(0,0,.35);ms=set();nuevos=[o for o in a_.objects if o]
        for o in nuevos:
            link(o)
            if o.parent not in nuevos:o.parent=e
            ms|=set(o.data.materials) if o.data else set()
        for m_ in ms:  # lo que se mide en centímetros encoge con ella
            for x in m_.node_tree.nodes if m_ else ():
                if x.type=='BUMP':x.inputs['Distance'].default_value*=k
                if x.type=='BSDF_PRINCIPLED':x.inputs['Subsurface Scale'].default_value*=k
        return g
    g=pivot(loc,parent);nz=lambda k,sc:(lambda p:p+Vector((p.x,p.y,0)).normalized()*noise.noise(p*sc+Vector((k,0,0)))*.05*(1 if p.xy.length>.2 else 0))
    torno('base',[(0,0),(r*.86,0),(r*.98,.05),(r,.13),(r*.95,.2),(0,.2)],PAN,g);torno('lechuga',[(0,.22),(r*.8,.22),(r*1.02,.25),(r*1.14,.20)],HOJA,g,n=160,f=lambda p:p+Vector((0,0,noise.noise(p*4.5)*.12*(p.xy.length>r*.85))))
    torno('carne',[(0,.24),(r*.98,.24),(r*1.05,.31),(r*1.04,.42),(r*.95,.47),(0,.47)],CARNE,g,n=120,f=nz(3,5));v=r*1.42;cu('queso',v,v,.035,QUESO,g,(0,0,.485),.5,.012)
    torno('tomate',[(0,.51),(r*.86,.51),(r*.88,.54),(r*.86,.57),(0,.57)],ROJO,g);cp=[(r*math.cos(t),.60+.60*r/.78*math.sin(t)) for t in [i/16*P for i in range(17)]];torno('tapa',[(0,.59),(r*.94,.59),(r*1.0,.64)]+[(x*1.02,z+.05) for x,z in cp[1:-1]]+[(0,cp[-1][1]+.05)],PAN,g,n=96)
    R=random.Random(5)
    for i in range(120):
        an,el=R.uniform(0,math.tau),math.acos(R.uniform(.35,1));x,y,z=r*1.02*math.sin(el)*math.cos(an),r*1.02*math.sin(el)*math.sin(an),.65+.60*r/.78*math.cos(el);bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=.03,location=(0,0,0));o=bpy.context.object;o.scale=(.62,1.15,.45);o.data.materials.append(SESAMO);o.parent=g;o.location=(x,y,z);o.rotation_euler=Vector((x,y,(z-.65)*1.6)).to_track_quat('Z','Y').to_euler();o.rotation_euler.rotate_axis('Z',R.uniform(0,3));suave(o)
    return g
def tarrina(parent,loc,r,h,m,sd=0,adorno=None):
    """cuenco de cartón con salsa brillante"""
    g=pivot(loc,parent);torno('cuenco',[(0,0),(r*.80,0),(r*.82,.02),(r,h),(r*1.05,h+.02),(r*1.03,h+.045),(r*.96,h),(r*.93,h-.06)],INM,g);n=60;V,F=[(0,0,h-.07)],[]
    for j in range(1,18):
        for i in range(n):x,y=[r*.955*j/17*c for c in (math.cos(i/n*math.tau),math.sin(i/n*math.tau))];V.append((x,y,h-.075+.07*noise.fractal(Vector((x*3+sd,y*3,sd)),1,2,4)*(1-(j/17)**6)))
    F=[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+(j-1)*n+i,1+j*n+i,1+j*n+(i+1)%n,1+(j-1)*n+(i+1)%n) for j in range(1,17) for i in range(n)];malla('salsa',V,F,m,g)
    if adorno:adorno(g,h)
    return g
def rizo(g,h):tube([(r*math.cos(t),r*math.sin(t),h-.02) for t,r in [(i*.42,.05+i*.0135) for i in range(26)]],.022,NATA).parent=g
def hojitas(g,h,n=9,r=.33,sd=2):
    R=random.Random(sd)
    for i in range(n):
        an,q=R.uniform(0,math.tau),R.uniform(0,r);o=malla('h',[(-.075,0,.0),(0,-.04,.02),(.085,0,.01),(0,.04,.02),(0,0,.035)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],HOJA,g,(q*math.cos(an),q*math.sin(an),h-.01));o.rotation_euler=(R.uniform(-.3,.3),R.uniform(-.3,.3),R.uniform(0,6))
def maki(parent,loc,m,r=.27,h=.36):
    g=pivot(loc,parent);torno('alga',[(r*.985,.0),(r,.01),(r,h-.01),(r*.985,h)],NORI,g);torno('arroz',[(0,h-.004),(r*.45,h),(r*.96,h-.004)],ARROZ,g,n=90,f=lambda p:p+Vector((0,0,noise.noise(p*24)*.022)));cu('relleno',.17,.15,.05,m,g,(0,0,h+.0),.4,.03,.01);cu('relleno2',.07,.13,.05,AGUACATE,g,(.12,.02,h-.005),.2,.02);return g
def nigiri(parent,loc,rz):
    g=pivot(loc,parent);g.rotation_euler=(0,0,rz);cu('ar',.36,.74,.22,ARROZ,g,(0,0,.12),0,.1,.03,3)
    V=[(x/8*.44-.22,y/18*.84-.42,0) for y in range(19) for x in range(9)];V=[(x,y,.27-.55*max(0,abs(y)-.27)**1.4-1.4*max(0,abs(x)-.13)**1.5) for x,y,_ in V];F=[(y*9+x,y*9+x+1,y*9+x+10,y*9+x+9) for y in range(18) for x in range(8)];o=malla('pez',V,F,SALMON,g);k=o.modifiers.new('s','SOLIDIFY');k.thickness=.07;k.offset=1;b=o.modifiers.new('b','SUBSURF');b.levels=b.render_levels=1;return g
def macaron(parent,loc,m,r=.27,rot=(0,0,0)):
    g=pivot(loc,parent);g.rotation_euler=rot;c=[(0,.0),(r*.93,.0),(r,.02),(r*.985,.045),(r*1.0,.06),(r*.97,.11),(r*.80,.165),(r*.45,.195),(0,.2)];rg=lambda p:p+Vector((p.x,p.y,0))*noise.noise(p*30)*(.10 if p.z<.05 else .006);torno('m1',[(x,z+.075) for x,z in c],m,g,f=lambda p:p+Vector((p.x,p.y,0))*noise.noise(p*30)*(.09 if p.z<.12 else .004));torno('m2',[(x,-z) for x,z in c],m,g,f=rg);torno('cr',[(0,0),(r*.88,0),(r*.92,.037),(r*.88,.075),(0,.075)],NATA,g);return g
def cupcake(parent,loc,m,ad):
    g=pivot(loc,parent);torno('papel',[(0,0),(.27,0),(.36,.36)],BLANCO,g,n=96,f=lambda p:p*1 if p.xy.length<.05 else Vector((p.x*(1+.045*math.copysign(1,math.sin(math.atan2(p.y,p.x)*24))),p.y*(1+.045*math.copysign(1,math.sin(math.atan2(p.y,p.x)*24))),p.z)));torno('masa',[(0,.36),(.35,.35)],PAN,g);ps=[(rr*math.cos(t),rr*math.sin(t),.40+t*.0165) for t,rr in [(i*.35,.285*(1-i/62)**.9) for i in range(60)]];o=tube(ps,.105,m);o.parent=g;ad(g,.40+59*.35*.0165+.05);return g
def pizza(parent,loc,r):
    m,b,N,L=mat('pizza',(1,1,1),.38);im=N.new('ShaderNodeTexImage');im.image=bpy.data.images.load(PIZZA);uv=N.new('ShaderNodeUVMap');L.new(uv.outputs[0],im.inputs[0]);L.new(im.outputs[0],b.inputs['Base Color']);bw=N.new('ShaderNodeRGBToBW');L.new(im.outputs[0],bw.inputs[0]);bump(N,L,b,bw.outputs[0],.4,.02);b.inputs['Coat Weight'].default_value=.25;b.inputs['Coat Roughness'].default_value=.25
    n,k=140,60;V=[];F=[];prof=lambda q:.05+.012*math.sin(q*9)+(.115*math.sin(cl((q-.80)/.20)*math.pi*.92) if q>.8 else 0)
    for j in range(k+1):
        for i in range(n):
            an=i/n*math.tau;q=j/k;x,y=q*math.cos(an),q*math.sin(an);V.append((x*r,y*r,prof(q)*(1+.5*noise.noise(Vector((x*5,y*5,0))))+.012*noise.noise(Vector((x*9,y*9,2)))))
    F=[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(k) for i in range(n)];o=malla('pizza',V,F,m,parent,loc);u=o.data.uv_layers.new()
    for l in o.data.loops:x,y,_=o.data.vertices[l.vertex_index].co;u.data[l.index].uv=(.4935+x/r*.394,.5045+y/r*.394*1.0)
    o.rotation_euler=(0,0,.25);return o
def seda(sx,sy,seed,alto,giro):
    """hoja fina arrugada: pliegues planos (Voronoi) en tres tamaños; sube por las paredes y asoma. La forma «cerrada» queda por debajo de la tapa"""
    n=230;bm=bmesh.new();g=[];iw,idp=W/2-.075,D/2-.075;low=[];cg,sg=math.cos(giro),math.sin(giro)
    vo=lambda q:noise.voronoi(q)[0]
    for j in range(n+1):
        row=[]
        for i in range(n+1):
            u,v=(i/n*2-1)*sx,(j/n*2-1)*sy;X,Y=u*cg-v*sg,u*sg+v*cg;ox,oy=max(abs(X)-iw,0),max(abs(Y)-idp,0);wall=max(ox,oy);x=max(-iw,min(iw,X));y=max(-idp,min(idp,Y))
            q=Vector((X,Y,seed));d1,d2,d3=vo(q*1.5),vo(q*3.6+Vector((9,2,0))),vo(q*8.5);a=(d1[1]-d1[0])*.10+(d2[1]-d2[0])*.055+(d3[1]-d3[0])*.022
            z=alto+wall*.97;inn=.018+a*.62
            if wall<=0:z+=a*1.25*min(1,min(iw-abs(X),idp-abs(Y))*4+.25)
            lip=max(0,z-Hh+.02)
            if ox>=oy and ox>0:x=math.copysign(iw-inn*min(1,wall*4+.2)+lip*.75,X)
            if oy>ox:y=math.copysign(idp-inn*min(1,wall*4+.2)+lip*.75,Y)
            if wall>0:z+=(a-.05)*.5*min(1,wall*2)
            row.append(bm.verts.new((x,y,z)));zz=min(z,Hh-.10-.05*a);low.append((x if lip<=0 else math.copysign(min(abs(x),iw-.03-lip*.9),x),y if lip<=0 else math.copysign(min(abs(y),idp-.03-lip*.9),y),zz))
        g.append(row)
    for j in range(n):
        for i in range(n):
            # la hoja va cortada en las esquinas: si no, sobran capas que se apilan ahí y asoman como una espina negra
            u,v=((i+.5)/n*2-1)*sx,((j+.5)/n*2-1)*sy
            if min(abs(u*cg-v*sg)-iw,abs(u*sg+v*cg)-idp)>.012:continue
            f=bm.faces.new((g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i]));f.smooth=False
    me=bpy.data.meshes.new('seda');bm.to_mesh(me);bm.free();o=link(bpy.data.objects.new('seda',me));me.materials.append(SEDA);o.shape_key_add(name='abierta');k=o.shape_key_add(name='cerrada')
    for i,c in enumerate(low):k.data[i].co=c
    for f in me.polygons:f.use_smooth=True
    o.parent=caja;return o
def tube(pts,r,m,cyc=False):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=4;sp=c.splines.new('NURBS');sp.points.add(len(pts)-1)
    for i,q in enumerate(pts):sp.points[i].co=(*q,1)
    sp.use_cyclic_u=cyc;sp.use_endpoint_u=not cyc;sp.order_u=3;c.resolution_u=8;o=link(bpy.data.objects.new('t',c));c.materials.append(m);return o
def paquete(w,d,h,m,loc,rz):
    root=pivot(loc,caja);root.rotation_euler=(0,0,rz);bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,verts=bm.verts,vec=(w,d,h));bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(w,d,h)*.2,segments=4,affect='EDGES');bmesh.ops.triangulate(bm,faces=bm.faces);bmesh.ops.subdivide_edges(bm,edges=bm.edges,cuts=7,use_grid_fill=True)
    sd=random.random()*50
    for v in bm.verts:
        q=v.co*2.1+Vector((sd,0,0));k=noise.ridged_multi_fractal(q,.9,2.2,5,1,2)*.028+noise.noise(q*3.4)*.018;pin=math.exp(-(v.co.x/.07)**2)+math.exp(-(v.co.y/.07)**2);v.co+=v.co.normalized()*(k-.035*min(1,pin))
    for f in bm.faces:f.smooth=True
    me=bpy.data.meshes.new('pq');bm.to_mesh(me);bm.free();o=link(bpy.data.objects.new('pq',me));me.materials.append(m);o.parent=root
    R=.017;up=h/2+.0;t=[]
    for ax in (0,1):
        L=(d if ax==0 else w)/2;ps=[]
        for i in range(64):
            an=i/64*math.tau;c,sn=math.cos(an),math.sin(an);n=5;k=(abs(c)**n+abs(sn)**n)**(-1/n);p,z=c*k*(L-.005),sn*k*(up-.0);ps.append((0,p,z) if ax==0 else (p,0,z))
        t.append(tube(ps,R,CORDEL,True))
    z=up+.02
    for sg in (-1,1):t.append(tube([(0,0,z),(sg*.10,.05,z+.05),(sg*.24,.13,z+.06),(sg*.30,.02,z+.03),(sg*.18,-.06,z+.04),(0,0,z+.01)],R*.95,CORDEL));t.append(tube([(0,0,z),(sg*.06,-.10,z+.03),(sg*.12,-.22,z+.005),(sg*.17,-.30,z-.0)],R*.95,CORDEL))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.034,location=(0,0,z+.012));k=bpy.context.object;k.data.materials.append(CORDEL);t.append(k)
    for q in t:q.parent=root
    return root
def tarro(r,h,loc):
    root=pivot(loc,caja);prof=[(0,0),(r*.80,0),(r*.83,.02),(r,h-.05),(r*1.045,h-.05),(r*1.05,h-.02),(r*1.04,h),(r*.985,h),(r*.975,h-.028),(0,h-.03)]
    bm=bmesh.new();vs=[bm.verts.new((x,0,z)) for x,z in prof];es=[bm.edges.new((vs[i],vs[i+1])) for i in range(len(vs)-1)];bmesh.ops.spin(bm,geom=vs+es,cent=(0,0,0),axis=(0,0,1),angle=math.tau,steps=128);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0005);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    for f in bm.faces:f.smooth=True
    me=bpy.data.meshes.new('tarro');bm.to_mesh(me);bm.free();o=link(bpy.data.objects.new('tarro',me));me.materials.append(TARRO);es=o.modifiers.new('e','EDGE_SPLIT');es.split_angle=math.radians(35);o.parent=root;return root
TARRO=carton('tarro',(.60,.42,.265),False)
def cubierto(loc,rz):
    """servilleta doblada con tenedor de madera"""
    root=pivot(loc,caja);root.rotation_euler=(.0,0,rz)
    for i in range(3):
        o=slab('serv',[(-.62,-.21),(.62,-.21),(.62,.21),(-.62,.21)],th=.016,parent=root,loc=(random.uniform(-.008,.008),random.uniform(-.006,.006),i*.02),out=BLANCO,inn=BLANCO,bend=.006);o.data.materials[2]=BLANCO
    pts=[(-.70,.035),(.12,.032),(.26,.075),(.34,.105),(.58,.10)]+[(.60,.085),(.40,.07),(.40,.045),(.61,.04),(.61,.015),(.40,.012)];pts=pts+[(x,-y) for x,y in reversed(pts)]
    o=slab('ten',pts,th=.026,parent=root,loc=(0,0,.064),out=HAYA,inn=HAYA,bend=.006);o.data.materials[2]=HAYA;return root
TARRO=carton('tarro',(.60,.42,.265),False)
# ── envases ──
def bisagra(W,D,Hh,LF=.58,frente=(1.9,.62),dentro=(2.5,1.5),ab=112,orejas=True,pie=.5):
    """caja con tapa articulada detrás; F en el frente, T encima, I dentro"""
    fz=[(-W/2+TH,-D/2+TH),(W/2-TH,-D/2+TH),(W/2-TH,D/2-TH),(-W/2+TH,D/2-TH)];slab('fondo',fz,parent=caja,loc=(0,0,.012),out=OUTM,inn=INM)
    fr=slab('delante',rect(W,Hh),parent=caja,loc=(0,-D/2,.012),rot=(P,0,math.pi),pliegue=True,out=ZONA,inn=INM);slab('detras',rect(W,Hh),parent=caja,loc=(0,D/2,.012),rot=(P,0,0),pliegue=True);slab('izq',rect(D-2*TH,Hh),parent=caja,loc=(-W/2,0,.012),rot=(P,0,P));slab('der',rect(D-2*TH,Hh),parent=caja,loc=(W/2,0,.012),rot=(P,0,-P))
    tapa=pivot((0,D/2-.01,Hh-.035),caja);LW,LD=W-.06,D-.035;slab('tapa',[(-LW/2,-LD),(LW/2,-LD),(LW/2,0),(-LW/2,0)],parent=tapa,out=ZONAI,inn=ZONA)
    sf=pivot((0,-LD+.05,.02),tapa);slab('solapa',[(-LW/2+.07,0),(LW/2-.07,0),(LW/2-.24,-LF),(-LW/2+.24,-LF)],parent=sf,out=INM,inn=OUTM);oreja=[]
    if orejas:
        for sg in (-1,1):e=pivot((sg*(LW/2-.045),0,.02),tapa);slab('oreja',[(0,-LD+.12),(0,-.10),(sg*.42,-.26),(sg*.42,-LD+.34)],parent=e,out=INM,inn=OUTM);oreja.append((e,sg))
    zonas['F']=q4(caja,0,-D/2-.004,frente[0],frente[1],.012+Hh*pie,uy=(0,0,1));zonas['T']=q4(tapa,0,-LD/2,dentro[0],dentro[1],TH+.002);zonas['I']=q4(tapa,0,-LD/2,dentro[0],dentro[1],-.002,uy=(0,-1,0))
    global cabe;cabe=lambda v:max(abs(v.x)-(W/2-TH),abs(v.y)-(D/2-TH),v.z-(Hh-.035))
    def mueve(a):
        tapa.rotation_euler=(-a*math.radians(ab),0,0);c=cl(1.35-a*1.35);sf.rotation_euler=(math.radians(26+86*ez(cl(c*1.6))-24*ez(cl(1-a*9))),0,0)
        for e,sg in oreja:e.rotation_euler=(0,sg*math.radians(24+68*ez(cl(c*1.5))),0)
        for o in hojas:o.data.shape_keys.key_blocks['cerrada'].value=ez(cl(1.5-a*1.5))
    return mueve
def concha(W,D,Hb,Hl,frente=(1.7,.52),dentro=(2.1,1.2),ab=108,mete=.12):
    """caja de tapa honda, la de las hamburguesas: la tapa también tiene paredes y deja sitio a lo que asoma de la base"""
    fz=[(-W/2+TH,-D/2+TH),(W/2-TH,-D/2+TH),(W/2-TH,D/2-TH),(-W/2+TH,D/2-TH)];slab('fondo',fz,parent=caja,loc=(0,0,.012),out=OUTM,inn=INM)
    slab('delante',rect(W,Hb),parent=caja,loc=(0,-D/2,.012),rot=(P,0,math.pi),pliegue=True,out=ZONA,inn=INM);slab('detras',rect(W,Hb),parent=caja,loc=(0,D/2,.012),rot=(P,0,0),pliegue=True);slab('izq',rect(D-2*TH,Hb),parent=caja,loc=(-W/2,0,.012),rot=(P,0,P));slab('der',rect(D-2*TH,Hb),parent=caja,loc=(W/2,0,.012),rot=(P,0,-P))
    tapa=pivot((0,D/2,Hb+.012),caja);w,d=W/2+.012,D+.012;V=[(-w,-d,0),(w,-d,0),(w,.012,0),(-w,.012,0),(-w+mete,-d+mete,Hl),(w-mete,-d+mete,Hl),(w-mete,.012-mete,Hl),(-w+mete,.012-mete,Hl)]
    for i,j,k,l,m,n in ((0,1,5,4,OUTM,INM),(1,2,6,5,OUTM,INM),(2,3,7,6,OUTM,INM),(3,0,4,7,OUTM,INM),(4,5,6,7,ZONAI,ZONA)):
        q=[Vector(V[t]) for t in (i,j,k,l)];me=bpy.data.meshes.new('t');me.from_pydata(q,[],[(0,1,2,3)]);o=link(bpy.data.objects.new('t',me));[me.materials.append(x) for x in ((ZONA if m==ZONAI else m),(ZONAI if m==ZONAI else n),CANTO)];z=o.modifiers.new('s','SOLIDIFY');z.thickness=TH;z.offset=-1;z.material_offset=1;z.material_offset_rim=2;b=o.modifiers.new('b','BEVEL');b.width=.008;b.segments=2;o.parent=tapa
    sf=pivot((0,-d+.05,.02),tapa);slab('lengua',[(-.42,0),(.42,0),(.34,-.26),(-.34,-.26)],parent=sf,out=INM,inn=OUTM);y=-d/2+.006
    zonas['F']=q4(caja,0,-D/2-.004,frente[0],frente[1],.012+Hb*.5,uy=(0,0,1));zonas['T']=q4(tapa,0,y,dentro[0],dentro[1],Hl+.003);zonas['I']=q4(tapa,0,y,dentro[0],dentro[1],Hl-TH-.003,uy=(0,-1,0))
    global cabe;cabe=lambda v:max(abs(v.x)-(W/2-TH-(mete*cl((v.z-Hb)/Hl))),abs(v.y)-(D/2-TH-(mete*cl((v.z-Hb)/Hl))),v.z-(Hb+Hl-TH))
    def mueve(a):
        tapa.rotation_euler=(-a*math.radians(ab),0,0);sf.rotation_euler=(math.radians(40+48*ez(cl((1.2-a*1.2)*1.6))),0,0)
        for o in hojas:o.data.shape_keys.key_blocks['cerrada'].value=ez(cl(1.5-a*1.5))
    return mueve
def fundas(W_,D_,H_,z1=.24,z2=.33):
    global W,D,Hh;W,D,Hh=W_,D_,H_;hojas.extend([seda(W/2+.72,D/2+.77,3.1,z1,.05),seda(W/2+.60,D/2+.71,8.4,z2,-.13)])
def papelplano(W,D,z,m):
    n=60;V=[(x/n*(W)-W/2,y/n*(D)-D/2,z+.02+.03*noise.fractal(Vector((x/n*6,y/n*6,3)),1,2,4)) for y in range(n+1) for x in range(n+1)];F=[(y*(n+1)+x,y*(n+1)+x+1,(y+1)*(n+1)+x+1,(y+1)*(n+1)+x) for y in range(n) for x in range(n)];o=malla('papel',V,F,m,caja);o['plano']=1;fuera.append(o);return o
escala,mira,dz,cabe=1,(0,.42,.98),0,None
if TIPO=='restaurante':
    mueve=bisagra(3.4,2.5,1.02);fundas(3.4,2.5,1.02);B=.40
    cae(paquete(1.46,1.02,.50,PARAF,(-.78,-.48,B+.25),.05));cae(tarro(.50,.54,(.92,.46,B)));cae(paquete(1.06,.80,.44,BLANCO,(.88,-.62,B+.22),-.10));cae(cubierto((-.74,.62,B+.13),.12))
elif TIPO=='pizza':
    mueve=bisagra(3.3,3.15,.36,LF=.30,frente=(2.6,.25),dentro=(2.5,2.0),ab=108);mira=(0,.55,.9);escala=.98;papelplano(3.05,2.9,.06,SEDA);cae(pizza(caja,(0,0,.10),1.42));t=pivot((1.15,-1.12,.12),caja);torno('v',[(0,0),(.19,0),(.24,.17),(.255,.18),(.22,.17),(.2,.13),(0,.13)],BLANCO,t);torno('s',[(0,.14),(.215,.135)],ROJO,t);cae(t)
elif TIPO=='hamburguesa':
    mueve=concha(3.1,2.15,.80,.68);fundas(3.1,2.15,.80,.10,.14);escala=1.1;mira=(0,.36,.86)
    cae(hamburguesa(caja,(-.66,-.02,.20),.74));g=pivot((.82,.15,.16),caja);slab('fr',[(-.50,0),(.50,0),(.60,.62),(.3,.56),(0,.53),(-.3,.56),(-.60,.62)],parent=g,loc=(0,-.32,0),rot=(P+.12,0,0),th=.03,out=INM,inn=INM);patatas(g,0,.12,.98,.62,.16,46,alto=.42);cae(g);t=pivot((.95,-.72,.22),caja);torno('v',[(0,0),(.20,0),(.25,.2),(.265,.21),(.23,.2),(.21,.15),(0,.15)],INM,t);torno('s',[(0,.165),(.225,.155)],ROJO,t);cae(t)
elif TIPO=='sushi':
    mueve=bisagra(3.6,2.2,.50,LF=.40,frente=(2.3,.36),dentro=(2.6,1.4),ab=110);mira=(0,.4,.86);escala=.98
    for i in range(8):
        if i in(0,3,6):g=pivot((0,0,0),caja);cae(g)
        maki(g,(-1.36+(i%4)*.60,.72-(i//4)*.56,.075),SALMON if (i+i//4)%2 else AGUACATE)
    g=pivot((0,0,0),caja);[nigiri(g,(-1.30+i*.52,-.56,.065),.0+(i%2)*.05) for i in range(5)];cae(g);g=pivot((0,0,0),caja);V=[(1.25+.26*math.cos(i*.9)*(1-i/26),.62+.2*math.sin(i*.9)*(1-i/30),.10+i*.010) for i in range(26)]
    for k in range(7):o=malla('gari',[(1.2+.25*math.cos(k)+(x/6-.5)*.5,.60+.18*math.sin(k*2)+(y/6-.5)*.42,.12+.04*k+.09*math.sin(x*1.1+k)*math.cos(y*.9)) for y in range(7) for x in range(7)],[(y*7+x,y*7+x+1,y*7+x+8,y*7+x+7) for y in range(6) for x in range(6)],GARI:=globals().get('GARI') or comida('gari',[(.3,(.93,.60,.50)),(.7,(.97,.78,.66))],3,.3,.5,.6),g)
    bm=torno('wasabi',[(0,0),(.17,0),(.19,.07),(.12,.17),(0,.2)],HOJA,g,(1.40,-.02,.07),f=lambda p:p*(1+.25*noise.noise(p*9)));cae(g);t=pivot((1.38,-.66,.07),caja);torno('v',[(0,0),(.24,0),(.29,.17),(.305,.18),(.27,.17),(.25,.12),(0,.12)],INM,t);torno('s',[(0,.13),(.265,.125)],simple('soja',(.018,.005,.002),.05),t);cae(t)
elif TIPO=='india':
    mueve=bisagra(3.4,2.7,.84,frente=(2.0,.56),dentro=(2.5,1.6));fundas(3.4,2.7,.84,.07,.10);mira=(0,.45,.95);escala=.98
    cae(tarrina(caja,(-.98,.52,.15),.58,.44,CURRY,1,lambda g,h:(rizo(g,h),hojitas(g,h,6,.3,4))));cae(tarrina(caja,(.32,.60,.15),.55,.44,DAL,5,lambda g,h:hojitas(g,h,12,.36,7)));cae(tarrina(caja,(-.98,-.72,.15),.54,.42,SAAG,9,lambda g,h:[cu('pan',.17,.17,.15,NATA,g,(x,y,h-.02),x*3,.03,.01) for x,y in ((-.2,.1),(.12,.2),(.05,-.15),(.27,-.05),(-.12,-.27))]))
    g=pivot((.72,-.62,.15),caja);NAAN=comida('naan',[(.30,(.24,.09,.025)),(.40,(.72,.46,.19)),(.75,(.90,.72,.44))],3.4,.6,.2,.15,9,.05,.6)
    for k in range(3):n=torno('naan',[(0,.05),(.3,.05),(.55,.055),(.70,.05),(.74,.02),(.70,0),(0,0)],NAAN,g,(k*.05-.04,k*.07-.07,.06+k*.10),n=90,f=lambda p,k=k:Vector((p.x*1.12,p.y*.82,p.z+.10*noise.noise(p*3+Vector((k*7,0,0)))+.09*p.x*p.x)));n.rotation_euler=(.05*k,-.07,k*.35)
    cae(g);t=tarrina(caja,(1.33,.66,.15),.32,.34,NATA,3,lambda g,h:hojitas(g,h,5,.14,3));cae(t)
elif TIPO=='pasteleria':
    mueve=bisagra(3.1,2.5,1.16,LF=.50,frente=(1.9,.66),dentro=(2.3,1.5));fundas(3.1,2.5,1.16,.10,.14);mira=(0,.42,.98);col=[(.80,.30,.38),(.62,.72,.38),(.90,.74,.40),(.42,.26,.16),(.72,.56,.78)];M=[comida('mc%d'%i,[(.3,tuple(x*.93 for x in c)),(.7,c)],3,.62,.2,0,60,.003,.25) for i,c in enumerate(col)]
    fr=lambda g,h:suave(torno('f',[(0,-.12),(.07,-.10),(.12,-.02),(.115,.04),(.05,.085),(0,.075)],ROJO,g,(0,0,h)));cae(cupcake(caja,(-1.0,.50,.13),comida('rosa',[(.3,(.93,.58,.62)),(.7,(.97,.74,.76))],2,.45,.4,.2,30,.002,.1),fr));cae(cupcake(caja,(-.12,.55,.13),NATA,fr));cae(cupcake(caja,(.80,.50,.13),CHOCO,lambda g,h:cu('ch',.04,.26,.13,CARNE,g,(0,0,h),(.3,.2,.5),.01)))
    g=pivot((0,0,0),caja);[macaron(g,(-1.15+i*.37,-.66+(i%2)*.03,.76),M[i%5],.27,(.06,P-.32,.0)) for i in range(7)];slab('peldano',[(-1.42,-1.10),(1.42,-1.10),(1.42,-.28),(-1.42,-.28)],th=.03,parent=g,loc=(0,0,.47),out=INM,inn=INM);slab('frente',rect(2.84,.34),th=.03,parent=g,loc=(0,-.28,.14),rot=(P,0,0),out=INM,inn=INM);cae(g)   # en un peldaño de cartón, para que se vean
elif TIPO=='wok':
    escala=1.22;mira=(0,.25,1.05);b,t,H=(1.25,1.0),(1.75,1.45),1.75;V=[(sx*q[0]/2,sy*q[1]/2,z) for q,z in ((b,.0),(t,H)) for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))]
    def pared(i,j,m):
        A,B_,C_,D_=[Vector(V[k]) for k in (i,j,j+4,i+4)];me=bpy.data.meshes.new('p');me.from_pydata([A,B_,C_,D_],[],[(0,1,2,3)]);o=link(bpy.data.objects.new('p',me));[me.materials.append(x) for x in (m,INM,CANTO)];k=o.modifiers.new('s','SOLIDIFY');k.thickness=.035;k.offset=-1;k.material_offset=1;k.material_offset_rim=2;o.parent=caja;return o
    pared(0,1,ZONA);pared(1,2,OUTM);pared(2,3,OUTM);pared(3,0,OUTM);fo=malla('f',V[:4],[(3,2,1,0)],INM,caja,(0,0,.03));sol=[]
    for k,(loc,rz,wd,al,za) in enumerate((((-t[0]/2,0,H),-P,t[1],.78,0),((t[0]/2,0,H),P,t[1],.78,0),((0,t[1]/2,H),math.pi,t[0],1.28,1),((0,-t[1]/2,H),0,t[0],.80,0))):
        e=pivot(loc,caja);e.rotation_euler=(0,0,rz);h=pivot((0,0,0),e);c=.16 if k>1 else .10;slab('sol',[(-wd/2+.01,0),(wd/2-.01,0),(wd/2-c,al),(-wd/2+c,al)],th=.03,parent=h,out=ZONAI if za else INM,inn=ZONA if za else OUTM);sol.append((h,k))
        if za:zonas['T']=q4(h,0,al*.5,1.15,.95,-.002,ux=(-1,0,0),uy=(0,-1,0));zonas['I']=q4(h,0,al*.5,1.15,.95,.032,ux=(-1,0,0),uy=(0,1,0))
    zonas['F']=(caja,[Vector(V[4]).lerp(Vector(V[0]),v).lerp(Vector(V[5]).lerp(Vector(V[1]),v),u)+Vector((0,-.004,0)) for u,v in ((.14,.16),(.86,.16),(.86,.86),(.14,.86))])
    asa=pivot((0,0,H*.86),caja);tube([(-t[0]/2-.01,0,0),(-t[0]/2-.09,0,.05),(-t[0]/2-.02,0,.62),(-.45,0,1.12),(0,0,1.2),(.45,0,1.12),(t[0]/2+.02,0,.62),(t[0]/2+.09,0,.05),(t[0]/2+.01,0,0)],.018,METAL).parent=asa
    R=random.Random(11)
    for grupo in range(2):
        g=pivot((0,0,0),caja)
        if not grupo:torno('masa',[(0,H-.42),(.62,H-.50)],FIDEO,g,n=48)   # el fondo de fideos entra con ellos: vacío es vacío
        for i in range(62):
            an=R.uniform(0,math.tau);r0=R.uniform(.12,.50);cx,cy=R.uniform(-.22,.22),R.uniform(-.15,.15);z=H-.42+grupo*.16+R.uniform(0,.17);ps=[(cx+(r0+.07*math.sin(j*1.7+i))*math.cos(an+j*.42)*1.18,cy+(r0+.05*math.cos(j*1.3+i))*math.sin(an+j*.42)*.95,z+.09*math.sin(j*.9+i)+(.10-.22*r0)) for j in range(R.randint(7,13))];tube(ps,.034,FIDEO).parent=g
        cae(g)
    g=pivot((0,0,0),caja)
    for i in range(16):x,y=R.uniform(-.55,.55),R.uniform(-.42,.42);cu('zan',.055,.40,.05,comida('zanahoria',[(.3,(.85,.27,.02)),(.7,(.93,.42,.06))],3,.3,.3,.6) if i==0 else bpy.data.materials['zanahoria'],g,(x,y,H-.02+R.uniform(-.03,.08)),(R.uniform(-.4,.4),R.uniform(-.3,.3),R.uniform(0,3)),.02)
    for i in range(22):x,y=R.uniform(-.55,.55),R.uniform(-.42,.42);o=torno('ceb',[(.045,0),(.062,.0),(.062,.05),(.045,.05),(.045,0)],HOJA,g,(x,y,H+.02+R.uniform(0,.09)),n=20);o.rotation_euler=(R.uniform(-.9,.9),R.uniform(-.9,.9),0)
    for i in range(4):cu('pollo',.30,.24,.13,PAN,g,(R.uniform(-.42,.42),R.uniform(-.3,.3),H+.05),(R.uniform(-.3,.3),R.uniform(-.3,.3),R.uniform(0,3)),.06,.05,i)
    cae(g);g=pivot((1.55,-.75,.05),caja);[tube([(x,-.9,0),(x*1.5,1.1,.0)],.028,HAYA).__setattr__('parent',g) for x in (-.06,.06)];g.rotation_euler=(0,0,-.35);cae(g)
    def mueve(a):
        for h,k in sol:ord_={0:(.0,.45),1:(.1,.55),3:(.28,.72),2:(.45,1)}[k];q=ez(cl(((1-a)-ord_[0])/(ord_[1]-ord_[0])));h.rotation_euler=((P-(-.62 if k!=2 else -.30))+(-(P+.62)*q if k!=2 else -(P+.30)*q),0,0);h.location=(0,0,.012*k*q)
        asa.rotation_euler=(math.radians(-68)*a,0,0)
        for i,(o,k) in enumerate(piezas[:-1]):q=ez(cl((1-a)*3.2));o.location.z=home[i][0].z-.34*q+.12*q*H;o.scale=(1-.14*q,1-.14*q,1-.12*q)
else:# bolsa
    escala=.92;mira=(0,.1,1.35);BW,BD,BH=2.3,1.35,2.75;nz=54;lados=[]
    def panel(name,f,m,nu):
        V=[f(u/nu,v/nz,1) for v in range(nz+1) for u in range(nu+1)];F=[(v*(nu+1)+u,v*(nu+1)+u+1,(v+1)*(nu+1)+u+1,(v+1)*(nu+1)+u) for v in range(nz) for u in range(nu)];o=malla(name,V,F,m,caja);o.shape_key_add(name='abierta');k=o.shape_key_add(name='cerrada')
        for i in range(len(V)):u,v=(i%(nu+1))/nu,(i//(nu+1))/nz;k.data[i].co=f(u,v,0)
        o.data.materials.append(INM);o.data.materials.append(CANTO);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.014;q.offset=-1;q.material_offset=1;q.material_offset_rim=0;lados.append(o);return o
    arr=lambda x,y,z,k:.035*noise.noise(Vector((x*1.6+k,y*1.6,z*1.3)))*(.3+z/BH)+.012*noise.noise(Vector((x*6+k,y*6,z*5)))
    pinza=lambda v,a:1 if a else 1-ez(cl((v-.30)/.66))*.965
    yf=lambda v,a:BD/2*pinza(v,a)
    front=lambda sg,k:lambda u,v,a:Vector(((u-.5)*sg*BW,-sg*(yf(v,a)+arr((u-.5)*BW,0,v*BH,k)*(4*u*(1-u)+.1)*(1 if a else .12+.88*pinza(v,a))),v*BH))
    side=lambda sg,k:lambda u,v,a:Vector((sg*(BW/2-(1-abs(u-.5)*2)*(.10*ez(v) if a else min(.62,.62*ez(cl((v-.18)/.7))))),sg*(u-.5)*2*(yf(v,a) if a else max(.001,yf(v,a)-.032*(1-pinza(v,a)))),v*BH))
    panel('F',front(1,1),ZONA,40);panel('B',front(-1,7),OUTM,40);panel('I',side(-1,3),OUTM,16);panel('D',side(1,5),OUTM,16);slab('suelo',[(-BW/2+.06,-BD/2+.07),(BW/2-.06,-BD/2+.07),(BW/2-.06,BD/2-.07),(-BW/2+.06,BD/2-.07)],th=.02,parent=caja,loc=(0,0,.01))
    for f in ('F','B'):
        pass
    asas=[]
    for sg in (-1,1):o=tube([(-.42,0,-.30),(-.42,0,.10),(-.38,0,.42),(-.2,0,.60),(0,0,.63),(.2,0,.60),(.38,0,.42),(.42,0,.10),(.42,0,-.30)],.035,OUTM);o.parent=caja;asas.append((o,sg))
    zonas['F']=q4(caja,0,-BD/2-.03,1.7,1.7,1.28,uy=(0,0,1));g=pivot((0,0,0),caja);BAG=comida('baguete',[(.34,(.50,.22,.06)),(.52,(.74,.42,.15)),(.68,(.90,.72,.46))],3.2,.6,.2,.1,14,.03,.5)
    for i,(x,y,r,al) in enumerate(((-.62,.18,.17,3.45),(-.28,.30,.16,3.25))):o=torno('bg',[(0,0),(r*.5,.02),(r,.3)]+[(r*(1+.07*math.sin(z*7)),z) for z in [.3+q*.12 for q in range(1,int((al-.7)/.12))]]+[(r*.9,al-.22),(r*.5,al-.05),(0,al)],BAG,g,(x,y,.05));o.rotation_euler=(-.04,-.10+.05*i,0)
    cae(g);cae(paquete(.98,.72,.50,PARAF,(.50,-.12,2.38),.1));cae(paquete(.80,.60,.46,BLANCO,(-.35,-.30,2.30),-.12));g=pivot((.72,.36,2.3),caja);R=random.Random(4)
    for i in range(9):o=malla('ho',[((x/4-.5)*.34*math.sin((y+1)/9*3.0),(y/8)*.0+.05*math.sin(y+i),y/8*.85) for y in range(9) for x in range(5)],[(y*5+x,y*5+x+1,y*5+x+6,y*5+x+5) for y in range(8) for x in range(4)],HOJA,g,(R.uniform(-.2,.2),R.uniform(-.12,.12),-.05));o.rotation_euler=(R.uniform(-.35,.35),R.uniform(-.35,.35),R.uniform(0,3))
    cae(g)
    def mueve(a):
        for o in lados:o.data.shape_keys.key_blocks['cerrada'].value=1-a
        y=BD/2*(1-(1-a)*.965)
        for o,sg in asas:o.location=(0,sg*(y-.03),BH);o.rotation_euler=(-sg*(.10*a),0,0)
        for o,k in piezas:o.location.z=home[k][0].z-min(1,(1-a)*1.9)*(1.55 if k else 1.15)
        for o,k in piezas:o.scale=(1-(1-a)*.25,1-(1-a)*.45,1)
home=[(o.location.copy(),o.rotation_euler.copy()) for o,_ in piezas];caja.scale=(escala*.93,)*3
# ── cámara: siempre la misma, para que la mesa sirva a todos ──
c=bpy.data.cameras.new('c');c.lens=66;cam=link(bpy.data.objects.new('c',c));base=Vector((.02,.66,1.36));cam.location=base+Vector((1.62,-11.1,9.0));cam.rotation_euler=(base-cam.location).to_track_quat('-Z','Y').to_euler();s.camera=cam
caja.location=(0,.62-mira[1]*1.0-.15,0)
s.render.resolution_x=RW;s.render.resolution_y=round(RW*.75)
bpy.ops.mesh.primitive_plane_add(size=1,location=(-2.2,2.2,0));mesa=bpy.context.object;mesa.scale=(28,19,1);m,b,NN,LL=mat('mesa',(1,1,1),.42);im=NN.new('ShaderNodeTexImage');im.image=bpy.data.images.load(MESA);LL.new(im.outputs[0],b.inputs['Base Color']);bw=NN.new('ShaderNodeRGBToBW');LL.new(im.outputs[0],bw.inputs[0]);bump(NN,LL,b,bw.outputs[0],.12,.01);mesa.data.materials.append(m)
def pose(f):
    ab=1 if f<=LLENO else 1-(f-LLENO)/(N-1-LLENO)
    for i,o in enumerate(hojas):t=cl((f-i)/3);o.hide_render=t<=0;k=ez(t);o.scale=(.70+.30*k,.66+.34*k,.10+.90*k);o.location=(0,0,.05*(1-k));o.rotation_euler=(0,0,(1-k)*.10*(-1)**i)
    for o in fuera:o.hide_render=f<1;t=cl(f/4);o.location.z=(1-ez(t))*.9
    n=max(1,len(piezas));paso=(LLENO-5-6)/max(1,n-1)
    for (o,k),(l,r) in zip(piezas,home):
        t=cl((f-(4+k*paso))/6.5);g=1-(1-t)**2.2;o.location=l+Vector((0,0,(1-g)*2.6));o.rotation_euler=(r.x+(1-g)*.18*(-1)**k,r.y+(1-g)*.12,r.z+(1-g)*.4)
        for q in [o,*o.children_recursive]:q.hide_render=t<=0
    mueve(ab)
def box(f):
    pose(f);bpy.context.view_layer.update();r={}
    for z,(o,pts) in zonas.items():
        p=[world_to_camera_view(s,cam,o.matrix_world@v) for v in pts];q=[(v.x,1-v.y) for v in p];ar=sum(q[i][0]*q[(i+1)%4][1]-q[(i+1)%4][0]*q[i][1] for i in range(4));r[z]=[round(x,5) for v in q for x in v] if ar>.004 else None
    return r
def asoma():
    """lo que atraviesa el cartón con la caja cerrada: {pieza: cuánto}. Una caja de verdad no cierra así (se admite menos de medio grosor: no se ve)"""
    pose(N-1);bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();inv=caja.matrix_world.inverted();mal={}
    for i,(p,_) in enumerate(piezas):
        for o in [p,*p.children_recursive]:
            if o.type not in('MESH','CURVE'):continue
            e=o.evaluated_get(dg);me=e.to_mesh();x=max((cabe(inv@o.matrix_world@v.co) for v in me.vertices),default=-1);e.to_mesh_clear()
            if x>TH*.4:mal[f'{i}:{o.name}']=round(x,3)
    return mal
if cabe and (mal:=asoma()):sys.exit(f'ASOMA {TIPO}: {mal}')
if FR=='medir':print('CABE',TIPO);sys.exit()
if TIPO=='mesa':
    for o in s.objects:
        if o.type in('MESH','CURVE') and o!=mesa:o.hide_render=True
    for o in s.objects:
        if o.type=='LIGHT':o.visible_glossy=False   # si no, la madera barnizada refleja los focos como un cuadrado blanco
    s.render.image_settings.color_mode='RGB';s.render.filepath=os.path.join(OUT,'mesa.png');bpy.ops.render.render(write_still=True);sys.exit()
json.dump([box(f) for f in range(N)],open(os.path.join(OUT,'zonas.json'),'w'))
s.render.film_transparent=True;mesa.is_shadow_catcher=True;mesa.visible_glossy=False
for f in ([] if os.environ.get('SOLO_MASCARAS') else frames):pose(f);s.cycles.seed=f;s.render.filepath=os.path.join(OUT,f'{f:02d}.png');bpy.ops.render.render(write_still=True)
# ── máscaras: colores planos, sin luz ──
def plano(n,c):m=bpy.data.materials.new(n);m.use_nodes=True;q=m.node_tree;q.nodes.clear();e=q.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(*c,1);o=q.nodes.new('ShaderNodeOutputMaterial');q.links.new(e.outputs[0],o.inputs[0]);return m
MM={OUTM.name:plano('k1',(1,0,0)),INM.name:plano('k2',(0,1,0)),CANTO.name:plano('k3',(0,1,0)),ZONA.name:plano('k4',(1,0,1)),ZONAI.name:plano('k5',(0,1,1))};NO=plano('k0',(0,0,0))
for o in s.objects:
    if hasattr(o,'data') and hasattr(o.data,'materials'):
        for i,m in enumerate(o.data.materials):o.data.materials[i]=MM.get(m.name if m else '',NO)
mesa.hide_render=True;s.cycles.samples=12;s.cycles.use_denoising=False;s.view_settings.view_transform='Raw';s.view_settings.look='None';s.render.dither_intensity=0;s.cycles.max_bounces=0
for f in frames:pose(f);s.render.filepath=os.path.join(OUT,f'{f:02d}m.png');bpy.ops.render.render(write_still=True)
