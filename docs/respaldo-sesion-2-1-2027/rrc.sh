cd /tmp/claude-0/s/483935404854/scratchpad/tools-wt
unset NODE_OPTIONS
L=/tmp/claude-0/s/483935404854/scratchpad
timeout 300 node tests/remote-resources-e2e.mjs > $L/rrc-red.log 2>&1; echo "red rc=$? $(tail -2 $L/rrc-red.log | tr '\n' ' ')"
timeout 300 node --import ./tests/support/local-resources.mjs tests/remote-resources-e2e.mjs > $L/rrc-loc.log 2>&1; echo "local rc=$? $(tail -3 $L/rrc-loc.log | tr '\n' ' ')"
timeout 400 node --import ./tests/support/local-resources.mjs tests/class21-unified-product-detail-e2e.mjs > $L/rrc-21.log 2>&1; echo "class21 local rc=$? $(grep -E 'checks passed|recursos locales' $L/rrc-21.log | tr '\n' ' ')"
git checkout -q -- output 2>/dev/null
echo DONE
