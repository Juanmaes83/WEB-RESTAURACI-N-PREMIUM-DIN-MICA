cd /tmp/claude-0/s/483935404854/scratchpad/review-wt
export NODE_OPTIONS="--import /tmp/claude-0/s/483935404854/scratchpad/pw-offline-shim.mjs"
L=/tmp/claude-0/s/483935404854/scratchpad
echo "commit $(git rev-parse --short HEAD)"
res(){ grep -E '[0-9]+/[0-9]+ CLASS|^FAIL' $1 | tr '\n' ' '; }
for i in 1 2 3; do timeout 600 node tests/class33-xray-e2e.mjs > $L/rv33-s$i.log 2>&1; echo "seq $i rc=$? $(res $L/rv33-s$i.log)"; done
for i in 1 2; do
 timeout 600 node tests/class33-xray-e2e.mjs > $L/rv33-p$i.log 2>&1 & a=$!
 timeout 600 node tests/class32-order-e2e.mjs > $L/rv32-p$i.log 2>&1 & b=$!
 timeout 600 node tests/class37-loupe-e2e.mjs > $L/rv37-p$i.log 2>&1 & c=$!
 wait $a; ra=$?; wait $b; rb=$?; wait $c; rc=$?
 echo "par $i class33 rc=$ra $(res $L/rv33-p$i.log) | class32 rc=$rb $(res $L/rv32-p$i.log) | class37 rc=$rc $(res $L/rv37-p$i.log)"
done
timeout 600 node tests/class20-modules-studio-integration-e2e.mjs > $L/rv20.log 2>&1; echo "class20 rc=$? $(grep -cE '^PASS' $L/rv20.log) PASS $(grep -cE '^FAIL' $L/rv20.log) FAIL"
echo DONE
