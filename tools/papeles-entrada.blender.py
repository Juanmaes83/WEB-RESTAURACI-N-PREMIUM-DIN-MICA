"""Cinco papeles más para La Entrada: material 3D propio, sin IA y sin archivos de terceros.
     blender -b --factory-startup -P tools/papeles-entrada.blender.py -- <carpeta> [kraft] [negra] [lino] [verjurado] [pergamino]
     python tools/papel-repetible.py <carpeta>/kraft.png assets/biblioteca/entrada-cuerda/papel-kraft.webp
   El de algodón es el de tools/cuerda-pinza-papel.blender.py. Los dibujos regulares (hilos, rayas de agua) caben un número
   entero de veces en la pieza final (1024 de 1152 px), para que al repetirse no se note la junta.
   Ver docs/LA-CUERDA-Y-LA-ENTRADA.md"""
import bpy,sys,math
args=sys.argv[sys.argv.index('--')+1:];OUT=args[0];WHAT=args[1:] or ['kraft','negra','lino','verjurado','pergamino'];TAU=math.tau;TILE=8*1024/1152
def scene(exposure):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=512;s.cycles.use_denoising=False
    try:
        p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
        for d in p.devices:d.use=True
        s.cycles.device='GPU'
    except Exception as e:print('CPU',e)
    s.view_settings.view_transform='Standard';s.view_settings.look='None';s.view_settings.exposure=exposure
    i=s.render.image_settings;i.file_format='PNG';i.color_mode='RGB';i.color_depth='16'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,.95,.88,1);w.node_tree.nodes['Background'].inputs[1].default_value=.35;return s
def sun(tilt,turn,power,color,soft=.12):
    """luz de sol: el relieve se ve igual en toda la hoja"""
    l=bpy.data.lights.new('s','SUN');l.energy=power;l.angle=soft;l.color=color;o=bpy.data.objects.new('s',l);bpy.context.collection.objects.link(o);o.rotation_euler=(math.radians(tilt),0,math.radians(turn))
class Paper:
    def __init__(self,rough=.95,sheen=.1,spec=.3):
        bpy.ops.mesh.primitive_plane_add(size=14);m=bpy.data.materials.new('p');m.use_nodes=True;bpy.context.object.data.materials.append(m)
        self.N=m.node_tree.nodes;self.L=m.node_tree.links;self.b=self.N['Principled BSDF'];self.b.inputs['Roughness'].default_value=rough;self.b.inputs['Sheen Weight'].default_value=sheen;self.b.inputs['Specular IOR Level'].default_value=spec
        self.at=self.N.new('ShaderNodeTexCoord').outputs['Object'];x=self.N.new('ShaderNodeSeparateXYZ');self.L.new(self.at,x.inputs[0]);self.xy=x.outputs;self.last=None
    def math(self,op,a,b=None):
        n=self.N.new('ShaderNodeMath');n.operation=op
        for i,v in enumerate((a,b)):
            if v is None:continue
            if isinstance(v,(int,float)):n.inputs[i].default_value=v
            else:self.L.new(v,n.inputs[i])
        return n.outputs[0]
    def noise(self,scale,detail=3,distortion=0,stretch=None):
        t=self.N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=detail;t.inputs['Distortion'].default_value=distortion;src=self.at
        if stretch:
            m=self.N.new('ShaderNodeMapping');m.inputs['Scale'].default_value=stretch;self.L.new(src,m.inputs[0]);src=m.outputs[0]
        self.L.new(src,t.inputs[0]);return t.outputs[0]
    def threads(self,axis,count,wobble=.25,scale=9):
        """onda de `count` hilos por pieza, con el pulso un poco irregular"""
        k=self.math('MULTIPLY',self.xy[axis],TAU*count/TILE);return self.math('SINE',self.math('ADD',k,self.math('MULTIPLY',self.noise(scale,2),wobble*TAU)))
    def bump(self,h,dist,strength):
        p=self.N.new('ShaderNodeBump');p.inputs['Distance'].default_value=dist;p.inputs['Strength'].default_value=strength;self.L.new(h,p.inputs['Height'])
        if self.last:self.L.new(self.last,p.inputs['Normal'])
        self.last=p.outputs[0];self.L.new(self.last,self.b.inputs['Normal'])
    def ramp(self,f,stops):
        r=self.N.new('ShaderNodeValToRGB');e=r.color_ramp.elements
        while len(e)<len(stops):e.new(.5)
        for q,(p,c) in zip(e,stops):q.position=p;q.color=(*c,1)
        self.L.new(f,r.inputs[0]);return r.outputs[0]
    def mix(self,a,b,f,kind='MIX'):
        n=self.N.new('ShaderNodeMix');n.data_type='RGBA';n.blend_type=kind;I=[i for i in n.inputs if i.enabled]
        for s,v in ((I[0],f),(I[1],a),(I[2],b)):
            if hasattr(v,'is_output'):self.L.new(v,s)
            else:s.default_value=v
        return [o for o in n.outputs if o.enabled][0]
    def color(self,c):self.L.new(c,self.b.inputs['Base Color'])
