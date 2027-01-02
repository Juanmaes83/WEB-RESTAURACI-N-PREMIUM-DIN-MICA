#!/bin/bash
# t.sh <nombre> <regex> [VAR=..]
cd /tmp/claude-0/s/483935404854/scratchpad/red-wt; n=$1; r=$2; shift 2
timeout 170 env SOLO="$r" FOTOS=../dev/f2/fotos "$@" node --import ./tests/support/local-resources.mjs tests/studio-orden-e2e.mjs juntar 2>&1 | grep -v recursos | cut -c1-600 | head -22 > ../dev/f2/$n.log
