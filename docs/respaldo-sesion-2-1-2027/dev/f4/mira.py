import json,re,sys,subprocess
ing=sys.argv[1]=='en';D={}
for m in ((0,1) if len(sys.argv)>2 else range(4)):D.update(json.load(open(f'{sys.argv[2] if len(sys.argv)>2 else "despues"}-{sys.argv[1]}-{m}.json')))
JERGA=re.compile(r'\b(presets?|project state|state|media library|media|assets?|CTA|hero|copy|composer|engine|frame|runtime|schema|slug|endpoint|draft|fallback|overlay|wipe|scroll|hover|class ?\d+|motion|JSON|IndexedDB|slot|tilt|parallax|snap|pin|loop|preview|release|query|issues?|gaps?|canonical|OAuth|backend|seo|embed|override|frame|render|token|px|rem|vh|ms)\b',re.I)
CAMEL=re.compile(r'\b[a-z]{2,}[A-Z][a-z]+|\w+/\w+\.\w{3,4}')
ESP=re.compile(r'[áéíóúñ¿¡]|\b(el|la|los|las|de|del|que|con|sin|para|por|una?|en|se|tu|tus|su|al|y|o|es|no se|más|foto|plato|platos|mesa|carta|vino|nombre|precio|desde|hasta)\b',re.I)
vis={}
for z,l in D.items():
    for t,x,c in l:
        if t=='valor':continue
        if t=='SIN NOMBRE':vis.setdefault(('SIN',x+' '+c[:110]),z);continue
        k=re.sub(r'\d+(?:[.,]\d+)*','#',x)
        if (ESP.search(k) if ing else JERGA.search(k) or CAMEL.search(k)):vis.setdefault((t,k,c),z)
v2={}
for k,z in vis.items():v2.setdefault(k[:2],(z,k[2] if len(k)>2 else ''))
for k,(z,c) in v2.items():print(z,'|',k[0],'|',k[1][:200],'|',c[-50:])
