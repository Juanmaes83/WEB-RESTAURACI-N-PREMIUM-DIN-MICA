"""El pasillo de los recuerdos (28/12/2026). Un módulo de pasillo en curva, con la luz calculada de verdad. Material 3D propio, sin IA y sin nada de fuera.
     python3 tools/pasillo.blender.py -- <carpeta> [muestras]        (con el módulo bpy; o blender -b --factory-startup -P … -- …)
   La luz se guarda como luz (lineal, sin color de pared): la página multiplica por el color del local. Texturas que casan con la siguiente a los lados.
   Salen .npy con la luz de: pared de fuera y de dentro (con cuadro y sin él), suelo, techo y cuadro; y laton.png. Los junta tools/pasillo-capas.py.
   Las medidas de abajo son las mismas de pasillo-recuerdos.js. Ver docs/PASILLO-DE-LOS-RECUERDOS.md"""
import bpy,sys,os,math,json
import numpy as np
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
OUT=a[0];SAM=int(a[1]) if len(a)>1 else 256;os.makedirs(OUT,exist_ok=True)
M=dict(ro=9.0,ri=6.2,n=28,alto=3.0,cy=1.62,lado=1.0,
  perfil=[[.022,0],[.022,.12],[.016,.135],[0,.14],[0,.78],[.012,.785],[.035,.80],[.035,.825],[.02,.835],[0,.84],[0,2.78],[.02,2.80],[.05,2.88],[.06,2.90],[.10,2.96],[.10,3.0]],
  marco=[[0,.014],[0,.049],[.006,.056],[.030,.059],[.046,.050],[.050,.038],[.057,.038],[.059,.030]],lampara=[.36,.021,.22,2.30])
json.dump(M,open(os.path.join(OUT,'medidas.json'),'w'));RO,RI,H,CY=M['ro'],M['ri'],M['alto'],M['cy'];A=math.tau/M['n'];GRIS=.36
rng=np.random.default_rng(5)
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=SAM;s.cycles.max_bounces=8;s.cycles.diffuse_bounces=6;s.cycles.use_denoising=False;s.cycles.sample_clamp_indirect=4
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[1].default_value=0
link=lambda o:(bpy.context.collection.objects.link(o),o)[1]
# ── texturas que casan: ruido periódico ──
def ruido(h,w,fx,fy,p=1.6):
    y=np.fft.fftfreq(h)*h/fy;x=np.fft.fftfreq(w)*w/fx;r=np.sqrt(y[:,None]**2+x[None]**2)+1e-6;f=1/(1+r**2)**(p);f[0,0]=0;z=np.fft.ifft2(np.fft.fft2(rng.standard_normal((h,w)))*f).real;return z/z.std()
def foto(name,arr,color=False):
    arr=np.clip(arr,0,1).astype(np.float32);arr=arr if arr.ndim==3 else np.repeat(arr[...,None],3,2);h,w=arr.shape[:2];im=bpy.data.images.new(name,w,h,float_buffer=True);im.colorspace_settings.name='Non-Color';px=np.ones((h,w,4),np.float32);px[...,:3]=arr;im.pixels.foreach_set(px.ravel());im.update();return im
def largo(p):q=[0];[q.append(q[-1]+math.dist(p[i],p[i-1])) for i in range(1,len(p))];return [x/q[-1] for x in q],q[-1]
VP,LP=largo(M['perfil']);TW,TH_=1024,1536
def relieve():
    v=(np.arange(TH_)+.5)/TH_*LP;u=(np.arange(TW)+.5)/TW;h=.5+.05*ruido(TH_,TW,5,8,1.1)+.03*ruido(TH_,TW,60,90,1.2)   # yeso a llana
    z0,z1=VP[3]*LP+.01,VP[4]*LP-.01;fr=(v>z0)&(v<z1);d=np.abs((u*14)%1-.5);g=np.clip((d-.455)/.045,0,1);h[fr]=.5+.012*ruido(TH_,TW,30,8,1.2)[fr]-.45*g[None]      # el friso, de tablillas
    return h
def madera():
    N=1024;alb=np.zeros((N,N,3));hh=np.full((N,N),.5);T=16;c=N//T
    for i in range(T):
        x=slice(i*c,(i+1)*c);corte=int(rng.uniform(.05,.95)*N);veta=ruido(N,c,3,1.0,1.0)*.5+ruido(N,c,26,1.6,1.1)*.8;tono=np.where((np.arange(N)<corte)[:,None],rng.uniform(.70,1.1),rng.uniform(.70,1.1));k=np.clip(.5+.17*veta,0,1)[...,None]
        alb[:,x]=(np.array([.085,.040,.017])*(1-k)+np.array([.21,.118,.062])*k)*tono[...,None];b=np.minimum(np.arange(c),c-1-np.arange(c))[None]/2.2;j=np.abs(np.arange(N)-corte)[:,None]/2.2;q=np.clip(np.minimum(b,j),0,1);hh[:,x]=.5*q+.5+.02*veta;alb[:,x]*=(.35+.65*q)[...,None]
    return alb,hh
