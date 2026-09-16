#!/bin/bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SWIFTC="$(xcrun --find swiftc 2>/dev/null)" || { echo "Swift compiler not found through xcrun" >&2; exit 1; }
SDK_PATH="$(xcrun --sdk macosx --show-sdk-path 2>/dev/null)" || { echo "macOS SDK not found through xcrun" >&2; exit 1; }
TEST_BINARY="$(mktemp "${TMPDIR:-/tmp}/astrolab-policy-tests.XXXXXX")"
trap 'rm -f "$TEST_BINARY"' EXIT INT TERM

"$SWIFTC" -swift-version 6 -warn-concurrency -strict-concurrency=complete -warnings-as-errors \
  -sdk "$SDK_PATH" -target "$(uname -m)-apple-macos13.0" \
  -framework AppKit \
  "$ROOT_DIR/macos/App/ResourcePolicy.swift" \
  "$ROOT_DIR/macos/App/BrowserServices.swift" \
  "$ROOT_DIR/macos/App/WrapperSelfTests.swift" \
  "$ROOT_DIR/macos/AppTests/main.swift" \
  -o "$TEST_BINARY"
"$TEST_BINARY"
