# cuenta trabajos de Actions que dispararia una lista de archivos (paths de pull_request)
import sys,glob,re,yaml,fnmatch
files=[l.strip() for l in open(sys.argv[1]) if l.strip()]
def rx(p):
    o='';i=0
    while i<len(p):
        if p[i:i+3]=='**/':o+='(?:.*/)?';i+=3
        elif p[i:i+2]=='**':o+='.*';i+=2
        elif p[i]=='*':o+='[^/]*';i+=1
        elif p[i]=='?':o+='[^/]';i+=1
        else:o+=re.escape(p[i]);i+=1
    return re.compile('^'+o+'$')
w=j=0
for f in sorted(glob.glob('.github/workflows/*.y*ml')):
    d=yaml.safe_load(open(f));on=d.get('on',d.get(True))
    pr=on.get('pull_request',0) if isinstance(on,dict) else (None if 'pull_request' in on else 0)
    if pr==0:continue
    ps=(pr or {}).get('paths')
    hit=ps is None
    if ps:
        for x in files:
            m=False
            for p in ps:
                if p.startswith('!'):
                    if rx(p[1:]).match(x):m=False
                elif rx(p).match(x):m=True
            if m:hit=True;break
    if not hit:continue
    w+=1
    for k,v in d['jobs'].items():
        mx=(v.get('strategy')or{}).get('matrix')or{};n=1
        for a,b in mx.items():
            if a not in('include','exclude') and isinstance(b,list):n*=len(b)
        if 'include' in mx and len(mx)==1:n=len(mx['include'])
        j+=n
print(sys.argv[1].split('/')[-1],'archivos',len(files),'flujos',w,'trabajos',j)