def mat(name,col=None,rough=.6,bump=None,fuerza=.3,dist=.004,metal=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;N,L=m.node_tree.nodes,m.node_tree.links;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if isinstance(col,tuple):b.inputs['Base Color'].default_value=(*col,1)
    elif col:t=N.new('ShaderNodeTexImage');t.image=col;L.new(t.outputs[0],b.inputs['Base Color'])
    if bump:t=N.new('ShaderNodeTexImage');t.image=bump;p=N.new('ShaderNodeBump');p.inputs['Strength'].default_value=fuerza;p.inputs['Distance'].default_value=dist;L.new(t.outputs[0],p.inputs['Height']);L.new(p.outputs[0],b.inputs['Normal'])
    return m
R_=foto('relieve',relieve());al,hh=madera();np.save(os.path.join(OUT,'madera.npy'),al.astype(np.float32));PARED=mat('pared',(GRIS,)*3,.85,R_,.55,.006);SUELO=mat('suelo',foto('mad',al),.45,foto('madh',hh),.5,.003);TECHO=mat('techo',(GRIS,)*3,.9)
NEGRO=mat('negro',(.022,.017,.014),.38);ORO=mat('oro',(.72,.47,.20),.32,metal=1);PASPE=mat('paspartu',(.80,.80,.80),.9);LATON=mat('laton',(.80,.55,.25),.28,metal=1)
def malla(name,V,F,UV,m,smooth=True,mira=None):
    if mira:F=[f if (lambda a,b,c:(b-a).cross(c-b).dot(Vector(mira)-a))(*[Vector(V[i]) for i in f[:3]])>0 else f[::-1] for f in F]   # siempre de cara al pasillo
    me=bpy.data.meshes.new(name);me.from_pydata(V,[],F);l=me.uv_layers.new(name='uv')
    for p in me.polygons:
        p.use_smooth=smooth
        for k in p.loop_indices:l.data[k].uv=UV[me.loops[k].vertex_index]
    me.materials.append(m);me.validate();return link(bpy.data.objects.new(name,me))
pol=lambda r,t,z:(r*math.sin(t),r*math.cos(t),z)      # t=0 mira a +y
def pared(lado,c):
    K=16;V=[];U=[];R,g=(RO,-1) if lado=='ext' else (RI,1)
    for j,(d,z) in enumerate(M['perfil']):
        for i in range(K+1):V.append(pol(R+g*d,c+(i/K-.5)*A,z));U.append((i/K,VP[j]))
    n=len(M['perfil']);F=[((j*(K+1)+i),(j*(K+1)+i+1),((j+1)*(K+1)+i+1),((j+1)*(K+1)+i)) for j in range(n-1) for i in range(K)];return malla('p',V,F,U,PARED,False,pol((RO+RI)/2,c,1.5))
def plano(z,c,m):
    K=16;V=[pol(RI+(RO-RI)*i/8,c+(j/K-.5)*A,z) for j in range(K+1) for i in range(9)];U=[(i/8,j/K) for j in range(K+1) for i in range(9)];F=[(j*9+i,j*9+i+1,j*9+i+10,j*9+i+9) for j in range(K) for i in range(8)];return malla('s',V,F,U,m,True,pol((RO+RI)/2,c,1.5))
def cuadro(lado,c):
    """marco cuadrado, todos iguales; cada foto lleva su ventana en el paspartú"""
    R,g=(RO,-1) if lado=='ext' else (RI,1);n=Vector(pol(g,c,0)).normalized() if g>0 else Vector(pol(-1,c,0)).normalized();cen=Vector(pol(R,c,CY));der=n.cross(Vector((0,0,1)))*-1;up=Vector((0,0,1));L=M['lado']/2;V=[];U=[];obs=[]
    P=lambda x,y,h:cen+der*x+up*y+n*h
    for e,h in M['marco']:
        for x,y in ((-1,-1),(1,-1),(1,1),(-1,1)):V.append(P(x*(L-e),y*(L-e),h));U.append(((x*(L-e)/L+1)/2,(y*(L-e)/L+1)/2))
    k=len(M['marco']);F=[];ori=[]
    for j in range(k-1):
        for i in range(4):F.append((j*4+i,j*4+(i+1)%4,(j+1)*4+(i+1)%4,(j+1)*4+i));ori.append(1 if j==k-3 else 0)
    F.append(tuple((k-1)*4+i for i in range(4)));ori.append(2);o=malla('m',V,F,U,NEGRO,False);o.data.materials.append(ORO);o.data.materials.append(PASPE)
    for p,q in zip(o.data.polygons,ori):p.material_index=q
    # la lámpara: tubo de latón con su brazo, y su luz de verdad
    W,r,sal,z=M['lampara'];cu=bpy.data.curves.new('b','CURVE');cu.dimensions='3D';cu.bevel_depth=.007;cu.bevel_resolution=4;sp=cu.splines.new('NURBS');pts=[P(0,z-CY-.10,0),P(0,z-CY-.10,.05),P(0,z-CY+.03,.10),P(0,z-CY+.03,sal)];sp.points.add(3)
    for q,p in zip(sp.points,pts):q.co=(*p,1)
    sp.use_endpoint_u=True;sp.order_u=3;br=link(bpy.data.objects.new('b',cu));cu.materials.append(LATON)
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=W,vertices=40,location=P(0,z-CY,sal));t=bpy.context.object;t.rotation_euler=der.to_track_quat('Z','Y').to_euler();t.data.materials.append(LATON)
    l=bpy.data.lights.new('l','AREA');l.shape='RECTANGLE';l.size=W*.9;l.size_y=.022;l.energy=3.4;l.color=(1,.80,.56);l.spread=math.radians(112);q=link(bpy.data.objects.new('l',l));q.location=P(0,z-CY-r-.004,sal);d=(P(0,-.30,.02)-q.location).normalized();zz=-d;xx=der;yy=zz.cross(xx).normalized();from_=[xx,yy,zz]
    import mathutils;q.rotation_euler=mathutils.Matrix(((xx.x,yy.x,zz.x),(xx.y,yy.y,zz.y),(xx.z,yy.z,zz.z))).to_euler()
    # y un foco en el techo, que baña la pared alrededor: la lámpara sola la deja a oscuras
    l=bpy.data.lights.new('b','SPOT');l.energy=105;l.color=(1,.83,.62);l.spot_size=math.radians(74);l.spot_blend=1;l.shadow_soft_size=.045;f=link(bpy.data.objects.new('b',l));f.location=cen+n*1.2+up*(H-.02-CY);f.rotation_euler=(cen+up*.02-f.location).to_track_quat('-Z','Y').to_euler();return o,[br,t,q,f]
