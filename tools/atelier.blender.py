"""La pared de Atelier (piel de Carta Viva, 29/12/2026): yeso, un marco hondo de roble con fondo de lino y su luz de cuadro.
   blender -b --factory-startup -P tools/atelier.blender.py -- <carpeta> [muestras] [píxeles por metro]
   Saca pared-{ancha|alta}-{marco|lisa}-{luz|penumbra}.png. El marco mide 1 m por fuera. Después, tools/atelier-capas.py las pasa a webp."""
import bpy,sys,math
from pathlib import Path
from mathutils import Vector
A=sys.argv[sys.argv.index('--')+1:];O=Path(A[0]);O.mkdir(parents=True,exist_ok=True);MU=int(A[1]) if len(A)>1 else 128;PX=int(A[2]) if len(A)>2 else 640
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES'
try:
    pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='OPTIX';pr.get_devices()
    for d in pr.devices:d.use=d.type in('OPTIX','CPU')
    sc.cycles.device='GPU'
except Exception as e:print('CPU',e)
sc.cycles.samples=MU;sc.cycles.use_denoising=True;sc.cycles.max_bounces=8;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
W=bpy.data.worlds.new('w');sc.world=W;W.use_nodes=True;BG=W.node_tree.nodes['Background']
def mat(n,color,rug=.6,metal=0,f=None):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*color,1);b.inputs['Roughness'].default_value=rug;b.inputs['Metallic'].default_value=metal
    if f:f(t,b)
    return m
def nodo(t,k,**v):
    n=t.nodes.new(k)
    for a,x in v.items():
        if a in n.inputs:n.inputs[a].default_value=x
        else:setattr(n,a,x)
    return n
def yeso(t,b):
    c=nodo(t,'ShaderNodeTexCoord');L=t.links;suma=None
    # llana: manchas anchas y muy suaves, grano fino y alguna pasada alargada
    g=nodo(t,'ShaderNodeTexNoise',Scale=2.2,Detail=6);L.new(c.outputs['Object'],g.inputs['Vector']);r=nodo(t,'ShaderNodeValToRGB');r.color_ramp.elements[0].position=.36;r.color_ramp.elements[1].position=.66;r.color_ramp.elements[0].color=(.70,.675,.63,1);r.color_ramp.elements[1].color=(.765,.745,.705,1);L.new(g.outputs['Fac'],r.inputs['Fac']);L.new(r.outputs['Color'],b.inputs['Base Color'])
    m=nodo(t,'ShaderNodeMapping');m.inputs['Scale'].default_value=(1.3,1,4.2);m.inputs['Rotation'].default_value=(0,.5,0);L.new(c.outputs['Object'],m.inputs['Vector']);a=nodo(t,'ShaderNodeTexNoise',Scale=3.4,Detail=9,Roughness=.62);L.new(m.outputs['Vector'],a.inputs['Vector']);f=nodo(t,'ShaderNodeTexNoise',Scale=210,Detail=3);L.new(c.outputs['Object'],f.inputs['Vector'])
    p1=nodo(t,'ShaderNodeBump',Strength=.32,Distance=.012);L.new(a.outputs['Fac'],p1.inputs['Height']);p2=nodo(t,'ShaderNodeBump',Strength=.16,Distance=.0012);L.new(f.outputs['Fac'],p2.inputs['Height']);L.new(p1.outputs['Normal'],p2.inputs['Normal']);L.new(p2.outputs['Normal'],b.inputs['Normal'])
