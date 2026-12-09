# N22 — Dashboard components: static audit of /prehled and /systems surfaces

Read-only static audit. Scope executed: roadmap node N22 (`papers/astrophysics-roadmap.tex:136-137`),
shared-states contract (`papers/astrophysics-design-system.tex:28, 103-104, 116, 119, 124-125, 130-131`),
`webapp/src/pages/OverviewPage.tsx` (291 lines, complete), `webapp/src/pages/SystemsPage.tsx` (159 lines,
complete), and every component they mount in the first level: `StatCard`, `SectionHeader`, `NeuProgress`,
`Skeleton`, `EmptyState`, `NeuInput`, `NeuButton`, `ThemeToggle`, `OverviewCharts`, `TodayPanel`,
`FocusTimer`, `DashboardSurgeWidgets` (weather + APOD), `UnitsQuickBar`, `OnboardingTour`,
`MassRadiusPanel` + `TessLightCurvePanel` (rendered inside /systems; chart-internal semantics are N26's,
integration/status on the page is N22's), `Shell`/`Topbar`/`LayoutPage`, `App.tsx` fallbacks and
`ErrorBoundary`, the zustand slices that feed the overview (`useDashboard.ts` selectors, persistence,
hydration), `lib/motion.ts`, `lib/surge/observing.ts`, `lib/surge/unitsQuick.ts`,
`lib/surge/onboarding.ts`, and the governing CSS (`index.css`, `styles/neumorphism.css`,
`styles/observatory.css`, `main.tsx` MotionConfig). No browser, no server, no build, no test run
(authorization: static only). Two measured executions under `nice -n19` are pasted in §2; everything
else is `file:line` evidence. `patch.diff` next to this report is an uncompiled, untested sketch
(it passes `nice -n19 git apply --check`, exit 0) — do not apply without the Q decisions in §9.

## 1. Contract (verbatim binders)

- N22 (`papers/astrophysics-roadmap.tex:137`): role `dashboard child`; goal "Clear scientific status and
  data freshness"; inputs "Dashboard; StatCard; sync; offline; charts; empty/error states"; acceptance
  "**no false success; last sync accurate; unknown not zero; contrast**"; verifiers "Vitest; e2e; render
  checks"; stop rule "**stop if sync state cannot be trusted**". Dependencies N17, N43, N46.
- Shared states (`papers/astrophysics-design-system.tex:104`): every interactive component defines
  "loading, empty, error, success/verified, contested, stale/offline … where relevant. State is conveyed
  by text and semantics, not only color or motion. … Status messages have correct politeness; … toasts
  never replace persistent error recovery."
- Offline honesty (`:28`): "stale, loading, unknown, empty, blocked, error and verified are distinct.
  Never render unknown as zero or cached as live verified."
- Charts (`:119`): title, description, axis labels, units, legend, source, "empty/error/loading and a
  faithful data-table alternative"; NaN/infinity never silently plotted as zero; reduced motion disables
  chart animation.
- Responsive/iPad (`:125`): "no horizontal page overflow … Long Czech labels … wrap rather than truncate
  qualifiers. Offline state is visible."

## 2. Measured evidence (the only executions)

### 2.1 Weather widget: empty/garbage input scores 96/100 "Výborné"

Exact JS semantics of `DashboardSurgeWidgets.tsx:12` (`Number(x) || 0`, seeing `|| 3`), recomputed with
the published weights from `lib/surge/observing.ts:26-33`:

```
all empty      -> 96 (Neplatne? no: all finite, in range)
all garbage abc-> 96
only cloud set 20, rest empty -> 83
Number(seeing empty)=0 -> ||3 => seeingScore 60
```

So clearing every field (or typing text) renders heading "Skóre noci: 96 / 100 — Výborné"
(`DashboardSurgeWidgets.tsx:16`). The invalid-range guard in `observing.ts:25` never fires for empty
input because empty has already become a valid 0. Conversely a genuinely out-of-range value
(cloud 101) returns `score: 0, grade: "Neplatné vstupy"` (`observing.ts:25`) — displayed in the same
heading as a real worst-weather 0.

### 2.2 Systems artifact shape (`webapp/src/data/target-systems.json`, python count)

```
rows 6   ids: TRAPPIST-1 b, L 98-59 b, Proxima Cen b, GJ 887 b, GJ 887 c, HD 219134 b
P/Pe/T0/T0e/Rp/Mp/dep/dur/d/Teff nulls: Pe 3, T0e 3, dep 3, dur 3; all other fields 0 nulls
asymmetric error row: Proxima Cen b T0e = [0.3, -0.2]
dep null rows: Proxima Cen b, GJ 887 b, GJ 887 c
```

The file is a bare JSON array — no snapshot date, version, row count or checksum field exists for the
UI to show (§5, M5).

### 2.3 Seed counts behind fresh-install StatCards (`useDashboard.ts` `seed*` arrays)

`seedWeeks 12, seedProjects 5 (statuses: 1 active, 4 planned), seedNotes 3, seedTasks 6 (done:false×4
counted in file lines 272-281: 2 done), seedRoadmap 3 (1 done)`. A brand-new user therefore sees
"Aktivní projekty 1 z 5", "Splněné úkoly 2/6", "Výzkumné poznámky 3" (`OverviewPage.tsx:106-137`) with
no "ukázková data" marker anywhere (§5, M3).

## 3. Status-honesty matrix (loading / empty / error / offline / stale)

| surface | loading | empty | error | offline | stale |
|---|---|---|---|---|---|
| /prehled route chunk | PASS `App.tsx:32` PageFallback `role="status"` | — | PASS-ish global `ErrorBoundary.tsx:18-23` role=alert + retry/reload | ABSENT | ABSENT |
| StatCards | n/a (sync local store) | FAIL `0/0` tasks `OverviewPage.tsx:124`; hard-coded `/12` `:108` | ABSENT (see M3/M4) | ABSENT | ABSENT — no timestamp exists in store |
| TodayPanel tasks | n/a | PASS text `TodayPanel.tsx:33` | overdue distinct `:27-31,40` | ABSENT | date computed once `:15-18` |
| Weather (§2.1) | n/a | FAIL empty→96 | PARTIAL grade text `observing.ts:25`, score 0 shown | ABSENT | ABSENT |
| OverviewCharts | PARTIAL generic Skeleton `OverviewPage.tsx:156` | FAIL blank pie + "0 projektů" `:63-68`, charts `:50-61` | ABSENT | ABSENT | ABSENT |
| Week grid + progress | n/a | FAIL `weeks=[]` → 0 % bar + `0/12` card (`useDashboard.ts:465` guard returns 0) | cycle state unclear (H2) | ABSENT | ABSENT |
| Milestones | n/a | PASS text `OverviewPage.tsx:220-224` | ABSENT | ABSENT | `period` static text only `:236` |
| /systems table/KPI | n/a (bundled JSON) | FAIL latent: empty rows → `-Infinity` KPI (§5, L1) | FAIL latent: one null in `.toFixed` fields kills whole page via ErrorBoundary | ABSENT (not applicable to bundled data, but no offline note either) | FAIL: no snapshot date in artifact or UI (`SystemsPage.tsx:153-156` filenames only) |
| /systems lazy panels | FAIL semantics: `aria-label` on plain div, no role (`SystemsPage.tsx:130,149`) | n/a | ErrorBoundary only | ABSENT | panel-internal provenance good (SHA on Tess `TessLightCurvePanel.tsx:48,189`, mass-radius `MassRadiusPanel.tsx:74,141`) |

Global absences, verified by grep over `webapp/src`: no `online`/`offline` event listener anywhere
(one-shot `navigator.onLine` read exists only inside the unused `PwaCheckPanel`,
`lib/surge/onboarding.ts:78-79`, which is not mounted on any route); no `lastSync`/saved-at field in
the store (`persistNow` writes no timestamp, `useDashboard.ts:1004-1031`); `PwaCheckPanel` and
`ShortcutsHelpSurge` are defined in `OnboardingTour.tsx:28-49` and mounted nowhere.

Persistence honesty (feeds the overview; store is in N22 scope as the dashboard's data source):

- Write failure: toast only ("Změny se nepodařilo uložit", `useDashboard.ts:1025-1028`), same toast id
  dedupes retries, and after 5 exhausted retries (`:1048`) the failure becomes silent while the
  dashboard keeps showing the unsaved state as normal. Contradicts DS `:104` "toasts never replace
  persistent error recovery".
- Corrupt storage: `readKey` catch → `rotateRawBackup` + `return {}` (`:852-855`), `initStore` then
  falls back to seed state (`:1070-1075` spreads `{}` over `seedState`). The only error signal is a
  toast fired during `initStore()` at `App.tsx:28`, i.e. before the `<Toaster>` (`App.tsx:71`) mounts —
  plausibly lost [rendered check outstanding]. Net effect: error state collapses into fresh-seed state.
- Cross-tab: another tab clearing storage silently resets this tab to seed
  (`useDashboard.ts:1092-1099`); corrupt JSON from another tab is silently ignored (`:1113-1115`).

## 4. Heading hierarchy

/systems is the cleaner page: `h1 Systémy` via `SectionHeader level={1}` (`SystemsPage.tsx:61`,
`SectionHeader.tsx:24`), then flat `h2` sequence Parametry (`:83`) → Tess panel
(`TessLightCurvePanel.tsx:75`) → Poloměry (`SystemsPage.tsx:135`) → Mass–radius
(`MassRadiusPanel.tsx:72`). Legal and sequential. Two defects: the KPI strip has no heading/landmark
at all (`SystemsPage.tsx:67-80`, plain divs), and `h2` bodies are fine but the table caption is
`sr-only` (`:86`) while the visible `h2` duplicates it — acceptable.

/prehled DOM heading map:

```
h1 AstroPhysics Study Lab                       OverviewPage.tsx:79
  [4× StatCard role=group, no heading]           :106-137  (+ StatCard.tsx:40)
h2 Dnešní úkoly (openCount)                      TodayPanel.tsx:26
  [no heading] FocusTimer span                   FocusTimer.tsx:86-89
  [no heading] QuoteApod eyebrow <p>             DashboardSurgeWidgets.tsx:35-36
h2 Skóre noci: {score} / 100 — {grade}  ← dynamic TodayPanel sibling DashboardSurgeWidgets.tsx:16
h2 Přehled pokroku                               OverviewPage.tsx:152-155 (SectionHeader default h2)
  h3 Postup studia / Stav projektů               OverviewCharts.tsx:31,48
h2 Týdenní plán                                  OverviewPage.tsx:163-166
  h3 Týdenní pokrok / Příští milníky / Rychlé akce :169,217,248
h2 Rychlý převodník                              UnitsQuickBar.tsx:20
h2 {tour step title} (conditional)               OnboardingTour.tsx:16
```

Findings: (a) the metrics block between h1 and the first h2 is headingless — screen-reader heading
navigation jumps from the hero straight into "Dnešní úkoly"; (b) inside one "DNES" card
(`OverviewPage.tsx:142-148`) the three sub-blocks use three different patterns (h2 / span / eyebrow-p);
(c) the weather `h2` text changes on every keystroke (score + grade), so heading navigation announces
a moving target and an invalid entry renames the section to "Neplatné vstupy"; (d) `StatCard` wraps
value in `role="group" aria-label="label: value"` (`StatCard.tsx:40`) while the visible label sits
below the value (`:58`) and `sub` (`:59`, e.g. "z 5 projektů") is excluded from the group label — the
group label and its still-exposed children duplicate each other; (e) trend chip puts `aria-label` on a
bare `<span>` with no role (`StatCard.tsx:49`) — the label is ignored and SRs read the raw "▲"
glyph. `EmptyState.tsx:25` hard-codes `h3`, which would skip a level under several current parents —
not used on either audited page (used on Research/Projects/Tasks/… pages only, grep-verified).
Minor: `document.title` is "Přehled · AstroLab" (`Topbar.tsx:10`, `Shell.tsx:131`) while the h1 says
"AstroPhysics Study Lab" (`OverviewPage.tsx:79-81`).

## 5. Findings by severity

### HIGH

**H1 — Unknown weather renders as excellent weather (measured, §2.1).**
`DashboardSurgeWidgets.tsx:12` coerces with `Number(x) || 0` (seeing `|| 3`); empty and garbage
inputs score 96/100 "Výborné". Direct violation of N22 acceptance "unknown not zero" and DS `:28`.
Related: cleared field is indistinguishable from a real 0 % cloud reading; out-of-range input shows
score 0 in the same heading as a genuine worst score (`observing.ts:25` vs `:52-55`).

**H2 — Week toggle buttons expose no name or state.**
`OverviewPage.tsx:177-206`: accessible name is button content only — the week number, plus "v běhu"
text only for in-progress (`:197`). Done state is a check icon + accent color (`:184-191`); `todo` is
color-only (`:200-204`). No `aria-label`, no `aria-pressed`/state text; the full title lives only in
`title` (`:181`). The 3-state cycle (`nextWeekStatus`, `useDashboard.ts:458-459`) is never explained —
hint text (`OverviewPage.tsx:172-174`) says only "přepnutí stavu".

**H3 — No offline/stale/sync status exists on /prehled; persistence failure is toast-only.**
See §3: no listener, no timestamp field, retry exhaustion silent (`useDashboard.ts:1048`), corrupt
storage collapses to seed (`:852-855,1070-1075`). This hits N22's own stop rule ("stop if sync state
cannot be trusted"): there is currently no sync state to trust or display. Flagged as Q-N22-1, not
decided.

**H4 — Dashboard charts carry meaning only in hover tooltips and color.**
`OverviewCharts.tsx:33-45`: AreaChart has XAxis tick labels (T1…Tn) and a Tooltip but **no YAxis** —
the cumulative count is readable only by hovering points (keyboard-inaccessible) or guessing curve
height. Pie (`:51-56`): slices are color + `paddingAngle` separation; values exist only in tooltips;
Legend gives names without numbers. No data-table / sr-only alternative (DS `:119`). Empty data is not
an empty state: `pieData` filters zeros (`OverviewPage.tsx:68`) and an all-planned-zero project list
renders an empty ring with a centred "0 projektů" (`OverviewCharts.tsx:57-60`) — visually identical to
a loading chart. Slice fills are hard-coded hex (`OverviewPage.tsx:64-67`, `#8b5cf6` etc.), not
`--nm-*` tokens, and do not adapt to dark/void skin. (Chart-internal remediation pattern belongs to
N26; the dashboard-surface facts above are N22's.)

**H5 — TodayPanel task toggle is a 20×20 target and drops focus.**
`TodayPanel.tsx:38` renders `h-5 w-5` (20 px) checkboxes inside `ul` (`:35-43`); list source filters
to `!t.done` (`:16`), so activating a toggle unmounts the focused button and focus falls to `<body>`.
`aria-pressed={t.done}` (`:38`) is therefore always `false` in the rendered list. Contrast with the
correct pattern the same file applies to links (`min-h-[44px]`, `:45,52`).

**H6 — Onboarding tour's only link is dead.**
`OnboardingTour.tsx:21` renders `<Link to={s.target}>` only on the last step; last step target is
`/journal` (`lib/surge/onboarding.ts:15`). No `/journal` route exists (`App.tsx:47-66` route table:
systems, gw, prehled, studies, projects, research, tasks, resources, roadmap, settings, lab, viz,
ladder, learn, install). The other step targets (`/night`, `/lines`, `/lightcurve`, `:12-14`) are
equally routeless — latent dead links if the tour is ever extended. Clicking "Vyzkoušet" on the
overview lands on NotFound.

**H7 — "Exportovat"/"Importovat" quick actions perform no action; "Motiv" exposes no state.**
`OverviewPage.tsx:250-265`: both are `<button>`s whose entire behaviour is
`toast.info("… najdeš v Nastavení")` — the accessible name promises the action, the result is a
transient hint with no link (the adjacent "Nástroje" tile at `:274-280` is a real link to /settings).
Theme tile (`:266-273`) says only "Motiv", no current-state or target-state naming — while the correct
pattern already exists in `ThemeToggle.tsx:17-18` (`aria-label` "Přepnout na světlý/tmavý režim" +
`aria-pressed`).

### MEDIUM

**M1 — Heading gaps and churn** (§4): headingless StatCard metrics block and /systems KPI strip;
headingless FocusTimer and Quote blocks; dynamic weather h2; StatCard group-label duplication/sub
exclusion and role-less trend `aria-label` (`StatCard.tsx:40,49`).

**M2 — Loading semantics inconsistent on /systems.**
Route chunk fallback is `role="status"` (`App.tsx:32`), `Skeleton` is `role="status"` with label
(`Skeleton.tsx:9`), overview chart fallback reuses Skeleton (`OverviewPage.tsx:156`), but both
/systems panel fallbacks are plain divs whose `aria-label` ("Načítání světelné křivky" /
"Načítání diagramu", `SystemsPage.tsx:130,149`) is ignored without a role — AT hears nothing, and the
fixed `height: 320` placeholder vs the much taller real Tess panel guarantees layout shift [magnitude
not rendered-measured].

**M3 — Seed, empty and corrupt states are indistinguishable.**
Fresh install shows seed counts as personal data (§2.3); user-deleted-to-empty shows the same "0"
shape; corrupt storage falls back to seed (§3). No component distinguishes "ukázková data".
`initStore` failure toast fires pre-mount (`useDashboard.ts:829-832` via `App.tsx:28`).

**M4 — Hard-coded denominator and 0/0 renderings.**
`OverviewPage.tsx:108` shows `${doneWeeks}/12` regardless of `weeks.length` (12 is the seed count,
`useDashboard.ts:77+`; an imported/replaced empty week list `emptyPersistedState():1172` still renders
"/12", and `selectWeekProgress` returns 0 for empty at `:465` so the progress bar reads 0 % "todo"
rather than "no data"). Tasks card renders "0/0" when empty (`OverviewPage.tsx:54,124`).

**M5 — /systems freshness and provenance are the weakest on the page.**
Artifact has no date/version (§2.2); UI footer names files but no snapshot date, coverage or row
count (`SystemsPage.tsx:153-156`) — while the two panels below it on the same page do show SHA-256
and totals (`TessLightCurvePanel.tsx:48,189`, `MassRadiusPanel.tsx:74,141`). KPI badges say `derived`
in `--nm-green` (`SystemsPage.tsx:76`, `observatory.css:30`), but DS `:96` reserves green for
"verified/success only when verification exists" — derived counts borrow the verified colour, and the
English jargon word is never glossed for the Czech UI (the explanatory caption at
`SystemsPage.tsx:126` is Czech prose around it).

**M6 — Unknown vocabulary splits in one table.**
Missing δ renders the Czech word "nevydáno" with an explicit "nikdy nula" caption (`SystemsPage.tsx:29,126`
— the exemplar pattern). Missing errors render "—" (`:32`), which the caption never defines
(it defines nevydáno, (odhad), m sin i only). Same underlying condition ("not in the local archive"),
two unrelated symbols, one undefined. Asymmetric errors render `+0.3 / -0.2` (`:33`, measured row in
§2.2) with no statement that the pair is +upper/−lower.

**M7 — False affordances and truncated qualifiers.**
Milestone rows end in a chevron `CaretRight` (`OverviewPage.tsx:238-241`) on a non-interactive `div`
(`:227-243`) — reads as navigable, does nothing; stage title is `truncate`d (`:233`) with no `title`
fallback, against DS `:125` "wrap rather than truncate qualifiers". Same `truncate` on task titles
(`TodayPanel.tsx:39`; DOM text remains full for AT, visual suffix loss only).

**M8 — Live-region and field-error gaps in the two calculator widgets.**
Weather result/advice (`DashboardSurgeWidgets.tsx:16,24-25`) has no `role="status"`/`aria-live`;
fields use `NeuInput` without its existing `error`/`hint` props (`NeuInput.tsx:64-65` unused here),
no `inputMode="numeric"`, no min/max/step or range text except inside the seeing label (`:22`).
UnitsQuickBar repeats the pattern (`UnitsQuickBar.tsx:22-23` raw `<input>`, no inputMode; implicit
`<label>` wrapping is correct), and its error result ("Chyba: Zadej číslo.", `unitsQuick.ts:19`)
renders as an ordinary `<li>` indistinguishable from a conversion result (`UnitsQuickBar.tsx:25`) —
no alert semantics. APOD external link (`DashboardSurgeWidgets.tsx:37`) opens a new tab without
saying so in its name ("APOD dneška ↗", `rel="noreferrer"` present); its date is computed in UTC
(`observing.ts:85-88`) from a local `new Date()` (`DashboardSurgeWidgets.tsx:31`), so in the
local/UTC boundary hours "dneška" points at yesterday's archive page; the quote also never rolls
over while the page stays open (`:31` useMemo once).

### LOW

**L1 — Latent /systems empty-artifact breakage.** `Math.max(...[])` = −Infinity flows into the KPI
(`SystemsPage.tsx:46,55` → "-Infinity" text) and bar widths become NaN% (`:141`); `nearest` already
has a "—" fallback (`:54`) but the other tiles do not. `radiusStatus` missing defaults to "measured"
in the KPI label (`:55`) — unknown silently upgraded to transit-measured. All `.toFixed` calls
(`:107-118`) are unguarded; today the measured nulls (§2.2) touch only `Pe/T0e/dep/dur`, and `dur`
is not rendered at all. Any future artifact null would throw into the global ErrorBoundary instead of
degrading per-cell.

**L2 — Responsive squeeze risks (static).** FocusTimer button row has no `flex-wrap`
(`FocusTimer.tsx:90`) inside a `p-8` card (`TodayPanel.tsx:22`) — three 44 px-min buttons plus labels
in ~224 px at 320 px viewport; weather inputs go 5-across at `sm` inside a half-width panel
(`DashboardSurgeWidgets.tsx:17`); Tess `<dl>` uses `max-content 1fr` inline (`TessLightCurvePanel.tsx:77`)
so at 320 px the dt column ("Konečných bodů (použitých)") starves the dd column (dd lacks
`overflow-wrap` in stats rows `:87`, present in product rows `:81`); the wide /systems table scrolls
inside `.ap-table-scroll` (`index.css:149`, header `white-space: nowrap` `:219` — page-level overflow
is prevented, headers preserved per DS `:116`) but the scroll container is not focusable
(no `tabIndex`/`aria-label` on `SystemsPage.tsx:84` wrapper), so keyboard users cannot scroll it
deliberately. Page-level horizontal overflow: no static evidence found — roots carry `min-w-0`
(`OverviewPage.tsx:73`, `Shell.tsx:155-156`, `observatory.css:1`), grids are `minmax(0,1fr)`-safe,
`.ap-charts` mobile snap-scroll (`index.css:142-146`) is contained but its focusable children rely on
browser focus-scroll against `scroll-snap-type: x mandatory`.

**L3 — Reduced motion mostly passes; two gaps.** Passing evidence: `MotionConfig reducedMotion="user"`
(`main.tsx:33`) neutralises transform-based `fadeUp` (`lib/motion.ts:21-28`) and StatCard hover lift
(gated additionally by `useCanHover`, `StatCard.tsx:34-39`); `NeuProgress` explicitly zeroes duration
(`NeuProgress.tsx:31,48-50`); both charts set `isAnimationActive={false}` (`OverviewCharts.tsx:41,53`);
global CSS kills animations/transitions (`neumorphism.css:289-293`, `index.css:196-198`,
`observatory.css:92`), covering `animate-pulse`+shimmer skeletons. Gaps: `NumberFlow` counting in
StatCard (`StatCard.tsx:56`) has no reduced-motion handling in our code — whether the library honours
the media query internally is [nedokázáno] statically (Q-N22-8); week-button CSS `hover:scale`/
`active:scale` (`OverviewPage.tsx:182`) still applies instantly under reduced motion (transition
duration is clamped to 100 ms, transform itself is not removed).

**L4 — Decorative green.** "Aktivní projekty" StatCard uses `tone="green"` (`OverviewPage.tsx:119`,
`StatCard.tsx:21-30`) — a status count dressed in the verified/success colour (DS `:96`); same class
of issue as M5's badge, lower stakes.

## 6. Unknown-vs-zero ledger (both pages)

| datum | unknown renders as | zero renders as | verdict |
|---|---|---|---|
| weather inputs (empty/garbage) | score 96 "Výborné" | real 0 % cloud is valid input | **FAIL H1** |
| weather out-of-range | score 0 "Neplatné vstupy" | real worst weather score ~0-20 | conflated in heading |
| /systems δ (`dep=null`, 3/6 rows) | "nevydáno" | 0.0000 would print "0.0000" | PASS exemplar (`SystemsPage.tsx:29,126`) |
| /systems errors (`Pe/T0e=null`, 3/6) | "—" undefined | ±0 would print | FAIL vocab M6 |
| /systems `radiusStatus` absent | treated as measured (KPI label) | — | FAIL latent L1 |
| tasks total=0 | "0/0" | 0 done of 0 | ambiguous M4 |
| weeks total | hard-coded "/12" | 0/12 when list empty | FAIL M4 |
| projects total=0 | pie empty + "0 projektů" centre | 0 in a status | looks like loading H4 |
| UnitsQuickBar NaN | "Chyba: Zadej číslo." list item | value 0 converts honestly (0 km → 0 AU) | PARTIAL M8 |
| notes/projects/weeks counts from seed | shown as user's own numbers | — | FAIL M3 |

## 7. Links and controls semantics (summary)

Real links are correct: hero CTAs (`OverviewPage.tsx:86-99`, icons `aria-hidden`, ≥52 px targets),
TodayPanel links (`TodayPanel.tsx:45,52`), "Nástroje" (`OverviewPage.tsx:274-280`), skip link and
main-focus management in Shell (`Shell.tsx:136-156`). Broken or misleading: dead tour link (H6),
toast-only Export/Import (H7), chevron milestones (M7), 20 px task toggle (H5), week buttons (H2),
APOD new-tab/date (M8). No `target="_blank"` internal links found on either page; the single external
link has `rel="noreferrer"` (`DashboardSurgeWidgets.tsx:37`).

## 8. Patch sketch by severity

`patch.diff` (same folder) contains unverified hunks for H1, H2, H5, M2, M4-denominator, M1-trend;
everything else is table-only below because it needs a Q decision or a shared-component change.

| sev | file:line | sketch |
|---|---|---|
| H1 | `DashboardSurgeWidgets.tsx:12,16,24-25` | Strict-parse all five fields; any empty/NaN → no score, static h2 "Počasí pro pozorování", result region `role="status"` with "Zadej všech 5 hodnot…"; field errors via existing `NeuInput error` (`NeuInput.tsx:65`), `inputMode="numeric"` |
| H2 | `OverviewPage.tsx:177-206` | `aria-label` per week: "Týden 01, {title}, stav {dokončený/v běhu/nedokončený}"; expose next state in hint text `:172-174` |
| H3 | store + overview | Needs timestamp/persist-status state (Q-N22-1); persistent (non-toast) banner slot on /prehled |
| H4 | `OverviewCharts.tsx:33-62` | Add YAxis with unit label; sr-only data list mirroring area/pie values; EmptyState when `pieData.length===0`; token fills — pattern shared with N26 (Q-N22-4) |
| H5 | `TodayPanel.tsx:38` | 44 px target (`min-h-11 min-w-11`), move focus to next task heading/row after toggle completes (focus management with N27) |
| H6 | `lib/surge/onboarding.ts:11-15` | Retarget steps to existing routes or drop the final Link (Q-N22-9) |
| H7 | `OverviewPage.tsx:250-273` | Make tiles real: Link to /settings sections, or wire actual export/import; theme tile reuses `ThemeToggle` labelling (Q-N22-5) |
| M1 | `StatCard.tsx:40,49`; `OverviewPage.tsx:104`; `SystemsPage.tsx:67` | sr-only h2 for metrics/KPI strips; headings for FocusTimer/Quote blocks; trend chip: sr-only "Trend" text, drop role-less `aria-label`; include `sub` in group label or drop group labelling |
| M2 | `SystemsPage.tsx:130,149` | `role="status"` on fallback divs (or reuse Skeleton with label) |
| M3 | `useDashboard.ts:390,1070-1075` | Seed/empty/corrupt-distinguishing banner state (Q-N22-2) |
| M4 | `OverviewPage.tsx:108,124` | Denominator from `weeks.length`; empty renders "—" + empty copy, not 0/0 |
| M5/M6 | `SystemsPage.tsx:29-35,55,76,126,153-156` | Unify unknown token ("nevydáno" + caption line for errors); gloss asymmetric pair; snapshot date from artifact metadata (Q-N22-7); badge colour/gloss fix |
| M8 | `DashboardSurgeWidgets.tsx:37`; `observing.ts:84-88`; `UnitsQuickBar.tsx:22-25` | APOD `aria-label` "(otevírá nové okno, NASA)"; decide UTC-vs-local labelling (Q-N22-6); units error gets `role="alert"` sibling styling |
| L1-L4 | `SystemsPage.tsx:46-55`; `StatCard.tsx:56`; `OverviewPage.tsx:119,182` | Empty-rows guards before Math.max; NumberFlow reduced-motion verification (Q-N22-8); non-green tone for active count |

## 9. Questions flagged (not decided)

- **Q-N22-1** Sync/freshness on /prehled: add last-saved timestamp + persist-failure banner to the
  store (schema impact → N36/N41), and what copy? N22 stop rule triggers until this is answered.
- **Q-N22-2** Seed data: label as "ukázková data" until first user mutation, or first-run empty state?
- **Q-N22-3** Weather: strict all-fields-required (sketch §8) vs visible placeholder defaults that
  still count as "not entered"?
- **Q-N22-4** Chart alternative format on dashboard: sr-only list vs `<details>` table — align with N26.
- **Q-N22-5** Export/Import tiles: perform the action here, link to Settings, or remove? (Real
  handlers live in Settings/AccountSection — spawner to confirm wiring.)
- **Q-N22-6** APOD date semantics: NASA UTC archive day vs local calendar day, and label wording.
- **Q-N22-7** /systems snapshot date: exporter-side metadata (N12) vs deriving from existing fields —
  UI must not invent a date.
- **Q-N22-8** NumberFlow under `prefers-reduced-motion`: rendered/browser verification needed
  (outside this node's static authorization).
- **Q-N22-9** Tour targets: retarget to existing routes (which?) or remove the final-step Link.

## 10. Verification performed / not performed

Performed: full reads above; `nice -n19 wt list` (worktree `pwa-ipad` at `76668ec`, dirty only by
sibling agent folder `N15/`); measured weather semantics and JSON/seed counts (§2). Not performed per
strict authorization: build, lint, vitest, e2e, browser/rendered checks, server — so every rendered
claim (layout shift M2, Legend wrapping, NumberFlow L3, toast-before-Toaster M3) is explicitly marked
as static inference. No code was changed; only this report and the sketch `patch.diff` were written.
