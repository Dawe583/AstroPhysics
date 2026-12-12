# AstroLab Math, Layout and Distribution Specification

> **Historical web design, not current directions.** Use the [Observatory atlas](OBSERVATORY-ATLAS.md) for the active web interface. The original record below is retained for reference. This notice does not supersede mathematics, data, accessibility or distribution requirements.

**Status:** Approved 2026-09-16
**Scope:** AstroLab React/PWA interface, permanent iPhone PWA installation, and downloadable macOS DMG.

## Product constraints

- A permanent unsigned native Swift application cannot be installed on a standard iPhone. The supported no-subscription iPhone path is a standalone PWA installed from Safari.
- The iPhone installation flow must not mention a seven-day sideload or imply that the PWA is a native signed application.
- macOS must offer a downloadable `AstroLab-macOS.dmg` containing an ad-hoc-signed app. The first-launch copy must truthfully explain Gatekeeper's **Open** flow.
- No download control may point to a nonexistent asset or the obsolete `David2398` repository.
- Existing unrelated changes and archive files in the original checkout must remain untouched.

## 1. Mathematics

Use locally bundled KaTeX for all authored equations and scientific relations.

- `MathFormula` renders block or inline TeX with KaTeX `htmlAndMathml` output.
- KaTeX must use `trust: false`; malformed input must fall back to readable source text without breaking the page.
- Block formulas own their horizontal scrolling area. The document itself must not gain horizontal overflow.
- Migrate equations in Learn, Distance Ladder, Lab calculators/workbench, standalone Lab explanations, and research-note `$...$` / `$$...$$` previews.
- Research markdown remains escape-first; only delimited math is passed to KaTeX with `trust: false`.
- Dynamic numeric results remain ordinary localized text unless they contain an authored mathematical relation.
- Formula text saved to notes remains portable plain TeX.

## 2. Layout and overflow

- The application shell and content grids use `min-width: 0` and `minmax(0, 1fr)` where children can otherwise force expansion.
- Page gutters are 24–32 px on small screens and 40–56 px on desktop where space permits.
- Section gaps are 32–48 px and card padding is 20–28 px.
- Tables remain semantic tables on larger screens and become labelled row cards on narrow screens.
- Long URLs and prose wrap safely. Equations, code and genuine tabular data may scroll only inside a labelled local container.
- Remove the existing document-level `overflow-x: clip`; do not replace it with `hidden` or another masking rule.
- Validate descendant geometry, not only document `scrollWidth`, across all routes at 320, 360, 390, 768, 1024, 1280 and 1440 px.

## 3. Visual system

Direction: **precision space instrument** — Apple clarity, technical typography, controlled physical depth.

- Consolidate interactive controls on the shared button system.
- Buttons use a top highlight, side bevel, contact shadow and bottom mechanical edge.
- Pressed state moves down physically and reduces the contact shadow.
- Keep primary, default, danger, ghost and icon behavior distinct without decorative gradients or perpetual animation.
- Every touch target is at least 44 × 44 px.
- Keyboard focus is visible and motion respects `prefers-reduced-motion`.
- Reduce nested cards. Use depth only to communicate hierarchy or interaction.

## 4. Installation center

Add `/install` as a first-class application route.

- iPhone/iPad: platform-aware Safari instructions for Share → Add to Home Screen and a clear installed state when `display-mode: standalone` is active.
- Chromium desktop: use the captured `beforeinstallprompt` event when available.
- macOS Safari: document Add to Dock as an alternative.
- macOS download: link to `https://github.com/Dawe583/AstroPhysics/releases/latest/download/AstroLab-macOS.dmg` only when that exact release asset is published.
- Show the current distribution version and honest signing/Gatekeeper information.
- Remove or replace the obsolete standalone download copy that references the wrong repository.

## 5. macOS package

Build the smallest native wrapper that meets the approved distribution contract.

- AppKit owns a normal resizable macOS window and WKWebView.
- A path-safe `astrolab://app/` scheme handler serves bundled Vite assets, supports BrowserRouter history fallback for extensionless routes, and returns real errors for missing assets.
- External `http` and `https` navigation opens in the default browser; only the bundled `astrolab://app` origin stays in WKWebView.
- The normal web distribution is copied into `AstroLab.app/Contents/Resources/Web`; no second router/build mode or localhost server is needed.
- Build a universal arm64/x86_64 executable targeting macOS 13 or later, include `Info.plist`, an app icon, ad-hoc signing, and a DMG layout with AstroLab plus an Applications alias.
- Include a WKWebView `--smoke-test` mode for the root and a deep route.
- Use repository scripts so the artifact is reproducible and fail clearly if required Apple tools or output files are missing.

## 6. Verification

Completion requires evidence for:

- TypeScript/Vite production build.
- Full Playwright suite with route, install, MathML, keyboard, reduced-motion and overflow coverage.
- Screenshot/layout matrix in light and dark themes.
- `npm audit` with no known vulnerabilities.
- macOS app compilation, ad-hoc signature inspection, DMG create/attach/content/detach smoke test.
- Final diff and repository status showing no unrelated files.
- Publishing or replacing a GitHub Release asset is a separate external-write approval boundary.
