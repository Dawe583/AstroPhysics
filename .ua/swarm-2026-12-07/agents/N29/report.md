# N29 — Keyboard and ARIA contracts inventory (APG pattern mapping, static)

- Node: N29 per `papers/astrophysics-roadmap.tex:157-158` — ARIA child: pattern mapping,
  accessible-name fixes, ARIA states, anti-patterns; acceptance: no ARIA overriding native
  semantics, roles match keyboard, status not stolen, inactive state accurate; verifier
  WAI-ARIA APG review. Stop condition: native pattern can replace custom code (several below).
- Design-system contracts applied: `papers/astrophysics-design-system.tex:26` (native/Radix
  first, correct name/role/state/keyboard), `:104` (shared states, correct politeness),
  `:107` (palette = dialog+combobox+listbox; Home/End tested), `:109-110` (tabs, disclosure,
  menus, tooltip), `:111-113` (forms), `:115-116` (sort exposes column/direction).
- Sibling evidence reused, not re-measured: N19 (NeuTabs Arrow/Home/End works; Learn focus
  drops), N20 (palette residual: Home/End fail, `aria-expanded` honesty, typeahead folding),
  N26 (charts `accessibilityLayer` default in Recharts 3; GW row `aria-selected`; HR filter
  state). Where this report touches those surfaces it cites them and adds only the
  contract-level classification.
- Method: static read-only audit at HEAD `64bb245` (branch `pwa-ipad`; sibling-dirty
  `useDashboard.ts` untouched and outside this inventory). Counts below are script-measured
  over `webapp/src` (`nice -n19` python/grep), every finding carries file:line. No browser,
  SR, build, or test run (node rules) — "announces X" claims are spec-level (implicit roles,
  aria-sort/selected semantics), flagged UNVERIFIED where a rendered/SR check is the only proof.
- Severity: **HIGH** = keyboard path missing/dead or required key absent; **MED** = state/name
  wrong or invisible to AT while the control works by mouse/Tab; **LOW** = redundancy, drift
  risk, pattern inconsistency that still works. `patch.diff` intentionally omitted: the three
  pattern decisions Q-N29-1..3 gate most hunks; per-severity sketches are in §9.

## 0. Measured inventory (script counts over `webapp/src`)

| Signal | Count | Detail |
|---|---|---|
| `role="tablist"` / `"tab"` / `"tabpanel"` | 5 / 5 / 23 | NeuTabs component + 4 page-local tablists (§1) |
| `onKeyDown` JSX handlers | 10 attribute sites | 5 tab handlers, palette, NeuInput, NeuCard, MathFormula, Projects role=button; remaining hits are global `keydown` listeners (§8) |
| `aria-expanded` | 4 sites | Topbar, DockBar, Resources, palette combobox — **the complete custom-disclosure set** (§2, §3) |
| `aria-pressed` | 36 occurrences (~33 call sites + NeuButton plumbing `NeuButton.tsx:23,51,80`) | §5 |
| `aria-checked` / `role="switch"` | 1 / 1 component | NeuToggle, 4 consumer instances (§5) |
| native `<input type="range">` / custom `role="slider"` | 14 / 0 | §4 |
| native `<select>` / custom combobox | 20 / 1 | §7 |
| `role="listbox"` / `"option"` | 1 / 1 | palette only (§7) |
| `role="menu*"` / `aria-haspopup` / `role="toolbar"|"radiogroup"|"grid"|"tree"` | **0 / 0 / 0** | no APG menu/toolbar/radio/grid/tree widgets exist (§3, §5) |
| `<details>/<summary>` | 5 / 5 | §2 |
| `<input type="checkbox">` / `type="radio"` | 4 / **0** | all radio-like groups are pressed-buttons (§5) |
| `aria-sort` | 1 site | GW table only (§6) |
| `ArrowDown`/`ArrowUp` handlers | palette only | no menu/listbox arrow handling anywhere else |
| `PageUp`/`PageDown` handlers, word "typeahead" | 0 / 0 | typeahead exists only as palette text-filter + native `<select>` behaviour (§3, §7) |
| `<form>` elements | 0 | all "forms" are divs + buttons; Enter works only via NeuInput `onEnter` (§8) |

Absent patterns (stated so the integrator does not hunt for them): no toolbar, treeview,
grid, calendar, menubar, context menu, or custom radio anywhere in `webapp/src`.

## 1. Tabs — PASS core, 5 instances, 1 shared-panel deviation

APG columns: roles present, keys implemented, `aria-selected` correctness, typeahead (n/a
for tabs), activation model.

