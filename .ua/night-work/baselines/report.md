# Playwright screenshot baselines - regeneration after origin/main merge

Date: 2026-12-13
Source worktree: `.worktrees/pwa-ipad` at HEAD `fef12c9` ("Merge remote-tracking branch 'origin/main' into pwa-ipad")
Spec: `webapp/e2e/05-screenshots.spec.ts` (47 tests, 50 screenshot assertions)
Scratch copy: `$TMP/opencode/baselines` (git archive of HEAD, own git repo for baseline diffs)

## Environment

- Only scratch `webapp/playwright.config.ts` was patched: `launchOptions.args = ["--single-process","--no-zygote","--no-sandbox","--disable-gpu"]`, Vite/webServer/baseURL port 5324. The worktree was not modified except this report directory.
- CPU discipline: `nice -n19`, `--workers=1`.
- Shared single-process browser is fragile: one test crashed with "Target page, context or browser has been closed" (environmental, not a baseline mismatch) and passed on a single-test re-run.

## Result

- `--update-snapshots` run: **47 passed**, 50 screenshot assertions.
- Baselines: **48 updated, 2 unchanged** (`state-button-focus.png`, `state-button-pressed.png`).
- Of the 48 updated: 33 changed pixel dimensions, 15 kept identical dimensions but changed pixels.
- Verification re-run without `--update`: 46 passed + 1 browser-crash flake (`home 768x1024 dark`); that test passed on immediate re-run (`1 passed`). No screenshot mismatch remained.

## Per-test old vs new dimensions and diff ratio

Ratio = Playwright's reported diff ratio from the first failing run (no `--update`), before the baselines were regenerated.
For `state-table-mobile.png` the ratio comes from the same run (the states test aborted at that first assertion). `state-install-safe-area.png` was measured with a dedicated failing run after restoring only its old baseline (the states test aborts at the first failing assertion, so ratios for later assertions cannot come from one run). `state-button-focus.png` / `state-button-pressed.png` were not reached in the failing run but their baselines did not change, so they compare clean.

