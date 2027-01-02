#!/bin/bash
# x.sh <log> <regex> <parte>
cd /tmp/claude-0/s/483935404854/scratchpad/red-wt
SOLO="$2" FOTOS=../dev/f2/fotos timeout 175 node --import ./tests/support/local-resources.mjs tests/studio-orden-e2e.mjs $3 2>&1 | grep -v "recursos\|^    at" | cut -c1-600 > ../dev/f2/$1.log
