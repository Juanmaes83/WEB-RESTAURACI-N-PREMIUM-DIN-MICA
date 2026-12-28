"""F6 · El tocadiscos de las noches: plato, vinilo y brazo vistos justo desde arriba. Diseño y render propios (Cycles), sin marca, sin IA y sin archivos de terceros
   (la madera es assets/momentos/mesa.webp, que ya estaba en el repositorio).
     pip install bpy==5.3.1     →   python tools/tocadiscos.blender.py <carpeta> [muestras] [px por dm] [base|vinilo|brazo …]
   Visto en vertical, el brillo de un vinilo no gira con él: depende de la luz. Por eso el vinilo es una imagen quieta y solo gira la galleta, que la pone la página.
   Salen base.png, vinilo.png (con todo puesto; la página usa el anillo) y brazo-NN.png (el brazo con su sombra, cada 4 grados). Medidas en brazo.json"""
import bpy,sys,math,json,os
from mathutils import Vector
A=sys.argv[1:];OUT=os.path.abspath(A[0]);SAM=int(A[1]) if len(A)>1 else 96;PX=int(A[2]) if len(A)>2 else 300;WHAT=A[3:] or ['base','vinilo','brazo']
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));MESA=os.path.join(ROOT,'assets/momentos/mesa.webp')
W,H=6.4,4.4;C=Vector((-.42,0));P=Vector((1.62,1.02));L=2.36;RV=1.5;RL=.5
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=SAM;s.cycles.use_denoising=True;s.cycles.max_bounces=8
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
s.render.resolution_x=int(W*PX);s.render.resolution_y=int(H*PX)
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(1,.88,.74,1);b.inputs[1].default_value=.22
def add(o):bpy.context.collection.objects.link(o);return o
def area(loc,size,power,color,to=(0,0,0),sy=None):
    l=bpy.data.lights.new('l','AREA');l.size=size;l.energy=power;l.color=color
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=add(bpy.data.objects.new('l',l));o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
area((-4.4,3.8,6.2),1.2,760,(1,.88,.72));area((4.8,1.2,5.5),.7,120,(1,.94,.86),sy=3.2);area((-1,-6,4.5),2.6,70,(.86,.92,1))
def mat(n,c,r,metal=0,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;q=m.node_tree.nodes['Principled BSDF'];q.inputs['Base Color'].default_value=(*c,1);q.inputs['Roughness'].default_value=r;q.inputs['Metallic'].default_value=metal
    for a,v in k.items():q.inputs[a.replace('_',' ')].default_value=v
    return m,q,m.node_tree
def radial(nt,q,an,rings,rough,var):
    """torneado: anisotropía en círculo y un grano que solo cambia con el radio"""
    N,K=nt.nodes,nt.links;t=N.new('ShaderNodeTangent');t.direction_type='RADIAL';t.axis='Z';K.new(t.outputs[0],q.inputs['Tangent']);q.inputs['Anisotropic'].default_value=an
    g=N.new('ShaderNodeTexCoord');v=N.new('ShaderNodeVectorMath');v.operation='MULTIPLY';v.inputs[1].default_value=(1,1,0);K.new(g.outputs['Object'],v.inputs[0]);d=N.new('ShaderNodeVectorMath');d.operation='LENGTH';K.new(v.outputs[0],d.inputs[0])
    n=N.new('ShaderNodeTexNoise');n.noise_dimensions='1D';n.inputs['Scale'].default_value=rings;n.inputs['Detail'].default_value=8;K.new(d.outputs['Value'],n.inputs['W']);m=N.new('ShaderNodeMapRange');m.inputs['From Min'].default_value=.3;m.inputs['From Max'].default_value=.7;m.inputs['To Min'].default_value=rough-var;m.inputs['To Max'].default_value=rough+var;K.new(n.outputs[0],m.inputs[0]);K.new(m.outputs[0],q.inputs['Roughness']);return d
wood,q,nt=mat('mesa',(1,1,1),.5);i=nt.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(MESA);hs=nt.nodes.new('ShaderNodeHueSaturation');hs.inputs['Value'].default_value=.62;hs.inputs['Saturation'].default_value=.95;nt.links.new(i.outputs[0],hs.inputs['Color']);nt.links.new(hs.outputs[0],q.inputs['Base Color']);bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.12;bp.inputs['Distance'].default_value=.02;nt.links.new(i.outputs[0],bp.inputs['Height']);nt.links.new(bp.outputs[0],q.inputs['Normal'])
ivory,_,_=mat('laca',(.74,.66,.52),.32,Coat_Weight=.5,Coat_Roughness=.12);alu,q,nt=mat('aluminio',(.80,.79,.77),.28,1);radial(nt,q,.75,60,.27,.07);steel,_,_=mat('acero',(.78,.77,.75),.16,1);dark,_,_=mat('negro',(.018,.017,.017),.42);rubber,q,nt=mat('goma',(.022,.021,.02),.72)
d=radial(nt,q,0,30,.7,.05);wv=nt.nodes.new('ShaderNodeMath');wv.operation='SINE';ml=nt.nodes.new('ShaderNodeMath');ml.operation='MULTIPLY';ml.inputs[1].default_value=95;nt.links.new(d.outputs['Value'],ml.inputs[0]);nt.links.new(ml.outputs[0],wv.inputs[0]);bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.5;bp.inputs['Distance'].default_value=.012;nt.links.new(wv.outputs[0],bp.inputs['Height']);nt.links.new(bp.outputs[0],q.inputs['Normal'])
brass,q,nt=mat('laton',(.72,.49,.19),.24,1);radial(nt,q,.6,50,.24,.06);vinyl,q,nt=mat('vinilo',(.008,.007,.008),.25,Specular_IOR_Level=.95);radial(nt,q,.93,24,.24,.10);paper,_,_=mat('galleta',(.78,.70,.55),.7);red,_,_=mat('piloto',(.9,.12,.03),.4,Emission_Strength=6);red.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,.16,.04,1)
def smooth(o,bev=0,seg=4):
    for f in o.data.polygons:f.use_smooth=True
    if bev:
        m=o.modifiers.new('b','BEVEL');m.width=bev;m.segments=seg;m.limit_method='ANGLE';m.angle_limit=math.radians(40);m.harden_normals=True
    return o
