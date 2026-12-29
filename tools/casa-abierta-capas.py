"""Pasa los cálculos de tools/casa-abierta.blender.py a la web.   python -X utf8 tools/casa-abierta-capas.py <carpeta con casa/ salas/ vuelos/ paseos/> [fotos|clips]
   Fotos: .webp de 1600 px. Recorridos: 24 imágenes por segundo, en MP4 (H.264), que leen todos los navegadores, de ida y de vuelta. Necesita ffmpeg. Escribe la procedencia."""
import sys,json,hashlib,subprocess
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
S=Path(sys.argv[1]);QUE=sys.argv[2] if len(sys.argv)>2 else 'todo';O=Path(__file__).resolve().parent.parent/'assets/biblioteca/casa-abierta';O.mkdir(parents=True,exist_ok=True)
N={'sala':('la sala','the dining room'),'barra':('la barra','the bar'),'cocina':('la cocina','the kitchen'),'reservado':('el reservado','the private room'),'terraza':('la terraza','the terrace')};H={'dia':('de día','by day'),'noche':('de noche','at night')}
if QUE!='clips':
    for f in [*S.glob('casa/casa-*.png'),*S.glob('salas/*.png')]:Image.open(f).convert('RGB').resize((1600,1000),Image.LANCZOS).save(O/(f.stem+'.webp'),quality=80,method=6)
def clip(x):
    d,sal,vuelta=x;e=['ffmpeg','-y','-v','error','-framerate','24','-i',str(d/'%02d.png')];v=['-vf',('reverse,' if vuelta else '')+'scale=1024:640:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-an']
    if not(O/f'{sal}.mp4').exists():subprocess.run([*e,*v,'-c:v','libx264','-preset','veryslow','-crf','31','-profile:v','high','-tune','film','-movflags','+faststart',str(O/f'{sal}.mp4')],check=True)
if QUE!='fotos':
    T=[]
    for d in sorted(x for x in [*S.glob('vuelos/*'),*S.glob('paseos/*')] if x.is_dir()):
        n='casa-'+d.name if d.parent.name=='vuelos' else d.name;T+=[(d,n,False),(d,n+'-vuelta',True)]
    with ThreadPoolExecutor(3) as p:list(p.map(clip,T))
g={'model':'Blender 5.2 · Cycles','job':'tools/casa-abierta.blender.py'};P={};h=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
for f in sorted(O.glob('*.webp')):
    k=f.stem.split('-')
    if k[0]=='casa':m=H[k[1]];es=f"Restaurante de ejemplo entero y sin techo, {m[0]}, con el toldo {'abierto' if k[2]=='t1' else 'recogido'} y el horno {'encendido' if k[3]=='h1' else 'apagado'}";en=f"Whole example restaurant with no roof, {m[1]}, awning {'open' if k[2]=='t1' else 'rolled up'} and oven {'lit' if k[3]=='h1' else 'off'}"
    else:m=H[k[1]];es=f"{N[k[0]][0].capitalize()} del restaurante de ejemplo, {m[0]}";en=f"{N[k[0]][1].capitalize()} of the example restaurant, {m[1]}"
    w,a=Image.open(f).size;P[f.stem]={'archivo':f.name,'ancho':w,'alto':a,'bytes':f.stat().st_size,'sha256':h(f),'es':es,'en':en,'generacion':g}
C=[{'archivo':f.name,'bytes':f.stat().st_size,'sha256':h(f)} for f in sorted(O.glob('*.mp4'))]
(O/'PROVENANCE.json').write_text(json.dumps({'fecha':'2026-12-29','lote':'La casa abierta','origen':'Renders propios: un restaurante inventado, modelado desde cero en tools/casa-abierta.blender.py (Blender 5.2 · Cycles). Sin IA, sin fotos y sin modelos de fuera.','piezas':P,'recorridos':C},ensure_ascii=False,indent=1)+'\n',encoding='utf-8',newline='\n')
print(len(P),'fotos',sum(x['bytes'] for x in P.values())//1024,'KB ·',len(C),'recorridos',sum(x['bytes'] for x in C)//1024,'KB')