| Instance | Roles/wiring | Keys (all: ArrowLeft/Right wrap, Home, End, auto-activate, focus moved) | Defect |
|---|---|---|---|
| `NeuTabs` (`components/ui/NeuTabs.tsx:22-42`) + Learn panels (`pages/LearnPage.tsx:447-464`) | tablist+orientation `:35`, tab `aria-selected`/roving `:41`, panel `id`/`aria-labelledby`/`hidden`/`tabIndex={0}` `:453-460` | `:22-33` | Panel-id convention unenforced by the component API (LOW-1) |
| Viz (`pages/VizPage.tsx:37-48,55-88`) | tab `:60-63`, 6 panels `:73-88` ids match | `:37-48` | none found |
| Lab (`pages/LabPage.tsx:34-45,52-119`) | tab `:58`, 7 panels `:69-119` | `:34-45` | none found |
| Research (`pages/ResearchPage.tsx:98-109,163-207`) | tab `:169-172`, 8 panels `:185-207` | `:98-109` | none found |
| Studio presets (`components/viz/StudioPanel.tsx:21-32,50-59`) | tab `:52`, single panel `:59` | `:21-32` | **all tabs `aria-controls="studio-panel"`** (`:52`); panel `aria-labelledby` swaps to the active tab (`:59`) — inactive tabs point at a panel labelled by another tab (MED-1) |

Correct everywhere: roving tabindex (`selected ? 0 : -1`), `aria-selected` bound to state,
`hidden` inactive panels remain in DOM but unfocusable, automatic activation with focus
follow (`document.getElementById(...).focus()` after `preventDefault`), ArrowUp/Down
correctly absent (horizontal tablists). Panel `tabIndex={0}` matches APG guidance.

- **LOW-1 (component contract):** `NeuTabs` hardcodes `aria-controls={`neu-tabpanel-${id}`}`
  (`NeuTabs.tsx:41`); nothing in the type/id space forces a consumer to render that panel
  id. If `active` matches no tab, every tab gets `tabIndex={-1}` and the tablist has zero
  Tab stops (the N19 HIGH-1 mechanism). The sole consumer now whitelists
  (`LearnPage.tsx:437` `activeTab` fallback) — mitigated at the call site, not in the
  component. Sketch in §9 P-6.
- **LOW-2 (drift):** the same `onTabKey` body is duplicated 5× (NeuTabs + Viz/Lab/Research/
  StudioPanel, line refs above). Identical today; any future key fix must land 5 times.
- **LOW-3 (consistency):** only NeuTabs declares `aria-orientation="horizontal"`
  (`NeuTabs.tsx:35`); the 4 page-local tablists rely on the implicit default — correct,
  but inconsistent and brittle if a list ever wraps vertically.
- **LOW-4 (noise):** NeuTabs count badge sets `aria-label` on a plain `<span>`
  (`NeuTabs.tsx:50`) — no role, so the label is ignored; the number is already text inside
  the tab name. Harmless, remove or leave.
- Typeahead: not an APG tab requirement; absent, correctly.
- Automatic vs manual activation is a Q (Q-N29-5): arrows currently also mount lazy panels
  (Viz `Suspense` `:72-91`, Lab gated renders), which is the expensive choice per keypress.

## 2. Disclosure — native details correct; 1 custom toggle exposes no state

| Widget | Pattern present | Keyboard | State exposure | Verdict |
|---|---|---|---|---|
| `<details>` ×5: Observatory (`pages/ObservatoryPage.tsx:137-138`), OrbitPanel (`components/viz/OrbitPanel.tsx:151-152`), Tess (`components/viz/TessLightCurvePanel.tsx:165-166`), WeeklyReview (`components/planner/WeeklyReview.tsx:57-58`), MassRadius (`components/viz/MassRadiusPanel.tsx:120-121`) | native summary = button semantics, Enter/Space toggles, region implicit | native | native | **PASS** (details/summary is the design-system `:110` preferred replacement and it is already used) |
| Resources add-panel (`pages/ResourcesPage.tsx:228-245`) | `<button aria-expanded aria-controls>` `:231-232` → panel `id="resources-add-panel"` `:245` | native button | correct | PASS (LOW: region not `aria-labelledby` the button; button has no `id`) |
| Tasks shortcuts help (`pages/TasksPage.tsx:300-302`) | plain toggle of `{showHelp && <ShortcutsHelp/>}` | native button | **none** — no `aria-expanded`, no `aria-controls`, no `aria-pressed`; label static `?` | **MED-1** below |
| NotesTools preview (`components/research/NotesTools.tsx:41-42,60-65`) | toggle button `aria-pressed={showPreview}`, label flips | native button | pressed conveys state; no `aria-controls`, region unlabelled | LOW (acceptable toggle pattern; disclosure pattern would be expanded+controls) |
| DockBar opener → Vaul drawer (`components/layout/DockBar.tsx:180-182`, `components/layout/MenuSheet.tsx:22-36`) | `aria-expanded`+`aria-controls="mobile-menu-sheet"` → Drawer.Content `id` `:30`, labelled "Menu" | Vaul owns Escape/trap; focus-return custom `:33-36` | correct | PASS as dialog-drawer (not a menu; see §3) |
| OnboardingTour (`components/surge/OnboardingTour.tsx:11-24`), Learn quiz reveal (`LearnPage.tsx:171-197`) | state-swap panels, not disclosures | buttons native | n/a | focus-drop on unmount is N19/N27 territory, cross-ref only |

