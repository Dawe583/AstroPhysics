# E2E full re-run — release check

- Date: 2026-12-12
- Tree under test: `.worktrees/pwa-ipad`, branch `pwa-ipad`
- HEAD tested: `e4f8af5` (brief said `7d2445c`; that commit is an ancestor of the actual HEAD, so the run covers the brief's changes plus 2 later commits)
- Command: `nice -n19 npx playwright test --workers=1 --reporter=list` (scratch copy of HEAD at `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/e2e-full`, dev server on port 5174)
- Log: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/e2e-full/e2e-full.log`

## Totals

| | count |
| --- | --- |
| total | 230 |
| passed | 216 |
| failed | 12 |
| skipped | 2 |

9.1 min, 1 worker, single-process Chromium.

## Failures

| # | spec / test | classification | error excerpt |
| --- | --- | --- | --- |
| 1 | 05-screenshots.spec.ts:55 `install 320x740 light` | REAL — UI diff (reproduced on production preview) | `Expected an image 320px by 2095px, received 320px by 2133px. 48270 pixels (ratio 0.08) are different.` |
| 2 | 05-screenshots.spec.ts:55 `install 320x740 dark` | REAL — UI diff | `Expected 320px by 2097px, received 320px by 2135px. 39056 pixels (ratio 0.06)` |
| 3 | 05-screenshots.spec.ts:55 `install 390x844 light` | REAL — UI diff | `Expected 390px by 1923px, received 390px by 1924px. 13357 pixels (ratio 0.02)` |
| 4 | 05-screenshots.spec.ts:55 `install 390x844 dark` | REAL — UI diff | `Expected 390px by 1923px, received 390px by 1924px. 11234 pixels (ratio 0.02)` |
| 5 | 05-screenshots.spec.ts:80 `visual states: ... install guidance and mobile safe area` | REAL — UI diff | `8697 pixels (ratio 0.04) are different` (Snapshot: `state-install-safe-area.png`) |
| 6 | 06-math-layout-install.spec.ts:391 `/studies @ 320px` | REAL — layout escape | `Error: /studies @ 320px escaped descendants` — `div.mx-auto.flex.w-max` at left 41 / right 395.08 (width 354.08) inside a 320px viewport, containing `button.nm-btn` |
| 7 | 08-account-flow.spec.ts:77 `account form accepts Enter and leaves empty submissions disabled` | REAL — contract mismatch | `expect(locator).toBeDisabled() failed` — `Expected: disabled, Received: enabled` on the submit button (`aria-disabled="false"`) |
| 8 | 10-systems.spec.ts:5 `reported orbit uncertainty ...` | KNOWN-ENV (native select, headless macOS) | `toHaveValue` failed: `Expected: "Proxima Cen b", Received: "TRAPPIST-1 b"` |
| 9 | 10-systems.spec.ts:182 `mass-radius catalog loads near the viewport ...` | PREVIEW-ONLY (passes on production preview) | `expect(received).toBe(expected)` at :199: `Expected: 1, Received: 0` |
| 10 | 10-systems.spec.ts:214 `mass-radius catalog is deferred on desktop ...` | PREVIEW-ONLY (passes on production preview) | `expect(received).toBe(expected)` at :232: `Expected: 1, Received: 0` |
| 11 | 20-ode-convergence.spec.ts:8 `ODE exercise at 390px ...` | KNOWN-ENV (native select, headless macOS) | `toHaveValue` on `combobox "Velikost kroku"`: `Expected: "32", Received: "16"` |
| 12 | 20-ode-convergence.spec.ts:8 `ODE exercise at 1440px ...` | KNOWN-ENV (native select, headless macOS) | same as #11 |

Skipped (2): `09-offline-pwa.spec.ts:54` and `:92` — need `PWA_PREVIEW_URL`. Re-run against the production preview: **both PASS** (3.7 s / 3.1 s, `preview-offline.log`).

## Preview verification (production build)

`npm run build` succeeded; `vite preview --port 4173`; separate config with the same launch args.

| check | result |
| --- | --- |
| 09-offline-pwa (both tests) | 2 passed |
| 10-systems mass-radius (:182, :214) | 2 passed — confirms PREVIEW-ONLY (dev mode has no `exo-mass-radius-*.js` chunk for the tests' request watcher) |
| 05-screenshots install 320 light + visual states | 2 failed, identical diff (2095→2133px) — confirms REAL, not dev-mode |

## Findings detail

- **Install-page screenshots (#1–5)**: the actual page is systematically shifted down (row-by-row decode: 90.9 % pixel match at a +38 px shift), i.e. extra content near the top at 320px; 390px differs by 1px. Only `/install` at mobile widths fails; all other pages/viewports pass. The baseline commit `ea62cd9` predates install UI commits `44ab6ba`, `7a76480`, `ed81e8c`, and the diff reproduces on the production preview. Either the baselines are stale or the install page grew a real element. Owner decision needed.
- **/studies 320px overflow (#6)**: source is `webapp/src/components/planner/FocusTimer.tsx:130` — `<div className="mx-auto flex w-max flex-none gap-2">` never shrinks and overflows the 320px viewport.
- **Account form (#7)**: `webapp/src/components/AccountSection.tsx:266` now renders `disabled={busy}` only (native `required` blocks submission instead), while `e2e/08-account-flow.spec.ts:81` still asserts the empty form's submit is disabled. Introduced by `6521ac3 feat(ui): real form semantics...`. Either restore disabled-when-empty or update the spec.

## Environment notes (why intermediate runs were invalid)

- First run on port 5173 accidentally reused a **foreign dev server** (an optician website from another session) because the config has `reuseExistingServer: true`; 168 false failures. The foreign server was left untouched; the run was restarted on a free port (5174).
- The scratch copy symlinks `node_modules` from the worktree, so Vite's `fs.allow` blocked font files under `/@fs/` (403) in a second run. Fixed in the scratch copy only with `server.fs: { strict: false }`; the final run is the one reported here.

## Verdict

No app-code changes were made (read-only task). Release-blocking candidates: #6 (320px overflow) and #7 (account-form contract); #1–5 need an owner decision on baseline vs UI change. Everything else is known-environment or verified preview-only.
