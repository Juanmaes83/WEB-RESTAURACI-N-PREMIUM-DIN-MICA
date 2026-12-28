"""El Taller de Animaciones (lote C): el pintor de plastilina, sus herramientas, los marcos y las paredes.
   Material 3D propio, sin IA y sin archivos de terceros.
     blender -b --factory-startup -P tools/taller-animaciones.blender.py -- <carpeta> [marcos] [cal] [ladrillo] [suelo] [utiles] [pintor] [pintor:0-9]
   · pintor: fotogramas sueltos con su sombra real en pared y suelo; tools/taller-hojas.py los junta en dos hojas
   Ver docs/TALLER-DE-ANIMACIONES.md"""
import bpy,sys,math,random,os
from mathutils import Vector,Matrix
args=sys.argv[sys.argv.index('--')+1:];OUT=args[0];WHAT=args[1:] or ['marcos','cal','ladrillo','suelo','utiles','pintor'];TAU=math.tau;PITCH=math.radians(8)

def clean(samples=160,transparent=True):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=samples;s.cycles.use_denoising=True
    try:
        p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
        for d in p.devices:d.use=True
        s.cycles.device='GPU'
    except Exception as e:print('CPU',e)
    s.render.film_transparent=transparent;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(1,.95,.88,1);b.inputs[1].default_value=.45;return s
def link(o):bpy.context.collection.objects.link(o);return o
def area(loc,size,power,color=(1,.93,.82),to=(0,0,0)):
    l=bpy.data.lights.new('a','AREA');l.size=size;l.energy=power;l.color=color;o=link(bpy.data.objects.new('a',l));o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def camera(s,w,h,pxu,centre=(0,0),pitch=0):
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=max(w,h);o=link(bpy.data.objects.new('c',c));d=20;x,z=centre
    o.location=(x,-d*math.cos(pitch),z+d*math.sin(pitch));o.rotation_euler=(math.pi/2-pitch,0,0);s.camera=o;s.render.resolution_x=round(w*pxu);s.render.resolution_y=round(h*pxu);s.render.resolution_percentage=100
def shoot(s,name):s.render.filepath=os.path.join(OUT,name+'.png');bpy.ops.render.render(write_still=True)
def mat(name,color,rough=.8,metal=0):
    m=bpy.data.materials.get(name)
    if m:return m,m.node_tree.nodes['Principled BSDF']
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*color,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;return m,b
def bumps(m,b,layers,coord='Object'):
    N=m.node_tree.nodes;L=m.node_tree.links;tc=N.new('ShaderNodeTexCoord');prev=None
    for sc,det,dis,dist,st in layers:
        t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc;t.inputs['Detail'].default_value=det;t.inputs['Distortion'].default_value=dis;L.new(tc.outputs[coord],t.inputs[0]);p=N.new('ShaderNodeBump');p.inputs['Distance'].default_value=dist;p.inputs['Strength'].default_value=st;L.new(t.outputs[0],p.inputs['Height'])
        if prev:L.new(prev.outputs[0],p.inputs['Normal'])
        prev=p
    L.new(prev.outputs[0],b.inputs['Normal']);return N,L,tc
def clay(name,color):
    """plastilina: algo de luz por dentro, bollos de los dedos y huellas finas"""
    if bpy.data.materials.get(name):return bpy.data.materials[name]
    m,b=mat(name,color,.52);b.inputs['Subsurface Weight'].default_value=.12;b.inputs['Subsurface Radius'].default_value=(.10,.05,.03);b.inputs['Subsurface Scale'].default_value=.35
    N,L,tc=bumps(m,b,[(2.6,2,.3,.09,.45),(9,3,.4,.018,.5)]);w=N.new('ShaderNodeTexWave');w.wave_type='RINGS';w.inputs['Scale'].default_value=11;w.inputs['Distortion'].default_value=7;w.inputs['Detail'].default_value=2;L.new(tc.outputs['Object'],w.inputs[0])
    mk=N.new('ShaderNodeTexNoise');mk.inputs['Scale'].default_value=3.3;L.new(tc.outputs['Object'],mk.inputs[0]);r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.52;r.color_ramp.elements[1].position=.62;L.new(mk.outputs[0],r.inputs[0])
    mu=N.new('ShaderNodeMath');mu.operation='MULTIPLY';L.new(w.outputs[1],mu.inputs[0]);L.new(r.outputs[0],mu.inputs[1]);p=N.new('ShaderNodeBump');p.inputs['Distance'].default_value=.006;p.inputs['Strength'].default_value=.5;L.new(mu.outputs[0],p.inputs['Height']);L.new(b.inputs['Normal'].links[0].from_socket,p.inputs['Normal']);L.new(p.outputs[0],b.inputs['Normal']);return m