**MED-1 — Tasks help toggle is state-blind.** `TasksPage.tsx:300` flips `showHelp` and
renders help at `:302` with no expanded/pressed/controls on the trigger and a static
accessible name (`? Zobrazit klávesové zkratky`). SR users get no state change; the panel
has no id to afterwards reference. One-line-class fix (§9 P-2).

MassRadius `<details open={showAll} onToggle={…setShowAll}>` (`MassRadiusPanel.tsx:120`)
works but carries state that only mirrors the native element — dead state (nothing else
reads `showAll`, grep: only `:35,:120`). LOW simplification: drop the controlled props.

## 3. Menus / popovers / tooltip — no menu pattern exists; one unclassified overflow

- **Roles present/missing:** `role="menu|menuitem|menubar"` 0 hits, `aria-haspopup` 0 hits
  repo-wide. The only two popup surfaces are the Topbar overflow and the Vaul navigation
  drawer (§2, PASS as drawer/dialog).
- **Topbar overflow** (`components/layout/Topbar.tsx:89-123`): trigger has
  `aria-expanded`+`aria-controls` (`:95-96`); container is `role="group"` (`:104`), items
  are plain buttons in Tab order; Escape closes + refocuses trigger (`:44-46`), outside
  pointerdown closes (`:41-43`). **No ArrowUp/Down/Home/End, no typeahead, focus does not
  move into the popup on open** (open is click-driven; keyboard opens with Enter/Space,
  focus stays on trigger, next Tab enters the group — functional for 2 items).
  Classification decides the verdict: as an APG **menu** it fails keyboard/typeahead
  (`design-system.tex:110` requires both); as a **disclosure group** it is acceptable.
  → **Q-N29-1** (never decided here). Note also the "Notifikace" item's `onClick` only
  closes the popup (`:110`) — a dead action, product bug adjacent to, not part of, ARIA.
- **NeuTooltip** (`components/ui/NeuTooltip.tsx:16-38`): `role="tooltip"` (`:31`),
  `aria-describedby` cloned onto child (`:16-20`), opens on hover **and focus** (`:24-25`),
  closes on blur/leave — core APG tooltip PASS. Gaps: no Escape-dismiss (stays while
  focused), no show/hide delay. LOW. It also duplicates the installed-but-unused
  `@radix-ui/react-tooltip` (`webapp/package.json:22`, 0 imports in `webapp/src`) → Q-N29-7.
  In Topbar the tooltip text duplicates the buttons' `aria-label`s (`Topbar.tsx:69-78`),
  so AT may hear the same string as name and description. LOW.
- **Recharts Tooltip** is hover/focus driven by the library; per prompt/N26 the Recharts 3
  `accessibilityLayer` default carries keyboard access to chart data — 0 explicit
  `accessibilityLayer` props in src (grep), i.e. this rests entirely on the library
  default and is UNVERIFIED in this node. Data-table alternatives are N26's contract.

## 4. Sliders — all native (best pattern), value-text gaps

14× `<input type="range">`, 0× custom `role="slider"`. Native semantics give Arrow/Home/End/
PageUp/PageDown for free; no `onKeyDown` slider code is needed or present — correct.

| Slider(s) | Label mechanism | Value announcement | Verdict |
|---|---|---|---|
| OrbitPanel (`components/viz/OrbitPanel.tsx:104,111`) | wrapping `<label>` with visible value span | `aria-valuetext` with units ("kilometrů", "násobek…") | PASS (best in repo; LOW redundancy: value also inside the label text) |
| Blackbody (`components/lab/BlackbodyChart.tsx:22-38`) | wrapping label | `aria-valuetext="… kelvinů"` `:35` | PASS |
| SpectrumExplorer (`components/viz/SpectrumExplorer.tsx:17`) | wrapping label, value in label text (`Teplota: <b>{T} K</b>`) | none — SR gets raw number, unit K only in label text | MED-1 group |
| LightCurveAnalyzer (`components/viz/LightCurveAnalyzer.tsx:20-22`) | wrapping labels with formatted values (`%`, bare, 3dp) | none — **depth announces 0.005…0.08 raw while UI shows %** | MED-1 group |
| CosmologyGraph (`components/viz/CosmologyGraph.tsx:23-24`) | wrapping labels `Ωm: 0.30` | none — dimensionless, acceptable raw | LOW (in MED-1 group) |
| OrbitSimulator (`components/viz/OrbitSimulator.tsx:151-155`) | wrapping labels with value× / 2dp | none | LOW (× and decimals are inferable) |
| DiaryPanel mood/focus (`components/research/DiaryPanel.tsx:54-61`) | wrapping labels `Nálada: {mood}/5` | native 1–5 values; name churns with value | LOW |
| StudioPanel params (`components/viz/StudioPanel.tsx:63-79`) | `aria-label={d.label}` `:77`; formatted value is a sibling `<span>` `:65-68` **not associated** | none — `displayParam` formatting/units lost to AT | MED-1 group |

