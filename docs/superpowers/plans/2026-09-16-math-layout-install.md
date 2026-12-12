# AstroLab Math, Layout and Install Implementation Plan

> **Historical web design, not current directions.** Use the [Observatory atlas](../../design/OBSERVATORY-ATLAS.md) for the active web interface. The original record below is retained for reference. This notice does not supersede mathematics, data, accessibility or distribution requirements.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Render authored science notation with accessible LaTeX, eliminate component overflow, unify precise 3D controls, add permanent iPhone PWA guidance, and ship a reproducible macOS DMG.

**Architecture:** KaTeX is isolated behind one UI component and existing equation data remains plain TeX. The existing React shell gains one install route and a desktop-bundle router mode. A dependency-free AppKit/WKWebView shell packages that relative web build in a standard `.app` and DMG.

**Tech Stack:** React 19, TypeScript 6, Vite 8, Tailwind CSS 4, KaTeX, Playwright, Swift 6/AppKit/WebKit, shell tooling (`codesign`, `hdiutil`).

**Spec:** `docs/design/MATH-LAYOUT-INSTALL-SPEC.md`

## Global Constraints

- iPhone distribution is a permanent Safari-installed PWA; never present it as a signed native Swift app.
- macOS download is `AstroLab-macOS.dmg`; unsigned/ad-hoc first-launch instructions must be explicit.
- All authored equations use KaTeX `htmlAndMathml` with `trust: false` and readable malformed-input fallback.
- No document-level overflow masking. Local equation/table/code containers may scroll.
- Touch targets are at least 44 × 44 px; keyboard focus and reduced motion remain supported.
- Preserve the original checkout's `.gitignore` modification and ZIP archives.
- Publishing a GitHub release asset requires a separate final external-write approval.

---

### Task 1: Accessible LaTeX primitive and core formula migration

**Files:**
- Modify: `webapp/package.json`
- Modify: `webapp/package-lock.json`
- Create: `webapp/src/components/ui/MathFormula.tsx`
- Modify: `webapp/src/components/ui/index.ts`
- Modify: `webapp/src/main.tsx`
- Modify: `webapp/src/styles/index.css`
- Modify: `webapp/src/pages/LearnPage.tsx`
- Modify: `webapp/src/pages/LadderPage.tsx`
- Modify: `webapp/src/components/lab/CalcCard.tsx`
- Modify: `webapp/src/components/lab/Calculators.tsx`
- Modify: `webapp/src/components/lab/WorkbenchCalcs.tsx`
- Test: `webapp/e2e/06-math-layout-install.spec.ts`

**Interfaces:**
- Produces: `MathFormula({ tex, display?, className?, label? })`.
- Behavior: `.math-formula` contains KaTeX HTML+MathML; invalid TeX renders `.math-formula-fallback` with source text.
- Consumes: existing `equation`, `relation`, and `formula` strings converted to valid TeX.

- [ ] **Step 1: Write the failing browser assertions**

Add tests that visit `/learn`, reveal the first formula card, and require `.katex` plus `.katex-mathml`; visit `/ladder` and `/lab` and require block formulas. Task 2 will exercise malformed TeX through the existing Research editor after markdown rendering is integrated; do not add a production-only test fixture.

- [ ] **Step 2: Run the focused test and verify RED**

Run: `cd webapp && npx playwright test e2e/06-math-layout-install.spec.ts -g 'math' --reporter=line`
Expected: FAIL because `.katex` and `MathFormula` do not exist.

- [ ] **Step 3: Install and implement the minimum renderer**

Run: `cd webapp && npm install katex && npm install -D @types/katex`.

Implement `MathFormula` with `katex.renderToString(tex, { displayMode: display, output: "htmlAndMathml", throwOnError: true, strict: "warn", trust: false })` inside `try/catch`. Use a semantic `span` inline and `div` block wrapper. Import `katex/dist/katex.min.css` once from `main.tsx`.

- [ ] **Step 4: Migrate the high-value formula sources**

Replace raw formula output in `LearnPage`, `RungShell`, and `CalcCard`. Convert `Calculators.tsx` and `WorkbenchCalcs.tsx` props from Unicode approximations to TeX commands such as `\frac`, `\sqrt`, `\int`, superscripts, subscripts and `\mathrm{}` units. Keep the same plain TeX string when saving a calculator note.

- [ ] **Step 5: Style local formula overflow**

Add `.math-formula` rules: `max-width: 100%`, `min-width: 0`, block padding from spacing tokens, and `overflow-x: auto` only for display formulas. Ensure KaTeX content is not clipped and the scrollbar is local.

- [ ] **Step 6: Verify GREEN and build**

Run: `cd webapp && npx playwright test e2e/06-math-layout-install.spec.ts -g 'math' --reporter=line`
Run: `cd webapp && npm run build`
Expected: focused assertions PASS and build exits 0.