def tube(pts,r,m,taper=None,res=4):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=1;c.bevel_resolution=res;c.use_fill_caps=True;s=c.splines.new('POLY');s.points.add(len(pts)-1)
    for i,p in enumerate(pts):s.points[i].co=(*p,1);s.points[i].radius=r if taper is None else r*taper(i/(len(pts)-1))
    s.use_smooth=True;o=bpy.data.objects.new('t',c);o.data.materials.append(m);return link(o)
def ball(loc,rad,m,rot=None,seg=48):
    me=bpy.data.meshes.new('b');import bmesh;bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=1)
    for f in bm.faces:f.smooth=True
    bm.to_mesh(me);bm.free();o=link(bpy.data.objects.new('b',me));me.materials.append(m);o.location=loc;o.scale=rad if isinstance(rad,(tuple,list)) else (rad,)*3
    if rot:o.rotation_euler=rot
    return o
def catcher(loc,rot,size=40):
    bpy.ops.mesh.primitive_plane_add(size=size,location=loc,rotation=rot);o=bpy.context.object;o.is_shadow_catcher=True;return o

# ───────── marcos ─────────
def wood(m,b,dark,light):
    N=m.node_tree.nodes;L=m.node_tree.links;tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(7,7,.5);L.new(tc.outputs['Object'],mp.inputs[0])
    oi=N.new('ShaderNodeObjectInfo');sh=N.new('ShaderNodeVectorMath');sh.operation='ADD';L.new(mp.outputs[0],sh.inputs[0]);L.new(oi.outputs['Location'],sh.inputs[1])
    a=N.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=1.7;a.inputs['Detail'].default_value=9;a.inputs['Distortion'].default_value=.7;L.new(sh.outputs[0],a.inputs[0]);r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.34;e[0].color=(*dark,1);e[1].position=.68;e[1].color=(*light,1);L.new(a.outputs[0],r.inputs[0]);L.new(r.outputs[0],b.inputs['Base Color'])
    p=N.new('ShaderNodeBump');p.inputs['Strength'].default_value=.3;p.inputs['Distance'].default_value=.02;L.new(a.outputs[0],p.inputs['Height']);L.new(p.outputs[0],b.inputs['Normal'])
def gold():
    m,b=mat('oro',(.83,.58,.24),.34,1);N,L,tc=bumps(m,b,[(5,3,.2,.03,.4),(40,4,0,.006,.5)]);n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=3.5;n.inputs['Detail'].default_value=9;L.new(tc.outputs['Object'],n.inputs[0]);r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.27;e[0].color=(.42,.17,.06,1);e[1].position=.40;e[1].color=(.84,.60,.27,1);L.new(n.outputs[0],r.inputs[0]);L.new(r.outputs[0],b.inputs['Base Color']);return m