**MED-1 — slider values lack unit-bearing `aria-valuetext` outside the two PASS cases.**
Root pattern: the visible value is placed inside the wrapping `<label>` text, so the
accessible *name* churns on every step and the announced *value* is the raw number.
Fix pattern already proven in-repo (OrbitPanel/Blackbody): stable label text +
`aria-valuetext` with the same formatted string the UI shows (`displayParam(...)` in
StudioPanel `:67` is directly reusable). Sketch §9 P-3.

No custom slider, no drag-only control: OrbitSimulator canvas is `role="img"` with text
summary (`OrbitSimulator.tsx:159-163`) and its parameters are the native inputs above.

## 5. Toggles / switches / radio-like groups — switch correct, one wrong name, pressed-group cluster

### 5.1 Switch (`NeuToggle`, `components/ui/NeuToggle.tsx:15-41`) — PASS core, 1 consumer defect

`role="switch"` + `aria-checked` + native `<button disabled>` (`:18-25`): Enter/Space
native, state correct. Consumers (4): Settings notifications
(`SettingsModal.tsx:127-132`), Settings theme (`:202`), HighContrast (below). All pass a
label today, but `label` is optional in the API (`:9`) — omitting it yields a switch with
`aria-label={undefined}` = unnamed. LOW API fragility (make `label` required, P-6).

**MED-1 — HighContrastToggle names the switch by its state.**
`label={enabled ? t("Zapnuto") : t("Vypnuto")}` (`components/ui/HighContrastToggle.tsx:57`)
sets both visible text and `aria-label` to the *state*, while the actual setting name
"Vysoký kontrast" sits in an unassociated heading (`:53`). SR hears "Zapnuto, switch,
on/off" — the control's purpose is unrecoverable from the control itself. The pre-mount
branch does it right (`label={t("Vysoký kontrast")}` `:41`). Fix: static label; checked
state already carries on/off.

### 5.2 Single-select groups rendered as `aria-pressed` buttons (15 groups) — works, pattern Q

Every group below exposes state correctly per-button (`aria-pressed` == current value,
one always true) and is fully keyboard operable via Tab+Enter/Space. What they are *not*
is APG radio: no roving tabindex, no arrow keys, one Tab stop per option. Whether this
cluster stays toggle-buttons or becomes `radiogroup` (or native radio inputs — currently
0 in repo) is **Q-N29-2**, affecting: Learn topic/EN-CS/track (`LearnPage.tsx:152,156,244-245,363-365`),
Catalog topic (`CatalogPanel.tsx:41,49` — note: click-again deselects, so toggle semantics
are literally correct there), Library kind/status/filter (`LibraryPanel.tsx:56,74,86`),
Tasks priority/filter/view (`TasksPage.tsx:187,253,273-274`), Studies filter
(`StudiesPage.tsx:121`), Projects status (`ProjectsPage.tsx:108`), Resources kind
(`ResourcesPage.tsx:136`), Research sort (`ResearchPage.tsx:251`), ObsLog result
(`ObsLogPanel.tsx:58`), Studio choices (`StudioPanel.tsx:72`), LanguageSelector
(`LanguageSelector.tsx:31`).

One concrete defect inside the cluster independent of Q-N29-2: **LanguageSelector has no
group semantics** — container is a plain `<div>` (`LanguageSelector.tsx:24`) and the
"Jazyk" label is unassociated text (`:18`). LOW: add `role="group" aria-label` (other
groups in the cluster already do, e.g. `TasksPage.tsx:272`).

### 5.3 True toggles — mostly correct, 3 defects

- Correct: NotesTools preview (§2), note pin (`ResearchPage.tsx:286`, flipping label +
  pressed), habit check-in (`MonthlyGoals.tsx:68`, flipping label + pressed), task-done
  in Tasks/Studies (`TasksPage.tsx:339`, `StudiesPage.tsx:169` — flipping
  `Splnit/Znovu otevřít` label + `aria-pressed={done}`).
