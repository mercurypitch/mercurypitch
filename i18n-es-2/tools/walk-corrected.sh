#!/bin/bash
# walk-corrected.sh: parts 1 and 2 in Spanish at 390 px with the first reader's words swapped in.
S=/tmp/claude-0/s/005646870485/scratchpad; B=http://127.0.0.1:5470; W=390; O=$S/i18n-es-2/walk/corrected-es-$W
export SWAP=$S/i18n-es-2/walk/swap-reader-1.json; mkdir -p $O/one $O/two $S/i18n-es-2/logs/walks
timeout 900 node $S/i18n-es-1/tools/walk-part1.mjs $B $O/one es $W > $S/i18n-es-2/logs/walks/corrected-one.log 2>&1 &
( for rooms in long-note,echo lip,ng home-note,leap harmony,warm-up; do timeout 500 node $S/i18n-es-2/tools/walk-part2.mjs $B $O/two es $W $rooms demo,rest,run; done > $S/i18n-es-2/logs/walks/corrected-two.log 2>&1 ) &
wait
cd $S/i18n-es-1/tools
node compare-walk.mjs $S/i18n-es-1/walk/final-en-390 $O/one > $S/i18n-es-2/walk/compare-corrected-one.txt
mkdir -p $S/i18n-es-2/walk/en-all-390; cp $S/i18n-es-2/walk/en-390/sweep-en-*.json $S/i18n-es-2/walk/en-all-390/
node compare-walk.mjs $S/i18n-es-2/walk/en-390 $O/two > $S/i18n-es-2/walk/compare-corrected-two.txt
wc -l $S/i18n-es-2/walk/compare-corrected-*.txt; cat $S/i18n-es-2/logs/walks/corrected-*.log | cut -c1-260