# perfil de la moldura: (hacia fuera, hacia quien mira)
PROFILE=[(0,.02),(0,.17),(.03,.20),(.07,.20),(.09,.17),(.13,.165)]+[(.13+.30*(i/12),.165+.21*math.sin(math.pi/2*(i/12))**1.5) for i in range(1,13)]+[(.47,.385),(.52,.37),(.55,.32),(.55,0)]
def marco(name,m,W=4,H=5):
    s=clean(256)
    if m=='nogal':mm,b=mat('nogal',(.2,.1,.05),.42);wood(mm,b,(.075,.032,.014),(.26,.125,.055))
    elif m=='oro':mm=gold()
    else:mm,b=mat('laca',(.012,.011,.010),.24);bumps(mm,b,[(3,2,0,.01,.3)])
    for k,(L,D) in enumerate([(H,W),(W,H),(H,W),(W,H)]):      # cada lado se talla aparte y se une a inglete, como en taller
        v=[];f=[]
        for o,h in PROFILE:v+=[(D/2+o,-h,-L/2-o),(D/2+o,-h,L/2+o)]
        for i in range(len(PROFILE)-1):f.append((2*i,2*i+1,2*i+3,2*i+2))
        me=bpy.data.meshes.new('lado');me.from_pydata(v,[],f);me.materials.append(mm);o=link(bpy.data.objects.new('lado',me));o.rotation_euler=(0,k*math.pi/2,0)
        for q in me.polygons:q.use_smooth=True
        me.set_sharp_from_angle(angle=math.radians(38))
        g=o.modifiers.new('s','SOLIDIFY');g.thickness=.004
    catcher((0,0,0),(math.pi/2,0,0));area((-3.2,-5.5,7.2),2.2,900,(1,.9,.76));area((5,-7,-1),5,110,(.8,.88,1));camera(s,W+2.4,H+2.4,170);shoot(s,name)
def marcos():
    for n,m in (('marco-nogal','nogal'),('marco-oro','oro'),('marco-negro','laca')):marco(n,m)

# ───────── paredes y suelo ─────────
def sun(rot=(-58,-46),e=4.2):
    su=bpy.data.lights.new('sol','SUN');su.energy=e;su.angle=.12;su.color=(1,.92,.80);o=link(bpy.data.objects.new('sol',su));o.rotation_euler=(math.radians(90+rot[0]),0,0);o.rotation_euler=Vector((.62,.85,-.55)).to_track_quat('-Z','Y').to_euler();return o
def cal():
    s=clean(512,False);s.view_settings.view_transform='Standard';s.view_settings.look='None';s.view_settings.exposure=-.25;bpy.ops.mesh.primitive_plane_add(size=30,rotation=(math.pi/2,0,0));o=bpy.context.object;m,b=mat('cal',(.8,.76,.69),.97);o.data.materials.append(m)
    N,L,tc=bumps(m,b,[(.35,2,.5,.45,.4),(1.3,3,.6,.07,.4),(7,4,.4,.012,.45),(50,4,0,.005,.6)]);c=N.new('ShaderNodeTexNoise');c.inputs['Scale'].default_value=.7;c.inputs['Detail'].default_value=6;L.new(tc.outputs['Object'],c.inputs[0]);r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.34;e[0].color=(.76,.70,.61,1);e[1].position=.68;e[1].color=(.87,.83,.76,1);L.new(c.outputs[0],r.inputs[0]);L.new(r.outputs[0],b.inputs['Base Color']);sun();camera(s,11,11,2048/11);shoot(s,'pared-cal')
def ladrillo():
    s=clean(384,False);s.view_settings.view_transform='Standard';s.view_settings.look='None';s.view_settings.exposure=-.25;random.seed(4);import bmesh
    m,b=mat('ladrillo',(.8,.77,.72),.9);N,L,tc=bumps(m,b,[(3,4,.4,.05,.55),(16,5,.3,.016,.6),(70,3,0,.004,.5)]);oi=N.new('ShaderNodeObjectInfo');n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=5;n.inputs['Detail'].default_value=8;L.new(tc.outputs['Object'],n.inputs[0]);r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.27;e[0].color=(.42,.20,.12,1);e[1].position=.36;e[1].color=(.83,.80,.74,1);L.new(n.outputs[0],r.inputs[0])
    mx=N.new('ShaderNodeMixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;r2=N.new('ShaderNodeValToRGB');r2.color_ramp.elements[0].color=(.86,.84,.80,1);L.new(oi.outputs['Random'],r2.inputs[0]);L.new(r.outputs[0],mx.inputs[1]);L.new(r2.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],b.inputs['Base Color'])
    bw,bh,gap=1.18,.36,.055;me=bpy.data.meshes.new('l');bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(bw-gap,.5,bh-gap),verts=bm.verts);bmesh.ops.bevel(bm,geom=bm.edges[:],offset=.035,segments=3,affect='EDGES',profile=.6);bmesh.ops.subdivide_edges(bm,edges=[q for q in bm.edges if q.calc_length()>.2],cuts=4,use_grid_fill=True)
    for f in bm.faces:f.smooth=True
    bm.to_mesh(me);bm.free();me.materials.append(m)
    for j in range(-17,18):
        for i in range(-6,7):o=link(bpy.data.objects.new('l',me));o.location=((i+(j%2)*.5)*bw+random.uniform(-.012,.012),.16+random.uniform(-.035,.03),j*bh+random.uniform(-.01,.01));o.rotation_euler=(random.uniform(-.03,.03),random.uniform(-.008,.008),random.uniform(-.02,.02))
    bpy.ops.mesh.primitive_plane_add(size=30,rotation=(math.pi/2,0,0),location=(0,.0,0));g,gb=mat('junta',(.74,.70,.63),.98);bumps(g,gb,[(4,5,.4,.06,.7),(40,4,0,.01,.7)]);bpy.context.object.data.materials.append(g);sun();camera(s,11,11,2048/11);shoot(s,'pared-ladrillo')
