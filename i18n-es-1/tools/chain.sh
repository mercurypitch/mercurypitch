#!/bin/bash
# chain.sh <logdir>: the three native builds this change is held to, one after
# another in the one dist, then the root and the app typechecks.
S=/tmp/claude-0/s/005646870485/scratchpad; T=$S/i18n-es-1/tools; export LOGDIR=$1
P=${2:-}
$T/build-native.sh ${P}all MERCURYPITCH_CONTENTS=all
$T/build-native.sh ${P}all-nocloud MERCURYPITCH_CONTENTS=all MERCURYPITCH_OFF=KARAOKE_IMPORT
$T/build-native.sh ${P}store