- **MED-2 — TodayPanel done-button name/state mismatch.** `aria-label` is statically
  `Splnit úkol …` even when done (`components/planner/TodayPanel.tsx:38`), while
  `aria-pressed={t.done}` flips. The two other task lists flip the label; this one does
  not. (Checkbox-vs-toggle-button for done state itself is Q-N29-4.)
- **MED-3 — HR-diagram filter buttons expose no state at all.**
  `components/viz/HrDiagram.tsx:20-22`: buttons toggle `filter` with only
  `nm-inset font-bold` classes — no `aria-pressed`/`aria-selected` (also N26 §3.4).
  Keyboard works (native buttons), state is visual-only. Minimal fix is one attribute
  (§9 P-2) unless Q-N29-2 converts the cluster.
- **MED-4 — GW table row selection double-encodes state, one layer invalid.**
  `<tr aria-selected>` (`pages/GwEventsPage.tsx:82`) sits in a plain `<table>` — no
  grid/treegrid context, so `aria-selected` on row has no supported semantics and SRs
  ignore it; the real state carrier is the button's `aria-pressed` (`:84`), which models
  single-select as independent toggles. Remove the `<tr>` attribute regardless of Q;
  the button pattern question joins Q-N29-2/Q-N29-4.
- StudyHeatmap week button: status lives only in `title` (`components/widgets/StudyHeatmap.tsx:45`),
  accessible name is number+"běží"/"—" from contents (`:48-63`) — done state (icon+color)
  never reaches the name. MED-LOW, planner-owned (N21), recorded here as toggle-state evidence.
- ThemeToggle: `aria-pressed={dark}` + flipping action label (`components/ui/ThemeToggle.tsx:17-18`)
  is a valid toggle-button, but the same setting is a `switch` in Settings (`SettingsModal.tsx:202`) —
  pattern inconsistency for one setting. LOW → Q-N29-3.
- FocusTimer Start/Pause (`components/planner/FocusTimer.tsx:91-98`): flipping label, no
  pressed — acceptable action-button naming; the per-second clock (`:89`) is plain text
  with no live region, so status is *not* stolen. PASS (positive example).
- Native checkboxes (4) all labelled: bulk-select (`TasksPage.tsx:327-331` aria-label),
  spectrum lines (`SpectrumExplorer.tsx:23`), HR synth (`HrDiagram.tsx:23`), simulator
  trail (`OrbitSimulator.tsx:157`). PASS.

## 6. Sortable headers — one true instance, correct core

GW is the only sortable `<table>` header set (`pages/GwEventsPage.tsx:59-78`):
`scope="col"` + `aria-sort` on `<th>` (`:65-66`), native `<button>` inside (`:68`),
caption states sorting (`:59`). Keyboard: Tab to header button, Enter/Space — correct,
no custom keys needed; typeahead n/a.

- **LOW-1:** unsorted columns carry `aria-sort="none"` (`:66` ternary). Valid value, but
  APG practice puts `aria-sort` only on the currently sorted header; "none" on six
  headers is announcement noise (UNVERIFIED without SR).
- **LOW-2:** the button's static `aria-label="Řadit podle X"` (`:68`) overrides the
  `↑/↓` glyph text (`:70`), so direction is available *only* via the `<th>`'s
  `aria-sort` — sufficient, but fragile if LOW-1 is "fixed" by dropping the attribute
  instead of narrowing it to the active column.
- Non-table sorting is correctly pressed-group (Research, §5.2) or native select
  (Projects `ProjectsPage.tsx:118-120`, labelled). No other sortable headers exist.

## 7. Listbox / combobox — palette only (N20 owns depth), native selects uniform PASS

| Surface | Roles present | Keys implemented | Missing/wrong |
|---|---|---|---|
| CommandPalette (`components/layout/CommandPalette.tsx:256-336`) | input `role=combobox` `:258`, `aria-controls` `:261`, `aria-activedescendant` `:262`, `role=listbox` `:279`, `role=group` `:291`, `role=option` + `aria-selected` `:300-305` | ArrowDown/Up (clamp), Enter (`:204-216`); Escape+Tab-trap global (`:170-195`) | **Home/End absent** (design `:107` requires; known N20 FAIL), no scroll-into-view, `aria-expanded` bound to result count not openness (`:260`), non-option empty div inside listbox (`:331-335`), options are `<button>` elements (`:300`) — full residual in N20 report, cross-ref only |
| 20× native `<select>` | implicit combobox/listbox + native typeahead & arrows | native | none structural: every select is labelled (wrapping `<label>` or `aria-label`) — Tasks (`TasksPage.tsx:198,218,276,280,376`), Projects (`ProjectsPage.tsx:118`), Resources (`ResourcesPage.tsx:259`), Diary (`DiaryPanel.tsx:68,75`), Library (`LibraryPanel.tsx:63,127`), UnitConverter (`UnitConverter.tsx:39,41,49,51`), surge panels, OrbitSimulator (`OrbitSimulator.tsx:140,146`) |

