#!/bin/bash
# gates.sh <step>...: tests (the messages and the tests that read these ten), app (the app's catalogs and bundle scripts), index, prv, metrics
S=/tmp/claude-0/s/005646870485/scratchpad; W=/home/user/wt/i18n-es-12; L=$S/i18n-es-12/logs; H=$S/bin/heavy
export HEAVY_PRI=1
cd $W || exit 1
say() { echo "$(date -u +%H:%M) $(git rev-parse --short=9 HEAD) $1 exit $2" >> $L/exits.txt; }
MINE="src/components/control-names.messages.ts src/components/crash.messages.ts src/features/backgrounds/room-pictures.messages.ts src/features/voice-constellation/constellation-curtain.messages.ts src/lib/app-notices.messages.ts src/lib/lrclib-record.messages.ts src/lib/saved-names.messages.ts src/lib/sensitivity-names.messages.ts src/stores/theme-names.messages.ts src/stores/voice-rest.messages.ts"
for step in "$@"; do
  case $step in
    index) node scripts/gen-agent-index.mjs --check > $L/index.log 2>&1; rc=$?; say index $rc ;;
    tests) $H npx vitest run --maxWorkers=2 src/lib/i18n $(grep -rlE "control-names|crash|room-pictures|constellation-curtain|app-notices|lrclib-record|saved-names|sensitivity-names|theme-names|voice-rest" src --include=*.test.ts --include=*.test.tsx) > $L/tests.log 2>&1; rc=$?; say tests $rc ;;
    app) (cd apps/mercurypitch && $H npx vitest run --maxWorkers=1 src/i18n-catalogs.test.ts scripts/bundle-languages.test.mjs scripts/assert-bundle.test.mjs) > $L/app.log 2>&1; rc=$?; say app $rc ;;
    prv) $H pnpm run pr:validate > $L/prv.log 2>&1; rc=$?; say prv $rc ;;
    metrics) METRICS_ROOT=$W node $S/bin/metrics-cheap.mjs --check > $L/metrics.log 2>&1; rc=$?; say metrics $rc ;;
  esac
done
