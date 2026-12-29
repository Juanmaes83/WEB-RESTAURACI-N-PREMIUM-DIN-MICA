"""De los PNG de tools/archivo-etiquetas.blender.py a la biblioteca: la mesa con el cajón, el frente suelto, las medidas y su procedencia.
   python -X utf8 tools/archivo-etiquetas-capas.py <carpeta de los PNG>"""
import sys,json,hashlib,shutil
from pathlib import Path
from PIL import Image
S=Path(sys.argv[1]);O=Path(__file__).resolve().parents[1]/'assets/biblioteca/archivo-etiquetas';O.mkdir(parents=True,exist_ok=True);M=json.loads((S/'medidas.json').read_text());piezas={}
def guarda(im,n,es,en,q,**k):
    f=O/(n+'.webp');im.save(f,'WEBP',quality=q,method=6,**k);piezas[n]={'archivo':f.name,'ancho':im.width,'alto':im.height,'bytes':f.stat().st_size,'es':es,'en':en,'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'generacion':{'model':'Blender 5.2 (Cycles)','job':'tools/archivo-etiquetas.blender.py'}};print(f.name,im.size,f.stat().st_size//1024,'KB')
mesa=Image.open(S/'mesa.png').convert('RGB');guarda(mesa,'mesa','Mesa de nogal con un cajón de fichero abierto, una copa de vino y tres corchos','Walnut table with an open card-file drawer, a glass of wine and three corks',86)
# para el móvil basta el centro: el cajón y un poco de mesa
an,al=mesa.size;x0,x1=round(an*.30),round(an*.70);guarda(mesa.crop((x0,0,x1,al)),'mesa-movil','El cajón de fichero abierto sobre la mesa de nogal, en vertical','The open card-file drawer on the walnut table, portrait',86)
fr=Image.open(S/'frente.png').convert('RGBA');b=fr.getchannel('A').point(lambda v:255 if v>2 else 0).getbbox();guarda(fr.crop(b),'frente','Frente de roble del cajón, con portaetiquetas y tirador de latón','Oak drawer front with a brass label holder and pull',90,alpha_quality=100)
M['frente']=[round(b[0]/an,5),round(b[1]/al,5),round(b[2]/an,5),round(b[3]/al,5)];M['movil']=[x0/an,x1/an];(O/'medidas.json').write_text(json.dumps(M,indent=1)+'\n',encoding='utf-8',newline='\n');print(json.dumps(M))
(O/'PROVENANCE.json').write_text(json.dumps({'fecha':'2026-12-29','lote':'El archivo de etiquetas','origen':'Imágenes propias: escena modelada, iluminada y calculada en este repositorio. Sin fotos ni modelos de otros.','licencia':'propia','piezas':piezas},ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')