| Test | Snapshot | Old (px) | New (px) | Diff ratio |
|---|---|---|---|---|
| visual matrix: home 1280x900 dark | home-1280x900-dark.png | 1280x4464 | 1280x4489 | 0.04 |
| visual matrix: home 1280x900 light | home-1280x900-light.png | 1280x4464 | 1280x4489 | 0.03 |
| visual matrix: home 1440x1000 dark | home-1440x1000-dark.png | 1440x4205 | 1440x4234 | 0.04 |
| visual matrix: home 1440x1000 light | home-1440x1000-light.png | 1440x4205 | 1440x4234 | 0.03 |
| visual matrix: home 320x740 dark | home-320x740-dark.png | 320x9702 | 320x9861 | 0.08 |
| visual matrix: home 320x740 light | home-320x740-light.png | 320x9702 | 320x9861 | 0.07 |
| visual matrix: home 390x844 dark | home-390x844-dark.png | 390x8563 | 390x8740 | 0.08 |
| visual matrix: home 390x844 light | home-390x844-light.png | 390x8563 | 390x8740 | 0.06 |
| visual matrix: home 768x1024 dark | home-768x1024-dark.png | 768x5082 | 768x5129 | 0.06 |
| visual matrix: home 768x1024 light | home-768x1024-light.png | 768x5082 | 768x5129 | 0.05 |
| visual matrix: install 1280x900 dark | install-1280x900-dark.png | 1280x901 | 1280x901 | 0.03 |
| visual matrix: install 1280x900 light | install-1280x900-light.png | 1280x901 | 1280x901 | 0.03 |
| visual matrix: install 1440x1000 dark | install-1440x1000-dark.png | 1440x1000 | 1440x1000 | 0.03 |
| visual matrix: install 1440x1000 light | install-1440x1000-light.png | 1440x1000 | 1440x1000 | 0.03 |
| visual matrix: install 320x740 dark | install-320x740-dark.png | 320x1557 | 320x1557 | 0.04 |
| visual matrix: install 320x740 light | install-320x740-light.png | 320x1557 | 320x1557 | 0.04 |
| visual matrix: install 390x844 dark | install-390x844-dark.png | 390x1476 | 390x1476 | 0.04 |
| visual matrix: install 390x844 light | install-390x844-light.png | 390x1476 | 390x1476 | 0.04 |
| visual matrix: install 768x1024 dark | install-768x1024-dark.png | 768x1326 | 768x1278 | 0.09 |
| visual matrix: install 768x1024 light | install-768x1024-light.png | 768x1326 | 768x1278 | 0.05 |
| visual matrix: instrument nicer 1440px | instrument-nicer-1440.png | 1440x1000 | 1440x1000 | 0.03 |
| visual matrix: instrument nicer 390px | instrument-nicer-390.png | 390x844 | 390x844 | 0.04 |
| visual matrix: instrument orbit 1440px | instrument-orbit-1440.png | 1440x1000 | 1440x1000 | 0.02 |
| visual matrix: instrument orbit 390px | instrument-orbit-390.png | 390x844 | 390x844 | 0.03 |
| visual matrix: instrument surface 1440px | instrument-surface-1440.png | 1440x1000 | 1440x1000 | 0.02 |
| visual matrix: instrument surface 390px | instrument-surface-390.png | 390x844 | 390x844 | 0.03 |
| visual matrix: lab 1280x900 dark | lab-1280x900-dark.png | 1280x3121 | 1280x3210 | 0.06 |
| visual matrix: lab 1280x900 light | lab-1280x900-light.png | 1280x3121 | 1280x3210 | 0.03 |
| visual matrix: lab 1440x1000 dark | lab-1440x1000-dark.png | 1440x3083 | 1440x3089 | 0.03 |
| visual matrix: lab 1440x1000 light | lab-1440x1000-light.png | 1440x3083 | 1440x3089 | 0.03 |
| visual matrix: lab 320x740 dark | lab-320x740-dark.png | 320x6431 | 320x6475 | 0.06 |
| visual matrix: lab 320x740 light | lab-320x740-light.png | 320x6431 | 320x6475 | 0.05 |
| visual matrix: lab 390x844 dark | lab-390x844-dark.png | 390x5963 | 390x5984 | 0.05 |
| visual matrix: lab 390x844 light | lab-390x844-light.png | 390x5963 | 390x5984 | 0.05 |
| visual matrix: lab 768x1024 dark | lab-768x1024-dark.png | 768x4462 | 768x4484 | 0.04 |
| visual matrix: lab 768x1024 light | lab-768x1024-light.png | 768x4462 | 768x4484 | 0.04 |
| visual matrix: learn 1280x900 dark | learn-1280x900-dark.png | 1280x1160 | 1280x1105 | 0.07 |
| visual matrix: learn 1280x900 light | learn-1280x900-light.png | 1280x1160 | 1280x1105 | 0.02 |
| visual matrix: learn 1440x1000 dark | learn-1440x1000-dark.png | 1440x1175 | 1440x1120 | 0.07 |
| visual matrix: learn 1440x1000 light | learn-1440x1000-light.png | 1440x1175 | 1440x1120 | 0.02 |
| visual matrix: learn 320x740 dark | learn-320x740-dark.png | 320x1752 | 320x1715 | 0.06 |
| visual matrix: learn 320x740 light | learn-320x740-light.png | 320x1752 | 320x1715 | 0.04 |
| visual matrix: learn 390x844 dark | learn-390x844-dark.png | 390x1668 | 390x1664 | 0.03 |
| visual matrix: learn 390x844 light | learn-390x844-light.png | 390x1668 | 390x1664 | 0.03 |
| visual matrix: learn 768x1024 dark | learn-768x1024-dark.png | 768x1427 | 768x1423 | 0.03 |
| visual matrix: learn 768x1024 light | learn-768x1024-light.png | 768x1427 | 768x1423 | 0.02 |
| visual states: ... focus (3rd assertion, baseline unchanged) | state-button-focus.png | 1280x800 | 1280x800 | unchanged |
| visual states: ... pressed (4th assertion, baseline unchanged) | state-button-pressed.png | 1280x800 | 1280x800 | unchanged |
| visual states: ... install guidance (2nd assertion) | state-install-safe-area.png | 320x740 | 320x740 | 0.05 |
| visual states: table, focus, pressed control, install guidance and mobile safe area | state-table-mobile.png | 320x6717 | 320x6738 | 0.03 |

## `git status --short` of changed baseline files (scratch repo)

```
 M webapp/e2e/05-screenshots.spec.ts-snapshots/home-1280x900-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/home-1280x900-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/home-1440x1000-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/home-1440x1000-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/home-320x740-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/home-320x740-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/home-390x844-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/home-390x844-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/home-768x1024-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/home-768x1024-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/install-1280x900-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/install-1280x900-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/install-1440x1000-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/install-1440x1000-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/install-320x740-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/install-320x740-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/install-390x844-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/install-390x844-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/install-768x1024-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/install-768x1024-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/instrument-nicer-1440.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/instrument-nicer-390.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/instrument-orbit-1440.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/instrument-orbit-390.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/instrument-surface-1440.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/instrument-surface-390.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/lab-1280x900-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/lab-1280x900-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/lab-1440x1000-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/lab-1440x1000-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/lab-320x740-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/lab-320x740-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/lab-390x844-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/lab-390x844-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/lab-768x1024-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/lab-768x1024-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/learn-1280x900-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/learn-1280x900-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/learn-1440x1000-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/learn-1440x1000-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/learn-320x740-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/learn-320x740-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/learn-390x844-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/learn-390x844-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/learn-768x1024-dark.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/learn-768x1024-light.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/state-install-safe-area.png
 M webapp/e2e/05-screenshots.spec.ts-snapshots/state-table-mobile.png
```

## Applying

Copy `pngs/*.png` over `webapp/e2e/05-screenshots.spec.ts-snapshots/` (same file names). All other baselines are untouched.

## Limitations

- Ratios are Playwright's `maxDiffPixelRatio` metric at the default threshold, as printed by the failing run; they are indicative, not a perceptual audit.
- The two unchanged state baselines were not rewritten by the update run (byte-identical to HEAD); the verify run compares them clean.
- Screenshots are host-rendered (macOS, headless chromium); font rendering can differ slightly on other hosts.
