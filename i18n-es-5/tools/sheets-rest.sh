#!/bin/bash
# sheets-rest.sh <walk dir> <out prefix> : sheets of twelve, in the order shot
S=/tmp/claude-0/s/005646870485/scratchpad
D=$1; P=$2; F=${3:-1}
mapfile -t A < <(ls -tr $D/*.png | tail -n +$F)
i=0; k=0
while [ $i -lt ${#A[@]} ]; do
  python3 $S/i18n-es-1/tools/sheet.py $P-$(printf %02d $k).png 6 0.62 "${A[@]:$i:12}" > /dev/null
  i=$((i+12)); k=$((k+1))
done
echo "${#A[@]} pictures, $k sheets"
