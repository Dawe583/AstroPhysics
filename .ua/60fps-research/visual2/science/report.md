# Visual polish - science pages (subagent report)

Worktree: `.worktrees/pwa-ipad` @ `302490b` (read-only). All work done in a scratch copy
(`/private/var/.../opencode/vis-science`, `nice -n19`, `--workers=1`), browser launched with
`--single-process --no-zygote --no-sandbox --disable-gpu` on port 5312.
Deliverable patch: `patch.diff` (2 files, 1 line each). Raw probe logs: `probe-before.log`, `probe-final.log`.
Probe source (for reproduction): `probe.spec.ts`. Screenshots: `screenshots/`.

## Method

Playwright probe of `/`, `/systems`, `/gw`, `/learn?tab=atlas` and all 6 `/viz` tabs at
320/360/390/768/1024/1440 px. For every element: `scrollWidth - clientWidth`, right/left spill vs viewport,
clipped text (`overflow hidden|clip` without ellipsis), and KaTeX width vs parent. Intentional scroll
containers (`.ap-table-scroll`, `.math-formula--display`) are excluded from findings.
Dark theme at all widths; light theme at 320/390; English locale at 320/390.

## Evidence: document horizontal overflow (`documentElement.scrollWidth - innerWidth`, px)

| route | 320 | 360 | 390 | 768 | 1024 | 1440 |
|---|---|---|---|---|---|---|
| `/` observatory | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 |
| `/systems` | **36 -> 0** | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 |
| `/gw` | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 |
| `/learn?tab=atlas` | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 |
| `/viz` (6 tabs) | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 |

Worst in-content overflow (`scrollWidth - clientWidth` of a non-scroller, px):

| route | 320 | 360 | 390 | other |
|---|---|---|---|---|
| `/systems` | **73 -> 0** | **33 -> 0** | **3 -> 0** | 0 -> 0 |
| all other routes/tabs | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 |

Light theme (320/390, all routes): document overflow 0 after the fix (36 at 320 on `/systems` before,
same as dark). English locale (320/390, all routes): 0.

## Fixes

1. `webapp/src/pages/SystemsPage.tsx` - catalog caption (`„nevydáno" = ...`) contains
   `notes/target-systems/03-proxima-centauri.md` and other unbreakable file names; at 320 it was 319 px wide
   in a 246 px column and pushed the whole document 36 px wide. Added `overflowWrap: "anywhere"`.
2. `webapp/src/components/viz/TessLightCurvePanel.tsx` - method caption contains the unbreakable error
   formula `1,4826×MAD(vnější sady)×√(1/Nvstup+1/Nvýstup)×10⁶` (319 px). Same fix.

No copy changes, no behavior changes, no comments.

## Verified non-issues (not changed)

- Mobile `.ap-charts` is a full-bleed scroll-snap carousel (`margin-inline: -16px` + `overflow-x: auto`).
  Ancestors report `scrollWidth` +16 px, but document overflow is 0 and the strip scrolls by design.
- The learn tab strip scrolls horizontally on purpose (buttons extend past the viewport, document overflow 0).
- Recharts/SVG `<text>` elements report `scrollWidth > clientWidth` (rotated axis label, SVG text metrics);
  they do not overflow the viewport and are a probe false positive.
- No clipped text (hidden/clip without ellipsis), no KaTeX spill, no fixed-size SVG, no chart legend overflow
  found at any probed width.

## Gates

- `npx oxlint src/pages/SystemsPage.tsx src/components/viz/TessLightCurvePanel.tsx` - exit 0, no findings.
- `npx vitest run --maxWorkers=1` on viz+systems-related tests (`src/lib/viz/__tests__/lightcurve.test.ts`,
  `src/lib/studio/__tests__/presets.test.ts`, `src/components/surge/__tests__/LightcurveLab.test.tsx`) -
  3 files, 15 tests passed.
- `npx tsc -p tsconfig.app.json --noEmit` - exit 0.

## Open questions / flags

- `Q-CAPTION-WRAP`: `.obs-caption` has no global `overflow-wrap` in `observatory.css` (not owned here).
  This patch fixes the two observed offenders inline; a CSS rule would future-proof every caption.
- `Q-TOPBAR-TRUNCATE`: at 320 px the topbar brand "AstroPhysics" is ellipsized to ~84 px (`ap-truncate`,
  LayoutPage - outside this agent's ownership). Intentional truncation, not an overflow error.
- `Q-SVG-TEXT-SCALE`: 720-unit-wide chart SVGs (MassRadiusPanel, TessLightCurvePanel) scale labels to
  ~4-5 px at 320 px. No overflow, but a readability concern; fixing it would mean a responsive viewBox.
- `Q-THEME-COVERAGE`: dark probed at all 6 widths, light only at 320/390 (layout is theme-independent).
