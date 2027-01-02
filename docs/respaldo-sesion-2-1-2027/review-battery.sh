#!/bin/bash
SP=/tmp/claude-0/s/483935404854/scratchpad
export NODE_OPTIONS="--import $SP/pw-offline-shim.mjs"
cd $SP/review-wt
echo "commit $(git rev-parse --short HEAD)"
r(){ local t=$1 tag=$2; local out; out=$(node tests/$t 2>&1); echo "$tag $(echo "$out" | grep -E '^[0-9]+/[0-9]+' | tail -1) $(echo "$out" | grep '^FAIL' | head -3 | tr '\n' ' ')"; }
for i in 1 2 3 4 5; do r class32-order-e2e.mjs "seq class32 #$i"; done
for i in 1 2 3 4 5; do r class33-xray-e2e.mjs "seq class33 #$i"; done
for i in 1 2 3; do out=$(node tests/class20-modules-studio-integration-e2e.mjs 2>&1); echo "seq class20 #$i rc=$? $(echo "$out" | tail -1)"; done
for i in 1 2 3; do r class32-order-e2e.mjs "par class32 #$i" & r class33-xray-e2e.mjs "par class33 #$i" & wait; done
echo DONE