def suelo():
    s=clean(384,False);s.view_settings.look='None';m,b=mat('zocalo',(.78,.74,.67),.55);bumps(m,b,[(3,3,0,.02,.3)]);H=.52
    v=[(x,y,z) for x in (-9,9) for y,z in ((0,0),(-.16,0),(-.16,H-.1),(-.10,H-.03),(-.03,H),(0,H))];n=6;me=bpy.data.meshes.new('z');me.from_pydata(v,[],[(i,i+1,i+1+n,i+n) for i in range(n-1)]);me.materials.append(m);link(bpy.data.objects.new('z',me))
    f,fb=mat('tarima',(.3,.17,.09),.38);N=f.node_tree.nodes;L=f.node_tree.links;wood(f,fb,(.12,.058,.027),(.34,.19,.095));random.seed(9);import bmesh
    for k in range(7):
        x=-10
        while x<10:
            l=random.uniform(3.2,5.4);me=bpy.data.meshes.new('t');bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(.9-.012,.1,l-.012),verts=bm.verts);bmesh.ops.bevel(bm,geom=bm.edges[:],offset=.008,segments=2,affect='EDGES');bm.to_mesh(me);bm.free();me.materials.append(f);o=link(bpy.data.objects.new('t',me));o.location=(x+l/2,-.45-k*.9,-.05+random.uniform(-.004,.004));o.rotation_euler=(math.pi/2,0,math.pi/2);x+=l
    area((-4,-7,8),4,1500);area((6,-6,3),5,220,(.8,.88,1))
    # del borde alto del zócalo al borde del cuadro: el suelo se ve porque la cámara mira un poco hacia abajo
    top=H*math.cos(PITCH);bottom=-5.2*math.sin(PITCH);w=12;h=top-bottom;print('SUELO alto',h,'linea',top/h);camera(s,w,h,2048/w,(0,(top+bottom)/2),PITCH);c=s.camera;shoot(s,'suelo')