- [ ] **Step 7: Commit**

```bash
git add webapp/package.json webapp/package-lock.json webapp/src/components/ui/MathFormula.tsx webapp/src/components/ui/index.ts webapp/src/main.tsx webapp/src/styles/index.css webapp/src/pages/LearnPage.tsx webapp/src/pages/LadderPage.tsx webapp/src/components/lab/CalcCard.tsx webapp/src/components/lab/Calculators.tsx webapp/src/components/lab/WorkbenchCalcs.tsx webapp/e2e/06-math-layout-install.spec.ts
git commit -m "feat: render scientific formulas with accessible LaTeX"
```

### Task 2: Complete authored-math coverage

**Files:**
- Modify: `webapp/src/pages/LabPage.tsx`
- Modify: `webapp/src/components/lab/UnitConverter.tsx`
- Modify: `webapp/src/components/lab/BlackbodyChart.tsx`
- Modify: `webapp/src/components/viz/SpectrumExplorer.tsx`
- Modify: `webapp/src/components/viz/OrbitSimulator.tsx`
- Modify: `webapp/src/lib/learn/timeline.ts`
- Modify: `webapp/src/pages/LearnPage.tsx`
- Modify: `webapp/src/lib/research/markdown.ts`
- Modify: `webapp/src/components/research/MarkdownPreview.tsx`
- Modify: `webapp/e2e/06-math-layout-install.spec.ts`

**Interfaces:**
- Consumes: `MathFormula` from Task 1.
- Produces: KaTeX for authored relations outside the three core formula surfaces; localized computed values remain text.

- [ ] **Step 1: Extend the test inventory and verify RED**

Add route assertions for `.katex` in the unit-converter relation, blackbody explanation, spectrum Wien relation, orbit angular-momentum relation and timeline entries that contain equations. In the existing Research note editor/preview flow, enter both valid and malformed delimited TeX; require KaTeX for valid input and readable source fallback for malformed input. Run the focused `math coverage` test and confirm it fails on the remaining raw strings.

- [ ] **Step 2: Convert exact remaining authored relations**

Use `MathFormula` for the standalone Planck-law panel, `m_AB`, Wien/Stefan–Boltzmann, `L`, and timeline equations. Split application-authored prose from formulas rather than parsing arbitrary prose. Upgrade research markdown's existing `$...$` and `$$...$$` tokens to KaTeX only after its current escape-first pass, with `trust: false`; preserve all non-math sanitization. Do not convert ordinary measurements such as `29.8 km/s` or a computed result with no mathematical operator.

- [ ] **Step 3: Search for missed formula surfaces**

Run:

```bash
rg -n 'formula=|equation|relation=|[√∑∫]|[A-Za-z]_[A-Za-z0-9]|[A-Za-z] = ' webapp/src --glob '*.tsx' --glob '*.ts'
```

Classify every match as rendered authored math, source TeX data, or ordinary prose/result. Add explicit conversions for any missed authored formula.

- [ ] **Step 4: Verify and commit**

Run: `cd webapp && npx playwright test e2e/06-math-layout-install.spec.ts -g 'math' --reporter=line`
Run: `cd webapp && npm run build`
Commit: `feat: complete LaTeX coverage across science tools`.

### Task 3: Responsive layout and precision 3D controls

**Files:**
- Modify: `webapp/src/styles/tokens.css`
- Modify: `webapp/src/index.css`
- Modify: `webapp/src/components/ui/NeuButton.tsx`
- Modify: `webapp/src/components/layout/Shell.tsx`
- Modify: `webapp/src/components/layout/DockBar.tsx`
- Modify: `webapp/src/components/layout/MenuSheet.tsx`
- Modify: touched action controls in `webapp/src/components/lab/CalcCard.tsx` and `webapp/src/pages/LabPage.tsx`
- Modify: `webapp/src/pages/StudiesPage.tsx`
- Modify: `webapp/src/pages/OverviewPage.tsx`
- Modify: `webapp/src/pages/ResearchPage.tsx`
- Modify: `webapp/src/pages/TasksPage.tsx`
- Modify: `webapp/src/pages/SettingsPage.tsx`
- Verify without needless rewrite: `webapp/src/components/surge/SpectralLinesPanel.tsx`
- Modify: `webapp/e2e/06-math-layout-install.spec.ts`

**Interfaces:**
- Produces: shared `.nm-btn` physical states and layout primitives `.page-stack`, `.content-grid`, `.table-shell`.
- Consumes: existing semantic depth/color/radius/spacing tokens.

- [ ] **Step 1: Add failing design-system and matrix tests**

