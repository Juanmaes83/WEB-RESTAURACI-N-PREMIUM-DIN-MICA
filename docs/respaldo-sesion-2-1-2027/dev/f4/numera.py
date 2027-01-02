import json,re
W=json.load(open('trabajo.json'));L=[]
for k,(z,t,c) in W.items():
  if c=='button.sg-shot>span' or re.search(r'presets/|\.webp$|^hf_|· hf_|^dish-#|^AUTO ·|^\{ "@|^(citrus|fish|leaf)-|\(no está en la carta\)$|· sin precio$|· arrastra para moverla|^\(?Contacta con nuestro equipo técnico: |turno, (abre|cierra)$|MAREA|NAMI',k):continue
  L.append([k,z])
json.dump(L,open('num.json','w'),ensure_ascii=False)
out=[];z0=''
for i,(k,z) in enumerate(L):
  if z!=z0:out.append('## '+z);z0=z
  out.append(f'{i} {k}')
open('num.txt','w').write('\n'.join(out));print(len(L),sum(len(k) for k,_ in L))
