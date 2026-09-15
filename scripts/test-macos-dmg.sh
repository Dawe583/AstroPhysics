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

for tool in hdiutil plutil codesign; do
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
VERSION="$(plutil -extract CFBundleShortVersionString raw -o - "$PLIST_PATH")"
BUILD_VERSION="$(plutil -extract CFBundleVersion raw -o - "$PLIST_PATH")"
[[ "$BUNDLE_ID" == "com.dawe.astrolab" ]] || { echo "Unexpected bundle identifier: $BUNDLE_ID" >&2; exit 1; }
[[ -n "$VERSION" && -n "$BUILD_VERSION" ]] || { echo "Bundle version metadata is empty" >&2; exit 1; }

codesign --verify --deep --strict --verbose=2 "$APP_PATH"
SIGNATURE_DETAILS="$(codesign -d --verbose=4 "$APP_PATH" 2>&1)"
grep -q '^Signature=adhoc$' <<<"$SIGNATURE_DETAILS" || { echo "AstroLab.app is not ad-hoc signed" >&2; exit 1; }

"$EXECUTABLE_PATH" --smoke-test

echo "DMG smoke test passed: $BUNDLE_ID $VERSION ($BUILD_VERSION)"
