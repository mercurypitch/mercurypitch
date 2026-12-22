#!/bin/bash
# walk-320.sh <url> [jobs]: the Color station at 320 px, in Spanish and in English, and its help and report at 390 px in Spanish.
S=/tmp/claude-0/s/005646870485/scratchpad; W=$S/i18n-es-10/walk10; O=$S/i18n-es-10/walk; G=$S/i18n-es-10/logs/walk
export URL=$1
one() {
  local name=$1; shift
  local a=$(date +%s)
  cd /home/user/wt/base
  "$@" > "$G/$name.log" 2>&1
  local rc=$?
  echo "$(date -u +%H:%M) $name exit $rc $(( $(date +%s) - a )) s"
}
export -f one; export S W O G
{
  echo "color-es-390-help env VIEW=390x844 timeout 1500 node $W/color/shots-color.mjs $URL $O/color/es-390 es help,report"
  for l in es en; do
    for part in sheet,desk,desk-loop,desk-failed,desk-rest color,color-plate,weight,weight-plate critique,critique-plate,stack,stack-plate cadence,cadence-plate,bassline,bassline-plate help,report; do
      echo "color-$l-320-${part%%,*} env VIEW=320x568 timeout 1500 node $W/color/shots-color.mjs $URL $O/color/$l-320 $l $part"
    done
  done
} | xargs -P ${2:-2} -I{} bash -c 'one {}'
