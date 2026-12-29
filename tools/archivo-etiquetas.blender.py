"""El archivo de etiquetas (29/12/2026): un cajón de roble de fichero, sobre una mesa de nogal, para pasar las etiquetas de la bodega.
   blender -b --factory-startup -P tools/archivo-etiquetas.blender.py -- <carpeta> [muestras] [píxeles por metro]
   Saca mesa.png (todo menos el frente del cajón) y frente.png (solo el frente, con transparencia). El cajón mide 1 de ancho.
   La cámara mira 38° hacia abajo y las fichas van paralelas a la imagen: en la web son rectángulos rectos y el texto se lee nítido.
   Después, tools/archivo-etiquetas-capas.py las pasa a la biblioteca y escribe medidas.json."""
import bpy,sys,math,json
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view as proy
A=sys.argv[sys.argv.index('--')+1:];O=Path(A[0]);O.mkdir(parents=True,exist_ok=True);MU=int(A[1]) if len(A)>1 else 160;PX=int(A[2]) if len(A)>2 else 640
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES'
try:
    pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='OPTIX';pr.get_devices()
    for d in pr.devices:d.use=d.type in('OPTIX','CPU')
    sc.cycles.device='GPU'
except Exception as e:print('CPU',e)
sc.cycles.samples=MU;sc.cycles.use_denoising=True;sc.cycles.max_bounces=10;sc.cycles.transmission_bounces=10;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
W=bpy.data.worlds.new('w');sc.world=W;W.use_nodes=True;BG=W.node_tree.nodes['Background'];BG.inputs['Color'].default_value=(1,.93,.84,1);BG.inputs['Strength'].default_value=.10
def nodo(t,k,**v):
    n=t.nodes.new(k)
    for a,x in v.items():
        if a in n.inputs:n.inputs[a].default_value=x
        else:setattr(n,a,x)
    return n
def mat(n,color=(.5,.5,.5),rug=.5,metal=0,f=None,**extra):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*color,1);b.inputs['Roughness'].default_value=rug;b.inputs['Metallic'].default_value=metal
    for k,x in extra.items():b.inputs[k.replace('_',' ')].default_value=x
    if f:f(t,b)
    return m
