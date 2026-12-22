#!/bin/bash
# gates.sh <step>...: each named check of Spanish part 4's worktree; logs and exit codes under logs/.
S=/tmp/claude-0/s/005646870485/scratchpad; D=$S/i18n-es-4; H=$S/bin/heavy; W=/home/user/wt/i18n-es-4
run() { local n=$1; shift; "$@" > $D/logs/$n.log 2>&1; echo "$n exit $? $(date -u +%H:%M)" | tee -a $D/logs/exits.txt; }
for step in "$@"; do
  case $step in
    tsc) cd $W && run tsc $H pnpm run typecheck ;;
    check) cd $W && run root-check $H pnpm check ;;
    metrics) cd $W && run metrics $H pnpm run metrics:check ;;
    scripts) cd $W && run test-scripts $H pnpm run test:scripts ;;
    prvalidate) cd $W && run pr-validate $H pnpm run pr:validate ;;
    app-check) cd $W/apps/mercurypitch && run app-check $H pnpm check ;;
    app-tests) cd $W/apps/mercurypitch && run app-tests $H npx vitest run --maxWorkers=2 ;;
    tests) cd $W && run root-tests $H npx vitest run --maxWorkers=2 src/lib/i18n src/lib/ear src/features/ear-lab src/features/progress src/lib/league-board.test.ts src/lib/voice-names.test.ts ;;
    all) $D/build-native.sh es4-all MERCURYPITCH_CONTENTS=all ;;
    store) $D/build-native.sh es4-store ;;
    nocloud) $D/build-native.sh es4-all-nocloud MERCURYPITCH_CONTENTS=all MERCURYPITCH_OFF=KARAOKE_IMPORT ;;
  esac
done
