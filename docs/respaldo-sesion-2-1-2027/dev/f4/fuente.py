# frases del código de los paneles que el censo no vio (avisos, errores, confirmaciones)
import re,glob,json,subprocess
D=open('studio-palabras-datos.js',encoding='utf8').read()
K=set(json.loads(m) for m in re.findall(r'^    \[("(?:[^"\\]|\\.)*")',D,re.M))
norm=lambda s:re.sub(r'\d+(?:[.,]\d+)*','#',re.sub(r'\s+',' ',s).strip())
import sys
fs=sys.argv[1:] or sorted(set(glob.glob('*studio*.js')+['app-v4.js','restaurant-operations.js','class19-motion-library.js','class24-motion-governance.js','class23-memories-studio.js','anatomy-studio.js']))
import os
O={}
for f in fs:
    if not os.path.exists(f) or f.startswith(('studio-orden','studio-legible','studio-palabras','accesos')):continue
    s=open(f,encoding='utf8').read();s=re.sub(r'/\*.*?\*/','',s,flags=re.S)
    if 'RestaurantIdiomas' in s:continue
    for m in re.finditer(r"'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`|\"((?:[^\"\\\n]|\\.)*)\"",s):
        t=next(x for x in m.groups() if x is not None)
        if '<' in t and '>' in t:
            parts=re.findall(r'>([^<>]+)<',t)
        else:parts=[t]
        for x in parts:
            x=re.sub(r'\$\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}','¤',x);x=re.sub(r'\s+',' ',x).strip()
            if not re.search(r'[a-záéíóúñ]{3}',x) or not (' ' in x or re.match(r'^[A-ZÁÉÍÓÚ¿¡][a-záéíóúñ]+$',x)):continue
            if re.search(r'[{};]|px\b|rgba|=>|^\.|^#|^\[|--|var\(|querySelector|^(M|m)\d|\bsolid\b|https?:',x):continue
            if norm(x) in K:continue
            O.setdefault(x,f)
for x,f in O.items():print(f,'|',x[:260])
