# Fusiona PR ya aprobados por Juan, de uno en uno y solo con TODAS las comprobaciones en verde (las cuenta página a página).
# TALLER=<carpeta> TREN="385:<carpeta-de-trabajo>:<rama>" bash tren.sh   ·   solo contar: TALLER=<carpeta> PROBAR=<sha> bash tren.sh
cd "${TALLER:?carpeta que contiene las carpetas de trabajo}";R=repos/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA
IFS=' ' read -ra P <<<"$TREN"
todas(){ local n p t; : >$2.tmp; for p in 1 2 3 4 5;do gh api "$R/commits/$1/check-runs?per_page=100&page=$p" --jq '.total_count as $t|.check_runs[]|[$t,.status,(.conclusion//"-"),.name,.details_url]|@tsv' >>$2.tmp 2>/dev/null || return 1;n=$(wc -l <$2.tmp);t=$(head -1 $2.tmp|cut -f1);[ "$n" -ge "${t:-0}" ] && break;done;[ -n "$t" ] && [ "$n" = "$t" ] || return 1;mv $2.tmp $2; }
malas(){ awk -F'\t' '$2=="completed" && $3!="success" && $3!="skipped" && $3!="neutral"' $1; }
[ -n "$PROBAR" ] && { todas $PROBAR ck5.p && echo "total $(wc -l <ck5.p) pendientes $(awk -F'\t' '$2!="completed"' ck5.p|wc -l) malas $(malas ck5.p|wc -l)";exit; }
for x in "${P[@]}";do IFS=: read n d b <<<"$x";want=$(git -C $d rev-parse $b);prev=0;done=0
 for k in $(seq 1 320);do if todas $want ck5.$n;then t=$(wc -l <ck5.$n);p=$(awk -F'\t' '$2!="completed"' ck5.$n|wc -l)
   [ -n "$(malas ck5.$n)" ] && { echo "ROJO #$n";malas ck5.$n|cut -f3-;exit 1; }
   [ "$t" -ge 60 ] && [ "$p" = 0 ] && [ "$t" = "$prev" ] && { done=1;break; };prev=$t;fi;sleep 60;done
 [ $done = 1 ] || { echo "SIN TERMINAR #$n total=$t pendientes=$p";exit 1; }
 for k in 1 2 3 4 5 6;do o=$(gh api $R/pulls/$n --jq '[.head.sha,.base.ref,.mergeable]|@tsv');[ "$o" = "$want	main	true" ] && break;sleep 10;done;[ "$o" = "$want	main	true" ] || { echo "NO LIMPIA #$n $o";exit 1; }
 gh api -X POST $R/pulls/$n/ccr/ready_for_review >/dev/null 2>&1
 gh api -X PUT $R/pulls/$n/merge -f merge_method=merge -f sha=$want -f commit_title="Merge pull request #$n from Juanmaes83/$b" -f commit_message="OK visual de Juan del 28/12; sin esperar a Muse, por decisión suya. $t de $t comprobaciones en verde. Dormida." --jq '"\(.merged) \(.sha[0:7])"' >m.$n || { echo "NO FUSIONA #$n";cat m.$n;exit 1; }
 echo "$(date -u +%H:%M) fusionada #$n $(cat m.$n) ($t de $t)";done
echo TREN COMPLETO