- **Typeahead inventory:** the word appears 0×. Actual typeahead = (a) palette substring
  filter on labels (`CommandPalette.tsx:137-141`, no diacritics folding — N20),
  (b) native `<select>` platform behaviour (free), (c) nothing for menus because no menu
  pattern exists (§3). Page-level search boxes (Catalog `CatalogPanel.tsx:28-34`, Learn
  glossary `LearnPage.tsx:241`, Research `ResearchPage.tsx:241`, Tasks `TasksPage.tsx:266`,
  Constants `ConstantsPanel.tsx:23-29`) are plain textboxes filtering page content — no
  listbox popup, so combobox semantics are correctly *absent*; Catalog is the positive
  example with `role="status"` count (`CatalogPanel.tsx:36`).
- **LOW:** UnitConverter duplicates `aria-label="Z jednotky"/"Na jednotku"` across the
  length and mass groups (`UnitConverter.tsx:39-51`); disambiguation relies on preceding
  `<h4>` headings. Native selects named identically in a controls list are ambiguous.

## 8. Global shortcuts & remaining keyboard handlers (contract edges)

Complete `onKeyDown`/global-listener inventory (17 grep hits in `webapp/src`):

| Handler | Keys | Editable guard | Note |
|---|---|---|---|
| Shell palette open (`components/layout/Shell.tsx:114-123`) | Ctrl/Cmd+K | **none** | fires inside text fields incl. palette itself (re-open resets query, N20); contrast hook below |
| `useKeyboardShortcut` (`hooks/useKeyboardShortcut.ts:24-36`) | generic | `isComposing` + INPUT/TEXTAREA/SELECT/contentEditable `:5-8,30` | correct house pattern |
| Tasks "n" (`pages/TasksPage.tsx:88-93`) | n | hook + own redundant guard | PASS (e2e `13-keyboard.spec.ts:3`) |
| Studies week move (`pages/StudiesPage.tsx:58-65`) | Alt+ArrowRight/Left | hook | PASS; note Alt+Arrows also fall through to tab handlers on tablists — different pages, no clash |
| Learn quiz grade (`pages/LearnPage.tsx:107-117`) | 1-4 when revealed | INPUT/TEXTAREA/contentEditable `:111` — **SELECT missing** | LOW edge: focus on a `<select>` + key "1" grades and preventDefaults; also undiscoverable (grade hints `:189-192` show no digits) |
| Palette/Modal/Topbar window handlers | Escape/Tab | n/a | N20/N27 own depth |
| NeuInput Enter (`components/ui/NeuInput.tsx:34-35`) | Enter iff `onEnter` | n/a | only 3 consumers pass it (Tasks `:180`, MonthlyGoals `:31,58`, AccountSection `:87`); elsewhere Enter in a textbox is a no-op — acceptable, but undocumented in the component contract |
| NeuCard clickable branch (`components/ui/NeuCard.tsx:52-61`) | Enter/Space manual | n/a | renders native `motion.button`, so keys already work; manual handler is redundant, and the branch has **0 consumers** (script: no `<NeuCard onClick>`) — dead contract surface, LOW |
| Projects "new project" tile (`pages/ProjectsPage.tsx:254-272`) | Enter/Space `:264` | n/a | `role="button"` on `motion.div` (`:261`) works but overrides native semantics for no reason; a real `<button>` removes the need for the handler. LOW |
| MathFormula display region (`components/ui/MathFormula.tsx:21-33`) | ArrowLeft/Right scroll | n/a | `tabIndex={0}` unconditional (`:23`) — 7 display sites incl. a single-symbol formula (`LearnPage.tsx:331`), handler early-returns when not scrollable (`:28`), leaving dead Tab stops; ArrowUp/Down/Home/End absent. Markdown twin (`lib/research/markdown.ts:20`) is `tabindex=0` with *no* handler — inconsistent pair. MED-LOW → Q-N29-8 |
| Kanban (`components/planner/TaskKanban.tsx:48-49`) | ←/→ buttons | n/a | keyboard alternative present, no drag-only path. PASS |

**MED-5 — documented shortcuts that do not exist.** `ShortcutsHelp` advertises
`g pak o/s/t/r` navigation and `?` help (`components/planner/ShortcutsHelp.tsx:6,8`), and
the surge list advertises `g then n/l/e/s`, `t`, `Ctrl/Cmd+P`
(`lib/surge/onboarding.ts:23-31`); grep shows zero handlers for `g`-sequences, `?`, or
`t` (only consumers of the hook are Tasks/Studies above). The `?` *button* works
(`TasksPage.tsx:300`); the `?` *key* does not. Help text that lies about keys is a
keyboard-contract defect. Implement-or-remove is a copy/behaviour decision → Q-N29-9.

