# Visual pass 3 - motion waves 4-5 rendered smoke

Date: 2026-12-12. Verifier: subagent (read-only worktree). Base: `.worktrees/pwa-ipad` HEAD `e4f8af5` (the brief said `7d2445c`; HEAD had moved 2 commits further, both after the motion commits, so all wave-4/5 code is included). Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/visual3`, Vite dev server port 5317, Playwright 1.63 chromium with `--single-process --no-zygote --no-sandbox --disable-gpu`, `nice -n19`, `--workers=1`. Specs: `webapp/e2e/visual3-{hr,install,tour,overflow}.spec.ts` (scratch only).

## 1. HR diagram chart morph - OK (with a documented limitation)

Route: `/viz` -> HR diagram tab. Filter change: "Syntetické pozadí" checkbox off -> on (adds 170 marks).

- Motion: sampled the circle radius from the `d` attribute of an added mark (MS-1) every frame.
  `[2.337, 3.115, 3.115, 4.196, 4.289, 4.355, 4.355, 4.436, 4.461, 4.461, 4.491, 4.491, 4.505, 4.509, 4.511, 4.511, 4.513, 4.513, 4.514, 4.514]` - 37 samples, 10 intermediate radii, settles at 4.514. Marks animate.
- Reduced motion (`page.emulateMedia({ reducedMotion: "reduce" })`): radii `[4.514]` - a single value, full size on the first frame. Renders instantly.
- Limitation (observed, not a check failure): only *added* marks interpolate (size 0 -> 64, measured through a temporary shape probe: `[0, 17.25, 30.56, ..., 64]`; animation elapsed time runs `0 -> 1` over 350 ms). *Matched* marks keep a constant size because `ZAxis` has no `dataKey` (every symbol is size 64) and their `cx/cy` move sub-pixel only (965.7585 -> 965.3059). *Removed* marks disappear immediately - Recharts excludes them at every frame. So a filter that only removes points (e.g. Vše -> Hlavní posloupnost) shows no visible morph.
- PNGs: `hr-settled-390.png`, `hr-settled-1440.png`.

## 2. Install ready card 3D reveal - BUG (reduced-motion branch)

Route: `/install` with `matchMedia("(display-mode: standalone)")` mocked to `matches: true` (standalone branch, `Panel reveal`).

- Motion: 35 animated frames. First sampled transform `matrix3d(1,0,0,0, 0,0.978148,0.207912,0, 0,-0.207912,0.978148,0, 0,24,0,1)` = rotateX 12 deg, translateY 24 px; last sample `none`. Settles correctly.
- Layout: the reveal wrapper's box is constant across all 46-48 samples (`358x186`, `offsetTop 0`, `offsetHeight 186`); only the transform moves the visual rect. The parent's document top drifts 744 -> 726 px while the page settles (fonts/content above), identical with and without motion - not caused by the reveal.
- Reduced motion: **BUG.** With `prefers-reduced-motion: reduce`, the transform still animates through 8 distinct matrix3d values, e.g. `rotateX 12deg/y 24px -> 9.3deg/18.66 -> 5.1deg/10.2 -> ... -> none` over ~150 ms (opacity also fades 0 -> 1, which is fine). The reduced branch only shortens the duration (`transition={reduceMotion ? { duration: 0.15, ... } : ...}`) - `initial={{ y: 24, rotateX: 12 }}` is still applied, and `MotionConfig reducedMotion="user"` does not suppress it here. This contradicts the impl report ("y/rotateX pinned to 0 ... no perspective-dependent motion") and the reduced-motion contract. Compare the tour below, which pins y/rotateX to 0 in its reduced variant and passes.
- PNGs: `install-ready-390.png`, `install-ready-390-reduced.png`.

## 3. Onboarding tour final step 3D reveal - OK

Route: `/prehled`, tour auto-opens on a fresh profile, "Další" x3, then the 4th click enters the final step (5 steps, no auth needed).

- Motion: 33 animated frames. First `matrix3d(1,0,0,0, 0,0.979605,0.200935,0, 0,-0.200935,0.979605,0, 0,23.18,0,1)` = rotateX ~11.6 deg, y 23.2 px; last sample `none`.
- Layout: perspective-parent width 358 and wrapper `offsetTop 0` constant; height changed once (581 -> 527) because the PWA/Shortcuts panels finish mounting, not because of the reveal.
- Reduced motion: all sampled transforms are `none`; only opacity fades (0.187 -> 1). No transform.
- PNG: `tour-final-390.png`.

## 4. Overflow scan after the visual2 fixes - OK

Routes `/learn /studies /lab /tasks /systems` at 320/390/1440 (`document.documentElement.scrollWidth - innerWidth`):

| route | 320 | 390 | 1440 | docH 320/390/1440 |
|---|---|---|---|---|
| learn | 0 | 0 | 0 | 2414 / 2165 / 1347 |
| studies | 0 | 0 | 0 | 10040 / 8744 / 4158 |
| lab | 0 | 0 | 0 | 5933 / 5440 / 3002 |
| tasks | 0 | 0 | 0 | 2963 / 2625 / 1679 |
| systems | 0 | 0 | 0 | 6088 / 5625 / 3781 |

All 15 combinations: `docOverflow = 0`, `bodyOverflow = 0`. Remaining in-element offenders are non-document: intentionally scrolling tab strips (`nm-tab` inside horizontal scrollers), `number-flow-react` internals, `ap-truncate` ellipsis. `systems@320` measured 36 px of document overflow in the visual2 before-log and is now 0.
PNGs (390, full page): `overflow-learn-390.png`, `overflow-studies-390.png`, `overflow-lab-390.png`, `overflow-tasks-390.png`, `overflow-systems-390.png`.

## 5. Console errors - OK

Zero console errors and zero page errors across all four specs (HR, install, tour, overflow); each spec asserts `errors == []`. The only failing assertion in the run is the reduced-motion transform in check 2.

## Verdict

- HR diagram morph: OK (added marks morph; matched/removed marks limited - see check 1)
- Install ready reveal: BUG - reduced-motion branch still animates rotateX/translateY
- Tour final reveal: OK
- Overflow scan: OK (0/15 overflowing)
- Console errors: OK (none)
