# Global CSS primitives + shared UI components — visual polish report

- **Worktree:** `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `302490b`
- **Area:** `webapp/src/styles/*.css`, `webapp/src/index.css`, `webapp/src/components/ui/**`
- **Date:** 2026-12-12
- **Constraint kept:** worktree read-only; scratch copy from `git archive HEAD`; only this directory written in-repo.

## Result

- **Document horizontal scroll: 2/204 route × width × theme combinations before → 0/204 after.** The two failures were `/systems` at 320 px in both themes (`scrollWidth` 356 vs `clientWidth` 320).
- **Topbar taller than 90 px: 0/204 before → 0/204 after.**
- Every measured text-overflow delivery that was visible and not clipped by a local scroller or ancestor now fits its box (table below).

## Method

- Scratch tree in `/private/var/folders/.../opencode/vis-global`, node_modules symlinked, `vite build` + `vite preview --port 5311`.
- Probe (`webapp/probe.mjs`, Playwright, Chromium launched with `--single-process --no-zygote --no-sandbox --disable-gpu`): 17 routes (`/`, `/systems`, `/gw`, `/prehled`, `/studies`, `/projects`, `/research`, `/tasks`, `/resources`, `/roadmap`, `/settings`, `/lab`, `/viz`, `/ladder`, `/learn`, `/install`, 404 route) × widths 320/360/390/768/1024/1440 × light/dark (`waitUntil: networkidle` + 350 ms settle).
- Per page it records `documentElement.scrollWidth` vs `clientWidth`, header height, and every `HTMLElement` with `scrollWidth > clientWidth + 1`. Local scrollers (`overflow-x: auto|scroll`), `text-overflow: ellipsis`, elements clipped by an ancestor, `sr-only`/`aria-hidden` and KaTeX MathML are classified separately so only real overflowing content is counted.
- **Before** = HEAD build. **After** = HEAD + `patch.diff` build. Both themes were measured in separate browser launches (single-process browser limitation in this sandbox).
- Screenshots: `after` from the patched build; `before` reconstructed by re-injecting the removed declarations over the patched build (clips are identical, so the images are directly comparable). All under `screenshots/`.

## Document overflow matrix

Cell = `documentElement.scrollWidth` before → after (viewport is always the column width; no cell scrolls unless `⚠`). Light and dark are measured independently.

### light

| Route | 320 | 360 | 390 | 768 | 1024 | 1440 |
|---|---|---|---|---|---|---|
| `/` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/systems` | 356→320 ⚠ | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/gw` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/prehled` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/studies` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/projects` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/research` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/tasks` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/resources` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/roadmap` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/settings` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/lab` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/viz` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/ladder` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/learn` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/install` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/no-such-route` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |

### dark

| Route | 320 | 360 | 390 | 768 | 1024 | 1440 |
|---|---|---|---|---|---|---|
| `/` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/systems` | 356→320 ⚠ | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/gw` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/prehled` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/studies` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/projects` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/research` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/tasks` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/resources` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/roadmap` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/settings` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/lab` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/viz` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/ladder` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/learn` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/install` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |
| `/no-such-route` | 320→320 | 360→360 | 390→390 | 768→768 | 1024→1024 | 1440→1440 |

## Element-level text overflow (before → after)

`+N` = `scrollWidth − clientWidth` of the deepest offending element (visible, not a local scroller, not clipped by an ancestor, not ellipsized).

| Element | Route | Before (max) | After |
|---|---|---|---|
| `p.obs-caption` (method caption with glued provenance badge) | `/systems` | +73 @320, +33 @360, +3 @390 | 0 |
| `main` / `.page-transition` / `.obs-page` (caused by the caption) | `/systems` | +36 / +52 @320 | 0 |
| `div.obs-panel` (TESS light-curve panel) | `/systems` | +53 @320 | 0 |
| `h2.font-semibold` (study card title, e.g. „Elektromagnetismus") | `/studies` | +79 @320 | 0 |
| `p.text-xs` (study card description) | `/studies` | +16 @320 | 0 |
| `p.text-sm.font-medium` (task title) | `/tasks` | +64 @320 | 0 |
| `div.mt-1.flex.flex-wrap` (task metadata pills) | `/tasks` | +76 @360 | 0 |
| `p.text-sm.font-medium.line-through` (done task title) | `/tasks` | +83 @320 | 0 |
| `div.min-w-0.flex-1` (milestone row) | `/prehled` | +83 @320 | 0 |
| `label` „Oblačnost %" (weather widget) | `/prehled` @1024 | +17 | 0 |
| `div.nm-raised-sm.min-w-[180px]` (resource card) | `/research` | +53 | 0 |
| `div.flex.items-start` (badge row in resource card) | `/research` | +69 | 0 |
| `a.inline-flex` „Otevřít" | `/research` | +14 | 0 |
| `span.ap-truncate` (topbar brand) | all | +27 | +27 (ellipsis, intentional) |
| `number-flow-react` (masked digits) | `/prehled`, `/tasks` | +15 | +15 (upstream mask design) |
| KaTeX inline spans | many | +2 | +2 (rounding) |

## Fixes

1. **`webapp/src/index.css`** — base wrapping primitive
   `:where(h1, h2, h3, h4, h5, h6, p, li, dd, dt, figcaption, blockquote, label, td, th, button, a) { overflow-wrap: break-word; }`
   Rationale: long tokens (Czech compounds, code, URLs) must break instead of painting over neighbours. `:where()` keeps specificity at zero so every component/utility rule still wins; `break-word` (not `anywhere`) is chosen deliberately because it does **not** change intrinsic min-content sizing, so flex/grid layouts are not re-flowed.

2. **`webapp/src/index.css`** — `.flex-wrap > .min-w-0.flex-1 { min-width: min-content; }`
   Rationale: in a wrapping flex row the `flex-1` text column of task cards was squeezed to 26 px at 320 px, so every word overflowed. Keeping one word of width (`min-content`) lets the sibling controls wrap onto the next line instead. `anywhere` was rejected: it would shrink min-content to 1ch and allow an even worse squeeze.

3. **`webapp/src/styles/neumorphism.css`** — `.nm-raised* { min-width: 0 }` moved into `@layer base`
   Rationale: the unlayered declaration beat explicit Tailwind `min-width` utilities (research resource cards with `min-w-[180px]` collapsed to 120–130 px and their badges/links overflowed), because unlayered CSS outranks every cascade layer. In `@layer base` it stays a shrink-safety default while explicit utilities win. Verified `/studies` still relies on and gets the default (its cards overflow to 682 px without it).

4. **`webapp/src/styles/observatory.css`** — `.obs-caption { overflow-wrap: anywhere; }`
   Rationale: a provenance badge appended directly after `×10⁶.` formed one unbreakable run that stuck 73 px out of the caption at 320 px and widened the whole page to 356 px. Scoped to captions only.

5. **`webapp/src/components/ui/NeuBadge.tsx`** — pill gets `max-w-full min-w-0`, the dot `shrink-0`, the label `min-w-0 break-words`
   Rationale: badges live in narrow flex rows (research resource card: 96 px label in a 146 px row) and labels come from i18n and can grow. The pill now wraps its label instead of escaping its parent. No visual change at current label widths.

No copy changes, no behavior changes, no comments added.

## Verification (commands and outputs)

Build (scratch, `nice -n19 npm run build`):

```
✓ built in 1.10s
strip font fallbacks: 20 ttf ref odstraneno, 20 ttf souboru smazano
sw precache: 14 souboru, cache astrolab-2ff049cc38
```

Full probe (`PROBE_THEMES=light|dark node probe.mjs` against the patched preview build):

```
light: HSCROLL []  TOPBAR_TALL []
dark:  HSCROLL []  TOPBAR_TALL []
```

(204 measurements: 17 routes × 6 widths × 2 themes. Before: `HSCROLL [["light",320,"/systems",356,320],["dark",320,"/systems",356,320]]`.)

Gates:

```
$ npx oxlint -c .oxlintrc.json src/components/ui/NeuBadge.tsx
oxlint exit=0

$ npx vitest run --maxWorkers=1 src/components/ui/__tests__
Test Files  4 passed (4)
     Tests  17 passed (17)

$ npx tsc -p tsconfig.app.json --noEmit
tsc exit=0

$ git -C .worktrees/pwa-ipad apply --check patch.diff
PATCH APPLIES CLEANLY
```

## Remaining offenders classified as benign (not changed)

- `sr-only` text in `ObservatoryPage` (`ul/li/p` with `white-space: nowrap`, +465 px): clipped by the 1 px ancestor, invisible.
- `.ap-charts` mobile full-bleed (`margin-inline: -16px`): parent boxes report +16 px by design; the visible cards stay inside the viewport, no document scroll.
- `number-flow-react`: host is 11–18 px while the shadow digits are 41 px by design (negative margins + mask); no visual collision.
- Intentional local scrollers: `.ap-table-scroll`, `.math-formula--display`, `.nm-tabs`, chart belts.
- KaTeX inline spans: +2 px rounding.

## Risks / Q flags

- **Q-COPY is open:** no user-visible string was touched.
- `/studies` card heading column is only 69 px wide at 320 px (page layout). It now breaks mid-word instead of overlapping the neighbouring column; the proper fix is widening that column in the page component (outside this slice) — flagged for the studies page owner.
- The task-card title column is now 134 px (was 26 px); the card grows vertically, no horizontal overflow.
- `.nm-tooltip` still uses `white-space: nowrap`; long tooltip content near a viewport edge could exceed the viewport. Not measured, not changed (needs collision handling, not a CSS primitive).
- Removing the unlayered `min-width: 0` means any card that depended on being force-shrunk *despite* an explicit `min-width` utility would now honor the utility. Full matrix shows no document overflow from this.
- Deployment-related questions (Q-VERCEL, Q-PUSH) untouched.

## Screenshots

`screenshots/` (320 px unless noted): `systems-320-{before,after}.png`, `systems-320-dark-{before,after}.png`, `studies-320-{before,after}.png`, `tasks-320-{before,after}.png`, `research-320-{before,after}.png`.
