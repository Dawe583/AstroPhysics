# AstroLab Apple-quality and web interface audit

Updated: 2026-09-16. Scope: responsive web/PWA UI and the ad-hoc-signed macOS wrapper. A successful visual or packaging audit is not an App Store approval or Apple-notarization guarantee; a public Apple submission still needs distribution signing, privacy declarations, entitlements, review metadata, and device testing.

## Implemented / passing

- **44 px touch targets**: `src/index.css` enforces a 44 px minimum for coarse pointers; mobile navigation and main buttons already use 44 px or larger targets.
- **Safe areas**: `src/styles/tokens.css` defines all four `env(safe-area-inset-*)` values; dock and drawer reserve the bottom inset.
- **Viewport zoom**: `index.html` does not disable zoom or set `maximum-scale=1`.
- **Readable mobile inputs**: `src/index.css` uses 16 px controls on coarse pointers to avoid iOS focus zoom.
- **Reduced motion**: `src/styles/neumorphism.css`, `src/index.css`, Motion helpers, and NumberFlow honor `prefers-reduced-motion`.
- **No autoplay hero loop**: global canvas stars and infinite orbit animation were removed from `Shell.tsx` and `OrbitSystem.tsx`.
- **Keyboard/focus**: skip link and global `:focus-visible` ring exist. Radix Tooltip and Vaul own focus behavior for tooltip/drawer patterns.
- **Dark/light semantics**: theme-specific tokens set `color-scheme`; native controls and system chrome can follow the active scheme.
- **Responsive layout**: CSS Grid and mobile scroll-snap avoid JavaScript measurement. The document no longer masks overflow; descendant geometry is checked across all 13 routes at 320, 360, 390, 768, 1024, 1280 and 1440 px, with approved local scrollers for formulas, charts and genuine tables.
- **Touch feedback**: `touch-action: manipulation` and an intentional transparent tap highlight are set.
- **PWA metadata**: manifest includes name, short name, id, start URL, scope, standalone display, `orientation: any`, language, categories, 192/512/maskable icons, theme/background colors.
- **Apple web app metadata**: apple touch icon, standalone-capable flags, status-bar mode and app title are present in `index.html`.
- **Offline shell**: service worker and generated precache are part of the production build.
- **Automated matrix**: Home, Lab, Learn and Install screenshots pass at 320, 390, 768, 1280 and 1440 px in light and dark test contexts. Captures fix the theme and reduced-motion state, await fonts/lazy content/network idle, and use a fixed settling boundary. Targeted captures cover revealed formula, mobile table rows, keyboard focus, settled pressed-button depth, install guidance and a proven non-zero mobile safe-area offset (`--sab: 24px` yields a 36 px dock clearance).
- **Installation center**: `/install` gives truthful Safari PWA, browser-install and macOS DMG guidance. The DMG action remains disabled until the release asset is explicitly published.
- **macOS package**: the repository builds a universal `arm64`/`x86_64`, macOS 13+ AppKit/WKWebView wrapper with path-safe bundled-resource loading, strict ad-hoc signing, deterministic self-tests and mounted-DMG smoke tests.

## Remaining release requirements

### P0 before an App Store submission

1. **Distribution signing and submission packaging**: the beta DMG wrapper is ad-hoc signed and not notarized. An App Store submission or frictionless public macOS distribution still needs the correct Apple Developer identity, provisioning/profile or Developer ID flow, entitlements, notarization where applicable, launch assets, and device builds.
2. **Privacy manifest and policy URL**: declare collected data accurately. The current web app stores study data locally and its UI fonts are self-hosted, but the native submission still needs an accurate privacy declaration and public policy URL.
3. **Real-device QA**: test VoiceOver, Dynamic Type/accessibility text sizes, iPhone SE, current notched iPhones, iPad split view, rotation, keyboard navigation, and offline first/second launch.
4. **App Review completeness**: supply screenshots, description, support URL, privacy URL, age rating, export-compliance answers and reviewer notes. No code audit can fill these fields.
5. **No web-only placeholder actions**: replace every “již brzy” action and browser-native `confirm()` with finished flows or clearly disabled controls before release.

### P1 UI work

- Replace remaining `window.confirm()` calls with an accessible AlertDialog primitive for consistent native-feeling destructive confirmation.
- Add text alternatives or data tables for all information-bearing charts.
- Audit every form for explicit labels, `name`, `autocomplete`, input type and inline error association.
- Add a user-facing Privacy page and Support/About page to the main settings flow.

### P2 polish

- Migrate the custom command palette to `cmdk` if filtering/grouping grows.
- Use TanStack Table only when scientific tables gain sorting/filtering; the current small spectral-line table remains simpler as semantic HTML.
- Add automated axe/contrast checks in CI in addition to the existing Playwright accessibility tests.

## Sources

- Apple Human Interface Guidelines: https://developer.apple.com/design/human-interface-guidelines/
- Apple accessibility guidance: https://developer.apple.com/accessibility/
- App Store Review Guidelines: https://developer.apple.com/app-store/review/guidelines/
- Vercel Web Interface Guidelines: https://github.com/vercel-labs/web-interface-guidelines/blob/main/command.md
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
