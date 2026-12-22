#!/bin/bash
# walk-all.sh <url> [jobs]: every walk of the tenth Spanish, both languages, a few at a time.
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
  for l in es en; do
    for part in row,confirm,refused,used queue,saving,again,network,busy,subscribe come-back,not-sent,nameless,ready,new-mark review; do
      echo "import-$l-${part%%,*} env ONLY=$part timeout 1500 node $W/import/shots-import.mjs $URL $O/import/$l $l"
    done
    for v in 390x844 320x568; do
      for part in sheet,desk,desk-loop,desk-failed,desk-rest color,color-plate,weight,weight-plate critique,critique-plate,stack,stack-plate cadence,cadence-plate,bassline,bassline-plate help,report; do
        echo "color-$l-${v%%x*}-${part%%,*} env VIEW=$v timeout 1500 node $W/color/shots-color.mjs $URL $O/color/$l-${v%%x*} $l $part"
      done
    done
  done
} | xargs -P ${2:-2} -I{} bash -c 'one {}'
