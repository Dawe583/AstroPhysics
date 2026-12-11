# Study pages visual polish — report

Worktree `.worktrees/pwa-ipad` at HEAD `302490b`. Patch: `patch.diff` (7 files, +14/−14).
Scratch tree: `/private/var/.../opencode/vis-study` (repo archive of HEAD + symlinked node_modules, vite on port 5313, Playwright launched with `--single-process --no-zygote --no-sandbox --disable-gpu`).

Area: `webapp/src/pages/{LearnPage,StudiesPage,LabPage,LadderPage}.tsx` + `webapp/src/components/studies/**` + `webapp/src/components/surge/**`.

## Method

Playwright probe of `/learn`, `/studies`, `/lab`, `/ladder` at 320/360/390/768/1024/1440, dark and light:
every `role=tab` panel (6 on /learn, 7 on /lab) plus the electric-field and PCA modals on /studies at every width
(102 view states per theme). For each state:

- `doc+` = `document.documentElement.scrollWidth − innerWidth` (page-level horizontal scroll).
- `flags` = elements whose box extends past the viewport (`out`) or whose text overflows its own box (`spill`/`clip`),
  after excluding by-design containment: `sr-only`, KaTeX MathML, intentional scrollers (`[data-local-scroll]`,
  `overflow-x:auto` such as `nm-tabs`, `snap-x` heatmaps, `ap-table-scroll`, `.math-formula--display`), SVG text
  nodes and ellipsis truncation.

Every BEFORE row was measured at HEAD `302490b`; every AFTER row on the patched tree. Light theme produced
exactly the same numbers as dark in every cell (only the color tokens differ).

## Evidence table

| route | width | dark doc+ | dark flags | light doc+ | light flags |
|---|---|---|---|---|---|
| /learn | 320 | 68 → 0 | 15 → 2 | 68 → 0 | 15 → 2 |
| /learn | 360 | 48 → 0 | 15 → 2 | 48 → 0 | 15 → 2 |
| /learn | 390 | 33 → 0 | 15 → 2 | 33 → 0 | 15 → 2 |
| /learn | 768 | 22 → 0 | 15 → 2 | 22 → 0 | 15 → 2 |
| /learn | 1024 | 0 → 0 | 7 → 0 | 0 → 0 | 7 → 0 |
| /learn | 1440 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| /studies | 320 | 0 → 0 | 18 → 0 | 0 → 0 | 18 → 0 |
| /studies | 360 | 0 → 0 | 6 → 0 | 0 → 0 | 6 → 0 |
| /studies | 390 | 0 → 0 | 2 → 0 | 0 → 0 | 2 → 0 |
| /studies | 768 | 0 → 0 | 4 → 0 | 0 → 0 | 4 → 0 |
| /studies | 1024 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| /studies | 1440 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| /lab | 320 | 0 → 0 | 15 → 15 | 0 → 0 | 15 → 15 |
| /lab | 360 | 0 → 0 | 3 → 3 | 0 → 0 | 3 → 3 |
| /lab | 390 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| /lab | 768 | 0 → 0 | 31 → 2 | 0 → 0 | 31 → 2 |
| /lab | 1024 | 0 → 0 | 5 → 0 | 0 → 0 | 5 → 0 |
| /lab | 1440 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| /ladder | 320–1440 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |

Remaining flags after the patch:

- `/learn` 320–768, 2 per width: the inline KaTeX neutrino-mass string `< 0.8 eV (KATRIN 2022, 90% CL)` is wider than its cell and is now clipped by the card's ellipsis truncation (`div.tnum.truncate`), i.e. contained, no page overflow. See Q-LEARN-MASSNOTE.
- `/lab` 320/360 (15/3) and 768 (2): `components/lab/**`, outside this area's ownership (see below).

## Fixes

### webapp/src/pages/LearnPage.tsx
`ParticleCell` button: `w-full min-w-0 overflow-hidden`; symbol and mass lines `truncate`; the grid-item wrapper `min-w-0`.
The KaTeX inline mass string (`\text{< 0.8 eV (KATRIN 2022, 90% CL)}`, neutrino) forced the 2-col grid wider than the viewport: 68/48/33 px page-level horizontal scroll at 320/360/390 and a 22 px spill at 768; the tabpanel also spilled 32/40 px at 768/1024. All gone.

