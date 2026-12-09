# N32 — Spacing and layout rhythm (static audit only)

- Worktree: `.worktrees/pwa-ipad`, HEAD `64bb245` (verified `git log --oneline -1` at audit
  time). Method: static source audit only, `nice -n19` python/grep counts over `webapp/src`.
  **No browser, no server, no build, no gates, nothing installed, nothing committed.**
  Every rendered/visual claim is marked **UNVERIFIED** — code evidence only.
- Contract: `papers/astrophysics-roadmap.tex:166-167` (N32: "Consistent spacing within
  verified tokens"; inputs "sp tokens; components; page sections; safe area; iPad";
  acceptance "existing 4/8/12/16/24/32/40/48 scale used; no arbitrary one-off drift;
  safe area preserved"; stop rule "stop if redesign outside requested verified change")
  and `papers/astrophysics-design-system.tex:84-90` (scale `--sp-1..12` =
  4/8/12/16/24/32/40/48px; `--space-component=24px`; `--space-section=40px`;
  `--page-max=1400px`; `--dock-h=88px`; safe area via `--sat/--sab/--sal/--sar`;
  "Safe-area padding augments, not removes, content clearance"). The design-system tex
  itself warns (`:86`): "No claim is made that all legacy components already obey this
  scale" — this audit measures that gap, it does not redesign.
- Token definitions verified in `webapp/src/styles/tokens.css:120-129,153-160`.
  Token holes by construction: no `--sp-5` (20px), `--sp-7` (28px), `--sp-9` (36px),
  `--sp-11` (44px) — Tailwind suffixes 5/7/9/11 therefore have **no token to map to**
  (see Q-N32-1). Tailwind numeric suffix = n×4px under the framework default
  `--spacing: 0.25rem` (verified: `webapp/node_modules/tailwindcss/theme.css`).
- Scope counted: `webapp/src` 179 files (97 `.tsx`, 76 `.ts`, 6 `.css`), `*.test.*`
  excluded. This report is the only file written (plus optional `patch.diff`, §6).

## 1. Arbitrary values — the headline is clean, the drift is numeric

### 1a. Tailwind arbitrary spacing classes `p-[`, `m-[`, `gap-[`

| Pattern | Occurrences | Files | Lines |
|---|---|---|---|
| `p-[` / `px-[` / `py-[` | 0 / 0 / 0 | 0 | 0 |
| `pt-/pb-/pl-/pr-[` | 20 | 5 | 5 |
| `m-[` and all `m?- [` | 0 | 0 | 0 |
| `gap-[`, `gap-x/y-[`, `space-[xy]-[` | 0 / 0 / 0 | 0 | 0 |
| inline `style={{ padding\|margin\|gap … }}` props | 16 | 6 | 16 (§1c) |

The 20 arbitrary padding occurrences (`components/ui/NeuModal.tsx:65` ×4,
`components/layout/Shell.tsx:155` ×6, `components/layout/Topbar.tsx:59` ×6,
`components/layout/MenuSheet.tsx:37` ×3, `components/layout/CommandPalette.tsx:239` ×1)
are **19× safe-area `calc()`/`max()` forms wrapping `--sal/--sar/--sab`** (correct
pattern — token replacements for their raw px parts are in `patch.diff`) and **1× raw**:
`pt-[14vh]` at `CommandPalette.tsx:239` (see §2). There is no raw `p-[24px]`-style
arbitrary px spacing anywhere in `webapp/src`.

Arbitrary `[...px]` on *any* utility: 153 occurrences / 36 distinct / 54 files, but
dominated by non-spacing uses — `text-[11px]` ×55, `text-[10px]` ×18 (type),
`min-h-[44px]` ×23 + `min-w-[44px]` ×8 (44px touch-target contract). Spacing-relevant
subset is the 20 above plus `bottom-[calc(12px+var(--sab))]` (`DockBar.tsx:172`),
`left-[calc(1.5rem+var(--sal))]` (`Shell.tsx:67`),
`max-w-[calc(100vw-16px-var(--sal)-var(--sar))]` (`DockBar.tsx:172`),
`w-[calc(92vw-var(--sal)-var(--sar))]` (`CommandPalette.tsx:252`), and
`max-w-[1400px]` ×1 (`Shell.tsx:156`, §3).

### 1b. Numeric Tailwind spacing utilities vs the token scale

All `p/m/gap/space` utilities in `.tsx`: **1,223 occurrences, 84 files, 116 distinct
prefix+suffix combos.** By suffix (px = suffix×4):

| Suffix | px | Occurrences | On `--sp` scale? |
|---|---|---|---|
| 2 | 8 | 263 | yes `--sp-2` |
| 3 | 12 | 241 | yes `--sp-3` |
| 4 | 16 | 176 | yes `--sp-4` |
| 1 | 4 | 138 | yes `--sp-1` |
| 6 | 24 | 101 | yes `--sp-6` |
| 8 | 32 | 17 | yes `--sp-8` |
| 10 | 40 | 5 | yes `--sp-10` |
| 12 | 48 | 3 | yes `--sp-12` |
| 0 | 0 | 6 | (zero, fine) |
| **subtotal on-scale** | | **950 (77.7%)** | |
| 1.5 | 6 | 72 | **no token** |
| 5 | 20 | 65 | **no token** |
| 2.5 | 10 | 34 | **no token** |
| 0.5 | 2 | 30 | **no token** |
| 7 | 28 | 7 | **no token** |
| 3.5 | 14 | 5 | **no token** |
| 24 | 96 | 2 | **no token** |
| 16 / 14 | 64 / 56 | 1 / 1 | **no token** |
| **subtotal off-scale numeric** | | **217 (17.7%)** | |
| `auto` | — | 36 | n/a (centering) |
| arbitrary `[...]` | — | 20 | §1a |

By prefix: `gap-` 363, `p-` 176, `mt-` 158, `px-` 138, `py-` 136, `mb-` 103,
`space-y-` 54, `ml-` 28, `pt-` 17, `pl-` 14, `mx-` 10, `pr-` 10, `pb-` 9, `m-` 4, `my-` 1,
`gap-x-/gap-y-` 1+1. The drift is therefore not arbitrary values but **standard
Tailwind steps the design-system scale does not contain** — above all `1.5` (6px, ×72),
`5` (20px, ×65), `2.5` (10px, ×34), `0.5` (2px, ×30). Panel-relevant worst offenders:
`p-5/px-5/py-5` on cards (63 p/gap/space occurrences of suffix 5), `p-7` ×6
(`NeuModal.tsx:80`, `StatCard.tsx:42`, `UnitsQuickBar.tsx:18`, `OverviewPage.tsx:88,95`,
`NeuButton.tsx:33`), `py-3.5` ×5 (`CommandPalette.tsx:254`, `OverviewPage.tsx:88,95`, …),
`pb-24` ×2 (`LadderPage.tsx:120`, `LearnPage.tsx:439` — see §4).

### 1c. Inline styles and CSS-file spacing

Real React `style={{…}}` spacing props: 16 in 6 files. Token-clean: `paddingTop:
"var(--sat)"` (`Topbar.tsx:56`, the only `--sat` use in the app). Clean-mappable raw
px: `padding: 16` (`MassRadiusPanel.tsx:71`), `marginTop: 8` (`MassRadiusPanel.tsx:109`,
`TessLightCurvePanel.tsx:42` marginLeft), `marginTop: 12` (`ObservatoryPage.tsx:101`),
`gap: "4px 16px"` + `margin: "0 0 8px"` (`TessLightCurvePanel.tsx:77`),
`margin: "16px 0 8px"` (`TessLightCurvePanel.tsx:116`), zeros (`MassRadiusPanel.tsx:73`,
`TessLightCurvePanel.tsx:81,87,93`). **Off-scale: `padding: 20` ×4** —
`SystemsPage.tsx:82`, `SystemsPage.tsx:134`, `GwEventsPage.tsx:104`,
`TessLightCurvePanel.tsx:74` (all compensating the same padding-less class, §4).

Excluded false positives, verified by reading context: framer-motion
`viewport margin: "-60px"` ×2 (`RoadmapPage.tsx:127,134`) is not CSS spacing; the
10 spacing declarations inside the markdown-preview `<style>` string
(`components/research/MarkdownPreview.tsx:8`: `.1rem/.15rem/.2rem/.25rem/.3rem/.35rem/
.4rem/.6rem/1.1rem` margins/paddings) are injected leaf CSS, catalogued here but not
proposed for tokenization (Q-N32-6 covers fractional steps).

CSS files (6): 58 padding/margin/gap declarations — `observatory.css` 34, `index.css` 20,
`neumorphism.css` 3, `tokens.css` 1 (debug overlay). Only **4 declarations use `--sp-*`
vars** (all in `index.css`: `:92` sp-3/sp-4, `:111` sp-6, `:135` sp-4, `:246` sp-8 in a
clamp); `observatory.css` and `neumorphism.css` use **zero** spacing tokens. Raw values
split into clean-mappable px (4/8/12/16/24px — the majority in `observatory.css`) and
off-scale: 20px (`observatory.css:7,62`, `index.css:269`), 6px (`observatory.css:27,60,79,86`,
`neumorphism.css:237` `.nm-tabs{padding:6px}`), 10px (`observatory.css:70,81`), 2px
(`observatory.css:27`, `index.css:159`), rem fractions (`index.css:58` skip-link
`0.6rem 1rem`; `index.css:217,222` table cells `0.9rem 1rem`; `neumorphism.css:231`
tooltip `0.45rem 0.7rem`). `patch.diff` converts only the clean-mappable CSS px.

Token usage reality check (outside their definitions in `tokens.css`): `--sp-*` vars —
TSX ×1 (`MenuSheet.tsx:37` `var(--sp-6)`), CSS ×5 refs in 4 declarations (above);
`--space-component` ×0, `--space-section` ×0, `--page-max` ×0, `--dock-h` ×1
(`index.css:111`). The semantic rhythm tokens are defined but currently decorative (§3, §4).

## 2. Safe-area coverage (`--sat/--sab/--sal/--sar`)

Token uses outside `tokens.css`: `--sat` ×1, `--sab` ×4, `--sal` ×12, `--sar` ×11.
Direct `env(safe-area-inset-*)` outside `tokens.css`: **0** — token discipline holds.
No device/rendered verification was run (static only); severity below is code-path
exposure, visual outcome **UNVERIFIED**.

| Surface | sat/top | sab/bottom | sal | sar | Evidence |
|---|---|---|---|---|---|
| Topbar (sticky) | ✓ `paddingTop: var(--sat)` | — (in flow) | ✓ | ✓ | `Topbar.tsx:56,59` — only `--sat` use in app; row L/R at 3 breakpoints |
| Shell `main` | n/a (sticky topbar above it) | ✓ dock reserve + sab | ✓ | ✓ | `Shell.tsx:155`; `index.css:111` `calc(var(--dock-h)+var(--sp-6)+var(--sab))`, lg `:113` |
| Desktop rail | ✗ `max-h-[calc(100dvh-2rem)]` no sat/sab | ✗ (centered) | ✓ | — | `Shell.tsx:67` `left-[calc(1.5rem+var(--sal))]` |
| DockBar | — | ✓ `bottom-[calc(12px+var(--sab))]` | ✓ | ✓ | `DockBar.tsx:172` (also `max-w-[calc(100vw-16px-var(--sal)-var(--sar))]`) |
| MenuSheet panel | — (bottom sheet) | ✓ `pb-[calc(var(--sp-6)+var(--sab))]` | ✓ | ✓ | `MenuSheet.tsx:37`; scrim `:26` full-bleed by design |
| **NeuModal backdrop** | **✗ `pt-3`/`sm:pt-6`** | **✗ `pb-3`/`sm:pb-6`** | ✓ `max(12px,var(--sal))` | ✓ | `NeuModal.tsx:65` — mobile is `items-end` bottom sheet with only 12px bottom gap |
| CommandPalette | **✗ `pt-[14vh]` raw** | — | ✓ panel `w-[calc(92vw-var(--sal)-var(--sar))]` | ✓ | `CommandPalette.tsx:239,252` |
| Toaster (sonner) | **✗ none set** | — | — | — | `App.tsx:71-72` `position="top-center"`; grep: 0 `safe-area` strings in `webapp/node_modules/sonner` (3 js/css files scanned) — runtime behaviour UNVERIFIED |
| Skip-link | ✗ `top:1rem` on focus | — | ✗ `left:1rem` | — | `index.css:56,62` (revealed-only, low exposure) |
| ErrorBoundary fallback | ✗ none | ✗ | ✗ | ✗ | `ErrorBoundary.tsx:17` renders outside Shell (error path only, low) |
| Starfield canvas | full-bleed by design ✓ | | | | `neumorphism.css:225` `position:fixed; inset:0` decorative |

Gaps worth a decision (flagged, not decided): **NeuModal** bottom/top (mobile
bottom-sheet panel can sit within the home-indicator inset — Q-N32-3);
**CommandPalette** top offset is viewport-relative only (14vh usually clears `--sat`
in portrait; landscape phones are the exposed case — Q-N32-4); **sonner top-center**
has no safe-area offset configured in app code (Q-N32-5). Everything else augments
correctly per design-system `:90` ("augments, not removes").

## 3. `--page-max` adherence

`--page-max: 1400px` (`tokens.css:153`) has **0 usages**. The shell hard-codes the same
value: `max-w-[1400px]` (`Shell.tsx:156`) — identical today, silent drift if the token
is ever edited. Effective content widths then fork per page:

- **1400px (shell cap, no narrower wrapper):** Overview, Projects, Resources, Studies,
  Tasks, Viz, Roadmap (`flex flex-col gap-8`, `RoadmapPage.tsx:84`), Lab.
- **1024px `max-w-5xl`:** InstallPage (`:75` `space-y-8`), LearnPage (`:439`, also
  `obs-page … space-y-6 pb-24`).
- **768px `max-w-3xl`:** LadderPage (`:120` `space-y-6 pb-24`), SettingsPage (`:7`
  `space-y-8`).
- **576px `max-w-xl`:** ErrorBoundary only (`:17`).

Whether the narrower caps are intentional reading measures or drift is a product call
(Q-N32-2); statically, `--page-max` currently governs nothing. Wiring `Shell.tsx:156`
to `max-w-[var(--page-max)]` is value-identical and is in the sketch (§5) but excluded
from `patch.diff` pending Q-N32-2.

## 4. Rhythm inconsistencies between sibling panels/pages

1. **`NeuCard` has no default padding, and its `padding` prop is used 0 times.**
   `NeuCard.tsx:38-39` applies padding only when the prop is passed; grep finds no
   `padding=` call site in 91 JSX openings. Each call site invents its own — measured
   className padding on NeuCards: `p-6` ×48, `p-5` ×20, `px-5` ×9, `p-4` ×7, `py-4` ×5,
   `p-8` ×5, `py-5` ×4, `p-7` ×1, `p-3.5` ×1, `p-10` ×1, `p-3` ×1 (static-string regex;
   one template-literal case verified manually: `p-4` at `TasksPage.tsx:324`). The
   dominant `p-6` = 24px = `--sp-6` = `--space-component` ✓; `p-5` (20px, ~33 NeuCard
   occurrences) sits between `--sp-4`/`--sp-6` with no token. No-padding NeuCards:
   `ObservatoryPage.tsx:187,193,203` (`obs-panel`, see next) and
   `ResourcesPage.tsx:227` (raised-lg; only NeuCard's internal 6px `p-1.5` frame ring,
   `NeuCard.tsx:43`).
2. **`.obs-panel` defines no padding at all** (`observatory.css:45,84`: border/radius/
   background only), and its siblings compensate three different ways: nothing
   (content flush to border) at `ObservatoryPage.tsx:187,193,203`; inline
   `style={{padding:20}}` at `SystemsPage.tsx:82,134`, `GwEventsPage.tsx:104`,
   `TessLightCurvePanel.tsx:74`; while neighbouring obs surfaces define their own —
   `.obs-verdict{padding:20px 24px}` (`observatory.css:7`), `.obs-kpi{padding:16px}`
   (`:38`), `.obs-opinion{padding:12px 16px}` (`:85`). Same class, three paddings
   (0 / 20px-inline / none) — worst offender in this audit. Any fix changes rendered
   layout → Q-N32-7, no patch proposed.
3. **Modal/stat panels use the off-token steps:** `NeuModal.tsx:80` panel `p-5 sm:p-7`;
   `StatCard.tsx:42` `p-6 sm:p-7`; the only `sm:p-7` in `ui/` is StatCard's. Sibling
   `SectionHeader.tsx:28` uses `mb-8 sm:mb-10` = `--sp-8`/`--space-section` values ✓
   (expressed as Tailwind classes, not vars — values match, no change proposed).
4. **Page vertical rhythm has four competing systems:** `.obs-page{gap:24px}`
   (`observatory.css:1`; Observatory/GwEvents/Systems + one Learn section, 5 uses),
   `.page-stack{gap:clamp(var(--sp-8),4vw,48px)}` (`index.css:246`; LabPage only, 1 use,
   `LabPage.tsx:47`), `space-y-8` (Install/Settings), `space-y-6` (Ladder/Learn),
   `gap-8` (Roadmap), and no wrapper at all (Overview/Projects/Resources/Studies/
   Tasks/Viz rely on per-section margins). `--space-section` (40px) governs none of them.
5. **Double bottom reserve on two pages:** `pb-24` (96px) at `LadderPage.tsx:120` and
   `LearnPage.tsx:439` stacks inside the shell's own dock reserve
   `calc(var(--dock-h) + var(--sp-6) + var(--sab))` (`index.css:111`) → ~208px mobile
   bottom whitespace on those pages vs ~112px on siblings (static arithmetic; visual
   severity UNVERIFIED) — Q-N32-8.
6. One-off mobile override: `.today-panel > .nm-raised-lg { padding: 20px }`
   (`index.css:269`, ≤479px) — the only 20px panel padding in CSS proper.

Worst offenders ranked: (1) `.obs-panel` padding hole + `ObservatoryPage.tsx:187,193,203`;
(2) inline `padding:20` ×4 above; (3) `NeuModal.tsx:65` missing `--sab` + `:80` `p-5 sm:p-7`;
(4) rem-fraction cell/tooltip padding `index.css:217,222`, `index.css:58`,
`neumorphism.css:231,237`; (5) `ObsKpi`-adjacent raw px that *could* be tokens today
(`observatory.css` 19 clean lines in `patch.diff`).

## 5. Minimal patch sketch (clean token maps only — no visual change)

In `patch.diff` (validated with `git apply --check`, **not applied**): raw px →
`var(--sp-*)` where the px value exactly equals a token step — `observatory.css` 19
lines / 20 declarations (24→sp-6 `:1`, 8→sp-2 `:14,17,42,56,63,80`, 12→sp-3 `:18,33,55,64,71,85`,
16→sp-4 `:38,46,61,65,85`, 4→sp-1 `:43`, 8px 0→sp-2 `:59`), `index.css` 5 (`:143,144,155,
158,172`), `DockBar.tsx:172` (12px→sp-3, 16px→sp-4 inside calc), `NeuModal.tsx:65`
(12px→sp-3, 24px→sp-6 inside max()). All values identical before/after.

Sketch only, **not** in `patch.diff`, because each needs a Q decision first:
`Shell.tsx:156` `max-w-[1400px]` → `max-w-[var(--page-max)]` (Q-N32-2);
inline clean px → string vars, e.g. `MassRadiusPanel.tsx:71` `padding:16` →
`padding:"var(--sp-4)"`, `:109` `marginTop:8` → `"var(--sp-2)"`,
`TessLightCurvePanel.tsx:42,77,116`, `ObservatoryPage.tsx:101` `marginTop:12` →
`"var(--sp-3)"` (mechanical, safe whenever someone touches those files);
`NeuModal.tsx:65` `pb-3` → `pb-[calc(12px+var(--sab))]`-style (Q-N32-3, visual change
on notched devices); `CommandPalette.tsx:239` `pt-[14vh]` →
`pt-[calc(14vh+var(--sat))]` (Q-N32-4).
**Explicitly not sketched** (would redesign): any 20px/28px/6px/10px/14px value,
fractional Tailwind steps, `.obs-panel` padding, `pb-24` reserves, page max-widths,
MarkdownPreview leaf CSS.

## 6. Questions (never decided here)

- **Q-N32-1** Token-scale holes: add `--sp-5:20px` (and `--sp-7:28px`?) to bless the
  ×65 suffix-5 / ×4 inline-20 / CSS-20px usages, or migrate 20px → 16/24px? Same
  question for fractional steps (`1.5/2.5/0.5` = 141 occurrences: bless sub-steps or
  migrate to integers?) — either way it is a design-system decision with churn; this
  audit only counts it (roadmap acceptance says "existing 4/8/12/16/24/32/40/48 scale
  used", which today excludes 20px — but declaring 217 occurrences "drift to remove"
  without the owner choosing a target would be a redesign).
- **Q-N32-2** `--page-max`: wire `Shell.tsx:156` to the token (180 lines of §3 sketch),
  delete the dead token, or keep the hard-coded 1400px? And are the per-page
  `max-w-5xl/3xl` caps intentional reading measures?
- **Q-N32-3** NeuModal safe area: add `--sat/--sab` to the backdrop padding (`:65`)?
  Accepts a visual shift on notched devices (panel no longer flush to screen edge).
- **Q-N32-4** CommandPalette: `pt-[calc(14vh+var(--sat))]` (`:239`)? Landscape-phone
  impact is UNVERIFIED statically.
- **Q-N32-5** Sonner toaster (`App.tsx:71`): set a safe-area offset (sonner CSS-var/
  position options) or accept top-center under the notch? Needs a rendered check
  (N33 territory) before deciding.
- **Q-N32-6** Fractional/rem leaf CSS (MarkdownPreview string, table-cell `0.9rem`,
  tooltip `0.45rem`): leave as leaf-level exceptions, or fold into Q-N32-1?
- **Q-N32-7** `.obs-panel` padding: define padding in the class (which step — and the
  Observatory full-bleed chart panels at `:187-203` may be intentional), keep per-page
  inline `padding:20`, or give ObservatoryPage its own padded inner wrapper?
- **Q-N32-8** `pb-24` on Ladder/Learn (`:120/:439`) over the shell dock reserve:
  intentional extra air, or remove one layer?

## 7. Verification / limits

Counts are reproducible `nice -n19` python regex passes over `webapp/src` at HEAD
`64bb245` (methods: class-token regex for §1b, `\[` arbitrary scan for §1a, declaration
regex per CSS file for §1c, `var(--…)` grep for §2/§3). Known method limits: Tailwind
classes built dynamically (template literals/concatenation) are undercounted by the
regex (one verified manually, `TasksPage.tsx:324`); CSS-in-JS strings other than
MarkdownPreview were not separately scanned. `patch.diff` was validated read-only with
`git apply --check` (exit 0 reported in the handoff); it was **not applied**, and no
build/render check of it was run — if the primary writer applies it, the narrow check
is `npm run build` + visual pass per repo gates. All rendered-severity statements
(home-indicator overlap, 14vh clearance, double-reserve whiteness) are **UNVERIFIED**
without a device/browser — that is N33's rendered-check territory, per roadmap deps
N33←N32.