For the current 12 routes, inspect descendant rectangles at 320, 360, 390, 768, 1024, 1280 and 1440 px and fail when an element escapes the viewport without an approved `overflow-x:auto|scroll` ancestor. Task 4 extends the same matrix to the thirteenth `/install` route. This must detect defects even if the root is clipped. Assert visible action buttons have at least 44 px in both dimensions. Assert `.nm-btn` has a non-`none` box shadow, a visible `:focus-visible` outline, and a changed transform/shadow while pressed.

- [ ] **Step 2: Verify RED**

Run: `cd webapp && npx playwright test e2e/06-math-layout-install.spec.ts -g 'layout|button' --reporter=line`.
Expected: FAIL on the 320 px matrix and raw controls that do not meet the shared contract.

- [ ] **Step 3: Refine tokens and shared button behavior**

Add explicit button face/contact/pressed shadow tokens for light and dark themes. Make `NeuButton` use CSS physical states rather than competing Framer scale transforms. Keep disabled, loading, danger, ghost, keyboard and reduced-motion states.

- [ ] **Step 4: Remove raw-button drift**

Replace the touched Lab action buttons with `NeuButton` where its interface fits. Do not churn all 62 literal buttons: navigation tiles, tabs and specialized controls keep their correct native element, but must share focus, minimum-target and physical-state classes without nesting interactive elements.

- [ ] **Step 5: Fix layout roots and tables**

Remove the existing `html, body { overflow-x: clip }` masking rule. Give shell/grid children `min-w-0`; use `minmax(0, 1fr)` for repeat grids; add consistent page/section/card rhythm. Fix the audited narrow-screen pressure points: Studies compact controls/week cards, Overview TodayPanel children, Research sort wrapping, Tasks select/metadata/action wrapping, and Settings toggle rows. Preserve `SpectralLinesPanel` desktop table semantics and its existing labelled mobile cards; allow local scrolling only where content genuinely cannot collapse.

- [ ] **Step 6: Verify matrix, reduced motion and build**

Run focused layout tests, `npm run build`, and existing `04-a11y.spec.ts`. Expected: all pass with no page-level overflow.

- [ ] **Step 7: Commit**

Commit: `feat: unify responsive spacing and precision controls`.

### Task 4: Permanent PWA installation center

**Files:**
- Create: `webapp/src/pages/InstallPage.tsx`
- Create: `webapp/src/lib/install.ts`
- Modify: `webapp/src/App.tsx`
- Modify: `webapp/src/components/layout/DockBar.tsx`
- Modify: `webapp/src/components/layout/Shell.tsx`
- Modify: `webapp/src/components/layout/Topbar.tsx`
- Modify: `webapp/src/lib/icons.ts`
- Modify: `webapp/e2e/helpers.ts`
- Modify: `webapp/e2e/01-routes.spec.ts`
- Modify: `webapp/e2e/02-mobile-dock.spec.ts`
- Modify: `webapp/e2e/03-desktop-dock.spec.ts`
- Modify: `webapp/e2e/06-math-layout-install.spec.ts`
- Replace: `download/index.html`

**Interfaces:**
- Produces: `getInstallEnvironment(window): InstallEnvironment` with `ios`, `macos`, `standalone`, `safari`, and `canPrompt` booleans.
- Produces: `/install` route and `BeforeInstallPromptEvent` capture local to `InstallPage`.
- DMG URL constant: `https://github.com/Dawe583/AstroPhysics/releases/latest/download/AstroLab-macOS.dmg`.

- [ ] **Step 1: Write failing install-flow tests**

Add `/install` to route/navigation inventories. Emulate iPhone Safari user agent and assert the Share/Add-to-Home-Screen guide. Emulate standalone media state and assert the installed confirmation. Dispatch a synthetic `beforeinstallprompt` and assert the install action calls `prompt()`. Assert the DMG link has the exact `Dawe583` URL and no page contains `David2398`.

- [ ] **Step 2: Verify RED**

Run: `cd webapp && npx playwright test e2e/06-math-layout-install.spec.ts -g 'install' --reporter=line`.
Expected: FAIL because `/install` does not exist.

- [ ] **Step 3: Implement platform detection and page states**

Use feature detection plus user-agent checks only for iOS/Safari-specific instructional copy. Remove the event listener on unmount. Show: already installed; native Chromium prompt; iOS steps; macOS DMG and Add-to-Dock alternative; generic browser guidance. Never promise programmatic iOS installation.

- [ ] **Step 4: Integrate navigation and truthful legacy redirect**

Add Install as the thirteenth section, update title resolution and test counts. Replace obsolete `download/index.html` content with a minimal redirect/link to `/install` on the deployed app and correct repository ownership.

- [ ] **Step 5: Verify and commit**

Run focused install tests, full navigation tests, and `npm run build`.
Commit: `feat: add permanent PWA and macOS install center`.

### Task 5: AppKit wrapper and DMG packaging

