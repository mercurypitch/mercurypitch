#!/bin/bash
# walk-demos.sh <width>: every room's demo and First note's, English and Spanish, one of each at once.
# Fresh folders: the sweep reads a room's own parts during its demo since 22 Dec.
S=/tmp/claude-0/s/005646870485/scratchpad; W=$1; B=http://127.0.0.1:5470
for lang in es en; do mkdir -p $S/i18n-es-2/walk/demo-$lang-$W; done
for rooms in long-note,echo lip,ng home-note,leap harmony,warm-up; do
  for lang in es en; do
    timeout 400 node $S/i18n-es-2/tools/walk-part2.mjs $B $S/i18n-es-2/walk/demo-$lang-$W $lang $W $rooms demo > $S/i18n-es-2/logs/walks/demo-$lang-$W-${rooms/,/-}.log 2>&1 &
  done
  wait
done
for lang in es en; do
  timeout 400 node $S/i18n-es-1/tools/walk-part1.mjs $B $S/i18n-es-2/walk/demo-$lang-$W $lang $W first-note > $S/i18n-es-2/logs/walks/demo-$lang-$W-first-note.log 2>&1 &
done
wait
cd $S/i18n-es-1/tools && node compare-walk.mjs $S/i18n-es-2/walk/demo-en-$W $S/i18n-es-2/walk/demo-es-$W > $S/i18n-es-2/walk/compare-demo-$W.txt
wc -l $S/i18n-es-2/walk/compare-demo-$W.txt
