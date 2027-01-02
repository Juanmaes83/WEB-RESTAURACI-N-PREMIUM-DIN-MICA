# vig.sh PR... : acaba al primer rojo nuevo (no visto en $S/vistos) o cuando todo ha terminado
S=${S:-/tmp/food-studio}; touch $S/vistos; O=$S/vig-$(echo "$@"|tr " " -)
while :; do bash $S/checks.sh "$@" > $O; grep -hoE "https://github.com/[^ ]*/job/[0-9]+" $O | sort -u > $O.r; N=$(comm -23 $O.r <(sort -u $S/vistos))
[ -n "$N" ] && { echo "ROJOS:"; grep -F "$N" $O; echo "$N" >> $S/vistos; break; }
grep -qE "sin acabar: [1-9]|^ *[0-9]+ (queued|in_progress|waiting|pending)" $O || { echo TODO ACABADO; break; }; sleep 180; done; grep -E "^==|completed/success|sin acabar" $O
