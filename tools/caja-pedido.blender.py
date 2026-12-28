"""F3 · La caja que se abre (lote F): caja de cartón, papel, paquetes y mesa. Material 3D propio, sin IA y sin archivos de terceros
   (la madera es assets/momentos/mesa.webp, que ya estaba en el repositorio).
     blender -b --factory-startup -P tools/caja-pedido.blender.py -- <carpeta> <mesa.webp> [fotogramas: 0-71 | 0,30,48] [muestras] [ancho]
   Fotogramas: 0 caja vacía abierta · 0-8 entra el papel · 8-32 entran los paquetes · 32-44 se cierra · 44-60 se abre · 60-71 se la llevan
   Escribe además etiqueta.json: dónde caen las cuatro esquinas de la etiqueta en cada fotograma. Ver docs/LA-CAJA-QUE-SE-ABRE.md"""
import bpy,bmesh,sys,math,random,os,json
from mathutils import Vector,Matrix,noise
from bpy_extras.object_utils import world_to_camera_view
a=sys.argv[sys.argv.index('--')+1:];OUT,MESA=a[0],a[1];FR=a[2] if len(a)>2 else '0-71';SAM=int(a[3]) if len(a)>3 else 128;RW=int(a[4]) if len(a)>4 else 960
frames=[int(x) for x in FR.split(',')] if '-' not in FR else list(range(int(FR.split('-')[0]),int(FR.split('-')[1])+1))
random.seed(7);bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=SAM;s.cycles.use_denoising=True
try:
    p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
    for d in p.devices:d.use=True
    s.cycles.device='GPU'
except Exception as e:print('CPU',e)
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.render.image_settings.file_format='PNG'
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(1,.86,.7,1);bg.inputs[1].default_value=.16
link=lambda o:(bpy.context.collection.objects.link(o),o)[1]
def area(loc,size,power,color,to):
    l=bpy.data.lights.new('l','AREA');l.size=size;l.energy=power;l.color=color;o=link(bpy.data.objects.new('l',l));o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
area((-5.5,3.5,6.5),2.6,950,(1,.90,.76),(0,0,.4));area((3.5,-6.5,4.5),4,330,(1,.93,.84),(0,0,.4));area((0,6,2.4),3,170,(1,.72,.44),(0,0,.8))
# ── materiales ──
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
KRAFT=carton('kraft',(.50,.325,.185));DENTRO=carton('dentro',(.56,.385,.235))
def canto():
    m,b,N,L=mat('canto',(.42,.26,.14),.9);tc=N.new('ShaderNodeTexCoord').outputs['Object'];v=tex(N,L,tc,'Wave',20);r=ramp(N,L,v.outputs[1],[(.35,(.27,.165,.09)),(.6,(.56,.38,.23))]);L.new(r.outputs[0],b.inputs['Base Color']);return m
CANTO=canto()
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
# ── mesa ──
bpy.ops.mesh.primitive_plane_add(size=1,location=(-2.2,2.2,0));mesa=bpy.context.object;mesa.scale=(24,16,1);m,b,N,L=mat('mesa',(1,1,1),.42);im=N.new('ShaderNodeTexImage');im.image=bpy.data.images.load(MESA);L.new(im.outputs[0],b.inputs['Base Color']);bw=N.new('ShaderNodeRGBToBW');L.new(im.outputs[0],bw.inputs[0]);bump(N,L,b,bw.outputs[0],.25,.02);mesa.data.materials.append(m)
# ── piezas de cartón: plancha con grosor, cantos ondulados y esquinas apenas vivas ──
TH=.05
def slab(name,poly,th=TH,parent=None,loc=(0,0,0),rot=(0,0,0),out=KRAFT,inn=DENTRO,bend=.012,pliegue=False):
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
W,D,Hh=3.4,2.5,1.02;caja=pivot((0,0,0));rect=lambda w,h:[(-w/2,0),(w/2,0),(w/2,h),(-w/2,h)]
slab('fondo',[(-W/2+TH,-D/2+TH),(W/2-TH,-D/2+TH),(W/2-TH,D/2-TH),(-W/2+TH,D/2-TH)],parent=caja,loc=(0,0,.012))
P=math.pi/2
slab('delante',rect(W,Hh),parent=caja,loc=(0,-D/2,.012),rot=(P,0,math.pi),pliegue=True)
slab('detras',rect(W,Hh),parent=caja,loc=(0,D/2,.012),rot=(P,0,0),pliegue=True)
slab('izq',rect(D-2*TH,Hh),parent=caja,loc=(-W/2,0,.012),rot=(P,0,P))
slab('der',rect(D-2*TH,Hh),parent=caja,loc=(W/2,0,.012),rot=(P,0,-P))
# tapa con sus tres solapas, articulada en el borde de atrás
tapa=pivot((0,D/2-.01,Hh-.035),caja);LW,LD,LF=W-.06,D-.035,.58
slab('tapa',[(-LW/2,-LD),(LW/2,-LD),(LW/2,0),(-LW/2,0)],parent=tapa,out=DENTRO,inn=KRAFT)
sf=pivot((0,-LD+.05,.02),tapa);slab('solapa',[(-LW/2+.07,0),(LW/2-.07,0),(LW/2-.24,-LF),(-LW/2+.24,-LF)],parent=sf,out=DENTRO,inn=KRAFT);oreja=[]
for sgn in (-1,1):
    e=pivot((sgn*(LW/2-.045),0,.02),tapa);slab('oreja',[(0,-LD+.12),(0,-.10),(sgn*.42,-.26),(sgn*.42,-LD+.34)],parent=e,out=DENTRO,inn=KRAFT);oreja.append((e,sgn))