def shoot(s,name,key=4.2):
    sun(66,135+90,key,(1,.965,.91));sun(35,45,key*.32,(1,.98,.95),.6);c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=8;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=(0,0,10);s.camera=o
    s.render.resolution_x=s.render.resolution_y=1600;s.render.resolution_percentage=100;s.render.filepath=f'{OUT}/{name}.png';bpy.ops.render.render(write_still=True)
def kraft():
    s=scene(-.35);p=Paper(.9,.05);p.bump(p.noise(14,6),.02,.4);p.bump(p.noise(90,4),.008,.5);p.bump(p.noise(20,3,1,(1,9,1)),.006,.45)
    base=p.ramp(p.noise(26,5,1.2,(1,7,1)),[(.32,(.43,.265,.135)),(.62,(.56,.37,.205))])
    dark=p.ramp(p.noise(24,2,4.2),[(.31,(.30,.17,.08)),(.375,(1,1,1))]);light=p.ramp(p.noise(22,2,3.8,(1.3,1,1)),[(.60,(0,0,0)),(.68,(.17,.13,.085))])
    p.color(p.mix(p.mix(base,dark,.8,'MULTIPLY'),light,1.0,'ADD'));shoot(s,'kraft')
def negra():
    s=scene(-.25);p=Paper(.8,.05,.25);p.bump(p.noise(14,7),.05,.9);p.bump(p.noise(100,4),.012,.9)
    p.color(p.ramp(p.noise(40,3,2.4),[(.3,(.012,.0115,.011)),(.7,(.022,.0205,.0195))]));shoot(s,'negra')
def lino():
    s=scene(-.3);p=Paper(.93,.1);w=p.threads(0,144,.05,3);f=p.threads(1,144,.05,3.4)
    # tela: donde la trama pasa por encima, la urdimbre se hunde
    over=p.math('MULTIPLY',p.threads(0,72,.02,3),p.threads(1,72,.02,3.4));h=p.math('ADD',p.math('MULTIPLY',w,p.math('ADD',over,1.0)),p.math('MULTIPLY',f,p.math('SUBTRACT',1.0,over)))
    p.bump(h,.004,.5);p.bump(p.noise(30,4,.6),.01,.35)
    slub=p.mix(p.ramp(p.noise(7,3,0,(14,.6,1)),[(.36,(.80,.735,.62)),(.6,(.905,.86,.775))]),p.ramp(p.noise(7,3,0,(.6,14,1)),[(.36,(.82,.755,.64)),(.6,(.92,.88,.80))]),.5);p.color(slub);shoot(s,'lino')
def verjurado():
    s=scene(-.3);p=Paper(.94,.1);p.bump(p.threads(1,112,.03,3),.005,.42)
    # corondeles: las rayas anchas que deja el alambre que ata la rejilla
    c=p.math('POWER',p.math('ABSOLUTE',p.threads(0,4,.006,2)),60);p.bump(c,.012,.34);p.bump(p.noise(60,5),.007,.5)
    p.color(p.ramp(p.noise(12,6,.8),[(.3,(.885,.835,.725)),(.7,(.935,.90,.815))]));shoot(s,'verjurado')
def pergamino():
    s=scene(-.3);p=Paper(.7,.05,.45);p.bump(p.noise(5,7,1.1),.05,.34);p.bump(p.noise(70,5,.5),.006,.5)
    veins=p.ramp(p.noise(1.5,5,1.8),[(.455,(1,1,1)),(.495,(.80,.68,.50)),(.535,(1,1,1))]);skin=p.ramp(p.noise(1.7,5,.6),[(.3,(.70,.535,.32)),(.52,(.83,.69,.47)),(.75,(.89,.78,.59))]);pores=p.ramp(p.noise(95,2),[(.27,(.72,.58,.4)),(.36,(1,1,1))])
    p.color(p.mix(p.mix(skin,veins,.45,'MULTIPLY'),pores,.45,'MULTIPLY'));shoot(s,'pergamino')
for w in WHAT:globals()[w]()
