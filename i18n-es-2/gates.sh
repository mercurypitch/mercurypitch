#!/bin/bash
# gates.sh <step>...: checks of Spanish part 2's worktree; logs and exit codes under logs/.
S=/tmp/claude-0/s/005646870485/scratchpad; D=$S/i18n-es-2; H=$S/bin/heavy; W=/home/user/wt/i18n-es-2
run() { local n=$1; shift; "$@" > $D/logs/$n.log 2>&1; echo "$n exit $? $(date -u +%H:%M) $(git -C $W rev-parse --short=9 HEAD)" | tee -a $D/logs/exits.txt; }
for step in "$@"; do
  case $step in
    tsc) cd $W && run tsc $H pnpm run typecheck ;;
    prvalidate) cd $W && run pr-validate $H pnpm run pr:validate ;;
    metrics) cd $W && run metrics $H pnpm run metrics:check ;;
    scripts) cd $W && run test-scripts $H pnpm run test:scripts ;;
    app-check) cd $W/apps/mercurypitch && run app-check $H pnpm check ;;
    app-tests) cd $W/apps/mercurypitch && run app-tests $H npx vitest run --maxWorkers=2 ;;
    tests) cd $W && run root-tests $H npx vitest run --maxWorkers=2 src/lib/i18n src/features/long-note src/features/echo src/features/lip-roll src/features/ng-slides src/features/home-note src/features/leap src/features/harmony src/features/warm-up src/components/room-kit src/components/demo-kit src/stores ;;
  esac
done
