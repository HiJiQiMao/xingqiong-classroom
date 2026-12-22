#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
app="${1:-dist/星穹课堂.app}"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
cp macos/Info.plist "$app/Contents/"
cp macos/Orbit.icns "$app/Contents/Resources/"
site="$app/Contents/Resources/site"
mkdir -p "$site"
cp -R dist/index.html dist/app.js dist/mark.svg dist/runtime dist/subjects dist/posters "$site/"
xcrun clang -fobjc-arc -mmacosx-version-min=12.3 -arch arm64 -arch x86_64 -O2 -framework Cocoa -framework WebKit macos/Orbit.m -o "$app/Contents/MacOS/Orbit"
codesign --force --sign - "$app"
codesign --verify --strict "$app"