def cyl(x,y,z,r,h,m,bev=.012,v=160):bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=v,location=(x,y,z+h/2));o=bpy.context.object;o.data.materials.append(m);return smooth(o,bev)
def box(x,y,z,a,b_,h,m,bev=.03):bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+h/2));o=bpy.context.object;o.scale=(a,b_,h);bpy.ops.object.transform_apply(location=False,scale=True);o.data.materials.append(m);return smooth(o,bev,6)
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,0,0));t=bpy.context.object;t.scale=(9.6,6.4,1);t.data.materials.append(wood)
set_=[t]
# cuerpo: laca marfil con esquinas redondas
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,.36));o=bpy.context.object;o.scale=(4.74,3.7,.56);bpy.ops.object.transform_apply(location=False,scale=True)
m=o.modifiers.new('v','BEVEL');m.width=.26;m.segments=14;m.limit_method='WEIGHT';at=o.data.attributes.new('bevel_weight_edge','FLOAT','EDGE')
for e in o.data.edges:
    a,b2=[o.data.vertices[k].co for k in e.vertices];at.data[e.index].value=1 if abs(a.z-b2.z)>.3 else 0
o.data.materials.append(ivory);smooth(o,.035,5);set_.append(o);TOP=.64
set_+=[cyl(C.x,C.y,TOP,1.62,.02,dark),cyl(C.x,C.y,TOP+.02,1.56,.16,alu,.02,256),cyl(C.x,C.y,TOP+.18,1.49,.03,rubber,.01,256)]
Z=TOP+.21
for k in range(180):   # puntos del estroboscopio en el canto
    a=k*math.tau/180;bpy.ops.mesh.primitive_cylinder_add(radius=.008,depth=.004,vertices=10,location=(C.x+1.527*math.cos(a),C.y+1.527*math.sin(a),TOP+.181));bpy.context.object.data.materials.append(dark);set_.append(bpy.context.object)
spindle=[cyl(C.x,C.y,Z,.036,.12,steel,.012,48)]
# mandos: botón de marcha, dos velocidades, adaptador de 45 y piloto
set_+=[cyl(-2.02,-1.5,TOP,.2,.05,brass,.012),cyl(-2.02,-1.5,TOP+.05,.155,.05,brass,.02),cyl(-1.58,-1.62,TOP,.065,.05,steel),cyl(-1.38,-1.62,TOP,.065,.05,steel),cyl(-2.04,1.5,TOP,.19,.05,alu),cyl(-2.04,1.5,TOP+.05,.045,.012,dark),cyl(-2.02,-1.12,TOP,.026,.02,red,.004,32)]
# torre del brazo y reposo
set_+=[cyl(P.x,P.y,TOP,.34,.05,alu,.012),cyl(P.x,P.y,TOP+.05,.23,.12,alu,.02)]
rest=(P.x,P.y-1.36);set_+=[cyl(rest[0]+.13,rest[1],TOP,.05,.2,steel),box(rest[0]+.05,rest[1],TOP+.19,.24,.07,.03,dark,.01)]
disc=[cyl(C.x,C.y,Z,RV,.022,vinyl,.006,256)];lab=cyl(C.x,C.y,Z+.022,RL,.003,paper,.001,200)
# brazo: un vacío en el eje y todo colgado de él, apuntando a −Y
hub=add(bpy.data.objects.new('eje',None));hub.location=(P.x,P.y,0);ZA=TOP+.27;arm=[]
def tube(pts,r,m):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=8;c.resolution_u=24;p=c.splines.new('BEZIER');p.bezier_points.add(len(pts)-1)
    for q,v in zip(p.bezier_points,pts):q.co=v;q.handle_left_type=q.handle_right_type='AUTO'
    c.use_fill_caps=True;o=add(bpy.data.objects.new('t',c));o.data.materials.append(m);return o
