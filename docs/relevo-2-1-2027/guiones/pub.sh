# uso: pub.sh <carpeta> <rama> "<titulo>" "<intro>" ; descripciones por stdin: nombre|texto. Hay que tener el código ya en git add
S=${S:-/tmp/food-studio}; R=Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA; cd /home/user/c48; D=docs/capturas/$1; cat > $S/desc
git add $D/*.jpg; bash $S/c.sh "$3: capturas para validar el aspecto" >/dev/null; H=$(git rev-parse HEAD)
{ echo "# $3 · capturas"; echo; echo "$4"; echo; echo "| Qué se ve | Imagen |"; echo "|---|---|"; while IFS='|' read -r n t; do echo "| $t | [$n.jpg](https://raw.githubusercontent.com/$R/$H/$D/$n.jpg) |"; done < $S/desc; } > $D/README.md
echo "imagenes $(ls $D/*.jpg | wc -l) filas $(wc -l < $S/desc)"
git add $D/README.md; bash $S/c.sh "$3: índice de capturas con enlaces directos" >/dev/null
git push -q origin HEAD:$2 2>&1 | grep -iE "error|reject"; sleep 3
grep -oE "https://raw[^)]*" $D/README.md | xargs -P6 -I{} curl -s -o /dev/null -w "%{http_code}\n" {} | sort | uniq -c; git rev-parse HEAD; git status --short