def madera(osc,cla,esc=5,largo=1.1,cruz=13,brillo=(.34,.55),poro=.22):
    """veta a lo largo de X del objeto: vetas anchas, poro fino y barniz desigual"""
    def f(t,b):
        c=nodo(t,'ShaderNodeTexCoord');L=t.links;i=nodo(t,'ShaderNodeObjectInfo');s=nodo(t,'ShaderNodeVectorMath',operation='ADD');mu=nodo(t,'ShaderNodeVectorMath',operation='SCALE');mu.inputs['Scale'].default_value=17.3
        L.new(i.outputs['Random'],mu.inputs[0]);L.new(c.outputs['Object'],s.inputs[0]);L.new(mu.outputs['Vector'],s.inputs[1])
        m=nodo(t,'ShaderNodeMapping');m.inputs['Scale'].default_value=(largo,cruz,cruz);L.new(s.outputs['Vector'],m.inputs['Vector']);n=nodo(t,'ShaderNodeTexNoise',Scale=esc,Detail=11,Roughness=.66,Distortion=.7);L.new(m.outputs['Vector'],n.inputs['Vector'])
        p=nodo(t,'ShaderNodeMapping');p.inputs['Scale'].default_value=(7,210,210);L.new(s.outputs['Vector'],p.inputs['Vector']);q=nodo(t,'ShaderNodeTexNoise',Scale=1.4,Detail=3);L.new(p.outputs['Vector'],q.inputs['Vector'])
        r=nodo(t,'ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.30;e[1].position=.72;e[0].color=(*osc,1);e[1].color=(*cla,1);L.new(n.outputs['Fac'],r.inputs['Fac'])
        k=nodo(t,'ShaderNodeValToRGB');k.color_ramp.elements[0].position=.36;k.color_ramp.elements[1].position=.52;k.color_ramp.elements[0].color=(.42,.36,.32,1);k.color_ramp.elements[1].color=(1,1,1,1);L.new(q.outputs['Fac'],k.inputs['Fac'])
        x=nodo(t,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY');x.inputs[0].default_value=.8;L.new(r.outputs['Color'],x.inputs[6]);L.new(k.outputs['Color'],x.inputs[7]);L.new(x.outputs[2],b.inputs['Base Color'])
        g=nodo(t,'ShaderNodeMapRange');g.inputs['To Min'].default_value,g.inputs['To Max'].default_value=brillo;L.new(n.outputs['Fac'],g.inputs['Value']);L.new(g.outputs['Result'],b.inputs['Roughness'])
        u=nodo(t,'ShaderNodeBump',Strength=poro,Distance=.0012);L.new(q.outputs['Fac'],u.inputs['Height']);L.new(u.outputs['Normal'],b.inputs['Normal'])
    return f
def fibra(t,b):
    c=nodo(t,'ShaderNodeTexCoord');L=t.links;n=nodo(t,'ShaderNodeTexNoise',Scale=260,Detail=5);L.new(c.outputs['Object'],n.inputs['Vector']);u=nodo(t,'ShaderNodeBump',Strength=.25,Distance=.0006);L.new(n.outputs['Fac'],u.inputs['Height']);L.new(u.outputs['Normal'],b.inputs['Normal'])
def corchoso(t,b):
    c=nodo(t,'ShaderNodeTexCoord');L=t.links;v=nodo(t,'ShaderNodeTexVoronoi',Scale=95);L.new(c.outputs['Object'],v.inputs['Vector']);n=nodo(t,'ShaderNodeTexNoise',Scale=60,Detail=8);L.new(c.outputs['Object'],n.inputs['Vector'])
    r=nodo(t,'ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.34;e[1].position=.6;e[0].color=(.17,.085,.035,1);e[1].color=(.50,.31,.16,1);L.new(n.outputs['Fac'],r.inputs['Fac']);L.new(r.outputs['Color'],b.inputs['Base Color']);u=nodo(t,'ShaderNodeBump',Strength=.5,Distance=.002);L.new(v.outputs['Distance'],u.inputs['Height']);L.new(u.outputs['Normal'],b.inputs['Normal'])
ROBLE=mat('roble',f=madera((.15,.078,.032),(.40,.235,.108)));NOGAL=mat('nogal',f=madera((.018,.0095,.0055),(.075,.040,.021),esc=2.6,largo=.55,cruz=5.5,brillo=(.30,.5),poro=.14));LATON=mat('laton',(.58,.37,.13),.26,1)
PAPEL=mat('papel',(.80,.74,.62),.92,f=fibra);CORCHO=mat('corcho',(.45,.28,.14),.9,f=corchoso);TINTO=mat('tinto',(.09,.002,.006),.05);TINTO.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=.55;TINTO.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value=1.34
VIDRIO=mat('vidrio',(1,1,1),.0,Transmission_Weight=1,IOR=1.46);TINTE=mat('mancha',(.10,.004,.012),.8)
frente=[]
def caja(x,y,z,sx,sy,sz,m,giro=(0,0,0),bisel=.004,g=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object
    for v in o.data.vertices:v.co=Vector((v.co.x*sx,v.co.y*sy,v.co.z*sz))
    o.rotation_euler=giro;o.data.materials.append(m)
    if bisel:b=o.modifiers.new('b','BEVEL');b.width=bisel;b.segments=4
    if g is not None:g.append(o)
    return o
def torno(perfil,m,x,y,z=0,n=96,giro=(0,0,0)):
    vs,fs=[],[]
    for r,h in perfil:
        for k in range(n):a=2*math.pi*k/n;vs.append((r*math.cos(a),r*math.sin(a),h))
    for i in range(len(perfil)-1):
        for k in range(n):fs.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
    e=bpy.data.meshes.new('t');e.from_pydata(vs,[],fs);o=bpy.data.objects.new('t',e);sc.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=giro;e.materials.append(m)
    for p in e.polygons:p.use_smooth=True
    s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=2;return o
# mesa
caja(0,1,-.03,9,7,.06,NOGAL,bisel=0)
# cajón: 1 de ancho, 1.62 de fondo, .5 de alto; el lado largo de cada tabla lleva la veta
G,AL,F0,F1=.034,.46,-.80,.82
for s in (-1,1):caja(s*(.5-G/2),(F0+F1)/2,AL/2+.012,F1-F0-2*G,G,AL,ROBLE,giro=(0,0,math.pi/2))
caja(0,F1-G/2,AL/2+.03,1,G,AL+.036,ROBLE);caja(0,(F0+F1)/2,.02,1-2*G,F1-F0-2*G,.016,ROBLE,bisel=0)
# frente: tabla más alta, con el canto redondeado, portaetiquetas de latón y tirador
FA=.50;caja(0,F0-.006,FA/2,1.05,.05,FA,ROBLE,bisel=.011,g=frente);yF=F0-.031
CX,CZ,CW,CH=0,.335,.46,.135
for z in (CZ-CH/2,CZ+CH/2):caja(CX,yF-.006,z,CW+.03,.014,.017,LATON,bisel=.004,g=frente)
for x in (CX-CW/2,CX+CW/2):caja(x,yF-.006,CZ,.017,.014,CH,LATON,bisel=.004,g=frente)
caja(CX,yF-.0015,CZ,CW,.003,CH,PAPEL,bisel=0,g=frente)
for x in (-1,1):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.0085,location=(x*(CW/2+.032),yF-.002,CZ),segments=32,ring_count=16);o=bpy.context.object;o.scale=(1,.5,1);o.data.materials.append(LATON);bpy.ops.object.shade_smooth();frente.append(o);caja(x*(CW/2+.022),yF-.002,CZ,.04,.006,.034,LATON,bisel=.003,g=frente)
o=torno([(0,.060),(.022,.060),(.034,.052),(.036,.042),(.026,.030),(.014,.020),(.013,.008),(.030,.004),(.032,0)],LATON,0,yF,.125,giro=(math.pi/2,0,0));frente.append(o)
# a la izquierda, lejos del texto: una copa con vino, tres corchos y unas fichas en blanco
gx,gy=-1.06,.62
torno([(0,.004),(.17,.005),(.172,.009),(.06,.016),(.014,.03),(.0115,.10),(.0115,.33),(.02,.36),(.10,.40),(.175,.50),(.192,.60),(.178,.72),(.150,.86),(.1475,.862),(.146,.858),(.174,.72),(.188,.60),(.171,.502),(.098,.406),(.02,.372),(0,.368)],VIDRIO,gx,gy)
torno([(0,.3705),(.02,.374),(.0975,.4075),(.1705,.503),(.1865,.590),(.1868,.604),(.183,.606),(0,.604)],TINTO,gx,gy)
for x,y,a in ((-.83,-.28,.5),(-1.00,-.42,2.1),(-.80,-.52,1.25)):
    o=torno([(0,-.095),(.043,-.095),(.047,-.089),(.047,.089),(.043,.095),(0,.095)],CORCHO,x,y,.047,giro=(math.pi/2,0,a));t=torno([(0,.0955),(.041,.0957)],TINTE,x,y,.047,giro=(math.pi/2,0,a))
for i,(a,dx) in enumerate(((.30,0),(.22,.03),(.36,-.02))):caja(-1.42+dx,-.18+dx,.004+i*.005,.52,.40,.004,PAPEL,giro=(0,0,a),bisel=0)
# luz de ventana, a la izquierda y detrás, y un relleno flojo
def area(p,a,tam,w,color,brillo=1):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size,l.size_y=tam;l.energy=w;l.color=color;o=bpy.data.objects.new('a',l);o.visible_glossy=brillo>.3;sc.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(a)-Vector(p)).to_track_quat('-Z','Y').to_euler()
area((-3.0,1.3,2.5),(-.1,-.1,.2),(1.5,1.9),128,(1,.88,.73),.55);area((1.1,-3.4,2.4),(0,-.6,.25),(2.4,1.2),40,(1,.90,.80),.25);area((1.8,2.6,1.7),(.2,.2,.3),(.8,.8),14,(.80,.88,1),.0)
# cámara: 38° hacia abajo, con un tele para que las fichas del fondo casi no encojan
T=math.radians(38);DI=7;an,al=3.75,2.8125;MIRA=Vector((0,0,0))+Vector((0,math.sin(T),math.cos(T)))*.30
c=bpy.data.cameras.new('c');CA=bpy.data.objects.new('c',c);sc.collection.objects.link(CA);sc.camera=CA;CA.location=MIRA+Vector((0,-math.cos(T),math.sin(T)))*DI;CA.rotation_euler=(math.pi/2-T,0,0);c.sensor_width=36;c.sensor_fit='HORIZONTAL';c.lens=36*DI/an;c.dof.use_dof=False
sc.render.resolution_x=round(an*PX);sc.render.resolution_y=round(al*PX);bpy.context.view_layer.update()
# medidas para la web: dónde cae cada cosa, en tanto por uno de la imagen
def p(x,y,z):q=proy(sc,CA,Vector((x,y,z)));return [round(q.x,5),round(1-q.y,5)]
CAw,CAh=.74,.92;fin=[]
for y in (F0+.10,F1-.12):
    b=p(-CAw/2,y,.035);d=p(CAw/2,y,.035);an_=d[0]-b[0];fin.append({'x':.5,'base':b[1],'ancho':round(an_,5)})
(O/'medidas.json').write_text(json.dumps({'imagen':[sc.render.resolution_x,sc.render.resolution_y],'cajon':[p(-.525,yF,FA)[0],p(.525,yF,0)[1],p(.525,yF,FA)[0]],'frente_alto':p(0,yF,FA)[1],'ficha':{'alto':round(CAh/CAw,4),'primera':fin[0],'ultima':fin[1]},'rotulo':[*p(CX-CW/2+.012,yF,CZ+CH/2-.012),*p(CX+CW/2-.012,yF,CZ-CH/2+.012)]},indent=1))
def ver(objs,si):
    for o in objs:o.visible_camera=si
todo=[o for o in sc.objects if o.type=='MESH']
for n in A[3].split(',') if len(A)>3 else ('mesa','frente','entera'):
    ver(todo,n!='frente');ver(frente,n!='mesa');sc.render.film_transparent=n=='frente';sc.render.image_settings.color_mode='RGBA' if n=='frente' else 'RGB';sc.render.filepath=str(O/f'{n}.png');bpy.ops.render.render(write_still=True);print('HECHO',n,flush=True)
