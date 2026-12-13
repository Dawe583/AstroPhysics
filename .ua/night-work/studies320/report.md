# /studies @ 320px layout-escape re-check after origin/main merge

- Worktree: `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad` @ HEAD `fef12c9` ("Merge remote-tracking branch 'origin/main' into pwa-ipad"), read-only (no tracked files modified).
- Scratch copy of HEAD: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/studies320` (git archive HEAD -> tar, fresh git init, `node_modules` symlinked from the worktree).
- Browser config in the scratch copy only: `webapp/playwright.config.ts` with `launchOptions.args: ["--single-process","--no-zygote","--no-sandbox","--disable-gpu"]`, port 5321; all runs `nice -n19`, `--workers=1`.

## Method

Scratch spec `webapp/e2e/99-studies320.spec.ts`:

1. Open `/studies` at 320x740, compare `document.documentElement.scrollWidth` vs `clientWidth` (and body), then walk every visible descendant of `document.body` and record `getBoundingClientRect()` with `right > viewport + 0.5` or `left < -0.5`, split into **unclipped** and **inside an ancestor with overflow-x auto/scroll/hidden/clip** (selector, rect, scroller rect, scrollWidth).
2. Repeat the scrollWidth + unclipped-escape check at 320, 360, 390, 768, 1024, 1280, 1440.
3. Run the existing spec filtered for studies: `npx playwright test e2e/06-math-layout-install.spec.ts --workers=1 -g "studies"` (that test is the /studies row of the 19-route x 7-width layout matrix: no page escape, 44px action targets, no nested interactive elements).
4. Full matrix as extra confirmation: `-g "has no page escape"` (19 routes x 7 widths).
5. Screenshot: `studies-320.png` (full page, 320x9442).

Note: the first run had fonts blocked by Vite's fs allow list (node_modules is a symlink outside the scratch root), so the scratch `vite.config.ts` got `server.fs.allow` for the real node_modules path; all measurements quoted below were taken with fonts served.

## What FocusTimer looks like now

Not replaced. Still `webapp/src/components/planner/FocusTimer.tsx` (151 lines), rendered by `StudiesPage.tsx:132` in a `grid grid-cols-1 gap-4 lg:grid-cols-2` and compact in `TodayPanel.tsx:81`.

- Before (`5b3909a^`): snap row `<div className="flex snap-x snap-proximity gap-2 overflow-x-auto overscroll-x-contain pb-1 ...">` wrapping `<div className="mx-auto flex w-max flex-none gap-2">` with three buttons, and a card without `min-w-0`.
- Now (`fef12c9`): the w-max wrapper and the horizontal snap scroller are gone; the row is `<div className="flex flex-wrap justify-center gap-2 pb-1">`, and both FocusTimer roots carry `min-w-0`. `git grep w-max fef12c9 -- webapp/src` returns nothing. Fix commit: `5b3909a` ("fix(ui): min-w-0 for focus timer grid item") plus the later row rework.

## Measurements

### Before/after at 320px (same HEAD /studies page, only FocusTimer.tsx swapped)

| | old FocusTimer (`5b3909a^`) | HEAD (`fef12c9`) |
|---|---|---|
| `div.mx-auto.flex.w-max` | exists, left 41, **right 373.5**, width 332.5, inside `div.flex.snap-x.snap-proximity` (overflow-x auto, clientWidth 238, scrollWidth 333) | **selector does not exist** |
| FocusTimer card | left 16, right 304, width 288 | left 16, right 304, width 288 |
| button row | scroller 41..279 | 41..279, width 238 (wraps instead of scrolling) |
| timer text | 41..279 | 41..279 |
| document scrollWidth / clientWidth | 320 / 320 | 320 / 320 |

The old 395px figure from the previous check was not reproduced exactly (373.5px here; the old number likely came from a different StudiesPage/FocusTimer context or fallback fonts). The element class is identical and it is gone at HEAD either way.

### Escape inventory at 320x740, HEAD

- `documentElement.scrollWidth` 320 = `clientWidth` 320; `body.scrollWidth` 320.
- Unclipped escapes: **none**.
- Inside clipping ancestors (listed separately, not page escapes): 1 element - `path`, right 4919.1, inside `svg` with `overflow-x: hidden` (21px-wide inline sparkline). No page-level effect.

### Responsive matrix, HEAD

- /studies, own measurement: scrollWidth == clientWidth and 0 unclipped escapes at 320, 360, 390, 768, 1024, 1280, 1440.
- 06 spec `/studies` row: **1 passed (11.0s)** - `✓ layout: 16 routes, fallback and instruments responsive matrix › /studies has no page escape and keeps action targets at 44px`.
- 06 spec full matrix (19 routes x 7 widths): **19 passed (2.3m)**.

## Verdict

**FIXED.** No page-level overflow at 320px or at any width in the matrix; no unclipped descendant escapes on /studies; the previously escaping `div.mx-auto.flex.w-max` snap row no longer exists.

Artifacts: `studies-320.png`, `studies320-run.log` (after), `studies320-before.log` (old FocusTimer), `spec06-studies.log`, `spec06-full-matrix.log`.
