#!/bin/bash
# gates.sh <step>...: each named check of Spanish part 5's worktree; logs and exit codes under logs/gates/.
S=/tmp/claude-0/s/005646870485/scratchpad; D=$S/i18n-es-5; H=$S/bin/heavy; W=/home/user/wt/i18n-es-5
mkdir -p $D/logs/gates
run() { local n=$1; shift; "$@" > $D/logs/gates/$n.log 2>&1; echo "$n exit $? $(date -u +%H:%M)" | tee -a $D/logs/gates/exits.txt; }
CHANGED() { git -C $W diff --name-only --diff-filter=d origin/main HEAD -- '*.ts' '*.tsx' '*.mjs'; }
for step in "$@"; do
  case $step in
    lint) cd $W && run lint env HEAVY_MIN_MIB=3000 $H node --max-old-space-size=4000 node_modules/eslint/bin/eslint.js --no-warn-ignored $(CHANGED | grep '^src/') ;;
    fmt) cd $W && run fmt $H npx prettier --check $(CHANGED) docs/i18n/glossary-es.md ;;
    catalogs) cd $W && run catalogs $H npx vitest run --maxWorkers=2 src/lib/i18n ;;
    app-catalogs) cd $W/apps/mercurypitch && run app-catalogs $H npx vitest run --maxWorkers=2 src/i18n-catalogs.test.ts ;;
    tsc) cd $W && run tsc $H pnpm run typecheck ;;
    scripts) cd $W && run test-scripts $H pnpm run test:scripts ;;
  esac
done
