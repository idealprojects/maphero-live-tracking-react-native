#!/bin/bash
# Replaces the bundled iOS SDK with a released version: scripts/update-ios-sdk.sh 1.0.0
set -euo pipefail
version=${1:?Usage: scripts/update-ios-sdk.sh VERSION}
target=$(cd "$(dirname "$0")/.." && pwd)/ios/Frameworks
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

curl --fail --location --silent --show-error --output "$work/sdk.zip" \
  "https://github.com/idealprojects/maphero-live-tracking-ios/releases/download/$version/MapHeroLiveTracking.xcframework.zip"
curl --fail --silent --show-error --output "$work/Package.swift" \
  "https://raw.githubusercontent.com/idealprojects/maphero-live-tracking-ios/$version/Package.swift"
grep -q "$(shasum -a 256 "$work/sdk.zip" | cut -d' ' -f1)" "$work/Package.swift" ||
  { echo "The download does not match its published checksum." >&2; exit 1; }

unzip -q "$work/sdk.zip" -d "$work"
rm -rf "$target/MapHeroLiveTracking.xcframework"
mkdir -p "$target"
mv "$work/MapHeroLiveTracking.xcframework" "$target/"
echo "Updated to $version"
