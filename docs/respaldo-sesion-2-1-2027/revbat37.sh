cd /tmp/claude-0/s/483935404854/scratchpad/review-wt
export NODE_OPTIONS="--import /tmp/claude-0/s/483935404854/scratchpad/pw-offline-shim.mjs"
echo "commit $(git rev-parse --short HEAD)"
for t in scripts/class4-static-check.mjs tests/class27-staged-plating-e2e.mjs tests/class28-synced-catalog-e2e.mjs tests/class29-surface-swap-e2e.mjs tests/class30-process-story-e2e.mjs tests/class31-conveyor-e2e.mjs tests/class32-order-e2e.mjs tests/class33-xray-e2e.mjs tests/class34-turntable-e2e.mjs tests/class35-composer-e2e.mjs tests/class36-cellar-e2e.mjs tests/class37-loupe-e2e.mjs tests/class20-modules-studio-integration-e2e.mjs; do
  L=/tmp/claude-0/s/483935404854/scratchpad/rb37-$(basename $t .mjs).log
  timeout 1200 node $t > $L 2>&1; rc=$?
  echo "$t rc=$rc | $(grep -cE '^PASS' $L) PASS · $(grep -cE '^FAIL' $L) FAIL | $(grep -E '[0-9]+/[0-9]+ |_PASS|_FAIL|static contract' $L | tail -1 | cut -c1-90)"
done
echo DONE