def lino(t,b):
    c=nodo(t,'ShaderNodeTexCoord');L=t.links;h=None
    for eje in ('X','Z'):
        w=nodo(t,'ShaderNodeTexWave',Scale=150,Distortion=1.6,Detail=2);w.bands_direction=eje;L.new(c.outputs['Object'],w.inputs['Vector'])
        if h is None:h=w
        else:
            x=nodo(t,'ShaderNodeMath',operation='MULTIPLY');L.new(h.outputs['Fac'],x.inputs[0]);L.new(w.outputs['Fac'],x.inputs[1]);u=nodo(t,'ShaderNodeBump',Strength=.5,Distance=.0008);L.new(x.outputs[0],u.inputs['Height']);L.new(u.outputs['Normal'],b.inputs['Normal'])
            r=nodo(t,'ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.60,.56,.48,1);r.color_ramp.elements[1].color=(.74,.70,.62,1);L.new(x.outputs[0],r.inputs['Fac']);L.new(r.outputs['Color'],b.inputs['Base Color'])
def roble(t,b):
    c=nodo(t,'ShaderNodeTexCoord');L=t.links;m=nodo(t,'ShaderNodeMapping');m.inputs['Scale'].default_value=(1.2,14,14);L.new(c.outputs['Object'],m.inputs['Vector']);n=nodo(t,'ShaderNodeTexNoise',Scale=5,Detail=10,Roughness=.68,Distortion=.6);L.new(m.outputs['Vector'],n.inputs['Vector'])
    r=nodo(t,'ShaderNodeValToRGB');r.color_ramp.elements[0].position=.32;r.color_ramp.elements[1].position=.7;r.color_ramp.elements[0].color=(.055,.028,.013,1);r.color_ramp.elements[1].color=(.17,.092,.044,1);L.new(n.outputs['Fac'],r.inputs['Fac']);L.new(r.outputs['Color'],b.inputs['Base Color']);u=nodo(t,'ShaderNodeBump',Strength=.2,Distance=.001);L.new(n.outputs['Fac'],u.inputs['Height']);L.new(u.outputs['Normal'],b.inputs['Normal'])
YESO=mat('yeso',(.74,.72,.68),.86,0,yeso);LINO=mat('lino',(.7,.66,.58),.95,0,lino);ROBLE=mat('roble',(.12,.07,.03),.42,0,roble);LATON=mat('laton',(.62,.40,.15),.27,1)
LUZ=bpy.data.materials.new('luz');LUZ.use_nodes=True;LB=LUZ.node_tree.nodes['Principled BSDF'];LB.inputs['Emission Color'].default_value=(1,.80,.55,1)
marco=[]
def caja(x,y,z,sx,sy,sz,m,giro=0,bisel=.0018,g=marco):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object
    # el tamaño va en la malla: la veta sigue el largo de cada listón
    for v in o.data.vertices:v.co=Vector((v.co.x*sx,v.co.y*sy,v.co.z*sz))
    o.rotation_euler=(0,giro,0);o.data.materials.append(m)
    if bisel:b=o.modifiers.new('b','BEVEL');b.width=bisel;b.segments=3
    if g is not None:g.append(o)
    return o
def tubo(p,q,r,m):
    p,q=Vector(p),Vector(q);d=q-p;bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d.length,location=(p+q)/2,vertices=48);o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();o.data.materials.append(m);bpy.ops.object.shade_smooth();b=o.modifiers.new('b','BEVEL');b.width=r*.12;b.segments=2;b.limit_method='ANGLE';marco.append(o);return o
# la pared mira a -Y; el marco sale hacia la cámara
caja(0,.05,0,14,.1,14,YESO,bisel=0,g=None)
HO,LI=.095,.026
for s in (-1,1):
    caja(0,-HO/2-.004,s*(.5-LI/2),1,HO,LI,ROBLE);caja(s*(.5-LI/2),-HO/2-.004,0,1-LI*2,HO,LI,ROBLE,giro=math.pi/2)
caja(0,-.012,0,1-LI*2,.012,1-LI*2,LINO,bisel=0)
# luz de cuadro: placa, dos brazos y pantalla de latón
caja(0,-.03,.56,.075,.014,.05,LATON,bisel=.004)
for x in (-.018,.018):tubo((x,-.034,.565),(x,-.17,.655),.0042,LATON)
pan=tubo((-.17,-.185,.655),(.17,-.185,.655),.0165,LATON);caja(0,-.181,.6385,.31,.017,.004,LUZ,bisel=0)
def area(p,a,tam,w,color=(1,.86,.68),grupo=None,dirige=None):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size,l.size_y=tam;l.energy=w;l.color=color
    if dirige:l.spread=dirige
    o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(a)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    if grupo is not None:grupo.append(o)
    return o
f=bpy.data.lights.new('foco','SPOT');f.energy=720;f.color=(1,.88,.72);f.spot_size=math.radians(38);f.spot_blend=1;f.shadow_soft_size=.09;FO=bpy.data.objects.new('foco',f);sc.collection.objects.link(FO);FO.location=(.35,-3.1,2.9);FO.rotation_euler=(Vector((.08,0,-.12))-FO.location).to_track_quat('-Z','Y').to_euler()
PL=area((0,-.181,.634),(0,-.03,0),(.30,.014),3.2,(1,.80,.55));marco.append(PL)
c=bpy.data.cameras.new('c');CA=bpy.data.objects.new('c',c);sc.collection.objects.link(CA);sc.camera=CA;CA.location=(0,-12,0);CA.rotation_euler=(math.pi/2,0,0);c.sensor_width=36;c.sensor_fit='HORIZONTAL'
# encuadres: ancho y alto en metros, y a qué parte de la imagen cae el centro del marco
VISTAS={'ancha':(5.2,2.8,.38,.5),'alta':(2.2,4.0,.5,.25)}
for v,(an,al,fx,fy) in VISTAS.items():
    sc.render.resolution_x=round(an*PX);sc.render.resolution_y=round(al*PX);c.lens=36*(12-HO)/an;c.shift_x=.5-fx;c.shift_y=(fy-.5)*al/an
    for luz in ('luz','penumbra'):
        on=luz=='luz';BG.inputs['Color'].default_value=(1,.97,.93,1) if on else (.97,.97,1,1);BG.inputs['Strength'].default_value=.46 if on else .30;FO.hide_render=not on;LB.inputs['Emission Strength'].default_value=9 if on else 0
        for k in ('marco','lisa'):
            for o in marco:o.hide_render=k=='lisa'
            PL.hide_render=k=='lisa' or not on
            sc.render.filepath=str(O/f'pared-{v}-{k}-{luz}.png');bpy.ops.render.render(write_still=True);print('HECHO',v,k,luz,flush=True)
