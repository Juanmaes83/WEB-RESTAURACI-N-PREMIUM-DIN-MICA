# uso: checks.sh PR...  resumen de TODAS las comprobaciones del ultimo SHA
R=Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA
one(){ n=$1; read sha st draft < <(gh api repos/$R/pulls/$n --jq '"\(.head.sha) \(.mergeable_state) \(.draft)"')
o=$(gh api --paginate "repos/$R/commits/$sha/check-runs?per_page=100" --jq '.check_runs[]|"\(.status)/\(.conclusion)\t\(.name)\t\(.html_url)"')
echo "== $n $sha merge=$st draft=$draft total=$(echo "$o"|grep -c .)"; echo "$o"|cut -f1|sort|uniq -c
echo "$o"|grep -vE '^(completed/(success|skipped|neutral)|queued|in_progress|waiting|pending)'
gh api repos/$R/commits/$sha/status --jq '"estado: \(.state) \([.statuses[]|"\(.context)=\(.state)"]|join(", "))"'
gh api "repos/$R/actions/runs?head_sha=$sha&per_page=100" --jq '"runs: \(.total_count) sin acabar: \([.workflow_runs[]|select(.status!="completed")]|length)"'; }
for n in "$@"; do one $n > ${S:-/tmp/food-studio}/c$n & done; wait; for n in "$@"; do cat ${S:-/tmp/food-studio}/c$n; done
