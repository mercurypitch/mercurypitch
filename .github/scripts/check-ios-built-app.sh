#!/usr/bin/env bash
#
# Reads a built iOS app and says what it is, before anything ships it.
#
#   check-ios-built-app.sh <path/to/App.app> <label> [device-families]
#
# 1. The toolchain, into the job summary: `xcodebuild -version`, the SDK
#    version of the platform the app was built for, and the DTXcode /
#    DTSDKName / DTPlatformVersion keys Xcode wrote into the app's
#    Info.plist. App Store Connect has refused uploads built with less than
#    Xcode 26 and the iOS 26 SDK since 28 Apr 2026, and the jobs run on
#    `macos-latest` with no Xcode selected, so the runner image decides.
#    The keys in the app are what Apple reads; the tool lines say where they
#    came from. Nothing is pinned here: this only writes it down.
#
# 2. The device families, when [device-families] is given, as Xcode's comma
#    list ("1" is the iPhone, "2" the iPad). The app's UIDeviceFamily must be
#    exactly that list, or the step fails. A released app cannot drop a family
#    in a later update (Apple's archived Q&A QA1623), so a binary that
#    declares one by mistake must never reach App Store Connect. Empty means
#    the caller has not decided and nothing is checked.
#
# Called from the iOS jobs of .github/workflows/capacitor-app.yml after each
# simulator build and each archive, before an archive is exported or
# uploaded. Uses only what a macOS runner ships: plutil, xcodebuild, xcrun.
# Written for bash 3.2, the /bin/bash a macOS runner still ships.

set -euo pipefail

if [ "$#" -lt 2 ] || [ "$#" -gt 3 ]; then
  echo "usage: check-ios-built-app.sh <App.app> <label> [device-families]" >&2
  exit 2
fi

app="$1"
label="$2"
want="${3:-}"
plist="$app/Info.plist"
summary="${GITHUB_STEP_SUMMARY:-/dev/stdout}"

if [ ! -f "$plist" ]; then
  echo "::error::$label: no Info.plist at $plist"
  exit 1
fi

# One key of the built (binary) Info.plist as text, or empty when absent.
read_key() {
  plutil -extract "$1" raw -o - "$plist" 2>/dev/null || true
}

platform="$(read_key DTPlatformName)"
sdk_version=''
if [ -n "$platform" ]; then
  sdk_version="$(xcrun --sdk "$platform" --show-sdk-version 2>/dev/null || true)"
fi

{
  echo "### iOS toolchain: $label"
  echo ''
  echo '| | |'
  echo '| --- | --- |'
  echo "| xcodebuild -version | $(xcodebuild -version | paste -sd ' ' -) |"
  echo "| SDK on the runner (${platform:-unknown}) | ${sdk_version:-unknown} |"
  echo "| DTXcode / DTXcodeBuild | $(read_key DTXcode) / $(read_key DTXcodeBuild) |"
  echo "| DTSDKName | $(read_key DTSDKName) |"
  echo "| DTPlatformVersion | $(read_key DTPlatformVersion) |"
  echo "| MinimumOSVersion | $(read_key MinimumOSVersion) |"
  echo ''
} >> "$summary"

if [ -z "$want" ]; then
  exit 0
fi

# UIDeviceFamily as JSON ("[1]"), flattened to Xcode's own spelling ("1").
if ! families_json="$(plutil -extract UIDeviceFamily json -o - "$plist" 2>/dev/null)"; then
  echo "::error::$label: the built Info.plist has no UIDeviceFamily"
  exit 1
fi
have="$(printf '%s' "$families_json" | tr -d '[:space:][]')"
want="$(printf '%s' "$want" | tr -d '[:space:]')"

echo "Device families in the built app: $have (required: $want)" >> "$summary"
if [ "$have" != "$want" ]; then
  echo "::error::$label: UIDeviceFamily is [$have], but this app ships for [$want] only. A released app cannot drop a device family later; fix TARGETED_DEVICE_FAMILY on the App target."
  exit 1
fi
