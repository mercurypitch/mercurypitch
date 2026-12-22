#!/bin/bash
# lint-now.sh: ESLint over what the seventh Spanish changes, against main.
S=/tmp/claude-0/s/005646870485/scratchpad
cd /home/user/wt/i18n-es-7 || exit 9
F=$(git diff --name-only --diff-filter=d origin/main HEAD | grep -E '\.(ts|tsx)$')
echo "$(echo "$F" | wc -l) files"
HEAVY_PRI=1 HEAVY_MIN_MIB=3000 $S/bin/heavy node --max-old-space-size=4000 node_modules/eslint/bin/eslint.js --no-warn-ignored --max-warnings 0 $F > $S/i18n-es-7/logs/gates/lint.txt 2>&1
echo "lint exit $?"; tail -4 $S/i18n-es-7/logs/gates/lint.txt | cut -c1-300
