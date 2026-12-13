# Reduced-motion browser audit

- Date: 2026-12-13
- Repo checkpoint: `AstroPhysics/.worktrees/pwa-ipad` @ `fef12c9` (pristine copy in scratch)
- Runtime: Playwright Chromium, single-process flags, `--workers=1`, `nice -n19`
- Viewports: 390x844 and 1440x900
- Routes: `/`, `/studies`, `/lab`, `/tasks`, `/settings`, `/install`

## Method

1. `page.emulateMedia({ reducedMotion: "reduce" })` **before** navigation, so the app mounts with the media query already active.
2. After `#main-content` is visible and lazy-chunk skeletons are gone, sample `document.getAnimations().filter(a => a.playState === "running")` every 100 ms for 900 ms, plus a final scan after settle (>= 600 ms). Each entry records animation name, kind, computed duration, iterations, target selector chain, `aria-hidden` ancestry and keyframe property names.
3. Classify: transform-based running animation = violation; opacity-only is acceptable only when duration <= 200 ms; infinite animations are ignored only if `aria-hidden` decoration (still listed).
4. Control: same page with `reducedMotion: "no-preference"`, 1200 ms sampling window, to prove the emulation actually changes behavior.
5. Supplementary probe: MutationObserver on inline `style` changes (transform vs opacity) during the sampling window, because rAF-driven style animations are invisible to `getAnimations()`.
6. Screenshot per route at 390 (`rm-390-*.png` in this directory).

`window.matchMedia("(prefers-reduced-motion: reduce)").matches` was asserted inside the page for every run: **true** for all 12 reduce runs, **false** for all 12 control runs.

## Violations

| route | selector | animation | duration |
| --- | --- | --- | --- |
| — | — | none | — |

No violations. Every reduce run (6 routes x 2 widths) ended with **0 running animations** (`finalScan = 0`). No transform-based entrance, transition or infinite animation was running under reduce.

## Acceptable list (running under reduce)

| route | width | selector | animation | duration | why acceptable |
| --- | --- | --- | --- | --- | --- |
| /install | 390 | `div.hidden.items-center.gap-1 > span.relative.inline-flex > button.atlas-icon-button > span.block` | opacity-only `Animation` | 200 ms | opacity fade, <= 200 ms |

No other animation was observed running under reduce at any route or width.

## Control check (no-preference)

`matchMedia(reduce) = false` on every run, and animations reappear, proving the emulation is effective:

| route | width | observed | evidence |
| --- | --- | --- | --- |
| /studies | 390 | framer-motion `Animation` 320 ms on `button.nm-inset-sm` in `.week-keys` | 168 transform style mutations |
| /studies | 1440 | same 320 ms animation | 118 transform style mutations |
| /settings | 390 | `atlas-arrive` CSSAnimation 280 ms on `.page-transition` | 0 |
| /settings | 1440 | `atlas-arrive` 250 ms + opacity `Animation` 200 ms | 5 transform mutations |
| /install | 390 | `atlas-arrive` 280 ms + opacity `Animation` 200 ms | 9 transform mutations |
| /install | 1440 | `atlas-arrive` 250 ms + opacity `Animation` 200 ms | 8 transform mutations |
| /, /lab, /tasks | both | no animation still running at sample time | 0 mutations |

For `/`, `/lab` and `/tasks` the entrance animations had already finished before sampling began in both modes; the decisive control evidence is `/studies`, `/settings` and `/install`, which animate under no-preference and are fully still under reduce. Framer-motion also logged its own "Reduced Motion enabled" warning in the console during reduce runs.

## Observations / limits

- One non-reproducible transform style mutation was counted at `/install` 390 under reduce during the main run. A targeted 1.5 s re-probe of the same route/mode recorded **zero** transform mutations, and no transform animation was ever running; treated as a one-off style write, not a violation.
- Chromium only (WebKit/Firefox not exercised in this environment).
- `getAnimations()` does not see rAF-driven style animation; the mutation probe covers that gap (reduce: 0 transform mutations on all routes except the single item above; control: up to 168).
- The scratch checkout symlinks `node_modules`, so Vite refused some font files (serving allow list). This affects font rendering only, not animation behavior; screenshots may use fallback fonts.
- No tracked file in the worktree was modified; this audit only wrote `.ua/night-work/rm-audit/`.

## Verdict

**PASS** - prefers-reduced-motion stops all animations across `/`, `/studies`, `/lab`, `/tasks`, `/settings`, `/install` at 390 and 1440. The only animation still running is a 200 ms opacity fade on `/install` 390, within the accepted bound. Control runs confirm the emulation was actually applied.