# etiqueta en el frente
EW,EH=1.5,.62;et=slab('etiqueta',[(-EW/2,-EH/2),(EW/2,-EH/2),(EW/2,EH/2),(-EW/2,EH/2)],th=.006,parent=caja,loc=(0,-D/2-.001,.012+Hh*.5),rot=(P,0,0),out=ETIQ,inn=ETIQ,bend=.002);et.data.materials[2]=ETIQ
# ── papel de seda: hoja arrugada que sube por las paredes y asoma ──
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
        for i in range(n):f=bm.faces.new((g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i]));f.smooth=False
    me=bpy.data.meshes.new('seda');bm.to_mesh(me);bm.free();o=link(bpy.data.objects.new('seda',me));me.materials.append(SEDA);o.shape_key_add(name='abierta');k=o.shape_key_add(name='cerrada')
    for i,c in enumerate(low):k.data[i].co=c
    for f in me.polygons:f.use_smooth=True
    o.parent=caja;return o
hojas=[seda(2.42,2.02,3.1,.24,.05),seda(2.30,1.96,8.4,.33,-.13)]
# ── paquetes ──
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
B=.40
piezas=[(paquete(1.46,1.02,.50,PARAF,(-.78,-.48,B+.25),.05),0),(tarro(.50,.54,(.92,.46,B)),1),(paquete(1.06,.80,.44,BLANCO,(.88,-.62,B+.22),-.10),2),(cubierto((-.74,.62,B+.13),.12),3)]
home=[(o.location.copy(),o.rotation_euler.copy()) for o,_ in piezas]
# ── cámara ──
c=bpy.data.cameras.new('c');c.lens=66;cam=link(bpy.data.objects.new('c',c));cam.location=(1.5,-9.6,9.3);cam.rotation_euler=(Vector((.02,.55,1.12))-cam.location).to_track_quat('-Z','Y').to_euler();s.camera=cam;c.dof.use_dof=True;c.dof.focus_distance=(Vector((0,-.6,.8))-cam.location).length;c.dof.aperture_fstop=5.6
s.render.resolution_x=RW;s.render.resolution_y=round(RW*.75)
# ── movimiento ──
cl=lambda x:max(0,min(1,x));ez=lambda t:t*t*(3-2*t);back=lambda t:1-(1-t)**3*(1-1.1*t) if t<1 else 1
def pose(f):
    for i,o in enumerate(hojas):t=cl((f-i*2)/6);o.hide_render=t<=0;k=ez(t);o.scale=(.70+.30*k,.66+.34*k,.10+.90*k);o.location=(0,0,.05*(1-k));o.rotation_euler=(0,0,(1-k)*.10*(-1)**i)
    for (o,k),(l,r) in zip(piezas,home):
        t=cl((f-(8+k*5.6))/6.6);g=1-(1-t)**2.2;o.location=l+Vector((0,0,(1-g)*3.6));o.rotation_euler=(r.x+(1-g)*.22*(-1)**k,r.y+(1-g)*.16,r.z+(1-g)*.5)
        for q in [o,*o.children_recursive]:q.hide_render=t<=0
    # tapa: 0 = cerrada. Abierta, 112º hacia atrás
    if f<=32:ab=1
    elif f<=44:ab=1-ez(cl((f-32)/11))
    elif f<=60:t=cl((f-45)/14);ab=1-(1-t)**3+math.sin(t*math.pi*1.6)*.045*(1-t)
    else:ab=1-ez(cl((f-60)/5))
    if f==45:ab=.0
    tapa.rotation_euler=(-ab*math.radians(112),0,0)
    for o in hojas:o.data.shape_keys.key_blocks['cerrada'].value=ez(cl(1.5-ab*1.5))
    cer=cl(1.35-ab*1.35);sf.rotation_euler=(math.radians(26+86*ez(cl(cer*1.6))-24*ez(cl(1-ab*9))),0,0)
    for e,sg in oreja:e.rotation_euler=(0,sg*math.radians(24+68*ez(cl(cer*1.5))),0)
    t=cl((f-64.5)/6.5);caja.location=(t*t*8.5,-t*t*.6,.0+math.sin(min(1,t*2)*math.pi/2)*.16*(t>0));caja.rotation_euler=(0,0,-t*.10)
def box(f):
    pose(f);bpy.context.view_layer.update();r=[]
    for x,z in ((-1,1),(1,1),(1,-1),(-1,-1)):
        q=world_to_camera_view(s,cam,caja.matrix_world@Vector((x*EW/2,-D/2-.007,.012+Hh*.5+z*EH/2)));r+=[round(q.x,5),round(1-q.y,5)]
    return r
json.dump({'esquinas':[box(f) for f in range(72)]},open(os.path.join(OUT,'etiqueta.json'),'w'))
for f in frames:
    pose(f);s.cycles.seed=f;s.render.filepath=os.path.join(OUT,f'{f:02d}.png');bpy.ops.render.render(write_still=True)
