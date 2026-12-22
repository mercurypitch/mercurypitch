#!/bin/bash
# cycles.sh <worktree>: the import cycles the ratchet counts, and those that run through a translation
cd "$1" || exit 1
node_modules/.bin/depcruise --config .dependency-cruiser.cjs --output-type json src > /tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/logs/cycles.json 2>/dev/null
node -e "
const p=JSON.parse(require('fs').readFileSync('/tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/logs/cycles.json','utf8'))
const c=(p.summary.violations??[]).filter(v=>v.rule.name==='no-circular')
console.log('modules',p.modules.length,'cycles',c.length,'through a translation',c.filter(v=>JSON.stringify(v).match(/\.messages\.[a-z]{2}\.ts/)).length,'errors',p.summary.error)
"
