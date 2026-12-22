#!/bin/bash
# walk-all.sh <width> [parts]: every room of part 2, English and Spanish, two rooms at once.
S=/tmp/claude-0/s/005646870485/scratchpad; W=$1; P=${2:-demo,rest,run}; B=http://127.0.0.1:5470
for lang in es en; do mkdir -p $S/i18n-es-2/walk/$lang-$W; done
for rooms in long-note,echo lip,ng home-note,leap harmony,warm-up; do
  for lang in es en; do
    timeout 400 node $S/i18n-es-2/tools/walk-part2.mjs $B $S/i18n-es-2/walk/$lang-$W $lang $W $rooms $P > $S/i18n-es-2/logs/walks/$lang-$W-${rooms/,/-}.log 2>&1 &
  done
  wait
done
cat $S/i18n-es-2/logs/walks/*-$W-*.log
