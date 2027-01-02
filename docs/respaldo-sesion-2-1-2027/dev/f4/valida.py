import json,re
num=json.load(open('num.json'))
got={}
for f in('t1.txt','t2.txt','t3.txt'):
    for n,l in enumerate(open(f,encoding='utf8'),1):
        l=l.rstrip('\n')
        p=l.split('|')
        if len(p)!=3: print('MAL',f,n,l[:90]);continue
        i=int(p[0])
        if i in got: print('DUP',i)
        got[i]=(p[1].replace('\\n','\n'),p[2].replace('\\n','\n'))
falt=[i for i in range(len(num)) if i not in got]
print('faltan',[(i,num[i][0][:40]) for i in falt])
for i,(es,en) in got.items():
    k=num[i][0]
    c=k.count('#')
    for q,t in(('es',es),('en',en)):
        if t and t.count('#')!=c: print('NUM',i,q,c,t.count('#'),'|',k[:140],'=>',t[:140])
    a=set(re.findall(r'\{\w+\}',k))
    for t in(es,en):
        if t and set(re.findall(r'\{\w+\}',t))-a: print('LLAVES',i,t[:80])
json.dump(got,open('got.json','w'),ensure_ascii=False)
