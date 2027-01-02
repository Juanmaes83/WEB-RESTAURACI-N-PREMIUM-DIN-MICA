#!/bin/bash
# hs.sh <log> <carpeta>
cd $2; timeout 170 node --import ./tests/support/local-resources.mjs tests/hero-studio-e2e.mjs personaliza 2>&1 | grep -v recursos | cut -c1-260 > /tmp/claude-0/s/483935404854/scratchpad/dev/f2/$1.log
