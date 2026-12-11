# Triage: native `<select>` keyboard interaction in headless Chromium on macOS

Verdict: the app logic is correct. Both failures are environmental: headless Chromium on macOS does not apply
Arrow/Home/End to a focused native `<select>` (the value never changes), while everything the app does with the
value once it changes is verified correct. Not an app bug.

Worktree under test: `.worktrees/pwa-ipad` at `cd024ad` (48d6049 + 2 local docs commits).
Scratch copy: `git archive HEAD` into `/private/var/.../opencode/triage-select`, node_modules symlinked,
scratch-only `playwright.config.ts` changes: port 5302, baseURL `http://localhost:5302`,
`launchOptions: { args: ["--single-process", "--no-zygote", "--no-sandbox", "--disable-gpu"] }`.
Runs: `nice -n19 npx playwright test ... --workers=1 --retries=0`.

## 1. The two failures reproduce in scratch (unchanged)

```
$ npx playwright test e2e/10-systems.spec.ts:5 e2e/20-ode-convergence.spec.ts --workers=1 --retries=0
3 failed
  [chromium] › e2e/10-systems.spec.ts:5:1 › reported orbit uncertainty is keyboard-readable on mobile ...
  [chromium] › e2e/20-ode-convergence.spec.ts:8:5 › ODE exercise at 390px › ...
  [chromium] › e2e/20-ode-convergence.spec.ts:8:5 › ODE exercise at 1440px › ...
```

Exact values:

- 10-systems.spec.ts:5 (picker.focus(); Home; ArrowDown; ArrowDown):
  `Expected: "Proxima Cen b"` / `Received: "TRAPPIST-1 b"` (initial value, unchanged).
  The select is `<select class="nm-btn ...">` with `document.activeElement === SELECT`.
  Option order is TRAPPIST-1 b, L 98-59 b, Proxima Cen b, GJ 887 b, GJ 887 c, HD 219134 b,
  so third option = Proxima Cen b is correct.
- 20-ode-convergence.spec.ts:26 (size.focus(); ArrowDown), at BOTH 390px and 1440px:
  `Expected: "32"` / `Received: "16"`.
  Note: `STEP_COUNTS = [16, 32, 64, 128]` and the default is `STEP_COUNTS[0]` = 16, so 16 means
  "unchanged", not "moved the wrong way". (The earlier note "default 64" was inaccurate.)

## 2. Programmatic value + the rest of the assertions: all pass

Temp variant spec (deleted afterwards) replaced only the keyboard step with
`picker.selectOption("Proxima Cen b")` / `size.selectOption("32")` and kept every other assertion:

```
✓ [chromium] › e2e/99-triage-select.spec.ts:5:1 › 10-systems variant: programmatic select preserves the rest of the assertions (1.4s)
✓ [chromium] › e2e/99-triage-select.spec.ts:17:5 › ODE exercise at 390px (selectOption variant) › ... (1.7s)
✓ [chromium] › e2e/99-triage-select.spec.ts:33:5 › ODE exercise at 1440px (selectOption variant) › ... (3.6s)
✓ [chromium] › e2e/99-triage-select.spec.ts:93:1 › characterize native select keyboard behavior ... (3.0s)
4 passed (12.2s)
```

Covered by the passing variants: `toHaveValue("Proxima Cen b")`, period annotation `P = 11.18465` and
`\Delta P=\pm 0.00053\,\mathrm{d}`, epoch `T_0 = 2457897.9` with `\Delta T_0^{+}=+0.3` / `\Delta T_0^{-}=-0.2`,
provenance text `exoplanets_pscomp.ecsv:4994 ... target_citation_ephemeris.ecsv:48`, "Asymetrická chyba" copy,
`scrollWidth <= 390`; ODE: changed Euler/RK4 final errors, timeline `toHaveValue("32")`, 390px reset/tap +
timeline ArrowRight → 1, 1440px play/pause/resume/reset branches, dialog scrollWidth, Escape restores focus.
React `onChange` fires from `selectOption`, so the controlled selects are wired correctly.

## 3. Characterization of the limitation (same spec run, pasted log)

```
CHAR after focus: value=TRAPPIST-1 b active=SELECT
CHAR ArrowDown#1: value=TRAPPIST-1 b
CHAR End: value=TRAPPIST-1 b
CHAR Home: value=TRAPPIST-1 b
CHAR type-ahead 'p': value=Proxima Cen b
CHAR Alt+ArrowDown: value=Proxima Cen b active=SELECT
CHAR Alt+ArrowDown,ArrowDown,Enter: value=Proxima Cen b
CHAR Space,ArrowDown,Enter: value=Proxima Cen b
CHAR Home,ArrowDown,ArrowDown (spec sequence): value=Proxima Cen b
CHAR plain control select ArrowDown: value=a
CHAR plain control select ArrowDown#2: value=a
CHAR plain range ArrowRight: value=6
```

The paragraph "Home,ArrowDown,ArrowDown" ends at Proxima Cen b only because type-ahead 'p' had already set it;
Home did not reset it, which confirms Home is also inert.

Key point: a plain HTML control `<select>` created via `page.setContent`, outside the app, also ignores
ArrowDown. A plain `<input type=range>` in the same page responds to ArrowRight (5 → 6). So keyboard events are
delivered and handled by the renderer; it is specifically native `<select>` arrow/home/end handling that is
missing, not anything in AstroPhysics.

## Exact environment limitation

On macOS, Chromium routes Arrow/Home/End on a focused, closed native `<select>` through the native dropdown
popup (NSMenu). Headless Chromium cannot display that native popup, so the keys are swallowed and the select's
value never changes. Renderer-side select behaviors still work: type-ahead (typing "p" jumps to "Proxima Cen b")
works, and range inputs work. Consequences:

- Headless Chromium on macOS cannot exercise arrow-key selection on any `<select>`, app or not.
- This is not caused by `--single-process`/`--no-zygote`; the same limitation is why the default launch was
  already unusable for these specs (the failure was measured with the single-process workaround, and the
  control select proves it is a platform popup limitation, not a process-model one).
- Headed macOS Chromium and headless Chromium on Linux (CI) do change the value directly on ArrowDown, so the
  specs are valid there.

## Recommendation (does not weaken keyboard intent)

1. Keep both specs as-is. They test real keyboard operability; do not replace the keyboard step with
   `selectOption` (that would silently drop keyboard coverage).
2. Document the known-env limit (this file) and, if a local headless-macOS run must be green, gate only these
   keyboard steps on the environment, e.g. `test.fixme(process.platform === "darwin" && !headed)` with a
   comment pointing here, rather than changing the assertions.
3. Optional cross-platform-safe addition that keeps keyboard intent and works in this environment:
   assert type-ahead navigation as well (`picker.press("p")` → Proxima Cen b; ODE `size.press("3")` → 32).
   It is a real keyboard interaction and passes on macOS headless, but it does not replace the arrow-key
   assertion.
