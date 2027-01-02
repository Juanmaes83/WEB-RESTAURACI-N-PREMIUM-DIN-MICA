R=repos/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA
for N in "$@"; do S=$(gh api $R/pulls/$N --jq .head.sha); echo "== $N $S"; for p in 1 2 3; do gh api "$R/commits/$S/check-runs?per_page=100&page=$p" --jq '.check_runs[]|[.status,.conclusion//"-",.name,.id]|@tsv'; done > /tmp/cr$N; cut -f1,2 /tmp/cr$N | sort | uniq -c; grep -v "success\|queued\|in_progress\|skipped" /tmp/cr$N; done
