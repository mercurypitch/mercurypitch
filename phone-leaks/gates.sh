#!/bin/bash
# gates.sh <step>...: each named check of the website-screens worktree; logs and exit codes under logs/gates/.
S=/tmp/claude-0/s/005646870485/scratchpad; D=$S/phone-leaks; H=$S/bin/heavy; W=/home/user/wt/website-screens
mkdir -p $D/logs/gates
run() { local n=$1; shift; "$@" > $D/logs/gates/$n.log 2>&1; echo "$n exit $? $(date -u +%H:%M)" | tee -a $D/logs/gates/exits.txt; }
for step in "$@"; do
  case $step in
    tsc) cd $W && run tsc $H pnpm run typecheck ;;
    lint) cd $W && run lint $H npx eslint src/App.tsx src/features/keyboard ;;
    app-check) cd $W/apps/mercurypitch && run app-check $H pnpm check ;;
    tests) cd $W && run root-tests $H npx vitest run --maxWorkers=1 src/features/keyboard $(git grep -l 'App\.tsx' -- 'src/**/*.test.ts' 'src/**/*.test.tsx') ;;
    shell) cd $W/apps/mercurypitch && run shell-tests $H npx vitest run --maxWorkers=1 src/progress-fold.test.ts ;;
    metrics) cd $W && run metrics $H pnpm run metrics:check ;;
    index) cd $W && run index node scripts/gen-agent-index.mjs --check ;;
    fmt) cd $W && run fmt npx prettier --check $(git -C $W diff --name-only origin/main...HEAD -- . ':!apps/mercurypitch') ;;
  esac
done
