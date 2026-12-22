#!/bin/bash
# build-native.sh <name> [ENV=VALUE...]: one native build of the worktree as
# the PR Gate runs it, then assert-bundle on it; logs, chunk list and a copy of
# dist go under the scratchpad, named <name>.
set -u
NAME=$1; shift
WT=/home/user/wt/website-screens
OUT=/tmp/claude-0/s/005646870485/scratchpad/phone-leaks
LOGS=$OUT/logs/${LOGDIR:-final}
mkdir -p "$LOGS" "$OUT/bundles"
cd "$WT" || exit 9
for kv in "$@"; do export "$kv"; done
/tmp/claude-0/s/005646870485/scratchpad/bin/heavy pnpm --filter @irchiinnuss/mercury-pitch-app exec vite build > "$LOGS/$NAME-build.log" 2>&1
echo "build exit $?" | tee -a "$LOGS/$NAME-build.log"
if [ "${SYNC_ANDROID:-0}" = 1 ]; then
  (cd apps/mercurypitch && npx cap sync android) > "$LOGS/$NAME-cap-sync.log" 2>&1
  echo "cap sync exit $?" | tee -a "$LOGS/$NAME-cap-sync.log"
  node apps/mercurypitch/scripts/assert-bundle.mjs apps/mercurypitch/dist --android-assets apps/mercurypitch/android/app/src/main/assets/public --summary "$LOGS/step-summary.md" > "$LOGS/$NAME-assert.log" 2>&1
else
  node apps/mercurypitch/scripts/assert-bundle.mjs apps/mercurypitch/dist --summary "$LOGS/step-summary.md" > "$LOGS/$NAME-assert.log" 2>&1
fi
echo "assert exit $?" | tee -a "$LOGS/$NAME-assert.log"
(cd apps/mercurypitch && find dist -type f \( -name '*.js' -o -name '*.css' -o -name '*.html' \) -printf '%s %p\n' | sort -k2) > "$LOGS/$NAME-chunks.txt"
# A copy is never removed here: a name already used is refused, so pick a new one.
if [ -e "$OUT/bundles/$NAME" ]; then
  echo "bundle copy $NAME exists already; not copied" | tee -a "$LOGS/$NAME-build.log"
else
  cp -r apps/mercurypitch/dist "$OUT/bundles/$NAME"
fi