### webapp/src/pages/StudiesPage.tsx
Week-card header: `break-words` on `h2` title and topic paragraph inside the existing `min-w-0` flex item.
Long single Czech words (`Elektromagnetismus`, `Pravděpodobnost`) stuck out of the header box by up to 148 px at 320–390 and 164–528 px at 768.

### webapp/src/components/surge/SatellitePanel.tsx
Metric grid `sm:grid-cols-4` → `sm:grid-cols-2 xl:grid-cols-4`.
The panel sits in LabPage's `md:grid-cols-2` content grid, so at 768/1024 its four metric cells were 88 px wide and `92.8 min` / `7.66 km/s` overflowed by 14/21 px. At 1440 the cells stay ≥ 106 px, so 4 columns are safe there.

### webapp/src/components/surge/SnrCalculator.tsx
Input grid `sm:grid-cols-5` → `sm:grid-cols-2 lg:grid-cols-5`; metric grid `sm:grid-cols-3` → `lg:grid-cols-3`.
Same nested-grid cause: at 768 the five inputs were ~66 px and the three metrics 58 px (`280.6` overflowed by 13 px).

### webapp/src/components/surge/EphemerisPanel.tsx
Form grid `sm:grid-cols-4` → `sm:grid-cols-2 lg:grid-cols-4` (native `type=date` input was ~65 px wide at 768).

### webapp/src/components/surge/NightPlannerPanel.tsx
Form grid `sm:grid-cols-4` → `sm:grid-cols-2 lg:grid-cols-4`; info grid `md:grid-cols-3` → `xl:grid-cols-3`
(the uppercase `ASTRONOMICKÁ NOC (−18°)` label overflowed its 106 px cell at 1024, moon-phase text at 768).

### webapp/src/pages/LadderPage.tsx
`RungShell` header: number badge `shrink-0`, title wrapper `min-w-0`. No measured overflow, but the fixed 36 px badge was the only non-shrinkable item next to long Czech titles at 320.

No copy, behavior, ARIA or token changes. No comments added.

## Remaining findings (outside strict ownership — not changed)

- `/lab` tab **Konstanty**, 320/360: constant row `ħ · Redukovaná Planckova konstanta` + `Kopie` button spills 52 px (`webapp/src/components/lab/ConstantsPanel.tsx`).
- `/lab` tab **Převodník**, 768: unit chip row (`kg g Msun Mearth Mjup → …`) spills 295 px (`webapp/src/components/lab/UnitConverter.tsx`).
- `/lab` tab **Černé těleso**: SVG y-axis label reports a box overflow at all widths; it is SVG text and inside the chart viewBox (false positive, `webapp/src/components/lab/BlackbodyChart.tsx`).

## Q flags

- **Q-COPY** (open): no copy was touched.
- **Q-LEARN-MASSNOTE**: the neutrino mass note is now ellipsized inside the particle card at ≤ 768 (`< 0.8 eV (KATRIN 2…`) instead of widening the page. If the full KATRIN note must stay visible, it needs a copy/layout decision (detail modal already shows it).
- **Q-LAB-CONSTANTS-ROW**, **Q-LAB-UNIT-CHIPS**: the two lab-component spills above need the lab area owner; they are one-line flex-wrap fixes there.

## Gates

- `npx oxlint` on the 7 changed files: exit 0.
- `npx tsc -p tsconfig.app.json --noEmit`: exit 0.
- `npx vitest run --maxWorkers=1` on surge/studies/learn/ladder tests: 10 files, 42/42 passed.

## Screenshots

`shots/dark/` and `shots/light/`: learn-zoo-320, learn-zoo-390, studies-320, studies-768, studies-pca-320, lab-pozorovani-768, lab-pozorovani-1024, ladder-320.

## Repro

```sh
SCRATCH=/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/vis-study
git -C .worktrees/pwa-ipad archive HEAD | tar -x -C "$SCRATCH"
ln -sfn "$PWD/.worktrees/pwa-ipad/webapp/node_modules" "$SCRATCH/webapp/node_modules"
# playwright.config.ts in scratch only: port 5313 + launchOptions args (single-process, no-zygote, no-sandbox, disable-gpu)
cd webapp && npx vite --port 5313 --strictPort
node probe3.mjs dark       # -> probe3-dark-*.json
```
