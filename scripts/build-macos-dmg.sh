#!/bin/bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
WEBAPP_DIR="$ROOT_DIR/webapp"
VERSION="${1:-0.1.0}"
ARTIFACTS_DIR="$ROOT_DIR/artifacts"
DMG_PATH="$ARTIFACTS_DIR/AstroLab-macOS.dmg"
SOURCE_FILE="$ROOT_DIR/macos/App/main.swift"
PLIST_TEMPLATE="$ROOT_DIR/macos/Info.plist"
ICON_SOURCE="$WEBAPP_DIR/public/icon-512.png"
DIST_DIR="$WEBAPP_DIR/dist"

fail() { echo "Error: $*" >&2; exit 1; }
require_tool() { command -v "$1" >/dev/null 2>&1 || fail "required tool not found: $1"; }
require_file() { [[ -f "$1" ]] || fail "required file not found: $1"; }

if [[ "$VERSION" =~ ^([0-9]+)\.([0-9]+)\.([0-9]+)(-beta\.([1-9][0-9]?))?$ ]]; then
  VERSION_MAJOR="${BASH_REMATCH[1]}"
  VERSION_MINOR="${BASH_REMATCH[2]}"
  VERSION_PATCH="${BASH_REMATCH[3]}"
  BETA_NUMBER="${BASH_REMATCH[5]:-0}"
else
  fail "invalid version '$VERSION' (expected MAJOR.MINOR.PATCH or MAJOR.MINOR.PATCH-beta.N, with beta N from 1 to 99)"
