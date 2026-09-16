# AstroLab for macOS

AstroLab.app is a small native AppKit and WebKit shell around the normal AstroLab web build. It serves bundled files through the path-safe `astrolab://app/` URL scheme. It does not start a local server or load the application from the network.

## Build

From the repository root:

```bash
scripts/build-macos-dmg.sh 0.2.0-beta.1
scripts/test-macos-dmg.sh
```

The build requires the Apple command-line developer tools, Swift, Node.js, and npm. It produces `artifacts/AstroLab-macOS.dmg`. Generated apps, build directories, and DMGs are not committed.

Release labels accept `MAJOR.MINOR.PATCH` or `MAJOR.MINOR.PATCH-beta.N`; each core component is 0–99 and `N` is 1–99. Apple metadata stays numeric: the short version is the three-component SemVer core, and the build version is `(MAJOR × 100 + PATCH).MINOR.beta`, where a stable release uses beta number 0. This keeps the Apple build components within their 4/2/2 digit limits and makes every accepted label deterministic and unique. Thus `0.2.0-beta.1` maps to short version `0.2.0` and build version `0.2.1`; the full label remains in `AstroLabReleaseLabel`.

## Install and first launch

1. Open `AstroLab-macOS.dmg`.
2. Drag AstroLab to Applications.
3. Because this free build is ad-hoc signed rather than Apple-notarized, macOS Gatekeeper can reject a normal first launch. In Finder, Control-click AstroLab, choose **Open**, then choose **Open** again. If current macOS still blocks it, open **System Settings → Privacy & Security**, choose **Open Anyway** for AstroLab, then confirm **Open**. Never disable Gatekeeper or other system security controls.

`spctl` rejection is expected for this ad-hoc-signed, non-notarized build. It is not a compilation or packaging failure. The build and smoke scripts still require a valid strict ad-hoc code signature.

## Architecture and security

- The executable contains both `arm64` and `x86_64` slices and targets macOS 13 or later.
- Bundled files are confined to `Contents/Resources/Web` after path decoding and normalization.
- Missing extensionless application routes fall back to `index.html`. Missing assets return an actual loading error.
- `http` and `https` links open in the default browser. Only `astrolab://app` stays inside AstroLab.
- `--smoke-test` loads `/` and `/studies` and exits within 30 seconds.
