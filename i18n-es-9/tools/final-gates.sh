#!/bin/bash
# final-gates.sh <step>...: the last checks of the ninth Spanish, each with its exit code in logs/final/exits.txt
S=/tmp/claude-0/s/005646870485/scratchpad; W=/home/user/wt/i18n-es-9; L=$S/i18n-es-9/logs/final; mkdir -p $L; cd $W || exit 2
B=${BASE:-es9-stage}
files() { git diff --name-only --diff-filter=d $B HEAD -- "$@"; }
for step in "$@"; do
  case $step in
    tsc) $S/bin/heavy pnpm run typecheck > $L/tsc.log 2>&1 ;;
    app) (cd apps/mercurypitch && $S/bin/heavy pnpm check) > $L/app.log 2>&1 ;;
    lint) F=$(files 'src/*.ts' 'src/*.tsx'); [ -n "$F" ] && HEAVY_MIN_MIB=3000 $S/bin/heavy node --max-old-space-size=4000 node_modules/eslint/bin/eslint.js --no-warn-ignored --max-warnings 0 $F > $L/lint.log 2>&1 ;;
    i18n) $S/bin/heavy npx vitest run --maxWorkers=2 src/lib/i18n src/features/ear-lab src/features/karaoke-room src/components/guitar src/features/guitar-tab-3d src/components/__tests__ > $L/i18n.log 2>&1 ;;
    appi18n) (cd apps/mercurypitch && $S/bin/heavy npx vitest run --maxWorkers=1 src/i18n-catalogs.test.ts scripts/bundle-languages.test.mjs scripts/assert-bundle.test.mjs) > $L/appi18n.log 2>&1 ;;
    related) F=$(files 'src/*.ts' 'src/*.tsx' 'src/*.css'); $S/bin/heavy npx vitest related --run --maxWorkers=2 $F > $L/related.log 2>&1 ;;
    all) $S/bin/native-build $W $S/i18n-es-9 ${ALL:-all-2} MERCURYPITCH_CONTENTS=all > $L/all.log 2>&1 ;;
    nocloud) $S/bin/native-build $W $S/i18n-es-9 ${NOCLOUD:-nocloud-2} MERCURYPITCH_CONTENTS=all MERCURYPITCH_OFF=KARAOKE_IMPORT > $L/nocloud.log 2>&1 ;;
    index) node scripts/gen-agent-index.mjs --check > $L/index.log 2>&1 ;;
  esac
  rc=$? # first: a $(...) in the line below would set $? to its own 0
  echo "$(date -u +%H:%M) $step exit $rc at $(git rev-parse --short HEAD)" | tee -a $L/exits.txt
done
