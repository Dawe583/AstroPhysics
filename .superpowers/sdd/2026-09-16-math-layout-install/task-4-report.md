# Task 4 report — Permanent PWA installation center

## Status

Implemented. `/install` is now a first-class AstroLab route with PWA and macOS install states. Legacy `download/index.html` now redirects to the deployed install route and references `Dawe583/AstroPhysics` only.

## RED evidence

Command:

```bash
cd webapp && npx playwright test e2e/06-math-layout-install.spec.ts -g 'install' --reporter=line
```

Result before implementation: exit 1.

Key failure:

- `/install` had no `#main-content` because the route did not exist.
- Summary: `5 failed`, `23 passed`.

Representative failure:

```text
Error: expect(locator).toBeVisible() failed
Locator: locator('#main-content')
Error: element(s) not found
... install › iPhone Safari shows permanent Add to Home Screen PWA guide
... layout: current 13-route responsive matrix › /install has no page escape and keeps action targets at 44px
```

## GREEN evidence

Focused install/math/layout command:

```bash
cd webapp && npx playwright test e2e/06-math-layout-install.spec.ts -g 'install' --reporter=line
```

Result: exit 0, `28 passed (1.4m)`.

Navigation and dock command:

```bash
cd webapp && npx playwright test e2e/01-routes.spec.ts e2e/02-mobile-dock.spec.ts e2e/03-desktop-dock.spec.ts --reporter=line
```

Result: exit 0, `21 passed (43.8s)`.

Build command:

```bash
cd webapp && npm run build
```

Result: exit 0. Vite build completed and service-worker precache generated:

```text
✓ built in 786ms
sw precache: 128 souboru
```

Diff hygiene:

```bash
git diff --check
```

Result: exit 0.

## Route and navigation counts

- Route inventory: `ROUTES_13` includes `/install`.
- Load tests: 13 routes.
- Desktop dock: 13 visible route icons.
- Mobile sheet: 13 route links.
- Mobile dock quick actions remain 5 visible buttons: 4 smart links plus center opener.
- Task 3 geometry matrix now covers 13 routes at 7 widths: 320, 360, 390, 768, 1024, 1280, 1440 px.

## Platform-state coverage

Covered in Playwright:

- iPhone Safari user agent shows permanent Safari PWA instructions.
- iPhone copy uses Share → Add to Home Screen.
- iPhone state does not mention native Swift or automatic install.
- Standalone display mode shows the installed confirmation and hides the install prompt button.
- Synthetic `beforeinstallprompt` exposes the Chromium install action and calls `prompt()`.
- DMG link uses the exact release URL: `https://github.com/Dawe583/AstroPhysics/releases/latest/download/AstroLab-macOS.dmg`.
- Legacy download page links to `https://astro-physics.vercel.app/install` and `https://github.com/Dawe583/AstroPhysics`.
- No product page contains `David2398`.

Implementation notes:

- `getInstallEnvironment(window)` returns `ios`, `macos`, `standalone`, `safari`, and `canPrompt` booleans.
- `InstallPage` captures `beforeinstallprompt` locally.
- The `beforeinstallprompt` listener is removed on unmount.
- Standalone media change and focus listeners are also cleaned up.

## Build and geometry results

- `npm run build`: pass.
- `e2e/06-math-layout-install.spec.ts`: pass, including 13-route responsive geometry matrix.
- `e2e/01-routes.spec.ts`, `e2e/02-mobile-dock.spec.ts`, `e2e/03-desktop-dock.spec.ts`: pass.

## Commit

Atomic commit message: `feat: add permanent PWA and macOS install center`.

Final commit hash is reported in the parent handoff reply.

## Self-review

- Kept implementation small and reused existing shell, nav, icon, card, and button patterns.
- Did not add dependencies.
- Kept iOS install path as Safari PWA only.
- Used the exact DMG release URL from the brief.
- Replaced obsolete download copy instead of preserving misleading ZIP/native-package claims.
- Updated command palette in addition to the requested nav files so `/install` is discoverable by keyboard users.

## Concerns

- The DMG asset may not exist yet. The branch should not be deployed until the release asset is approved and published, per the brief.
- The DMG link is intentionally present with the exact required URL. Final release publication remains a separate approval boundary.
