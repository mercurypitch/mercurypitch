#!/usr/bin/env bash
#
# Opens a built iOS app on an iPad simulator and keeps a picture of it.
#
#   open-on-ipad-simulator.sh <path/to/App.app> <bundle-id> <picture.png>
#
# An app that declares the iPhone alone still opens on an iPad, at a phone's
# size, and App Review asks it to work there (guideline 2.4.1). Nobody here
# has one, so the iOS job looks: on the newest iOS the image has, on an iPad
# Air where there is one.
#
# It fails when the app closes by itself, and when it draws nothing. "Drawn"
# is read off the size of the middle of the picture. The iPad shows a phone
# app in a window over its own wallpaper, and the wallpaper alone packs into
# megabytes, so the rest of the picture says nothing. In the middle, the launch
# screen is one flat color with a mark (37 KB) and the first screen is a
# picture (899 KB, iPad Air 11, iOS 27.2). Whether it looks right is for a
# person to judge, from the picture.
#
# A runner with no iPad, or one whose simulator will not start, never opens the
# app or gives no picture, has shown nothing about the app. That is a warning,
# never a failure.
#
# Called from the iOS job of .github/workflows/capacitor-app.yml. Uses only
# what a macOS runner ships: xcrun, sips and jq. Written for bash 3.2, the
# /bin/bash a macOS runner still ships, and without `timeout`, which macOS lacks.

set -euo pipefail

if [ "$#" -ne 3 ]; then
  echo "usage: open-on-ipad-simulator.sh <App.app> <bundle-id> <picture.png>" >&2
  exit 2
fi

app="$1"
bundle="$2"
picture="$3"
summary="${GITHUB_STEP_SUMMARY:-/dev/stdout}"
# The simulator's time to start, take the app and open it, and the app's to draw
# its first screen. Both are generous on purpose: GitHub's Macs have taken 3 to 9
# minutes for the first and 1 to 5 for the second, and a slow Mac is no fault of
# the app. The third is one picture's. The step that runs this has to allow for
# all three together: one that ends first makes a failure of a slow Mac.
ready_seconds="${IPAD_READY_SECONDS:-900}"
draw_seconds="${IPAD_DRAW_SECONDS:-600}"
picture_seconds="${IPAD_PICTURE_SECONDS:-60}"
look_every="${IPAD_LOOK_EVERY:-3}"
drawn_bytes="${IPAD_DRAWN_BYTES:-200000}"

not_shown() {
  echo "::warning::The app was not opened on an iPad: $1"
  echo "The app was not opened on an iPad: $1" >> "$summary"
  exit 0
}

# Waits for the background command $1 until $SECONDS reaches $2, and answers
# with the command's own status. One still running by then is stopped: 124.
# simctl has no limit of its own: on a slow Mac any of its commands can wait
# for the simulator until the job ends.
done_by() {
  while kill -0 "$1" 2>/dev/null; do
    if [ "$SECONDS" -ge "$2" ]; then
      kill "$1" 2>/dev/null || true
      return 124
    fi
    sleep "$look_every"
  done
  wait "$1"
}

# The same for the simulator's own part: $2 is what it did not do in time.
ready() {
  local status=0
  done_by "$1" "$ready_seconds" || status=$?
  if [ "$status" -eq 124 ]; then
    not_shown "the $name simulator did not $2 in $ready_seconds s."
  fi
  return "$status"
}

# "<udid> <name>, iOS <version>": the newest iOS first, then an iPad Air.
ipad="$(xcrun simctl list devices available --json | jq -r '
  [ .devices | to_entries[]
    | (.key | capture("SimRuntime\\.iOS-(?<v>[0-9-]+)$")?) as $ios
    | .value[] | select(.name | startswith("iPad"))
    | { os: ($ios.v | split("-") | map(tonumber)),
        air: (.name | startswith("iPad Air 11")), name, udid } ]
  | sort_by(.os, .air) | last // empty
  | "\(.udid) \(.name), iOS \(.os | map(tostring) | join("."))"')"
if [ -z "$ipad" ]; then
  not_shown 'this image has no iPad simulator.'
fi
udid="${ipad%% *}"
name="${ipad#* }"
echo "Opening $bundle on $name"

# The middle of the picture, 600 pixels wide and 1200 high: inside the app's
# window, which is 800 by 2200 on an iPad Air 11.
middle="${picture%.png}-middle.png"
launched="${picture%.png}-launched.txt"
trap 'rm -f "$middle" "$launched"' EXIT

# Boots it, and returns once it has booted.
xcrun simctl bootstatus "$udid" -b &
ready $! 'start' || not_shown "the $name simulator did not start."

echo "Putting the app on it, $SECONDS s after the start"
xcrun simctl install "$udid" "$app" &
ready $! 'take the app'

echo "Opening the app, $SECONDS s after the start"
xcrun simctl launch "$udid" "$bundle" > "$launched" &
ready $! 'open the app'
# "com.example.app: 1234". A simulator runs the app as a process of the Mac.
pid="$(sed 's/.*: *//' "$launched")"

looked=$SECONDS
while :; do
  sleep "$look_every"
  # Every look counts by itself: an older picture says nothing about now.
  bytes=0
  xcrun simctl io "$udid" screenshot "$picture" >/dev/null 2>&1 &
  if done_by $! $((SECONDS + picture_seconds)) &&
    sips -c 1200 600 "$picture" --out "$middle" >/dev/null 2>&1; then
    bytes="$(wc -c < "$middle" | tr -d ' ')"
  fi
  if ! kill -0 "$pid" 2>/dev/null; then
    echo "::error::The app closed on the iPad ($name), $((SECONDS - looked)) s after it opened."
    exit 1
  fi
  if [ "$bytes" -ge "$drawn_bytes" ]; then break; fi
  if [ $((SECONDS - looked)) -ge "$draw_seconds" ]; then
    [ "$bytes" -gt 0 ] || not_shown "no picture could be taken of the $name simulator."
    echo "::error::The app drew nothing on the iPad ($name) in $draw_seconds s: the middle of the picture is $bytes bytes, and a first screen is over $drawn_bytes."
    exit 1
  fi
done

echo "Opened on $name: the simulator was ready in $looked s and the first screen drew in $((SECONDS - looked)) s (the middle of the picture is $bytes bytes). The picture is in the run's artifacts." | tee -a "$summary"