arm.append(tube([(0,.50,ZA),(0,.1,ZA),(0,-.5,ZA),(.055,-1.1,ZA),(.03,-1.7,ZA),(-.05,-2.05,ZA-.01)],.036,steel))
def rel(o):o.location=o.location;return o
arm+=[cyl(0,0,TOP+.17,.16,.2,steel,.03,96),cyl(0,0,TOP+.37,.07,.03,brass,.01,64)]
bpy.ops.mesh.primitive_cylinder_add(radius=.155,depth=.34,vertices=128,location=(0,.55,ZA),rotation=(math.pi/2,0,0));o=bpy.context.object;o.data.materials.append(steel);arm.append(smooth(o,.025))
bpy.ops.mesh.primitive_cylinder_add(radius=.158,depth=.05,vertices=128,location=(0,.41,ZA),rotation=(math.pi/2,0,0));o=bpy.context.object;o.data.materials.append(dark);arm.append(smooth(o,.008))
hs=box(-.075,-2.2,ZA-.055,.155,.34,.05,dark,.02);hs.rotation_euler=(0,0,math.radians(-13));cart=box(-.08,-2.23,ZA-.15,.12,.2,.1,brass,.012);cart.rotation_euler=hs.rotation_euler;tab=tube([(.0,-2.2,ZA-.03),(.13,-2.2,ZA-.02),(.19,-2.26,ZA+.03)],.011,steel);arm+=[hs,cart,tab]
for o in arm:o.parent=hub
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=W;co=add(bpy.data.objects.new('c',cam));co.location=(0,0,9);s.camera=co
hide=lambda l,v:[setattr(o,'hide_render',v) for o in l]
def go(n):s.render.filepath=os.path.join(OUT,n);bpy.ops.render.render(write_still=True)
# ángulo del brazo para que la aguja caiga a un radio dado (0 = en reposo, hacia abajo; crece hacia el plato)
N0=Vector((-.09,-2.3));LN=N0.length;a0=math.atan2(N0.y,N0.x);D=(P-C).length;aC=math.atan2(C.y-P.y,C.x-P.x)%math.tau
def ang(r):
    c=(LN*LN+D*D-r*r)/(2*LN*D);x=(aC+math.acos(max(-1,min(1,c))))%math.tau;return math.degrees((a0%math.tau)-x)
start,end=ang(1.43),ang(.66);print('ángulos',start,end)
os.makedirs(OUT,exist_ok=True)
if 'base' in WHAT:hide(disc+[lab]+arm,True);go('base.png')
if 'vinilo' in WHAT:hide(disc+[lab],False);hide(arm,True);go('vinilo.png')
step=4;last=math.ceil(abs(end)/step)
json.dump({'ancho':W,'alto':H,'centro':[C.x,C.y],'eje':[P.x,P.y],'vinilo':RV,'galleta':RL,'aguja':LN,'paso':step,'inicio':abs(start),'fin':abs(end),'n':last+1},open(os.path.join(OUT,'brazo.json'),'w'))
if 'brazo' in WHAT:
    s.render.film_transparent=True;hide(arm,False);hide(disc+[lab],False)
    for o in set_+disc+[lab]+spindle:o.is_shadow_catcher=True
    one=[int(x[6:]) for x in WHAT if x.startswith('brazo=')]
    s.render.use_border=True;s.render.use_crop_to_border=True;x0,x1,y0,y1=(P.x-2.0,P.x+1.2,P.y-3.0,P.y+1.0);s.render.border_min_x=(x0+W/2)/W;s.render.border_max_x=(x1+W/2)/W;s.render.border_min_y=(y0+H/2)/H;s.render.border_max_y=(y1+H/2)/H
    for k in one or range(last+1):hub.rotation_euler=(0,0,math.radians(-k*step*(1 if start>0 else -1)));go(f'brazo-{k:02d}.png')
