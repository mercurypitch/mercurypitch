#!/usr/bin/env bash
#
# Fails a built iOS app that carries no valid privacy manifest.
#
#   check-ios-privacy-manifest.sh <path/to/App.app> <label>
#
# Since 1 May 2024 App Store Connect refuses an upload whose code uses a
# "required reason" API (UserDefaults, file timestamps, disk space, system
# boot time, active keyboards) without a privacy manifest declaring it. The
# app's own manifest is ios/App/App/PrivacyInfo.xcprivacy, copied to the root
# of App.app by the App target's Resources phase. This checks that it got
# there and that `plutil -lint` accepts it, and lists in the job summary the
# manifests the linked SDKs brought in their own resource bundles. What the
# manifest declares is checked against the code by each app's unit tests
# (Mercury Pitch: apps/mercurypitch/src/ios-privacy-manifest.test.ts).
#
# Called from the iOS jobs of .github/workflows/capacitor-app.yml after each
# simulator build and each archive. Written for bash 3.2, the /bin/bash a
# macOS runner still ships.

set -euo pipefail

if [ "$#" -ne 2 ]; then
  echo "usage: check-ios-privacy-manifest.sh <App.app> <label>" >&2
  exit 2
fi

app="$1"
label="$2"
manifest="$app/PrivacyInfo.xcprivacy"
summary="${GITHUB_STEP_SUMMARY:-/dev/stdout}"

if [ ! -f "$manifest" ]; then
  echo "::error::$label: no PrivacyInfo.xcprivacy at the root of the app. App Store Connect refuses an app that uses a required-reason API without one; add the file to the App target's Resources phase."
  exit 1
fi

if ! plutil -lint "$manifest"; then
  echo "::error::$label: PrivacyInfo.xcprivacy is not a valid property list"
  exit 1
fi

{
  echo "### Privacy manifests: $label"
  echo ''
  echo '- `PrivacyInfo.xcprivacy` (the app): lints'
  find "$app" -mindepth 2 -name PrivacyInfo.xcprivacy | sed "s|^$app/|- \`|; s|\$|\`|" | sort
  echo ''
} >> "$summary"
