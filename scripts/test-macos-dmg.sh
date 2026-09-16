#!/bin/bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DMG_PATH="$ROOT_DIR/artifacts/AstroLab-macOS.dmg"
MOUNT_DIR="$(mktemp -d "${TMPDIR:-/tmp}/astrolab-dmg.XXXXXX")"
ATTACHED=0

cleanup() {
  if [[ "$ATTACHED" -eq 1 ]]; then
    hdiutil detach "$MOUNT_DIR" -quiet || hdiutil detach "$MOUNT_DIR" -force -quiet || true
  fi
  rmdir "$MOUNT_DIR" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

[[ -f "$DMG_PATH" ]] || { echo "AstroLab-macOS.dmg not found: $DMG_PATH" >&2; exit 1; }

for tool in hdiutil plutil codesign lipo otool; do
  command -v "$tool" >/dev/null 2>&1 || { echo "Required tool not found: $tool" >&2; exit 1; }
done

hdiutil attach "$DMG_PATH" -readonly -nobrowse -mountpoint "$MOUNT_DIR" -quiet
ATTACHED=1

APP_PATH="$MOUNT_DIR/AstroLab.app"
PLIST_PATH="$APP_PATH/Contents/Info.plist"
EXECUTABLE_PATH="$APP_PATH/Contents/MacOS/AstroLab"

[[ -d "$APP_PATH" ]] || { echo "Mounted DMG is missing AstroLab.app" >&2; exit 1; }
[[ -L "$MOUNT_DIR/Applications" ]] || { echo "Mounted DMG is missing the Applications symlink" >&2; exit 1; }
[[ "$(readlink "$MOUNT_DIR/Applications")" == "/Applications" ]] || { echo "Applications symlink does not target /Applications" >&2; exit 1; }
[[ -f "$PLIST_PATH" ]] || { echo "AstroLab.app is missing Contents/Info.plist" >&2; exit 1; }
[[ -x "$EXECUTABLE_PATH" ]] || { echo "AstroLab.app executable is missing or not executable" >&2; exit 1; }

BUNDLE_ID="$(plutil -extract CFBundleIdentifier raw -o - "$PLIST_PATH")"
SHORT_VERSION="$(plutil -extract CFBundleShortVersionString raw -o - "$PLIST_PATH")"
BUILD_VERSION="$(plutil -extract CFBundleVersion raw -o - "$PLIST_PATH")"
RELEASE_LABEL="$(plutil -extract AstroLabReleaseLabel raw -o - "$PLIST_PATH")"
MINIMUM_SYSTEM_VERSION="$(plutil -extract LSMinimumSystemVersion raw -o - "$PLIST_PATH")"
ICON_FILE="$(plutil -extract CFBundleIconFile raw -o - "$PLIST_PATH")"

[[ "$BUNDLE_ID" == "com.dawe.astrolab" ]] || { echo "Unexpected bundle identifier: $BUNDLE_ID" >&2; exit 1; }
[[ "$SHORT_VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "Invalid Apple short version: $SHORT_VERSION" >&2; exit 1; }
[[ "$BUILD_VERSION" =~ ^[0-9]{1,4}(\.[0-9]{1,2}){0,2}$ ]] || { echo "Invalid Apple build version: $BUILD_VERSION" >&2; exit 1; }
[[ "$SHORT_VERSION" == "0.2.0" ]] || { echo "Unexpected short version: $SHORT_VERSION" >&2; exit 1; }
[[ "$BUILD_VERSION" == "0.2.1" ]] || { echo "Unexpected build version: $BUILD_VERSION" >&2; exit 1; }
[[ "$RELEASE_LABEL" == "0.2.0-beta.1" ]] || { echo "Unexpected release label: $RELEASE_LABEL" >&2; exit 1; }
[[ "$MINIMUM_SYSTEM_VERSION" == "13.0" ]] || { echo "Unexpected minimum system version: $MINIMUM_SYSTEM_VERSION" >&2; exit 1; }
[[ "$ICON_FILE" == "AstroLab.icns" ]] || { echo "Unexpected bundle icon reference: $ICON_FILE" >&2; exit 1; }
[[ -f "$APP_PATH/Contents/Resources/$ICON_FILE" ]] || { echo "Declared app icon is missing: $ICON_FILE" >&2; exit 1; }

lipo "$EXECUTABLE_PATH" -verify_arch arm64 x86_64 || { echo "Executable is not universal arm64+x86_64" >&2; exit 1; }
MINOS_COUNT="$(otool -l "$EXECUTABLE_PATH" | awk '$1 == "minos" && $2 == "13.0" { count++ } END { print count + 0 }')"
[[ "$MINOS_COUNT" -eq 2 ]] || { echo "Expected minos 13.0 in both Mach-O slices; found $MINOS_COUNT" >&2; exit 1; }

codesign --verify --deep --strict --verbose=2 "$APP_PATH"
SIGNATURE_DETAILS="$(codesign -d --verbose=4 "$APP_PATH" 2>&1)"
grep -q '^Signature=adhoc$' <<<"$SIGNATURE_DETAILS" || { echo "AstroLab.app is not ad-hoc signed" >&2; exit 1; }

"$EXECUTABLE_PATH" --self-test
"$EXECUTABLE_PATH" --smoke-test
"$EXECUTABLE_PATH" --native-services-test

echo "DMG smoke test passed: $BUNDLE_ID release=$RELEASE_LABEL short=$SHORT_VERSION build=$BUILD_VERSION universal=arm64+x86_64 minos=13.0"
