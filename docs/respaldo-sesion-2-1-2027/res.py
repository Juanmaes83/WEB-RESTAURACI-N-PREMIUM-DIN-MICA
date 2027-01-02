import re
f='docs/DOCUMENTO-UNICO.md';s=open(f,encoding='utf8',newline='').read();L=s.split('\n')
i=min(k for k,l in enumerate(L) if l.startswith('<<<<<<<'));j=max(k for k,l in enumerate(L) if l.startswith('>>>>>>>'))
D={}
for l in L[i:j+1]:
    m=re.match(r'\| \*\*(C\d+)\*\*',l)
    if not m:
        assert re.match(r'[<=>]{7}',l),l;continue
    good=lambda x:bool(re.search('[Aa]probad[ao] por Juan|[Aa]utorizad[ao] por Juan',x))
    if m[1] not in D or good(l):D[m[1]]=l
L[i:j+1]=[D[k] for k in sorted(D)]
s='\n'.join(L);assert not re.search(r'^[<=>]{7}',s,re.M)
for c in D: assert len(re.findall(r'^\| \*\*'+c+r'\*\*',s,re.M))==1,c
open(f,'w',encoding='utf8',newline='').write(s)
