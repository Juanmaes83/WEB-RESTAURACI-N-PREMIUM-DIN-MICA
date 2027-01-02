cd /tmp/claude-0/s/483935404854/scratchpad/rayos-wt
export NODE_OPTIONS="--import /tmp/claude-0/s/483935404854/scratchpad/pw-offline-shim.mjs"
echo "commit $(git rev-parse --short HEAD) + diff"
for i in 1 2 3 4 5; do timeout 600 node tests/class33-xray-e2e.mjs > /tmp/claude-0/s/483935404854/scratchpad/r33-$i.log 2>&1; echo "run $i rc=$? $(grep -E '[0-9]+/40' r33-$i.log 2>/dev/null; grep -E '[0-9]+/40|^FAIL' /tmp/claude-0/s/483935404854/scratchpad/r33-$i.log | tr '\n' ' ')"; done
echo DONE
