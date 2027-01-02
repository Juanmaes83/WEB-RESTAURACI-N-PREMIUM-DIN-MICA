# tren.sh : fusiona por orden, solo en verde completo y con el commit exacto que se preparó aquí. Se para al primer rojo.
S=/tmp/claude-0/s/483935404854/scratchpad;cd $S;R=repos/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA
P=(373:a2-wt:escaparates/video-redes-musica 374:c-wt:escaparates/lote-c-taller 375:d-wt:escaparates/lote-d-celebraciones 376:e-wt:escaparates/lote-e-sala 377:f1-wt:escaparates/lote-f1-tu-semana 378:f2-wt:escaparates/lote-f2-carne 381:f5-wt:escaparates/lote-f5-rueda)
sube(){ [ $1 -lt ${#P[@]} ] || return 0; IFS=: read n d b <<<"${P[$1]}"; [ "$(git -C $d rev-parse $b)" = "$(git -C $d ls-remote origin refs/heads/$b | cut -f1)" ] || { git -C $d push -q origin $b && echo "$(date -u +%H:%M) subida #$n"; }; }
sube ${1:-0};sube $((${1:-0}+1));sube $((${1:-0}+2));sleep 90
for ((i=${1:-0};i<${#P[@]};i++));do IFS=: read n d b <<<"${P[$i]}"; want=$(git -C $d rev-parse $b); prev=0;done=0
 for k in $(seq 1 240);do j=$(gh api "$R/commits/$want/check-runs?per_page=100" --jq '[.total_count,([.check_runs[]|select(.status!="completed")]|length),([.check_runs[]|select(.status=="completed" and (.conclusion|IN("success","skipped","neutral")|not))]|length)]|@tsv' 2>/dev/null); read t p m <<<"$j"
  [ "${m:-0}" -gt 0 ] && { echo "ROJO #$n"; gh api "$R/commits/$want/check-runs?per_page=100" --jq '.check_runs[]|select(.status=="completed" and (.conclusion|IN("success","skipped","neutral")|not))|"  \(.name) \(.conclusion) \(.details_url)"'; exit 1; }
  if [ "${t:-0}" -ge 60 ] && [ "$p" = 0 ] && [ "$t" = "$prev" ];then done=1;break;fi; prev=$t; sleep 45;done
 [ $done = 1 ] || { echo "SIN TERMINAR #$n total=$t pendientes=$p";exit 1; }
 for k in 1 2 3 4 5 6;do o=$(gh api $R/pulls/$n --jq '[.head.sha,.base.ref,.mergeable]|@tsv');[ "$o" = "$want	main	true" ] && break;sleep 10;done;[ "$o" = "$want	main	true" ] || { echo "NO LIMPIA #$n $o";exit 1; }
 gh api -X POST $R/pulls/$n/ccr/ready_for_review >/dev/null 2>&1
 gh api -X PUT $R/pulls/$n/merge -f merge_method=merge -f sha=$want -f commit_title="Merge pull request #$n from Juanmaes83/$b" -f commit_message="OK visual de Juan del 28/12; sin esperar a Muse, por decisión suya. $t de $t comprobaciones en verde. Dormida." --jq '"\(.merged) \(.sha[0:7])"' > $S/m.$n || { echo "NO FUSIONA #$n";cat $S/m.$n;exit 1; }
 echo "$(date -u +%H:%M) fusionada #$n $(cat $S/m.$n) ($t de $t)"; sube $((i+3));done
echo TREN COMPLETO