# ───────── herramientas ─────────
def utiles():
    def lights():area((-4,-7,6),3,700);area((5,-5,-1),4,120,(.82,.9,1))
    def steel():m,b=mat('acero',(.66,.66,.67),.28,1);bumps(m,b,[(30,3,0,.003,.3)]);return m
    # rodillo: la funda va aparte, blanca, para teñirla con el color que está pintando
    for part in ('rodillo-funda','rodillo-hierro'):
        s=clean(256);st=steel();h,hb=mat('goma',(.05,.045,.04),.5)
        if part=='rodillo-hierro':
            tube([(0,0,-1.0),(0,0,-.62),(0,0,-.56),(.05,0,-.52),(.55,0,-.52),(.60,0,-.50),(.62,0,-.45),(.62,0,-.08),(.60,0,-.02),(.55,0,0)],.028,st);tube([(0,0,-1.1),(0,0,-.68)],.075,h)
        else:
            m,b=mat('lana',(.86,.86,.86),1);random.seed(2);bpy.ops.mesh.primitive_cylinder_add(radius=.15,depth=1.0,rotation=(0,math.pi/2,0),vertices=64);bpy.context.object.data.materials.append(m)
            cu=bpy.data.curves.new('p','CURVE');cu.dimensions='3D';cu.bevel_depth=.007;cu.bevel_resolution=1;cu.materials.append(m)
            for _ in range(9000):
                a=random.uniform(0,TAU);x=random.uniform(-.5,.5);sp=cu.splines.new('POLY');sp.points.add(2)
                for i,q in enumerate((.14,.18,.205)):sp.points[i].co=(x+random.uniform(-.02,.02)*i,q*math.cos(a+.08*i),q*math.sin(a+.08*i),1)
            link(bpy.data.objects.new('p',cu))
        lights();camera(s,1.5,1.5,240,(0,-.42));shoot(s,part)
    for part in ('brocha-pelo','brocha-mango'):
        s=clean(256);random.seed(3)
        if part=='brocha-mango':
            st=steel();bpy.ops.mesh.primitive_cylinder_add(radius=.20,depth=.26,location=(0,0,-.53),vertices=64);o=bpy.context.object;o.scale=(1,.62,1);o.data.materials.append(st);bpy.ops.object.shade_auto_smooth();q=o.modifiers.new('b','BEVEL');q.width=.015
            for z in (-.60,-.47):tube([(.202*math.cos(a),.127*math.sin(a),z) for a in [TAU*i/48 for i in range(49)]],.012,st)
            m,b=mat('haya',(.5,.3,.15),.45);wood(m,b,(.30,.15,.065),(.58,.35,.17));tube([(0,0,-.64-.46*i/12) for i in range(13)],.15,m,lambda t:1-.52*math.sin(t*math.pi/2))
        else:
            m,b=mat('cerda',(.84,.84,.84),.75);cu=bpy.data.curves.new('p','CURVE');cu.dimensions='3D';cu.bevel_depth=.0052;cu.bevel_resolution=1;cu.materials.append(m)
            for _ in range(3600):
                a=random.uniform(0,TAU);q=math.sqrt(random.random());bx,by=q*.185*math.cos(a),q*.112*math.sin(a);l=.52*(1-.22*q*q)+random.uniform(-.03,.02);sp=cu.splines.new('POLY');sp.points.add(3)
                for i in range(4):t=i/3;w=1+.32*math.sin(t*2.2);sp.points[i].co=(bx*w+random.uniform(-.004,.004),by*w,-.46+l*t,1);sp.points[i].radius=1-.6*t*t
            link(bpy.data.objects.new('p',cu))
        lights();camera(s,1.5,1.5,240,(0,-.42));shoot(s,part)
    s=clean(256);st=steel();tube([(0,0,-2),(0,0,2)],.045,st);lights();camera(s,.24,1.6,240);shoot(s,'vara')
    s=clean(256);m,b=mat('mango',(.62,.16,.07),.35);h,_=mat('goma',(.05,.045,.04),.5);tube([(0,0,-1.0),(0,0,.92)],.066,m);tube([(0,0,.9),(0,0,1.06)],.085,h);tube([(0,0,-1.08),(0,0,-.98)],.08,h);lights();camera(s,.4,2.3,240);shoot(s,'mango')

# ───────── el pintor ─────────
SK=(.72,.40,.26)
def smooth(p,n=18):
    """curva suave por los puntos dados"""
    p=[Vector(q) for q in p];p=[p[0]*2-p[1]]+p+[p[-1]*2-p[-2]];out=[]
    for i in range(1,len(p)-2):
        for k in range(n):
            t=k/n;a,b,c,d=p[i-1:i+3];out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return out+[p[-2]]
