S=/tmp/claude-0/s/483935404854/scratchpad; cd $S; . ./merge1.sh; prev=$1; shift
ambos(){ python3 - "$1" <<'P'
import sys,re
p=sys.argv[1];s=open(p,encoding='utf-8',newline='').read();n=s.count('<<<<<<< ')
s=re.sub(r'<<<<<<< [^\n]*\n(.*?)(?:\|\|\|\|\|\|\|[^\n]*\n.*?)?=======\r?\n(.*?)>>>>>>> [^\n]*\n',lambda m:m[1]+m[2],s,flags=re.S);open(p,'w',encoding='utf-8',newline='').write(s);print('   valen los dos:',p,n)
P
git add "$1"; }
fin(){ python3 ../relevo.py 372=bbbaca3; python3 -I scripts/build-demo-presets.py | tail -1; git add docs/RELEVO-28-12.md docs/PLAN-UNIFICADO.md assets/biblioteca/catalogo.json; for f in server/commerce-http.mjs class4-runtime-guard.js restaurant-cloud-preview.js; do node --check $f || return 1; done
python3 - <<'P'
import re,collections
s=open('server/commerce-http.mjs',encoding='utf-8').read();q=s[s.index('export async function quotes('):s.index('POST /api/orders ')]
rep=lambda l:[k for k,v in collections.Counter(l).items() if v>1]
print('   repetidas:',rep(re.findall(r"if\((?:p\.body|b)\.action==='([^']+)'\)",q)),rep(re.findall(r"export const (\w+)",s)),rep(re.findall(r"import\('\./(studio-[\w-]+)\.mjs'\)",open('restaurant-cloud-preview.js',encoding='utf-8').read())))
P
! git grep -n -E "^(<<<<<<<|>>>>>>>)" -- '*.js' '*.mjs' '*.md' '*.html' '*.json' '*.css' '*.yml'; }