## 9. Anti-patterns (roadmap: "no ARIA overriding native semantics; status not stolen")

| # | Anti-pattern | Evidence | Sev |
|---|---|---|---|
| A1 | `aria-selected` on `<tr>` outside any grid | `pages/GwEventsPage.tsx:82` | MED (with §5 MED-4) |
| A2 | `role="button"` on div where `<button>` fits | `pages/ProjectsPage.tsx:261` | LOW |
| A3 | `role="option"` on `<button>` elements (palette) | `CommandPalette.tsx:300-305` | LOW, N20-owned |
| A4 | `disabled` + `aria-disabled` both rendered (incl. `aria-disabled="false"`) | `components/ui/NeuButton.tsx:76-77` | LOW redundancy |
| A5 | error node is both `role="alert"` and the `aria-describedby` target — assertive announce on insert + description on focus | `components/ui/NeuInput.tsx:57-58,65` | LOW, N24-owned |
| A6 | `role="group"` label duplicating contents but omitting `sub` text | `components/ui/StatCard.tsx:40` vs `:59` | LOW |
| A7 | bare-number `aria-label` on role-less span | `components/ui/NeuTabs.tsx:50` | LOW (ignored) |
| A8 | status-role containers mounted permanently (Skeleton per-instance `role="status"`, `components/ui/Skeleton.tsx:9`) | announcement behaviour UNVERIFIED without SR | LOW |

No case found of ARIA *removing* a native keyboard behaviour: every role override
(tab on button, combobox on input, switch on button) sits on a natively focusable
element and keeps Enter/Space/click working.

## 10. Patch sketches by severity (apply order; none applied by this node)

Q-gated items are sketches only — the Q must be answered first (§11).

**P-1 (MED, mechanical — do first):** state-exposure one-liners.
```tsx
// HrDiagram.tsx:21 — minimal (until Q-N29-2 decides the cluster pattern)
<button key={v} type="button" aria-pressed={filter === v} onClick={...}>
// HighContrastToggle.tsx:57 — name the setting, not the state
<NeuToggle checked={enabled} onChange={handleChange} label={t("Vysoký kontrast")} />
// TodayPanel.tsx:38 — mirror Tasks/Studies flipping label
aria-label={t.done ? `Znovu otevřít úkol ${t.title}` : `Splnit úkol ${t.title}`}
// GwEventsPage.tsx:66 — aria-sort only on the active column; :82 drop tr aria-selected
aria-sort={sort.key === col.key ? (sort.dir === 1 ? "ascending" : "descending") : undefined}
<tr key={row.id}> // aria-selected removed
// TasksPage.tsx:300 — disclosure state
<NeuButton ... aria-expanded={showHelp} aria-controls="tasks-shortcuts-help">
{showHelp && <div id="tasks-shortcuts-help"><ShortcutsHelp /></div>}
// LanguageSelector.tsx:24 — group labelling like the other 14 groups
<div className="flex gap-1" role="group" aria-label="Jazyk">
```

**P-2 (MED): slider value text.** Copy OrbitPanel/Blackbody pattern per file:
stable label + `aria-valuetext` with the UI-formatted string —
`SpectrumExplorer.tsx:17` (`${T} K`), `LightCurveAnalyzer.tsx:20-22`
(`${(depth*100).toFixed(1)} %` etc.), `StudioPanel.tsx:77`
(`aria-valuetext={displayParam(d, raw[d.key] ?? d.value)}`, reusing `:67`).
Then move the value out of the wrapping label text so the name stops churning.

**P-3 (HIGH, owned by N20 — referenced, not re-sketched):** palette Home/End +
scroll-into-view + `aria-expanded` honesty. Handler insertion point is
`CommandPalette.tsx:204-216`; full sketch lives in N20's report.

**P-4 (conditional on Q-N29-1):** if Topbar overflow is ruled a menu, add roving
focus + ArrowUp/Down/Home/End + first-letter typeahead and `role="menu/menuitem"`,
or adopt Radix DropdownMenu; if ruled disclosure, keep structure and only ensure
the trigger's `aria-expanded` stays (already correct) — no keyboard change.

**P-5 (conditional on Q-N29-2):** radiogroup conversion sketch per group —
`role="radiogroup"` on container, buttons become `role="radio" aria-checked`,
roving tabindex, Arrow/Home/End move+select (reuse the 5× tab handler shape from
§1, ideally factored once). Native-input variant: `<input type="radio" name=…>`
gives all of it free (0 radio inputs in repo today). Which variant is Q-N29-2's.