def figure(yaw=0,hands=None,lean=0,look=(0,0),step=0,stride=0,blink=(0,0),smile=1,grip=(1,1),bob=0,pole=None,bucket=None,axis=None):
    """yaw 0 mira a cámara; 180, a la pared. hands: (izquierda, derecha) en coordenadas del mundo, vistas por la cámara"""
    skin=clay('piel',SK);white=clay('blanco',(.86,.83,.77));apron=clay('mandil',(.045,.17,.135));trou=clay('pantalon',(.075,.085,.12));shoe=clay('zapato',(.035,.028,.026));hair=clay('pelo',(.055,.03,.02));red=clay('panuelo',(.62,.07,.035));eye,_=mat('ojo',(.006,.005,.005),.08);pink=clay('mejilla',(.78,.30,.22))
    R=Matrix.Rotation(yaw,4,'Z');body=Matrix.Translation((0,0,bob))@R@Matrix.Rotation(lean if abs(math.cos(yaw))>.5 and math.cos(yaw)>0 else -lean,4,'Y');objs=[]
    def put(o,M):o.matrix_world=M@Matrix.LocRotScale(o.location,o.rotation_euler,o.scale);return o
    B=lambda l,r,m,rot=None:put(ball(l,r,m,rot),body)
    # piernas: se clavan en el suelo aunque el cuerpo se incline
    for sd in (-1,1):
        sw=stride*sd;lift=max(0,step*sd)*.14+(max(0,math.cos(axis or 0)*sd)*.16 if stride else 0);hip=body@Vector((sd*.27,0,.98));foot=R@Vector((sd*.30,-sw,.17+lift));kn=(hip+foot)/2+R@Vector((sd*.03,-.10-.12*lift/.14,0));tube(smooth([hip,kn,foot]),.215,trou,lambda t:1-.10*t)
        put(ball((sd*.32,-sw-.12,.15+lift),(.215,.37,.16),shoe,(.25*(sw),0,-sd*.14)),R)
    B((0,.02,1.42),(.63,.52,.74),white)
    # mandil: peto delante, cinta y lazo detrás
    import bmesh
    o=ball((0,.0,1.33),(.655,.555,.72),apron,None,96);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.y>-.02 or (v.co.z>.42 and abs(v.co.x)>.52) or v.co.z>.78],context='VERTS');bm.to_mesh(o.data);bm.free();g=o.modifiers.new('g','SOLIDIFY');g.thickness=.06;g.offset=1;g2=o.modifiers.new('r','BEVEL');g2.width=.02;g2.segments=3;put(o,body)
    ring=lambda z,rx,ry,a0,a1,n=40:[body@Vector((rx*math.sin(a0+(a1-a0)*i/n),-ry*math.cos(a0+(a1-a0)*i/n),z)) for i in range(n+1)]
    tube(ring(1.28,.66,.56,math.radians(80),math.radians(280)),.045,apron)
    for sd in (-1,1):
        tube([body@Vector(q) for q in smooth([(0,.57,1.28),(sd*.16,.66,1.42),(sd*.34,.62,1.38),(sd*.27,.62,1.22),(0,.58,1.28)])],.042,apron);tube([body@Vector(q) for q in smooth([(0,.58,1.27),(sd*.10,.63,1.10),(sd*.17,.60,.92)])],.040,apron)
    B((0,.60,1.28),(.075,.06,.07),apron)
    # pañuelo al cuello con nudo
    tube(ring(2.02,.40,.38,0,TAU,48),.105,red);B((0,-.44,1.96),(.10,.08,.09),red)
    for sd in (-1,1):B((sd*.10,-.46,1.84),(.06,.045,.13),red,(0,-sd*.5,0))
    # cabeza
    H=body@Matrix.Translation((0,0,2.10))@Matrix.Rotation(look[0],4,'Z')@Matrix.Rotation(look[1],4,'X')@Matrix.Rotation(lean*.35*(1 if math.cos(yaw)>0 else -1),4,'Y')@Matrix.Translation((0,0,.42));h=lambda l,r,m,rot=None:put(ball(l,r,m,rot),H);T=lambda p,r,m,tp=None:tube([H@Vector(q) for q in p],r,m,tp)
    h((0,0,0),(.57,.53,.55),skin)
    for sd in (-1,1):h((sd*.565,.02,-.04),(.10,.075,.14),skin);h((sd*.33,-.43,-.13),(.10,.045,.075),pink,(0,0,sd*.6))
    h((0,-.56,-.05),(.105,.12,.095),skin)
    for sd,bl in ((-1,blink[0]),(1,blink[1])):
        if bl>.5:T(smooth([(sd*.10,-.525,.10),(sd*.20,-.545,.065),(sd*.30,-.485,.10)]),.022,shoe)
        else:h((sd*.20,-.475,.10),(.070,.05,.085*(1-bl)),eye);h((sd*.20+.024,-.524,.132),(.017,.010,.019),clay('blanco',(1,1,1)))
        up=.03 if smile>1 else 0;T(smooth([(sd*.10,-.52,.255+up),(sd*.20,-.51,.295+up),(sd*.31,-.455,.25+up)]),.030,hair,lambda t:.7+.5*math.sin(t*math.pi))
    w=.17+.05*smile;T(smooth([(-w,-.462,-.20),(-w*.5,-.478,-.265-.02*smile),(0,-.474,-.285-.03*smile),(w*.5,-.478,-.265-.02*smile),(w,-.462,-.20)]),.024,clay('boca',(.25,.05,.035)),lambda t:.55+.6*math.sin(t*math.pi))
    # pelo por detrás: churros de plastilina, uno a uno
    random.seed(5)
    for i in range(26):
        a=math.radians(-104+208*i/25);x,y=math.sin(a),math.cos(a);z1=-.30-.10*math.cos(a)+random.uniform(-.04,.03);T(smooth([(x*.50,y*.47,.30),(x*.615,y*.575,.08),(x*.60,y*.56,z1*.55),(x*.50+random.uniform(-.03,.03),y*.49,z1)],8),.066,hair,lambda t:1-.45*t)
    # gorro
    put(ball((0,.02,.36),(.555,.52,.13),white),H);cy=[H@Vector((.0,.02,.36)),H@Vector((0,.02,.64))];tube(cy,.50,white,None,12)
    for i in range(9):a=TAU*i/9;h((.30*math.cos(a),.02+.29*math.sin(a),.80),(.285,.275,.27),white)
    h((0,.02,.93),(.40,.38,.24),white)
    # brazos: churro de manga y mano que agarra
    sh=[body@Vector((sd*.56,0,1.80)) for sd in (-1,1)];sh.sort(key=lambda v:v.x)
    if hands:
        for k,(S,hd) in enumerate(zip(sh,hands)):
            E=Vector(hd);d=E-S;rest=max(0,1.42-d.length);mid=(S+E)/2+Vector(((-1 if k==0 else 1)*rest*.75,-.08,-rest*.95-.10));p=[S*(1-t)**2+mid*2*t*(1-t)+E*t*t for t in [i/40 for i in range(41)]];cut=int(len(p)*.80);ball(S,.207,white);tube(p[:cut+1],.205,white,lambda t:1-.24*t,8);tube([p[cut-2],p[cut-1],p[cut],p[cut+1]],.185,white);tube(p[cut:],.115,skin)
            dr=(p[-1]-p[-4]).normalized();ball(E,(.165,.15,.165),skin)
            if pole and grip[k]:
                ax=(Vector(pole[1])-Vector(pole[0])).normalized();side=ax.cross(Vector((0,-1,0))).normalized();cam=Vector((0,-1,0))
                for j in range(4):c=E+ax*(-.12+.08*j);tube(smooth([c-side*.13+cam*.02,c-side*.09+cam*.14,c+side*.05+cam*.155,c+side*.14+cam*.05],6),.046,skin)
            elif not grip[k]:   # mano abierta o pulgar
                if grip[k]==0:
                    for j in range(4):a=math.radians(-34+22*j);tube([E,E+Vector((math.sin(a)*.30,-.02,math.cos(a)*.30))],.052,skin)
                    tube([E,E+Vector(((-1 if k else 1)*.26,-.02,.06))],.055,skin)
    if pole:
        a,b2=Vector(pole[0]),Vector(pole[1])
        if pole[2]:m,_=mat('mango',(.62,.16,.07),.35);tube([a,b2],.066,m,None,8)
    if bucket:
        c=Vector(bucket);m,b=mat('chapa',(.62,.62,.62),.36,1);pts=[c+Vector((0,0,z)) for z in (-.78,-.30)];tube(pts,.27,m,lambda t:.80+.2*t,12);tube([c+Vector((.275*math.cos(a),.275*math.sin(a),-.30)) for a in [TAU*i/40 for i in range(41)]],.022,m);tube(smooth([c+Vector((-.27,0,-.32)),c+Vector((-.20,0,-.08)),c+Vector((0,0,0)),c+Vector((.20,0,-.08)),c+Vector((.27,0,-.32))]),.014,m);pm,_=mat('pintura',(.72,.30,.12),.25);tube([c+Vector((0,0,-.33)),c+Vector((0,0,-.295))],.255,pm,None,12)
