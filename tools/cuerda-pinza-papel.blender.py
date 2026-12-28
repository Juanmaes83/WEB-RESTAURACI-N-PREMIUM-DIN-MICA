"""Cuerda de yute, pinza de madera y papel de algodón: material 3D propio, sin IA y sin archivos de terceros.
     blender -b --factory-startup -P tools/cuerda-pinza-papel.blender.py -- <carpeta> [cuerda] [pinza] [papel] [pared] [clavo]
   · cuerda: tramo que encaja consigo mismo por los lados (tres cabos trenzados, hilos y pelusa), fondo transparente
   · pinza: de frente, cerrada, madera de haya y muelle de acero, fondo transparente
   · papel: hoja de algodón prensada, luz rasante
   · pared: cal pasada a llana con luz de tarde; encaja consigo misma por los lados
   · clavo: cabeza de hierro forjado, fondo transparente
   Ver docs/LA-CUERDA-Y-LA-ENTRADA.md"""
import bpy,sys,math,random
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:];OUT=args[0];WHAT=args[1:] or ['cuerda','pinza','papel','pared','clavo'];TAU=math.tau

def clean():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=384;s.cycles.use_denoising=True
    try:
        p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
        for d in p.devices:d.use=True
        s.cycles.device='GPU'
    except Exception as e:print('CPU',e)
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.image_settings.color_depth='16'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,.95,.88,1);w.node_tree.nodes['Background'].inputs[1].default_value=.35;return s
def area(loc,size,power,color=(1,.93,.82),to=(0,0,0)):
    l=bpy.data.lights.new('a','AREA');l.size=size;l.energy=power;l.color=color;o=bpy.data.objects.new('a',l);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def camera(s,w,h,px,loc=(0,-10,0),rot=(math.pi/2,0,0)):
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=max(w,h);o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;s.camera=o;s.render.resolution_x=round(px*w/max(w,h));s.render.resolution_y=round(px*h/max(w,h));s.render.resolution_percentage=100
def mat(name,color,rough=.8,metal=0,sheen=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*color,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if sheen and 'Sheen Weight' in b.inputs:b.inputs['Sheen Weight'].default_value=sheen
    return m,b
def tube(pts,r,m,taper=None):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=1;c.bevel_resolution=2;c.use_fill_caps=True;s=c.splines.new('POLY');s.points.add(len(pts)-1)
    for i,p in enumerate(pts):s.points[i].co=(*p,1);s.points[i].radius=r if taper is None else r*taper(i/(len(pts)-1))
    s.use_smooth=True;o=bpy.data.objects.new('t',c);o.data.materials.append(m);bpy.context.collection.objects.link(o);return o

def cuerda():
    s=clean();s.render.film_transparent=True;random.seed(7);P=3.0;R=.27;r=.295   # paso, distancia de cada cabo al eje, radio del cabo
    tones=[mat(f'y{i}',c,.92,0,.7)[0] for i,c in enumerate([(.40,.255,.125),(.47,.31,.155),(.34,.21,.10),(.53,.365,.20),(.43,.285,.15),(.29,.175,.08)])]
    N=150;X=lambda i:-P+3*P*i/(3*N)-P/2
    def centre(k,x):a=TAU*(x/P)+TAU*k/3;return a,Vector((x,R*math.cos(a),R*math.sin(a)))
    for k in range(3):
        rings=[(r*.9,46),(r*.78,34),(r*.5,14)]
        for ring,(q,n) in enumerate(rings):
            for j in range(n):
                f=TAU*j/n+random.uniform(-.09,.09);th=r*(.075 if ring<2 else .2)*random.uniform(.7,1.25);w1,w2=random.uniform(0,TAU),random.uniform(0,TAU);am=random.uniform(.004,.016);pts=[]
                for i in range(3*N+1):
                    x=X(i);a,c=centre(k,x);b=f-TAU*2*(x/P)+a;q2=q+am*math.sin(TAU*3*x/P+w1)+am*.7*math.sin(TAU*7*x/P+w2)
                    pts.append(c+Vector((0,q2*math.cos(b),q2*math.sin(b))))
                tube(pts,th,random.choice(tones))
    # pelusa: pelos finos que se escapan, repetidos en los tramos vecinos para que el corte encaje
    for _ in range(1500):
        x=random.uniform(-P/2,P/2);k=random.randrange(3);a0=random.uniform(0,TAU);l=random.uniform(.06,.34);d=random.choice((-1,1));lift=random.uniform(.01,.13)*random.random()+.01;curl=random.uniform(-1.4,1.4);m=random.choice(tones);base=[]
        for i in range(9):
            t=i/8;xx=x+d*l*t;_,c=centre(k,xx);ang=a0+curl*t;rad=r*1.0+lift*t*t;base.append(c+Vector((0,rad*math.cos(ang),rad*math.sin(ang))))
        for z in (-P,0,P):tube([p+Vector((z,0,0)) for p in base],.0034,m,lambda t:1-.75*t)
    area((-3,-6,7),4,900);area((5,-5,-2),5,120,(.8,.88,1));camera(s,P,1.5,1536);s.render.filepath=OUT+'/cuerda.png';bpy.ops.render.render(write_still=True)

def wood(m,b,scale=1):
    n=m.node_tree;N=n.nodes;L=n.links;tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(9*scale,9*scale,.55*scale);L.new(tc.outputs['Object'],mp.inputs[0])
    a=N.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=3.2;a.inputs['Detail'].default_value=9;a.inputs['Distortion'].default_value=.5;L.new(mp.outputs[0],a.inputs[0]);r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.3;e[0].color=(.36,.20,.095,1);e[1].position=.72;e[1].color=(.66,.445,.26,1);L.new(a.outputs[0],r.inputs[0])
    mp2=N.new('ShaderNodeMapping');mp2.inputs['Scale'].default_value=(60,60,2.6);L.new(tc.outputs['Object'],mp2.inputs[0]);f=N.new('ShaderNodeTexNoise');f.inputs['Scale'].default_value=4;f.inputs['Detail'].default_value=5;L.new(mp2.outputs[0],f.inputs[0]);x=N.new('ShaderNodeMixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=.55;r2=N.new('ShaderNodeValToRGB');r2.color_ramp.elements[0].position=.34;r2.color_ramp.elements[0].color=(.35,.27,.2,1);r2.color_ramp.elements[1].position=.5;L.new(f.outputs[0],r2.inputs[0]);L.new(r.outputs[0],x.inputs[1]);L.new(r2.outputs[0],x.inputs[2]);L.new(x.outputs[0],b.inputs['Base Color'])
    bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.35;bp.inputs['Distance'].default_value=.02;L.new(f.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
def pinza():
    s=clean();s.render.film_transparent=True;m,b=mat('haya',(.6,.4,.22),.62);wood(m,b);steel,_=mat('acero',(.62,.62,.64),.24,1)
    def leg(sign):
        # perfil visto de lado (y = fondo, z = alto): boca abajo, cola arriba, con la garganta de la cuerda y el rebaje del muelle
        side=[(.03,-3.6),(.52,-3.6),(.62,-3.3),(.62,-.35),(.50,-.22),(.50,.22),(.62,.35),(.62,3.35),(.52,3.6),(.34,3.6),(.16,.5),(.03,.1),(.03,-1.55),(.2,-1.75),(.2,-2.15),(.03,-2.35)];hw=.52
        v=[(x,-sign*y,z) for x in (-hw,hw) for y,z in side];n=len(side);f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
        me=bpy.data.meshes.new('l');me.from_pydata(v,[],f);me.validate();o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o);me.materials.append(m);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent();bpy.ops.object.mode_set(mode='OBJECT');q=o.modifiers.new('b','BEVEL');q.width=.055;q.segments=4;q.limit_method='ANGLE';o.select_set(False);return o
    leg(1);k=leg(-1);k.location=(.03,.02,.04)
    w=.07
    for z in (-.12,.0,.12):tube([(x,-.60-(.03 if abs(x)<.5 else 0),z+.02*x) for x in [i/10 for i in range(-6,7)]],w,steel)      # las vueltas del muelle cruzan por delante
    for sx,z0 in ((-1,.12),(1,-.12)):   # cada punta dobla por el canto y se clava en el rebaje de su madera
        tube([(sx*.58,-.61,z0),(sx*.625,-.58,z0),(sx*.64,-.50,z0*.9),(sx*.64,-.30,z0*.5),(sx*.64,-.1,0)],w,steel)
    area((-4,-7,6),3.5,900);area((5,-4,1),4,160,(.82,.9,1));area((0,-3,-6),4,60);camera(s,1.9,7.7,1400);s.render.filepath=OUT+'/pinza.png';bpy.ops.render.render(write_still=True)

def papel():
    s=clean();s.view_settings.view_transform='Standard';s.view_settings.look='None';s.view_settings.exposure=-.72;s.cycles.use_denoising=False;s.cycles.samples=768;bpy.ops.mesh.primitive_plane_add(size=14);o=bpy.context.object;m,b=mat('algodon',(.93,.90,.84),.95,0,.1);o.data.materials.append(m);N=m.node_tree.nodes;L=m.node_tree.links;tc=N.new('ShaderNodeTexCoord');prev=None
    for sc,det,dist,st in ((1.1,3,.10,.30),(16,8,.028,.55),(85,4,.008,.55)):
        t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc;t.inputs['Detail'].default_value=det;L.new(tc.outputs['Object'],t.inputs[0]);p=N.new('ShaderNodeBump');p.inputs['Distance'].default_value=dist;p.inputs['Strength'].default_value=st;L.new(t.outputs[0],p.inputs['Height'])
        if prev:L.new(prev.outputs[0],p.inputs['Normal'])
        prev=p
    L.new(prev.outputs[0],b.inputs['Normal'])
    # fibras sueltas del algodón
    f=N.new('ShaderNodeTexNoise');f.inputs['Scale'].default_value=38;f.inputs['Detail'].default_value=2;f.inputs['Distortion'].default_value=3.5;L.new(tc.outputs['Object'],f.inputs[0]);r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.27;e[0].color=(.86,.80,.70,1);e[1].position=.36;e[1].color=(.93,.90,.84,1);L.new(f.outputs[0],r.inputs[0]);L.new(r.outputs[0],b.inputs['Base Color'])
    area((-16,10,8),9,6200,(1,.965,.91));area((10,-8,14),10,2600,(1,.98,.95));camera(s,8,8,1600,(0,0,10),(0,0,0));s.render.filepath=OUT+'/papel.png';bpy.ops.render.render(write_still=True)
def pared():
    s=clean();s.view_settings.view_transform='Standard';s.view_settings.look='None';s.cycles.use_denoising=False;s.cycles.samples=768;W,H=16,9;bpy.ops.mesh.primitive_plane_add(size=26);o=bpy.context.object;m,b=mat('cal',(.80,.755,.68),.97);o.data.materials.append(m);N=m.node_tree.nodes;L=m.node_tree.links;tc=N.new('ShaderNodeTexCoord');prev=None
    # llana a mano: ondas anchas, pasadas cruzadas y grano fino. Se repite por los lados (ruido 4D en círculo)
    sep=N.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Object'],sep.inputs[0])
    def trig(op):
        a=N.new('ShaderNodeMath');a.operation='MULTIPLY';a.inputs[1].default_value=TAU/W;L.new(sep.outputs[0],a.inputs[0]);b2=N.new('ShaderNodeMath');b2.operation=op;L.new(a.outputs[0],b2.inputs[0]);c=N.new('ShaderNodeMath');c.operation='MULTIPLY';c.inputs[1].default_value=W/TAU;L.new(b2.outputs[0],c.inputs[0]);return c.outputs[0]
    v=N.new('ShaderNodeCombineXYZ');L.new(trig('COSINE'),v.inputs[0]);L.new(trig('SINE'),v.inputs[1]);L.new(sep.outputs[1],v.inputs[2])
    for sc,det,dis,dist,st in ((.4,2,.4,.5,.42),(1.1,2,.5,.06,.4),(6,3,.3,.010,.4),(48,4,0,.006,.6)):
        t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc;t.inputs['Detail'].default_value=det;t.inputs['Distortion'].default_value=dis;L.new(v.outputs[0],t.inputs[0]);p=N.new('ShaderNodeBump');p.inputs['Distance'].default_value=dist;p.inputs['Strength'].default_value=st;L.new(t.outputs[0],p.inputs['Height'])
        if prev:L.new(prev.outputs[0],p.inputs['Normal'])
        prev=p
    L.new(prev.outputs[0],b.inputs['Normal'])
    c=N.new('ShaderNodeTexNoise');c.inputs['Scale'].default_value=.8;c.inputs['Detail'].default_value=5;L.new(v.outputs[0],c.inputs[0]);r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.35;e[0].color=(.80,.735,.635,1);e[1].position=.68;e[1].color=(.88,.83,.75,1);L.new(c.outputs[0],r.inputs[0]);L.new(r.outputs[0],b.inputs['Base Color'])
    su=bpy.data.lights.new('sol','SUN');su.energy=4.4;su.angle=.10;su.color=(1,.91,.78);so=bpy.data.objects.new('sol',su);bpy.context.collection.objects.link(so);so.rotation_euler=(math.radians(-62),math.radians(-44),0)
    camera(s,W,H,2048,(0,0,10),(0,0,0));s.render.filepath=OUT+'/pared.png';bpy.ops.render.render(write_still=True)
def clavo():
    s=clean();s.render.film_transparent=True;m,b=mat('hierro',(.17,.15,.13),.5,1);bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=.5);o=bpy.context.object;o.scale=(1,.34,1);o.data.materials.append(m);bpy.ops.object.shade_smooth()
    N=m.node_tree.nodes;L=m.node_tree.links;t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=5;t.inputs['Detail'].default_value=6;p=N.new('ShaderNodeBump');p.inputs['Strength'].default_value=.5;p.inputs['Distance'].default_value=.05;L.new(t.outputs[0],p.inputs['Height']);L.new(p.outputs[0],b.inputs['Normal'])
    area((-4,-6,6),3,700);area((5,-5,-3),4,90,(.85,.92,1));camera(s,1.1,1.1,256);s.render.filepath=OUT+'/clavo.png';bpy.ops.render.render(write_still=True)
for w in WHAT:globals()[w]()