**Files:**
- Create: `macos/App/main.swift`
- Create: `macos/Info.plist`
- Create: `macos/AstroLab/README.md`
- Create: `scripts/build-macos-dmg.sh`
- Create: `scripts/test-macos-dmg.sh`
- Modify: `.gitignore` only if generated paths are not already excluded; do not overwrite the original checkout's unrelated edit

**Interfaces:**
- `main.swift`: AppKit `NSApplicationDelegate`, resizable `NSWindow`, `WKWebView`, path-safe `astrolab://app` scheme, BrowserRouter fallback for extensionless paths, and external `http/https` links opened by `NSWorkspace`.
- `main.swift --smoke-test`: loads `/` and `/studies` through WKWebView and exits nonzero unless React content appears.
- `build-macos-dmg.sh [version]`: emits `artifacts/AstroLab-macOS.dmg` or exits nonzero with a precise missing-tool/file message.
- `test-macos-dmg.sh`: verifies app metadata, ad-hoc signature and mounted DMG content.

- [ ] **Step 1: Write the failing smoke script**

Make the smoke script require `artifacts/AstroLab-macOS.dmg`, attach it read-only with `hdiutil`, assert `AstroLab.app` and `Applications`, inspect `CFBundleIdentifier`, run `codesign --verify --deep --strict`, then always detach via `trap`.

- [ ] **Step 2: Verify RED**

Run: `scripts/test-macos-dmg.sh`. Expected: FAIL with `AstroLab-macOS.dmg not found`.

- [ ] **Step 3: Implement the smallest native shell**

Use only AppKit and WebKit. Register a `WKURLSchemeHandler` for `astrolab://app/`. Normalize and bound every requested path under `Contents/Resources/Web`; reject traversal, serve a MIME type for known assets, return `index.html` only for missing extensionless routes, and return an actual error for missing assets. Keep bundled navigation in WKWebView and open external HTTP(S) links with `NSWorkspace`. Provide a visible error screen when resources are missing.

- [ ] **Step 4: Implement reproducible packaging**

The script runs `npm ci`, `npm run lint`, and the normal `npm run build`; compiles arm64 and x86_64 macOS 13 executables with `swiftc -framework AppKit -framework WebKit`; combines them with `lipo`; constructs the standard app bundle; copies web assets and icon; ad-hoc signs with `codesign --sign - --force --timestamp=none`; runs the wrapper smoke mode; stages an Applications symlink; and creates the compressed DMG with `hdiutil create`.

- [ ] **Step 5: Verify GREEN**

Run: `scripts/build-macos-dmg.sh 0.2.0-beta.1`
Run: `scripts/test-macos-dmg.sh`
Run: `hdiutil imageinfo artifacts/AstroLab-macOS.dmg`
Expected: all exit 0 and report the expected bundle identifier/version.

- [ ] **Step 6: Commit source, scripts and docs only**

Do not commit `artifacts/`, `.app`, mounted volumes or build output.
Commit: `build: package AstroLab as a macOS DMG`.

### Task 6: Final visual, accessibility and release verification

**Files:**
- Modify: `webapp/e2e/05-screenshots.spec.ts`
- Modify: `docs/design/APPLE-QUALITY-AUDIT.md` if findings changed
- Create: `docs/releases/v0.2.0-beta.1.md`

**Interfaces:**
- Produces: final verification record and release notes.
- External write (separate approval): upload `artifacts/AstroLab-macOS.dmg` to the selected GitHub release.

- [ ] **Step 1: Run all automated checks**

```bash
cd webapp
npm run lint
npm run build
npm run e2e -- --reporter=line
npm audit
cd ..
scripts/build-macos-dmg.sh 0.2.0-beta.1
scripts/test-macos-dmg.sh
```

- [ ] **Step 2: Run the visual matrix**

Capture all key routes in light/dark at 320, 390, 768, 1280 and 1440 px. Inspect formulas, local scroll containers, tables, button pressed/focus states, install guidance and safe areas. Record and fix any reproducible defect through a failing test.

- [ ] **Step 3: Inspect the final change set**

Run `git diff --check`, dependency/license review, secret scan, `git status --short`, and compare status with the original checkout. Confirm only intended files changed.

- [ ] **Step 4: Write release notes and commit verification assets**

Document iPhone PWA steps, macOS Gatekeeper first launch, checks run, DMG SHA-256 and known limitation (no Apple notarization).
Commit: `docs: document AstroLab installation release`.

- [ ] **Step 5: Request exact external-write approval**

Present repository, release tag/title, local DMG path, size and SHA-256. Only after approval run `gh release upload <tag> artifacts/AstroLab-macOS.dmg --clobber`, then verify the public asset URL returns 200.

- [ ] **Step 6: Merge and push**

After final code review and explicit publish approval, merge the short-lived branch into `main`, push `main`, and remove the worktree/feature branch. Preserve the original checkout's unrelated working files.