TH=[-36,-24,-12,0,12,24,36]
def frames():
    F=[]
    g=lambda lv:Vector((.82,.60,2.30+.42*lv))
    # pintar: siete ángulos, dos alturas, dos apoyos
    for lv in (0,1):
        for st in (0,1):
            for t in TH:
                a=math.radians(t);d=Vector((math.sin(a),0,math.cos(a)));G=g(lv)
                F.append(dict(yaw=math.pi,hands=(G+d*.40,G-d*.46),lean=a*.16,look=(-a*.45,-.20-.10*lv),step=(0,.9)[st]*(1 if t<=0 else -1),pole=(G-d,G+d,False),bob=.03*st))
    # entra andando de perfil, con la vara al hombro y el cubo
    for i in range(8):
        p=TAU*i/8;F.append(dict(yaw=math.pi/2,axis=p,stride=.42*math.sin(p)+1e-6,bob=.05*abs(math.cos(p)),lean=.0,look=(0,0),hands=((-.10+.10*math.sin(p),.62,1.02),(.42,-.50,1.72)),pole=((.95,-.52,1.30),(-1.25,-.44,2.62),True),bucket=(-.10+.10*math.sin(p),.62,1.0)))
    # se vuelve hacia la pared (3), y al acabar hacia quien mira (4)
    for y,h0,h1 in ((110,(-.2,.62,1.2),(.62,-.25,1.8)),(140,(.2,.62,2.0),(.80,.25,1.75)),(165,(.62,.62,2.55),(.82,.55,1.80))):F.append(dict(yaw=math.radians(y),hands=(h0,h1),look=(0,-.05),pole=((.86,.3,.45),(.80,.5,2.7),True)))
    P=lambda x,yy=-.35:((x,yy,.10),(x,yy,2.30),True)
    for y,x in ((150,.86),(105,.90),(60,.94),(25,.96)):F.append(dict(yaw=math.radians(y),hands=((-.70,-.05,1.05),(x,-.35 if y<90 else .3,1.62)),grip=(2,1),look=(math.radians(-14 if y>50 else 0),0),pole=P(x,-.35 if y<90 else .3)))
    # de frente: respira, sonríe, guiña y levanta el pulgar
    rest=(-.74,-.10,1.02);hold=(.98,-.36,1.62)
    for k in (dict(),dict(bob=-.02,blink=(1,1)),dict(h=(-.98,-.42,1.55)),dict(h=(-1.08,-.52,2.10),smile=1.7),dict(h=(-1.08,-.52,2.16),smile=2,blink=(0,1),lean=.05),dict(h=(-1.08,-.52,2.10),smile=2)):
        k=dict(k);h=k.pop('h',rest);F.append({**dict(yaw=0,hands=(h,hold),grip=(3 if h[2]>2 else 2,1),look=(0,-.02),pole=P(.98)),**k})
    return F
def pintor(only=None):
    F=frames();print('FOTOGRAMAS',len(F))
    for i,f in enumerate(F):
        if only and i not in only:continue
        s=clean(128);thumb=f['grip'][0]==3 if 'grip' in f else False;figure(**f)
        if thumb:E=Vector(f['hands'][0]);tube([E+Vector((.02,-.03,.05)),E+Vector((0,-.04,.36))],.075,clay('piel',SK),lambda t:1.05-.25*t,8)
        catcher((0,1.05,0),(math.pi/2,0,0));catcher((0,0,0),(0,0,0));area((-5.5,-8,9),2.6,1250,(1,.92,.81),(0,0,1.6));area((6,-7,3),5,200,(.82,.89,1),(0,0,1.6));camera(s,4.8,4.5,150,(0,1.98),PITCH);shoot(s,f'pintor-{i:02d}')
for w in WHAT:
    if w.startswith('pintor:'):a,b=w[7:].split('-');pintor(range(int(a),int(b)+1))
    else:globals()[w]()
