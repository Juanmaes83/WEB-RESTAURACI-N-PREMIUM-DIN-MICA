import json,re,collections
es=json.load(open('censo-es.json'));en=json.load(open('censo-en.json'))
EN=collections.defaultdict(set)
for v in en.values():
  for t,x,c in v:EN[t].add(x)
U=collections.OrderedDict()
for k,v in es.items():
  if '~' in k and k.split('~')[0] in es and k not in('textos~1','contacto~1','mensajes~1','extras~1','idiomas~1','traer~2','platos~2'):pass
  for t,x,c in v:
    if t in('valor','SIN NOMBRE','alt'):continue
    if k.startswith(('biblioteca','fotos~1')) and not c.startswith(('div.studio','label','button','p')):pass
    U.setdefault((t,x),[0,set(),c]);U[(t,x)][0]+=1;U[(t,x)][1].add(k.split('~')[0])
json.dump([[t,x,n,sorted(s),c,x in EN[t]] for (t,x),(n,s,c) in U.items()],open('unicos.json','w'),ensure_ascii=False)