**P-6 (LOW hardening):**
- `NeuTabs`: assert/derive panel ids — accept an optional `panelId` convention or
  warn in dev when `active` ∉ tabs (zero-tab-stop guard, §1 LOW-1); extract the
  shared tab-key handler (§1 LOW-2) to one hook used by all 5 tablists.
- `NeuToggle`: make `label` required (`NeuToggle.tsx:9`).
- `NeuButton`: drop `aria-disabled` when `disabled` is set (`NeuButton.tsx:77`).
- `ProjectsPage.tsx:261`: `motion.div role=button` → `motion.button`, delete `:264`.
- `MathFormula.tsx:23`: render `tabIndex` only when the region can scroll
  (needs layout measurement — Q-N29-8), or drop the handler and let native
  focus-scroll work like `markdown.ts:20`; pick one behaviour for both.
- `MassRadiusPanel.tsx:120`: uncontrolled `<details>` (delete mirror state).
- Delete or use the dead `NeuCard` onClick branch (`NeuCard.tsx:52-61`, 0 consumers)
  and the unused `@radix-ui/react-tooltip` dependency if Q-N29-7 keeps NeuTooltip —
  dependency removal is a coordinator call, noted only.

## 11. Open questions (flagged, never decided by this node)

- **Q-N29-1** Topbar overflow pattern: APG menu (arrows/Home/End/typeahead/roving
  focus, `aria-haspopup`) vs disclosure group (current, acceptable)? Also owns the
  dead "Notifikace" action (`Topbar.tsx:110`). Blocks P-4.
- **Q-N29-2** Single-select pressed-button cluster (~15 groups, §5.2): keep toggle
  buttons, convert to `radiogroup`+roving tabindex, or native radio inputs? Includes
  GW row-select (`GwEventsPage.tsx:84`) and Catalog's deselectable topic (true toggle).
  Blocks P-5 and the final form of P-1's HR fix.
- **Q-N29-3** Theme setting pattern consistency: pressed button (`ThemeToggle.tsx:18`)
  vs switch (`SettingsModal.tsx:202`) — one pattern for one setting?
- **Q-N29-4** Task-done controls: checkbox semantics (native, state=name) vs pressed
  toggle with flipping verb label (current Tasks/Studies) — TodayPanel fix in P-1
  assumes flipping-label wins; checkbox answer changes it.
- **Q-N29-5** Tab activation model: automatic (current, mounts lazy panels per arrow)
  vs manual (arrows move focus only, Enter/Space activates) — perf/behaviour tradeoff
  on Viz/Lab; APG allows both.
- **Q-N29-6** StudioPanel single shared tabpanel vs per-tab panels (§1 MED-1):
  restructure to per-preset panels or document the single-panel variant as accepted?
- **Q-N29-7** Tooltip: keep custom `NeuTooltip` or adopt installed Radix Tooltip?
  Affects Escape-dismiss and delay behaviour.
- **Q-N29-8** Scrollable formula region (`MathFormula.tsx:21-33`): tab stop only when
  overflowing (needs rendered measurement) or always/never? Also ArrowUp/Down?
- **Q-N29-9** Phantom shortcuts (`ShortcutsHelp.tsx:6,8`, `onboarding.ts:23-31`):
  implement `g`-sequences/`?`/`t` handlers for real, or delete the rows from help
  (copy decision, adjacent Q-COPY)?

## 12. Verdict

| Widget class | Verdict |
|---|---|
| Tabs | **PASS** core (known-good), 1 shared-panel MED (Studio), duplication LOW |
| Disclosure | **PASS** native ×5 + Resources + DockBar; Tasks help MED (state-blind) |
| Menus/popovers | **No menu pattern exists**; Topbar unclassified → Q-N29-1; tooltip PASS-core |
| Sliders | **PASS pattern** (all native); MED value-text/unit gaps in 3 files |
| Toggles/switches | Switch PASS; HighContrast name MED; HR state MED; TodayPanel MED; GW row MED; ~15-group pressed cluster → Q-N29-2 |
| Sortable headers | **PASS** (GW), LOW aria-sort noise |
| Listbox/combobox | Selects **PASS** ×20; palette residual owned by N20 (Home/End HIGH there) |
| Global shortcuts | Hook pattern PASS; Shell guard + phantom-help MED items |

Coverage note for N45: existing e2e asserts tab wiring/Home/End (Learn only),
palette basics (spec 16), sheet trap, and the `n` shortcut guard. Untested contracts
this inventory adds: Studio tabpanel labelling, Topbar overflow keyboard, GW
`aria-sort` values after sort click, slider `aria-valuetext` on the 3 MED files,
HR filter pressed state, HighContrast switch name, Tasks help expanded state.
No unit tests exist for NeuTabs/NeuToggle/HR filters (component tests absent repo-wide
in `webapp/src` outside `lib/__tests__`).
