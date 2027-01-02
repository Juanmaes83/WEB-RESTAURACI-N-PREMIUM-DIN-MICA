#!/bin/bash
# corre.sh [VAR=x ...] partes: cada parte en su proceso, a la vez
cd /tmp/claude-0/s/483935404854/scratchpad/red-wt; P=()
for a in "$@"; do case $a in *=*) export "$a";; *) P+=($a);; esac; done
S=${MOTOR:-c}${COMO_SAFARI:+s}
for k in ${P[@]}; do (FOTOS=../dev/red/t timeout 110 node --import ./tests/support/local-resources.mjs tests/publicar-redes-e2e.mjs $k > ../dev/red/$S-$k.log 2>&1)& done; wait
for k in ${P[@]}; do echo "== $S $k"; grep -v "^\[recursos\|^    at \|^$" ../dev/red/$S-$k.log | cut -c1-420 | head -22; done
