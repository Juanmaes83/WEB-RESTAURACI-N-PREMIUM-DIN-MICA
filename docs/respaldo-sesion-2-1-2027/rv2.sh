cd /tmp/claude-0/s/483935404854/scratchpad/review-wt
export NODE_OPTIONS="--import /tmp/claude-0/s/483935404854/scratchpad/pw-offline-shim.mjs"
L=/tmp/claude-0/s/483935404854/scratchpad
res(){ grep -E '[0-9]+/[0-9]+ CLASS|^FAIL' $1 | tr '\n' ' '; }
for i in 1 2 3; do
 timeout 600 node tests/class33-xray-e2e.mjs > $L/q33-$i.log 2>&1 & a=$!
 timeout 600 node tests/class37-loupe-e2e.mjs > $L/q37-$i.log 2>&1 & c=$!
 wait $a; ra=$?; wait $c; rc=$?
 echo "par2 $i class33 rc=$ra $(res $L/q33-$i.log) | class37 rc=$rc $(res $L/q37-$i.log)"
done
echo DONE
