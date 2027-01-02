# pon.sh <rama> <carpeta> [num=sha …] : trae main a la rama, resuelve lo común y deja listo para probar
. /tmp/claude-0/s/483935404854/scratchpad/merge1.sh; b=$1; d=/tmp/claude-0/s/483935404854/scratchpad/$2; shift 2
cd /home/user/WEB-RESTAURACI-N-PREMIUM-DIN-MICA; git fetch -q origin main ${BASE#origin/} $b:refs/remotes/origin/$b; [ -d $d ] || git worktree add -q -B $b $d origin/$b; cd $d; git checkout -q -- tests 2>/dev/null; git merge -q --ff-only origin/$b
if $G merge -q --no-ff --no-commit ${BASE:-origin/main} >/dev/null 2>&1; then echo "sin choques"; else fix || { echo "REVISAR"; git diff | head -80 | cut -c1-240; exit 1; }; fi
python3 ../relevo.py "$@"; python3 -I scripts/build-demo-presets.py | tail -1; git add docs/RELEVO-28-12.md docs/PLAN-UNIFICADO.md assets/biblioteca/catalogo.json
node --check server/commerce-http.mjs && python3 - <<'P'
import re,collections
s=open('server/commerce-http.mjs',encoding='utf-8').read();q=s[s.index('export async function quotes('):s.index('POST /api/orders ')]
d=[k for k,v in collections.Counter(re.findall(r"if\((?:p\.body|b)\.action==='([^']+)'\)",q)).items() if v>1];print('acciones repetidas:',d);c=[k for k,v in collections.Counter(re.findall(r"export const (\w+)",s)).items() if v>1];print('exports repetidos:',c)
P
git grep -n -E "^(<<<<<<<|>>>>>>>)" -- '*.js' '*.mjs' '*.md' '*.html' '*.json' | head -3; git status -s | grep -v "^[AMD] " | head; grep -E "^\| \*\*[A-F]" docs/RELEVO-28-12.md | cut -c1-140
