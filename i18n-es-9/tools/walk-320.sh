#!/bin/bash
# The Guitar's walk at 320 px in both languages, once the English one at 390 has ended.
S=/tmp/claude-0/s/005646870485/scratchpad
export URL=http://127.0.0.1:5472
until ! pgrep -f "walk9/guitar/all.sh en 390" >/dev/null; do sleep 5; done
$S/i18n-es-9/walk9/guitar/all.sh es 320 > $S/i18n-es-9/logs/walk/all-guitar-es-320.log 2>&1
$S/i18n-es-9/walk9/guitar/all.sh en 320 > $S/i18n-es-9/logs/walk/all-guitar-en-320.log 2>&1
echo "done $(date -u +%H:%M:%S)" >> $S/i18n-es-9/logs/walk/all-guitar-en-320.log
