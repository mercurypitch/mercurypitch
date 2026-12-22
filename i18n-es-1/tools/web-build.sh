#!/bin/bash
# web-build.sh <base|final>: the web's build:e2e in the worktree, then its seven
# asserts one by one on the bundle Vite wrote (the Glassworks staging step
# needs Git LFS assets this container does not have), the first-paint table,
# and the list of the i18n chunks each page loads.
set -u
WHICH=$1
WT=/home/user/wt/i18n-es-1
LOGS=/tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/logs/$WHICH
cd "$WT" || exit 9
pnpm run build:e2e > "$LOGS/web-build-e2e.log" 2>&1
echo "build:e2e exit $?" | tee -a "$LOGS/web-build-e2e.log"
{
  for cmd in "node scripts/assert-piano-night-bundle.mjs dist" "node scripts/assert-drum-night-bundle.mjs dist" "node scripts/assert-first-paint-budgets.mjs dist" "node scripts/assert-no-portable-console.mjs dist" "node scripts/assert-glassworks-listing.mjs dist --listed" "node scripts/assert-draft-lessons.mjs dist --shown" "node scripts/assert-experimental-features.mjs dist --on"; do
    echo "### $cmd"; $cmd; echo "exit $? ($cmd)"
  done
} > "$LOGS/web-asserts.log" 2>&1
grep -E '^exit' "$LOGS/web-asserts.log"
node scripts/assert-first-paint-budgets.mjs dist --report > "$LOGS/first-paint-report.txt" 2>&1
echo "report exit $?"
(find dist -type f \( -name '*.js' -o -name '*.css' \) -printf '%s %p\n' | sort -k2) > "$LOGS/web-chunks.txt"
