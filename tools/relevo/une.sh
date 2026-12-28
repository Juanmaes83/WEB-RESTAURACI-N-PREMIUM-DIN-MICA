# uso: . tools/relevo/une.sh; git merge origin/main || fix   ·   resuelve lo mecánico: documentos comunes y listas que solo crecen → unión; el catálogo se regenera al final
G=git
fix(){ left=""; for f in $(git diff --name-only --diff-filter=U); do case $f in
 docs/RELEVO-28-12.md|docs/PLAN-UNIFICADO.md|docs/HERO-EN-STUDIO.md|server/commerce-http.mjs) git show :1:$f>/tmp/b.$$ 2>/dev/null; git show :2:$f>/tmp/o.$$; git show :3:$f>/tmp/t.$$; git merge-file --union -p /tmp/o.$$ /tmp/b.$$ /tmp/t.$$ > $f; rm /tmp/?.$$; git add $f; echo "   unión $f";;
 assets/biblioteca/catalogo.json) git checkout -q --theirs $f; git add $f; echo "   catálogo (se regenera)";;
 *) left="$left $f";; esac; done; [ -z "$left" ] || { echo "   A MANO:$left"; return 1; }; }
