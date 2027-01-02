cd /tmp/claude-0/s/483935404854/scratchpad/lupa-wt
export NODE_OPTIONS="--import /tmp/claude-0/s/483935404854/scratchpad/pw-offline-shim.mjs"
for t in "scripts/class4-static-check.mjs" "tests/project-model.mjs" "tests/class21-unified-product-detail-e2e.mjs" "tests/studio-real-preview-e2e.mjs" "tests/class19-motion-library-e2e.mjs" "tests/class26-anatomy-e2e.mjs" "tests/class20-modules-studio-integration-e2e.mjs"; do
  timeout 900 node $t > /tmp/claude-0/s/483935404854/scratchpad/reg37-$(basename $t .mjs).log 2>&1; rc=$?
  echo "$t rc=$rc $(grep -E 'PASS|FAIL' /tmp/claude-0/s/483935404854/scratchpad/reg37-$(basename $t .mjs).log | tail -1 | cut -c1-120)"
done
for i in 1 2 3; do timeout 900 node tests/class37-loupe-e2e.mjs 2>&1 | tail -1; done
