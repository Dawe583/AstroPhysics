# E2E on merged tree fef12c9

Date: 2026-12-13 · Worktree: `.worktrees/pwa-ipad` (read-only) · Tree: `fef12c9` = merge of origin/main `546868b` into pwa-ipad `5b3909a`.

Note: the branch tip advanced to `d7a8b40` ("regenerate 48 stale screenshot baselines after main merge") during this verification. Results below are for the assigned tree `fef12c9`; the tip was used only as a control experiment (see Screenshots).

## Environment

- Scratch (fresh, disposable): `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/e2e-merged` - `git archive HEAD` of the worktree, `node_modules` symlinked from the worktree.
- `webapp/playwright.config.ts` patched in scratch only: `launchOptions.args = ["--single-process","--no-zygote","--no-sandbox","--disable-gpu"]`, port 5323.
- `webapp/vite.config.ts` patched in scratch only: `server.fs.allow` includes the symlinked `node_modules` paths. Without it every font request 403s and 14 tests fail spuriously (first run, superseded).
- Command: `nice -n19 npx playwright test --workers=1 --reporter=list`.

## Totals (clean run)

| run | passed | failed | skipped | duration |
| --- | --- | --- | --- | --- |
| run 2 (clean, reported) | 219 | 53 | 2 | 13.0m |
| run 1 (superseded: font-403 artifact, 14 spurious failures) | 206 | 66 | 2 | 20.0m |

274 tests total. Log: `e2e-run2.log` in the scratch directory (run 1: `e2e.log`).

## Failure classification

| # | Spec / test | Class | Evidence | Likely source |
| --- | --- | --- | --- | --- |
| 1-47 | `05-screenshots.spec.ts` - all 47: visual matrix 40, instrument 6, states 1 | KNOWN-ENV | Committed baselines are not reproducible in this headless single-process environment. Control: at branch tip `d7a8b40` (baselines freshly regenerated post-merge) the same test still fails - expected 9861px, rendered 9696px; `fef12c9` renders the identical 9696px. Per-page height deltas vary (+89px … -24px), fonts loaded, no console errors. | n/a - rendering environment (headless flags/font rasterization), not merge content |
| 48 | `08-account-flow.spec.ts:439` unmounting settings does not clear sync state | FLAKY | 60s timeout on `waitForRequest("**/api/workspace/main")` under full-suite load; passes in isolation (3.1s). Also passed in run 1. | under-load timing, not deterministic |
| 49 | `10-systems.spec.ts:5` reported orbit uncertainty keyboard-readable | KNOWN-ENV | native `<select>` ArrowDown type-ahead on headless macOS: value stays `TRAPPIST-1 b` instead of `Proxima Cen b`. Documented known env class; spec stays. | n/a |
| 50-51 | `20-ode-convergence.spec.ts:8` ODE exercise at 390px / 1440px | KNOWN-ENV | native select step size stays `16` instead of `32` after ArrowDown. Same known class. | n/a |
| 52-53 | `viz-desk.spec.ts:67` spectrum cs 320px / en 1366px | REAL-REGRESSION | strict mode violation: `#viz-panel-spec` `locator("summary")` resolves to 2 elements - `SampleLedger` "Tabulka vzorků · N" (origin/main's `TraceReader`) plus `SpectrumExplorer`'s own "Tabulka hodnot (textová alternativa)". Still present at tip `d7a8b40`. | `webapp/e2e/viz-desk.spec.ts:89` (unqualified locator) vs `webapp/src/components/viz/SpectrumExplorer.tsx:107` + `TraceReader.tsx:102`/`SampleLedger.tsx:14` |

## Skipped / preview-only

- `09-offline-pwa.spec.ts:54` and `:92` - skipped without `PWA_PREVIEW_URL` (PREVIEW-ONLY). Re-verified on the production preview (`npm run build`, `vite preview --port 4173`, `PWA_PREVIEW_URL=http://localhost:4173`): **both pass** (7.7s).
- Mass-radius chunk tests (`10-systems.spec.ts`) passed in the dev-server run; no preview needed here.

## Verdict

No merge regression in app behavior found beyond the `viz-desk` spec-precision break (a test bug: two legitimate disclosure tables now exist in the spectrum panel). Screenshot matrix failures are environment rendering, proven by the tip-baseline control. Offline PWA is green on preview. The one account-flow failure is flaky under load and green in isolation.