fi
for component in "$VERSION_MAJOR" "$VERSION_MINOR" "$VERSION_PATCH"; do
  [[ "$component" == "0" || "${component:0:1}" != "0" ]] || fail "invalid version '$VERSION' (numeric components must not have leading zeroes)"
  [[ ${#component} -le 2 ]] || fail "invalid version '$VERSION' (numeric components must be from 0 to 99)"
done
SHORT_VERSION="$VERSION_MAJOR.$VERSION_MINOR.$VERSION_PATCH"
BUILD_MAJOR=$((10#$VERSION_MAJOR * 100 + 10#$VERSION_PATCH))
BUILD_VERSION="$BUILD_MAJOR.$VERSION_MINOR.$BETA_NUMBER"

for tool in npm xcrun lipo codesign hdiutil plutil sips iconutil; do
  require_tool "$tool"
done
require_file "$SOURCE_FILE"
require_file "$PLIST_TEMPLATE"
require_file "$ICON_SOURCE"
require_file "$WEBAPP_DIR/package-lock.json"

SWIFTC="$(xcrun --find swiftc 2>/dev/null)" || fail "Swift compiler not found through xcrun"
SDK_PATH="$(xcrun --sdk macosx --show-sdk-path 2>/dev/null)" || fail "macOS SDK not found through xcrun"
[[ -x "$SWIFTC" ]] || fail "Swift compiler is not executable: $SWIFTC"
[[ -d "$SDK_PATH" ]] || fail "macOS SDK directory not found: $SDK_PATH"

BUILD_DIR="$(mktemp -d "${TMPDIR:-/tmp}/astrolab-build.XXXXXX")"
cleanup() { rm -rf "$BUILD_DIR"; }
trap cleanup EXIT INT TERM

APP_PATH="$BUILD_DIR/AstroLab.app"
CONTENTS_DIR="$APP_PATH/Contents"
MACOS_DIR="$CONTENTS_DIR/MacOS"
RESOURCES_DIR="$CONTENTS_DIR/Resources"
ICONSET_DIR="$BUILD_DIR/AstroLab.iconset"
STAGE_DIR="$BUILD_DIR/dmg-root"
mkdir -p "$MACOS_DIR" "$RESOURCES_DIR/Web" "$ICONSET_DIR" "$STAGE_DIR" "$ARTIFACTS_DIR"
rm -f "$DMG_PATH"

echo "==> Installing locked web dependencies"
(cd "$WEBAPP_DIR" && npm ci)

echo "==> Removing generated Playwright output before lint"
rm -rf "$WEBAPP_DIR/playwright-report" "$WEBAPP_DIR/test-results"

echo "==> Linting web application"
(cd "$WEBAPP_DIR" && npm run lint)

echo "==> Building web application"
(cd "$WEBAPP_DIR" && npm run build)
require_file "$DIST_DIR/index.html"

echo "==> Compiling native wrapper for arm64 (macOS 13)"
"$SWIFTC" -swift-version 6 -warn-concurrency -strict-concurrency=complete -warnings-as-errors \
  -sdk "$SDK_PATH" -target arm64-apple-macos13.0 \
  -framework AppKit -framework WebKit "$ROOT_DIR"/macos/App/*.swift -o "$BUILD_DIR/AstroLab-arm64"

echo "==> Compiling native wrapper for x86_64 (macOS 13)"
"$SWIFTC" -swift-version 6 -warn-concurrency -strict-concurrency=complete -warnings-as-errors \
  -sdk "$SDK_PATH" -target x86_64-apple-macos13.0 \
  -framework AppKit -framework WebKit "$ROOT_DIR"/macos/App/*.swift -o "$BUILD_DIR/AstroLab-x86_64"

echo "==> Creating universal executable"
lipo -create "$BUILD_DIR/AstroLab-arm64" "$BUILD_DIR/AstroLab-x86_64" -output "$MACOS_DIR/AstroLab"
chmod 755 "$MACOS_DIR/AstroLab"
lipo "$MACOS_DIR/AstroLab" -verify_arch arm64 x86_64 || fail "universal executable is missing an architecture"
lipo -info "$MACOS_DIR/AstroLab"

cp "$PLIST_TEMPLATE" "$CONTENTS_DIR/Info.plist"
plutil -replace CFBundleShortVersionString -string "$SHORT_VERSION" "$CONTENTS_DIR/Info.plist"
plutil -replace CFBundleVersion -string "$BUILD_VERSION" "$CONTENTS_DIR/Info.plist"
plutil -replace AstroLabReleaseLabel -string "$VERSION" "$CONTENTS_DIR/Info.plist"
plutil -lint "$CONTENTS_DIR/Info.plist"

cp -R "$DIST_DIR/". "$RESOURCES_DIR/Web/"
cp "$ROOT_DIR/macos/AstroLab/README.md" "$RESOURCES_DIR/Distribution-README.md"

echo "==> Creating app icon from webapp/public/icon-512.png"
make_icon() {
  local pixels="$1" output="$2"
  sips -z "$pixels" "$pixels" "$ICON_SOURCE" --out "$ICONSET_DIR/$output" >/dev/null
}
make_icon 16 icon_16x16.png
make_icon 32 icon_16x16@2x.png
make_icon 32 icon_32x32.png
make_icon 64 icon_32x32@2x.png
make_icon 128 icon_128x128.png
make_icon 256 icon_128x128@2x.png
make_icon 256 icon_256x256.png
make_icon 512 icon_256x256@2x.png
make_icon 512 icon_512x512.png
make_icon 1024 icon_512x512@2x.png
iconutil -c icns "$ICONSET_DIR" -o "$RESOURCES_DIR/AstroLab.icns"
require_file "$RESOURCES_DIR/AstroLab.icns"

echo "==> Applying ad-hoc signature"
codesign --sign - --force --deep --timestamp=none "$APP_PATH"
codesign --verify --deep --strict --verbose=2 "$APP_PATH"
codesign -d --verbose=4 "$APP_PATH" 2>&1 | grep -E '^(Identifier|Format|CodeDirectory|Signature|TeamIdentifier)='

echo "==> Running deterministic native wrapper self-tests"
"$MACOS_DIR/AstroLab" --self-test

echo "==> Running bounded WKWebView smoke test"
"$MACOS_DIR/AstroLab" --smoke-test

echo "==> Running packaged WKWebView native-services test"
"$MACOS_DIR/AstroLab" --native-services-test

if command -v spctl >/dev/null 2>&1; then
  echo "==> Checking Gatekeeper assessment (rejection is expected for an ad-hoc, non-notarized app)"
  if spctl --assess --type execute --verbose=2 "$APP_PATH"; then
    echo "Gatekeeper assessment accepted (unexpected but not a packaging failure)."
  else
    echo "Gatekeeper assessment rejected as expected; the app is ad-hoc signed and not notarized."
  fi
fi

echo "==> Creating compressed DMG"
cp -R "$APP_PATH" "$STAGE_DIR/AstroLab.app"
ln -s /Applications "$STAGE_DIR/Applications"
rm -f "$DMG_PATH"
hdiutil create -volname "AstroLab" -srcfolder "$STAGE_DIR" -ov -format UDZO "$DMG_PATH"
require_file "$DMG_PATH"

echo "Created: $DMG_PATH"
shasum -a 256 "$DMG_PATH"