MOD=range(-3,4);ext={};int_={};sue={};tec={};cua={};extra=[]
for k in MOD:
    c=k*A;ext[k]=pared('ext',c);int_[k]=pared('int',c+A/2);sue[k]=plano(0,c,SUELO);tec[k]=plano(H,c,TECHO);e,x=cuadro('ext',c);i,y=cuadro('int',c+A/2);cua[k]=(e,i);extra+=x+y
    # un foco suave del techo al suelo, entre cuadro y cuadro
    l=bpy.data.lights.new('f','SPOT');l.energy=85;l.color=(1,.84,.64);l.spot_size=math.radians(74);l.spot_blend=1;l.shadow_soft_size=.05;q=link(bpy.data.objects.new('f',l));q.location=pol((RO+RI)/2,c+A/4,H-.02)
def hornea(o,w,h,nombre,tipo='COMBINED',glossy=False):
    im=bpy.data.images.new(nombre,w,h,float_buffer=True);im.colorspace_settings.name='Non-Color'
    for sl in o.material_slots:
        N=sl.material.node_tree.nodes;t=N.get('horno') or N.new('ShaderNodeTexImage');t.name='horno';t.image=im;N.active=t
        for q in N:q.select=False
        t.select=True
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;b=s.render.bake;b.use_pass_direct=b.use_pass_indirect=True;b.use_pass_diffuse=True;b.use_pass_glossy=glossy;b.use_pass_transmission=False;b.use_pass_emit=False;b.margin=6
    bpy.ops.object.bake(type=tipo);px=np.empty(w*h*4,np.float32);im.pixels.foreach_get(px);np.save(os.path.join(OUT,nombre+'.npy'),px.reshape(h,w,4)[::-1,:,:3]);print('HORNO',nombre,float(px.reshape(-1,4)[:,:3].max()),flush=True)
hornea(ext[0],TW,TH_,'ext');hornea(int_[0],TW,TH_,'int');hornea(sue[0],1024,1024,'suelo');hornea(tec[0],512,512,'techo')
hornea(cua[0][0],1024,1024,'cuadro',glossy=True)
# el pasillo a oscuras, donde ya no hay recuerdos: sin cuadros ni lámparas, solo los focos del techo
for k in MOD:
    for o in cua[k]:o.hide_render=True
for o in extra:o.hide_render=True
hornea(ext[0],512,768,'ext0');hornea(int_[0],512,768,'int0')
# una bola de latón vista de frente: de ella salen los brillos de las lámparas
for o in extra:o.hide_render=False
bpy.ops.mesh.primitive_uv_sphere_add(radius=.12,segments=96,ring_count=48,location=pol(7.6,A/2,1.9));b=bpy.context.object;b.data.materials.append(LATON)
for p in b.data.polygons:p.use_smooth=True
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=.24;cam=link(bpy.data.objects.new('c',c));cam.location=pol(7.6,A/2-.14,1.9);cam.rotation_euler=(b.location-cam.location).to_track_quat('-Z','Y').to_euler();s.camera=cam;s.render.resolution_x=s.render.resolution_y=256;s.render.film_transparent=True;s.cycles.use_denoising=True;s.view_settings.view_transform='Raw';s.render.image_settings.file_format='PNG';s.render.filepath=os.path.join(OUT,'laton.png');bpy.ops.render.render(write_still=True)
