#!/bin/bash
# serve.sh <bundleDir> <port>: vite preview of a built bundle, on 127.0.0.1 only.
# Prints the PID of the server it started.
set -u
cd /home/user/wt/i18n-es-1/apps/mercurypitch || exit 9
LOG=/tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/logs/serve-$2.log
setsid ./node_modules/.bin/vite preview --outDir "$1" --port "$2" --strictPort --host 127.0.0.1 > "$LOG" 2>&1 < /dev/null &
echo $!
