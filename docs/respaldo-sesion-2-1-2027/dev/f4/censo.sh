cd /tmp/claude-0/s/483935404854/scratchpad/pal-wt
for k in $2; do EN=$1 timeout 100 node --import ./tests/support/local-resources.mjs ../dev/f4/despues.mjs $k > ../dev/f4/des-$1-$k.log 2>&1 & done; wait; tail -qn2 ../dev/f4/des-$1-*.log | grep -v recursos | cut -c1-250
