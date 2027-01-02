import json,re,collections
es=json.load(open('censo-es.json'));en=json.load(open('censo-en.json'));old=json.load(open('unicos.json'))
same={(t,x) for t,x,n,s,c,f in old if f}
vals=collections.defaultdict(set)
for k,v in es.items():
  for t,x,c in v:
    if t=='valor':vals[k].add(x)
DISH={'Wild Red Prawn','Bluefin / Blood Orange','Charred Artichoke','Wild Sea Bass','Iberian Presa','Burnt Honey Citrus','Gamba roja salvaje','Atún rojo / Naranja sanguina','Alcachofa a la brasa','Lubina salvaje','Presa ibérica','Cítricos y miel quemada','LÚMINA'}
W=collections.OrderedDict()
norm=lambda x:re.sub(r'\d+(?:[.,]\d+)*','#',x)
for k,v in es.items():
  z=k.split('~')[0]
  for t,x,c in v:
    if t in('valor','SIN NOMBRE','alt') or (t,x) not in same or not re.search('[a-záéíóúñ]{2}',x,re.I):continue
    if x in vals[k] or any(d in x for d in DISH):continue
    if z in('biblioteca','fotos') and re.search(r'^(div|button|span|figure|figcaption|b|small)[^>]*(bib|lib|bl-)',c) :pass
    y=norm(x)
    if y not in W:W[y]=[z,t,c]
json.dump(W,open('trabajo.json','w'),ensure_ascii=False,indent=0)
c=collections.Counter(v[0] for v in W.values());print(len(W),sum(len(k) for k in W),dict(c))
b=[(k,v) for k,v in W.items() if v[0] in('biblioteca','fotos')];print(collections.Counter(v[2] for k,v in b).most_common(12))
