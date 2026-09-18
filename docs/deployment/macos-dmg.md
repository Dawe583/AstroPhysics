# macOS DMG — Build a Validace

## Build skript

`scripts/build-macos-dmg.sh <version>`

Příklad:
```bash
scripts/build-macos-dmg.sh 0.2.0-beta.1
```

### Verze

Formát: `MAJOR.MINOR.PATCH` nebo `MAJOR.MINOR.PATCH-beta.N` (N = 1–99).
Bez leading zeros.

Výstup:
- `SHORT_VERSION` = `MAJOR.MINOR.PATCH` (např. `0.2.0`)
- `BUILD_VERSION` = `(MAJOR*100 + PATCH).MINOR.BETA` (např. `2.2.1`)

### Závislosti

| Tool | Účel |
|---|---|
| `npm` | webapp build |
| `xcrun` | Swift toolchain |
| `swiftc` | Swift kompilace wrapperu |
| `lipo` | universal binary (arm64 + x86_64) |
| `codesign` | ad-hoc signing |
| `hdiutil` | DMG vytvoření |
| `plutil` | Info.plist validace |
| `sips` / `iconutil` | ikony |

## Build proces

1. `npm run build` ve `webapp/` → `dist/`.
2. `swiftc` zkompiluje `macos/App/main.swift` (AppKit + WKWebView) pro `arm64` a `x86_64`.
3. `lipo` spojí do universal binary.
4. `codesign -s -` ad-hoc sign.
5. Vytvoří `.app` bundle s:
   - `Contents/MacOS/AstroLab` (executable)
   - `Contents/Resources/AstroLab.icns` (ikona)
   - `Contents/Info.plist` (z template `macos/Info.plist`)
   - `Contents/Resources/` (web build `dist/` → `Resources/web/`)
6. `hdiutil create` DMG s Applications symlink.
7. Artefakt: `artifacts/AstroLab-macOS.dmg`.

## Validace (test skript)

`scripts/test-macos-dmg.sh` — kontroluje:

- DMG připojitelné.
- Obsahuje `AstroLab.app`.
- Symlink `Applications` → `/Applications`.
- `Info.plist`: bundle ID `com.dawe.astrolab`, verze, build, release label.
- Executable existuje a je spustitelný.
- `codesign` — ad-hoc signed.
- `lipo` — universal (arm64 + x86_64).
- Minimum macOS 13.0.

## Wrapper (main.swift)

- `WKWebView` s `ResourcePolicy` (blokuje síť, povoluje lokální `file://`).
- `BrowserServices` — externí odkazy otevírá v systému, ne uvnitř WebView.
- Načítá `Resources/web/index.html` z bundle.

## První spuštění uživatele

1. Otevři DMG.
2. Přetáhni do Applications.
3. Control-click → Open.
4. Potvrď Open v Gatekeeper dialogu.
5. Pokud blokováno: System Settings → Privacy & Security → Open Anyway.

> Aplikace je **ad-hoc signed**, **není Apple-notarizovaná**. Gatekeeper nepovolí double-click na první spuštění.

## Artefakty

| Soubor | Umístění |
|---|---|
| DMG | `artifacts/AstroLab-macOS.dmg` |
| SHA-256 | počítá se při verifikaci |
| Bundle ID | `com.dawe.astrolab` |
| Release label | `0.2.0-beta.1` |
