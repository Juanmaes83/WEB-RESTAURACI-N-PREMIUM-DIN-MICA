import json,re
num=json.load(open('num.json'));got={int(k):v for k,v in json.load(open('got.json')).items()}
QUITA={1250,1251,1465,1466,361,553,554,564,602,661,942,952,109,110,111,117,119,121,122}
F={}
for i,(k,z) in enumerate(num):
    if i in QUITA or i not in got:continue
    F[k]=got[i]
for l in open('extra.txt',encoding='utf8'):
    a,b,c=l.rstrip('\n').split('|');k=re.sub(r'\d+(?:[.,]\d+)*','#',a) if 'Visita' not in a else 'Visita #D';F[k]=[b,c]
F['Portada de siempre (sin hero)']=['La portada de siempre','The usual cover']
F['Logo / wordmark']=['Logo','Logo']
F['Ir a una sección (#id)']=['Ir a una parte de mi web','Go to a part of my website']
F['Destino del botón (#id o https://…)']=['Adónde va el botón: un enlace, o #visit para tu contacto','Where the button goes: a link, or #visit for your contact section']
P=[];AMB={'Media','Alta','Visible','Grande','Inicio','Fin','Body','Subir ¤','Bajar ¤','Revisar ¤'}
for l in [x for f in ('mas.txt','mas2.txt','mas3.txt','mas4.txt') for x in open(f,encoding='utf8')]:
    a,b,c=l.rstrip('\n').split('|');a=re.sub(r'\d+(?:[.,]\d+)*','#',a) if '¤' not in a else a
    if a in AMB:print('AMBIGUA',a,'| ya:',F.get(a));continue
    if '¤' in a:P.append([a,b if b!=a else '',c]);continue
    if a in F:
        if F[a][0] not in(b,'') or F[a][1]!=c:print('YA',a,F[a],'|',b,'|',c)
        continue
    F[a]=[b,c]
q=lambda s:json.dumps(s,ensure_ascii=False)
out=['''/* Studio en claro · el diccionario (C24, 29/12/2026). Cada línea: [como estaba escrito, en español claro ('' = ya estaba bien), en inglés].
   · Un número se escribe # y vuelve a su sitio, en el mismo orden. Lo que va entre llaves ({n}, {pizza}) lo rellena la web: no se traduce.
   · Para cambiar cómo se lee una frase del Studio, se cambia aquí y en ningún sitio más. Cómo escribir: docs/STUDIO-PALABRAS.md */
(root=>{
  'use strict';
  const frases=[''']
out+=['    ['+q(k)+','+(q(v[0]) if v[0] and v[0]!=k else "''")+','+q(v[1])+'],' for k,v in F.items()]
out[-1]=out[-1][:-1]
out+=['  ];','']
out+=['  /* frases con un hueco: ¤ es lo que ponga ahí (un plato, una zona…); si es una palabra nuestra, también se traduce */','  const plantillas=[']+['    ['+q(a)+','+q(b)+','+q(c)+'],' for a,b,c in P]
out[-1]=out[-1][:-1]
out+=['  ];','']
S=json.load(open('sitios.json'))
out+=['  /* la misma palabra en otro sitio quiere decir otra cosa: [dónde, {como estaba:[español, inglés]}] */','  const sitios=[']
for a in S:
    out.append('    ['+q(a[0])+',{'+','.join(q(k)+':['+q(v[0])+','+q(v[1])+']' for k,v in a[1].items())+'}],')
out[-1]=out[-1][:-1];out+=['  ];','',open('reglas.js',encoding='utf8').read(),'  root.RestaurantStudioPalabrasDatos=Object.freeze({frases,plantillas,sitios,reglas,nombres,tecnico});','})(window);','']
open('../../pal-wt/studio-palabras-datos.js','w',encoding='utf8').write('\n'.join(out));print(len(F))
