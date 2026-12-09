# N33 — Mobile and iPad responsive: static audit (iPad Safari PWA primary, phone secondary)

- Worktree `.worktrees/pwa-ipad`, HEAD `64bb245` (moving during sweep; sibling untracked
  `.ua/` dirs N35/N36/N38 untouched). Method: **static source audit only** — no browser
  (shared browser broken in this session per spawner), no server, no build, no gates run,
  nothing installed/committed. Executed evidence: `nice -n19` python/grep counts below and
  `nice -n19 wt list`. Every rendered claim (actual painted sizes, Safari keyboard behaviour,
  scroll affordances) is marked **UNVERIFIED** — code evidence only.
- Contract: `papers/astrophysics-roadmap.tex:169-170` (N33: goal "Production layout on target
  devices"; inputs iPad/mobile/safe-area/dock/tables/modal/offline; acceptance "touch;
  keyboard; no horizontal page overflow; provenance not hidden; reduced clutter"; stop rule
  "stop if shared browser unavailable; use per-file isolated runs" — this node was authorized
  static-only, so no runs were attempted) and `papers/astrophysics-design-system.tex:125`
  (§Responsive and iPad: comfortable touch targets, no hover-only action, reflow, no horizontal
  page overflow, tables/code scroll inside containers, modal/sheet reachable with on-screen
  keyboard, safe-area + dynamic viewport units, orientation/text-zoom preserve meaning, long
  Czech labels wrap rather than truncate qualifiers, offline state visible). Adjacent clauses:
  dialog/sheet keyboard viewport `:107`, iPad input modes `:113`, tables `:116`.
- No `patch.diff` on purpose: HEAD is moving under sibling nodes and the responsive fixes below
  need Q decisions (§11) plus rendered iPad evidence; severity-ranked sketches are in §10.

## 1. Breakpoint inventory

Tailwind v4 defaults, no `@theme` breakpoint overrides (`webapp/src/index.css:3-8` sets radius
only): `sm` 640, `md` 768, `lg` 1024, `xl` 1280. Measured usage (`nice -n19` python count over
`webapp/src`): `sm:` 80 hits/32 files, `md:` 36/25, `lg:` 30/17, `xl:` 4/4, `2xl:` 0.

Custom CSS media (all in `index.css` unless noted; measured `@media` inventory):

| Query | Where | Role |
|---|---|---|
| `@media (min-width: 480px)` / `(max-width: 479px)` | `index.css:264,268` | Studies week grid 3→6 cols; TodayPanel/Settings padding squeeze |
| `@media (max-width: 639px)` | `index.css:150` | Table→card transform (T9 only) |
| `@media (min-width: 640px)` | `index.css:136` | `.ap-grid` 1→2 cols |
| `@media (max-width: 640px)` | `index.css:115,193`; `neumorphism.css:299` | letter-spacing, page-transition duration, card radius |
| `@media (max-width: 767px)` | `index.css:142` | `.ap-charts` horizontal scroll-snap strip |
| `@media (min-width: 1024px)` ×3 | `index.css:112,137,240` | dock clearance, `.ap-grid` 3 cols, TodayPanel 3 cols |
| `@media (min-width: 1280px)` | `index.css:138` | `.ap-grid` 4 cols |
| `@media (hover: hover)` ×8, `(prefers-reduced-motion)` ×6, `(pointer: coarse)` ×2 | `index.css`, `neumorphism.css`, `void.css`, `observatory.css`, `high-contrast.css` | hover/reduced-motion/coarse-pointer gating |

Alignment notes: `max-width:639px` is the exact complement of `sm`, `max-width:767px` the exact
complement of `md` — consistent. The three `max-width:640px` queries overlap `sm` at exactly
640px (cosmetic only: letter-spacing `index.css:116`, transition duration `:194`, radius
`neumorphism.css:300`).

**iPad width mapping (CSS px, the primary target).** Portrait: iPad mini 744, iPad Air 820,
iPad Pro 11″ 834, iPad Pro 12.9″ 1024. Landscape: 1133/1180/1194/1366.

| Width band | Nav | Grids |
|---|---|---|
| <640 (phone, split-view narrow) | bottom dock (`DockBar.tsx:172` `lg:hidden`) | 1 col; `.ap-charts` scroll strip; T9 card mode <640 |
| 640–767 (mini portrait 744) | bottom dock | `sm:` 2-col (`ap-grid`, cards), no `md:` grids |
| 768–1023 (Air/Pro 11″ portrait 820/834) | bottom dock | `md:` 2-col grids engage |
| ≥1024 (12.9″ portrait **and** all landscape iPads) | desktop left rail (`Shell.tsx:67` `lg:flex`, dock hidden), main `lg:pl-[6rem+…]` (`Shell.tsx:155`) | `lg:` 2–3 col |

Consequences: the only portrait iPad that gets the desktop rail is the 12.9″ (1024 exactly);
every other iPad portrait runs the phone dock + `sm/md` grids. That is a defensible primary
layout, but it means the `lg` desktop treatments are effectively landscape-only on iPad —
orientation swap portrait↔landscape crosses the nav breakpoint every rotation (see §7).

## 2. Touch targets (the 44px contract and its real exceptions)

### 2.1 What already enforces ≥44px (do not regress)

A global floor exists and is unconditional (not pointer-gated):

- `index.css:258` `button, .control-target { min-width: 44px; min-height: 44px; }` — every
  `<button>` box is at least 44×44 regardless of utility classes (unlayered author CSS beats
  Tailwind's layered utilities, and `min-height` composes with `height` by max()). Duplicated
  for coarse pointers at `index.css:232-234` (`button, [role="button"], nav a`).
- `neumorphism.css:123` `.nm-btn { min-width: 44px; }` (width only).
- `index.css:251` `select { min-height: 44px; }`, `:252` `input.nm-input, textarea.nm-input,
  input[type="range"] { min-height: 44px; }`, `:253` `label:has(> input[type="checkbox"|"radio"])
  { min 44 }` — the hit area is the whole label row.
- `index.css:166-169`: inputs/selects/textarea `min-height:44px`, and under
  `@media (pointer: coarse)` `font-size:16px !important` on all three — this overrides
  `NeuInput`'s `sm:text-sm` (14px at ≥640, `NeuInput.tsx:61`) and the palette's `text-[15px]`
  (`CommandPalette.tsx:272`) on iPad, i.e. the iOS focus-zoom risk is statically mitigated.
- Component-level: `NeuButton` sm/md/lg `min-h-[2.75rem/3rem/3.5rem]` (`NeuButton.tsx:31-33`);
  `NeuTabs` tab `min-h-[44px]` (`NeuTabs.tsx:43`); dock items `h-12 w-12 min-h/w-[44px]`
  (`DockBar.tsx:152`); sheet tiles `min-h-[88px]` (`MenuSheet.tsx:68`); `obs-link`,
  `obs-sort-btn`, `obs-row-btn`, `details summary` all `min-height:44px`
  (`observatory.css:57,65,76-77`); skip link `index.css:254`.
- E2E already encodes this contract as a rendered audit (inventory only, **not run** here):
  `webapp/e2e/06-math-layout-install.spec.ts:319-341` flags any visible actionable element
  with `width` or `height < 43.5` (text-entry inputs width-exempt; checkboxes measured via
  their `<label>`), across 13 routes × widths [320,360,390,768,1024,1280,1440] (`:250,349-363`).

### 2.2 Discrepancy with N22 H5 (stated plainly)

N22 (§5 H5) calls `TodayPanel.tsx:38` (`h-5 w-5`, 20px) a 20×20 target. Statically, at HEAD
`64bb245` the global floor above forces that button's **box** to 44×44: `min-height/min-width`
win over `height/width:20px`. So the rendered hit area is very likely ≥44px, not 20px — N22's
rendered-size claim is contradicted by the cascade unless something downstream overrides
(unverified without rendering). What remains true and is the real defect: the button has **no
children** (`<button … />`, `TodayPanel.tsx:38`) — no check glyph for the done state — and the
44px-tall box (with `nm-inset-sm` background painting the whole box) makes every task row
44px tall inside a `space-y-1.5` list, so the visual reads as a large empty inset square, not
a checkbox. The focus-drop-on-unmount half of N22 H5 (list filters to `!t.done` at
`TodayPanel.tsx:16`) is unaffected by sizing and stands. Severity here: **S2** (visual
affordance + row rhythm), not S1 sizing. The same floor-rescue pattern applies to
`MonthlyGoals.tsx:40,68` (`h-6 w-6` toggles with a real `Check` icon — visual 24px intent,
44px box) and every `px-2 py-1` / `p-1.5` chip button inventoried in §2.3: nominal height
~23–35px, rendered box ≥44px, icon/text glyphs stay small inside the box **UNVERIFIED**.

### 2.3 Nominal-small `<button>`s (floor-covered; visual size ≠ hit size)

Measured small-candidate interactive lines (37 hits incl. labels; button subset, all `<button>`
so §2.1 applies): `MonthlyGoals.tsx:40,45,46,68,73`; `TaskKanban.tsx:48,49` (←/→ move buttons,
`px-2 py-1 text-[11px]`); `TodayPanel.tsx:38`; `DiaryPanel.tsx:98`, `LibraryPanel.tsx:107`,
`ObsLogPanel.tsx:78` (trash `p-1.5`, icon 13px); `HrDiagram.tsx:21`, `OrbitSimulator.tsx:138`,
`StudioPanel.tsx:106`, `TasksPage.tsx:273,274,386,388` (`px-3/2 py-1.5/1` chips);
`ConstantsPanel.tsx:38` (`px-2 py-1 text-[11px]`); `LibraryPanel.tsx:124`, `NotesTools.tsx:49,54`
(tag chips); `CommandPalette.tsx:310` (`py-2.5` options, nominal ~40px, floor-covered);
`NeuModal.tsx:84` close (`p-2`, icon 17 → nominal ~35px); `ThemeToggle.tsx:21` (`p-2.5`).
Risk that survives the floor: (a) glyphs 11–17px inside a 44px box are hard to aim *visually*
at 320px; (b) adjacent forced-44 boxes in dense rows can overflow their flex row (§8);
(c) `gap-1.5` (6px) chip rows (`CatalogPanel.tsx:40`, `LearnPage.tsx:151,362`) pack 44px boxes
6px apart — above WCAG 2.5.8's 24px AA floor but below the project's own 44px comfort contract
in spirit. No code change proposed except where §10 says so; the pattern to fix is visual
density, owned with N32 spacing.

### 2.4 True <44px targets: anchors (no global floor for `<a>`)

`<a>` gets no min-height from `index.css:258`; only `nav a` under coarse pointers (`:233`) and
`.nm-btn` min-width (`neumorphism.css:123`). Passing anchors (explicit `min-h-[44px]` or tall
cards): `TodayPanel.tsx:45,52`, `DashboardSurgeWidgets.tsx:38`, `InstallPage.tsx:172,182`,
`ResearchPage.tsx:413`, `ResourcesPage.tsx:199`, `CatalogPanel.tsx:81` + `ObservatoryPage.tsx:235`
(via `.obs-link`), `ExternalsPanel.tsx:24,29,34` (p-4 cards, content-tall), dock/rail `NavLink`s.

Failing (static heights): `LibraryPanel.tsx:119` — `text-[11px] flex … hover:underline`, no
padding/min-height, height ≈15px, the DOI/arXiv source link; `ResearchRadarPanel.tsx:78` —
`text-xs pt-2 inline-flex`, height ≈28px, the "Otevřít primární zdroj" primary-source link
(this one is a provenance path: it is the only way from a radar card to its source).
Markdown prose links (`.kh-link`, `MarkdownPreview.tsx:8`) are inline text links — exempt in
spirit (WCAG inline exception) but the repo's own e2e audit (`06-…:321`) has a
`data-inline-link` exemption that is used **nowhere** (grep: 0 hits), so either e2e06 is
currently red on link-heavy routes or was not run against them — **UNVERIFIED** (not run here).
Mode-toggle `<button>` at `AccountSection.tsx:103` is floor-covered (§2.1) but is bare
`text-xs` with no padding: 44px tall invisible box around the text.

### 2.5 Hover-only reveals (DS:125 "no hover-only action")

- `ResearchPage.tsx:288` pin button `opacity-0 … group-hover:opacity-100
  group-focus-within:opacity-100 focus-visible:opacity-100` — keyboard-rescued, touch-blind:
  the button still receives taps at opacity 0, so the function exists but is undiscoverable on
  iPad (no hover). Its sibling row `ResearchPage.tsx:356` (edit/delete) uses the same pattern
  with `group-focus-within` but no `focus-visible:opacity-100` on the container.
- `ResourcesPage.tsx:215` delete button `opacity-0 group-hover:opacity-100` — **no**
  focus-within/focus-visible rescue: keyboard focus lands on an invisible button (the
  `:focus-visible` outline at `index.css:49` is itself painted at opacity 0), touch has no
  hover at all. Worst of the three.
- `TasksPage.tsx:397` delete at `opacity-70 hover:opacity-100` — visible, pass.
- Hover *transforms* elsewhere are properly gated `@media (hover: hover)`
  (`neumorphism.css:45,99,125,154,296`; `index.css:227`) and `useCanHover` (`lib/motion.ts:53`)
  — pass. Chart tooltips are hover-only meaning (N22 H4 / N26 territory, not re-decided here).

## 3. Dock, sheet, safe-area

Tokens: `--sat/--sab/--sal/--sar: env(safe-area-inset-*, 0px)` (`tokens.css:156-159`),
`--dock-h: 88px` (`:160`), `viewport-fit=cover` (`webapp/index.html:6`), PWA-capable metas
(`index.html:26-28`), manifest `"orientation": "any"` (`webapp/public/manifest.webmanifest`).

Passing evidence:

- **Dock** (`DockBar.tsx:172`): `bottom-[calc(12px+var(--sab))]`, `max-w-[calc(100vw-16px-
  var(--sal)-var(--sar))]`, `w-[max-content]`. Static width math: 4 items × 44 (floor) + center
  FAB 60 (`:184`, `-top-2` lifts it 8px above the bar) + 4×`gap-1` (16) + `mx-1` (8) +
  `px-2.5` (20) = **280px minimum row**. Fits 320px viewports (304px available after the 16px
  margins, slack 24px) and every iPad width. Breaks below ~296px effective width (narrow
  Split View, 200% zoom on a 320 device): `max-w` caps the bar but items cannot shrink below
  the 44 floor, so the centered row overflows symmetrically — static inference, **UNVERIFIED**.
- **MenuSheet** (vaul `Drawer`, `MenuSheet.tsx:22`): `max-h-[82dvh]`, `pb-[calc(var(--sp-6)+
  var(--sab))]`, `pl/pr-[…var(--sal/--sar)]` (`:37`); inner nav `min-h-0 overflow-y-auto` (`:55`);
  tiles `min-h-[88px]`, labels wrap (`text-center`, no truncate, `:68,73`); close button
  `size-12` (`:49`). Focus return to the dock opener is wired (`:33-36`).
- **Shell/main**: main padding includes `--sal/--sar` at all breakpoints and
  `lg:pl-[6rem+var(--sal)]` clears the 68px rail at `left-[1.5rem+var(--sal)]` (`Shell.tsx:67,155`);
  bottom clearance `padding-bottom: calc(var(--dock-h) + var(--sp-6) + var(--sab))` below lg and
  `calc(2.5rem + var(--sab))` at ≥1024 (`index.css:111-114`). Dock visual height is ~76px
  (60px FAB + `py-2`), so `--dock-h:88px` leaves ~12px slack — pass.
- **Topbar**: `paddingTop: var(--sat)` (`Topbar.tsx:56`) + row insets `sal/sar` (`:59`).

Gaps:

- **Sheet is full-width uncapped on iPad.** `MenuSheet.tsx:37` `inset-x-0 w-full` with
  `grid-cols-3` tiles: at 834px portrait each tile is ~250px wide and the sheet spans the
  whole screen — contradicts N33's "reduced clutter" acceptance on the primary device.
  Sketch §10 (cap + center, Q-N33-2). Provenance unaffected (nav only).
- **Orientation edge (UNVERIFIED):** sheet content/overlay are `lg:hidden` (`MenuSheet.tsx:26,37`)
  and the dock opener is also `lg:hidden` (`DockBar.tsx:172`). Rotating an iPad to landscape
  ≥1024 with the sheet open hides both the sheet *and* its only close affordance while vaul
  state stays `open` (`Shell.tsx:86-93`) — focus-trap behaviour in a `display:none` subtree is
  a rendered unknown. Same class of risk: `CommandPalette`/`NeuModal` have no lg hiding (pass).
- **NeuModal vertical safe-area:** backdrop `pt-3 pb-3` (`NeuModal.tsx:65`) — horizontal uses
  `max(12px, var(--sal/--sar))` ✓, but top/bottom ignore `--sat/--sab`; on mobile the panel is
  bottom-anchored (`items-end` below `sm`), so its bottom edge sits 12px from the screen edge,
  inside the home-indicator zone on notched iPhones. Panel content scrolls (`overflow-y-auto`,
  `:80`), so reachable, but footer buttons ride the indicator area. **S3.**
- **CommandPalette:** `pt-[14vh]` (`CommandPalette.tsx:239`), no `--sat`; width accounts for
  `sal/sar` (`:252`). Landscape notch phones have `--sat:0` so this is mostly benign. **S3.**
- **Skip link** appears at `top:1rem` (`index.css:56,62`) with no `--sat` offset — under the
  Dynamic Island/status-bar area in standalone PWA. Keyboard-only surface, **S3**.
- **Toaster** has no safe-area offset props (`App.tsx:71-77`, `position="top-center"`) —
  sonner's default top offset may collide with the notch/topbar zone. **S3, UNVERIFIED.**

## 4. Tables: scroll containers (carrying N25 F1/F5 into responsive scope)

Inventory (measured, matches N25 §1 at HEAD): 9 native `<table>`s, 10 `.ap-table-scroll`
wrappers — `SystemsPage.tsx:84`, `GwEventsPage.tsx:57`, `ObservatoryPage.tsx:101`,
`MassRadiusPanel.tsx:71,122`, `OrbitPanel.tsx:153`, `TessLightCurvePanel.tsx:117,167`,
`SpectralLinesPanel.tsx:25`. CSS: `index.css:149` (`overflow-x:auto; -webkit-overflow-scrolling:
touch`), `:202-229` (surface, `th { white-space: nowrap }` at `:219`, cell padding
16px — rows are comfortably tall; sort/row buttons get 44px from `observatory.css:76-77`).

Responsive verdicts:

- **Touch scroll works, discoverability doesn't.** iPad users can swipe tables horizontally;
  nothing signals that more columns exist (no fade, shadow, or hint in `index.css:149,202-229`).
  On iPad portrait (768–834) Systems (10 cols) and GW (11 cols) *always* overflow their
  container — the unscrolled state hides the right columns silently. **S2** (affordance).
- **Keyboard scroll still fails** (N25 F1, restated for N33 acceptance): zero
  `tabIndex={0}`/`role="region"` on any `.ap-table-scroll` (grep-verified; the repo's own
  focusable-region pattern exists at `MathFormula.tsx:21-33` and `markdown.ts:20`). Roadmap
  acceptance "keyboard scroll" fails; touch parity does not rescue keyboard parity. **S1**
  (shared with N25/N29; fix sketch in N25 §5 P0-1, not repeated as a diff here).
- **No sticky header / frozen first column** (N25 F5): `thead` is background-only
  (`index.css:209`). T8's 358 rows lose headers on page scroll; T1/T2 lose the row header on
  horizontal scroll. Whether to cap container height (nested scroll) vs page-scroll sticky is
  **Q-N33-1** (extends N25's Q-TBL-STICKY; needs rendered iPad evidence, browser blocked).
- **Wrong wrapper scope:** `MassRadiusPanel.tsx:71` wraps the *entire panel* (heading, caption,
  chart, legend) in `.ap-table-scroll` — if the chart ever exceeds the container, the whole
  panel scrolls sideways. Today the SVG is `width:100%` (`observatory.css:48`) so it fits;
  the wrapper should scope to the table only (`:122` already does). **S3.**
- **T4 bare table:** `ObservatoryPage.tsx:139` sits in `<details>` with **no** scroll wrapper
  (the only unwrapped table). Content is short numerics in a 3-col table, `width:100%`
  (`observatory.css:58`), so page overflow is unlikely, but it is the one table that does not
  inherit the container contract — and it is `aria-hidden` with an sr-only `<ul>` twin
  (N25 F7; one representation should win, Q-TBL-CARDS-adjacent, §11).
- **T9 card transform** (`index.css:150-163`, <640px): the only table transformed to cards.
  Its provenance-like qualifier — the live redshift in the header — is lost in card mode
  because `data-label="Pozorováno (nm)"` is static while the `<th>` carries `z={zNum}`
  (N25 F2). Any reflow sketch must preserve it: dynamic `data-label` per current `z`, or drop
  cards and keep the scroll container like T1–T8 (**Q-N33-8** = N25 Q-TBL-CARDS).

**Provenance preservation rule for all table reflow proposals:** scroll, never truncate.
Headers carry units (`[ppm]`, `[M⊙]`), provenance badges (`quoted/numeric/derived`, N25 §2 T7),
uncertainty in-cell, and source cells (`.obs-source-cell` is `white-space:nowrap`,
`observatory.css:69` — preserved *because* the container scrolls). Card mode is acceptable
only if every cell keeps its label + value + qualifier (T9's z, T2's CI when added).

## 5. Modal / keyboard viewport handling

Three dialog surfaces exist. No `visualViewport` listener and no `scrollIntoView` call anywhere
in `webapp/src` (grep: 0 hits) — all keyboard handling is CSS-only.

- **NeuModal** (`NeuModal.tsx:65,80`): backdrop `fixed inset-0 flex items-end … sm:items-center`,
  panel `max-h-[88vh] overflow-y-auto`. Two static risks: (1) `88vh` not `dvh` — on iOS Safari
  `vh` tracks the large (chrome-hidden) viewport, so with the on-screen keyboard up the panel
  can extend under it; the panel *does* scroll internally, but a focused field at the panel
  bottom has no scroll-into-view handling — the browser's native focus scroll is the only
  rescue (**UNVERIFIED** on iPad Safari). (2) No `--sab` (see §3). Today the only consumer is
  the particle detail (`LearnPage.tsx:328-349`) which contains **no inputs** — the keyboard
  risk is latent for the first form placed in NeuModal, not live. **S2 latent.**
- **CommandPalette** (`CommandPalette.tsx:161-168,239,252,286`): autofocuses its input on open
  (keyboard opens immediately on iPad), anchored `pt-[14vh]`, list capped `max-h-72` with its
  own scroll. Static math: panel ≈ input 52 + list 288 + padding/gaps ≈ 364px. iPad portrait
  (≥1024h − keyboard ≈330) fits; iPhone landscape (390h): 55 + 364 = 419 > 390 — the list
  bottom is behind the keyboard with no backdrop scroll. Phone-secondary but reachable.
  **S2.** Input font `text-[15px]` is rescued to 16px by the coarse-pointer `!important` rule
  (`index.css:169`, §2.1) — pass.
- **MenuSheet** (vaul): `max-h-[82dvh]` is the only `dvh`-based dialog; contains no inputs —
  pass.
- **Input hints:** `inputMode`/`autoCapitalize`/`autoCorrect`/`enterKeyHint` grep = **0 hits**
  in `webapp/src`. Every numeric field (weather, calculators, lab inputs) summons the full
  iPad keyboard. DS:113 requires appropriate input modes; the fix pattern belongs to the form
  owners (N19/N20/N22 sketches already note it) — recorded here because N33 acceptance includes
  "keyboard". **S2**, owner flagged, not sketched as a diff.
- **Range sliders:** `input[type="range"] { min-height:44px }` (`index.css:252`) gives a 44px
  tall strip; the native thumb remains ~20–28px visual — acceptable, note only.

## 6. Orientation and text zoom

Passing: zoom is never disabled (`index.html:6` has no `maximum-scale`/`user-scalable=no`);
`-webkit-text-size-adjust: 100%` (`index.css:23`) prevents iOS inflation jumps; manifest
orientation `any`; `Starfield` handles resize (`Starfield.tsx:64-85`); `body` uses
`100vh`→`100dvh` fallback (`index.css:32-33`), shell root `min-h-[100dvh]` (`Shell.tsx:143`).

Risks (all static inference, **UNVERIFIED** rendered):

- **Topbar never wraps** (`index.css:172-175`: `flex-nowrap`, `white-space:nowrap`, brand
  truncates with ellipsis). At 200% text zoom the brand "AstroPhysics" ellipsizes
  (`Topbar.tsx:64`) — brand text only, no qualifier loss. But the **page title is
  `hidden … lg:block`** (`Topbar.tsx:67`): on every iPad portrait (the primary form factor)
  the topbar shows no current-page name; meaning survives in the page `h1`, so this is
  orientation inconsistency, not information loss. **S3 → Q-N33-3.**
- **Truncated qualifiers** (DS:125 violation pattern, DOM text intact for AT): milestone stage
  titles `truncate` (`OverviewPage.tsx:233`, no `title` fallback — N22 M7); task titles
  `truncate` (`TodayPanel.tsx:39`); particle names `truncate` (`LearnPage.tsx:271`).
  Sketch: wrap to 2 lines (`line-clamp-2` or plain wrap) — at iPad widths these containers are
  wide, truncation buys nothing there.
- **Dock below ~296px effective width** (§3): split-view thirds and 200%-zoom phones overflow
  the centered dock. **S2 → Q-N33-6.**
- **Mixed-unit text:** ~73 lines of `text-[10px]/[11px]` (grep) plus fixed-px chart/SVG text
  (e.g. `MassRadiusPanel.tsx:89,95,105` fontSize 10–11 inside a scaled `viewBox`) do not grow
  with user font settings the way rem text does; under browser zoom everything scales together
  (safe), under OS text-size settings rem text grows while px labels stay — misalignment, not
  overflow. Chart-internal legibility is N26's; recorded for the zoom matrix gap (§9). **S3.**
- **One-shot JS breakpoint:** `RoadmapPage.tsx:32-35` reads `matchMedia("(min-width: 1024px)")`
  during render with no subscription — rotating across 1024 doesn't re-evaluate the stagger
  gate (animation-only, cosmetic). **S3.**
- Resize across `lg` also swaps nav systems (§1) and the sheet edge case (§3). No
  `orientationchange` listener exists (grep 0) — CSS does all the work, which is correct;
  the only JS consumer is the cosmetic one above.

## 7. Horizontal overflow risk spots

Global guards already present: `html,body,#root { max-width:100%; min-width:0 }`
(`index.css:129`), `img,svg,canvas,video,pre,table { max-width:100% }` (`:131`),
`pre { overflow-x:auto }` (`:132`), `main, main>*, .page-stack, .content-grid, .content-grid>*
{ min-width:0 }` (`:238,248-249`), Tailwind `grid-cols-N` tracks are `minmax(0,1fr)`,
`.ap-grid`/`.content-grid` children `min-width:0` (`:139,249`), math blocks scroll internally
with a focusable region (`index.css:90-98`, `MathFormula.tsx:21-33`), `.kh-tex-block`
`overflow-x:auto` (`MarkdownPreview.tsx:8`). Approved scrollers are enumerated in the e2e audit
(`06-…:284`: `[data-local-scroll], .math-formula--display, .ap-table-scroll, .ap-charts`).

Remaining risk spots (file:line + static math):

1. **FocusTimer button row** — `FocusTimer.tsx:90` `flex justify-center gap-2` (no wrap) with
   three `NeuButton size="sm"` (`px-4`, labels Start/Pozastavit, Reset, Pauza/Fokus): static
   width ≈280–310px. Container: TodayPanel card `p-8` (`TodayPanel.tsx:22`), reduced to 20px
   below 480px (`index.css:269`). Available at 320px viewport: 320 − 32 (main padding) − 40
   (card) = **248px → overflow ~30–60px**, centered so it spills both sides of the card's
   content box. Same squeeze in iPad Split View thirds (~340px → 268px available). **S1 for
   phone/split, S2 for full iPad.** Sketch: `flex-wrap` (buttons already ≥44px tall).
2. **`.obs-columns` `minmax(280px, 1fr)`** (`observatory.css:61`, used `ObservatoryPage.tsx:192`):
   fits 320px viewports by 8px (288 available); breaks below ~312px effective width
   (split view, 250% zoom). **S3.**
3. **Search-field `min-w` floors in flex-wrap rows** — `CatalogPanel.tsx:27` `min-w-[220px]`,
   `LearnPage.tsx:240` + `TasksPage.tsx:176` `min-w-[200px]`: parents wrap (`flex flex-wrap`),
   and 200/220px < 248px available at 320, so they wrap instead of overflowing — pass at 320;
   break only below ~250–280px effective width (zoom/split). **S3.**
4. **Weather inputs** `sm:grid-cols-5` (`DashboardSurgeWidgets.tsx:18`) inside a half-width
   panel at `lg` (`OverviewPage.tsx:144-147`): at 1024px each input ≈58px wide — cramped
   (N22 L2) but no overflow. **S3.**
5. **Fixed-track grids are breakpoint-gated correctly:** `DiaryPanel.tsx:49`
   `md:grid-cols-[160px_1fr_1fr]`, `LightcurveLab.tsx:21` `lg:grid-cols-[1fr_260px]`,
   `StudiesPage.tsx:100` `lg:grid-cols-[auto_1fr_1fr]`, `InstallPage.tsx:77`
   `lg:grid-cols-[minmax(0,1fr)_auto]` — all ≥ the width their fixed track needs. Pass.
6. **Topbar overflow menu** `w-56` (224px) absolute right (`Topbar.tsx:106`) fits 320. Pass.
7. **CommandPalette** `w-[calc(92vw-var(--sal)-var(--sar))]` (`:252`) — pass.
8. **Week grid** `grid-cols-3 sm:grid-cols-6` (`OverviewPage.tsx:175`) overridden for the
   studies page at `index.css:263-266` (`repeat(3, minmax(44px,1fr))` <480, 6 cols ≥480:
   6×44 + gaps = 264+gaps ≤ 480−32−card padding ✓). Pass.
9. **T4 bare table** (§4) — unlikely overflow, contract gap only.
10. No `overflow-x:hidden` on `body` (only `overscroll-behavior-y:none`, `index.css:130`), so
    any future escape *would* produce a visible page scrollbar — the e2e audit (§9) is the
    guard, currently **not run** in this node.

No `w-[…px]` fixed page-width elements were found outside breakpoint-gated grids, the 68px
desktop rail, `max-w-[1400px]` content cap (`Shell.tsx:156`, token `--page-max` `tokens.css:153`
unused as a class), and the contained scrollers above (grep-verified).

## 8. Offline visibility (N33 input)

DS:125 requires "Offline state is visible". Grep over `webapp/src`: **no** `online`/`offline`
event listener exists; the only connectivity read is the one-shot `navigator.onLine` inside
`lib/surge/onboarding.ts:78-79`, whose `PwaCheckPanel` is mounted on no route (N22 §3). The
dock/topbar (always-visible chrome on the primary device) carries no connectivity indicator.
This overlaps N22 H3 / Q-N22-1 and N35 (install/offline UX) — flagged as **Q-N33-7**, not
decided here. Severity **S2** for N33 acceptance ("offline" is a listed input), shared owner.

## 9. Layout-matrix script inventory (not run — inventory only per authorization)

| Harness | Viewports | Routes | What it proves | Gaps for iPad-primary |
|---|---|---|---|---|
| `webapp/scripts/layout-matrix.mjs` | 360,390,768,1024,1280,1440 ×900h (`:4`), light+dark | 12 (`:3`) | `scrollWidth>clientWidth` flag, topbar height ≤90 (`:19-46`) | No 320; no 744/820/834/1180/1194 iPad sizes; overlap check is dead code (`bad++` commented out, `:37`); missing `/systems,/gw,/prehled,/install` vs `App.tsx:50-64` |
| `webapp/e2e/06-math-layout-install.spec.ts` | 320,360,390,768,1024,1280,1440 (`:250`) | 13 (`:246-249`) | per-element escape + <43.5px target audit (`:255-363`) | Excludes `/systems,/gw,/prehled` — the two table-heavy iPad routes are outside the overflow/target matrix; no landscape heights, no keyboard-viewport, no 200% zoom |
| `webapp/e2e/05-screenshots.spec.ts` | 320,390,768,1280,1440 (`:11-17`) × 2 themes | `/,/lab,/learn,/install` (`:5-10`) | visual matrix + safe-area dock probe (`:101-107`, forces `--sab:24px`) | 768×1024 is the only iPad-ish size; no 834×1194 / 1194×834; no `/systems,/gw` |
| `webapp/e2e/02-mobile-dock.spec.ts` | 360×740, 390×844 touch (`:24-30`) | `/,/viz,/lab,/learn` | dock 5 buttons, sheet 13 items, no h-scroll (`:69-75`) | phone only |
| `webapp/e2e/03-desktop-dock.spec.ts` | 1280×800 (`:3`) | `/` | desktop rail | — |
| `playwright.config.ts` / `.local` | single chromium project (`playwright.config.ts:18`), specs own viewports | — | per-file isolated runs already the pattern (`fixtures.ts`, `playwright.local.config.ts` single-process) | no shared device presets |

**No harness covers:** true iPad sizes (744×1133 mini, 820×1180 Air, 834×1194 Pro 11″,
1194×834 landscape), iPad Split View widths, orientation swap with sheet/palette open, on-screen
keyboard viewport (visualViewport shrink), 200% text zoom / 320px reflow on table routes, or the
`/systems` + `/gw` tables at any width. Recommended additions are sketched in §10 as a flagged
proposal (owner decides; runs are outside this node's authorization).

## 10. Severity-ranked findings + patch sketches (provenance-preserving)

| Sev | Finding | Evidence | Sketch (unapplied) |
|---|---|---|---|
| S1 | Keyboard cannot scroll any table container (N25 F1 carried) | §4; `index.css:149`; wrappers listed §4 | N25 §5 P0-1: `tabIndex={0} role="region" aria-label=<caption>` per wrapper (scope decision Q-TBL-SCROLL/N29). Touch unchanged; headers/qualifiers stay in flow |
| S1 | FocusTimer row overflows card <~360px effective width (phone 320, iPad split thirds) | `FocusTimer.tsx:90`; math §7.1 | `flex-wrap` on the row (`index.css` `.today-panel` block or class change); all three actions preserved, no label loss |
| S1 | Hover-only delete invisible to keyboard+touch | `ResourcesPage.tsx:215` (§2.5) | Always-visible on coarse pointers: `@media (pointer: coarse){ .ap-hover-reveal{opacity:1} }` + `focus-within:opacity-100` for keyboard; same treatment `ResearchPage.tsx:288,356`. Function/provenance (note titles in aria-labels) unchanged |
| S2 | Source links <44px tall | `LibraryPanel.tsx:119` (~15px), `ResearchRadarPanel.tsx:78` (~28px) | Add `min-h-[44px] inline-flex items-center` (pattern already used `ResearchPage.tsx:413`); DOI/arXiv + primary-source provenance links become tappable without layout change elsewhere |
| S2 | No table scroll affordance / no sticky headers on iPad portrait | §4 | CSS-only first step: end-edge fade/shadow on `.ap-table-scroll` when scrollable (needs rendered check); sticky thead/frozen col per **Q-N33-1** — headers carry units/provenance, sticky keeps them visible while scrolling, nothing truncated |
| S2 | Modal keyboard viewport latent (NeuModal `88vh`, no visualViewport) | §5 | `max-h-[88dvh]` + `pb-[calc(12px+var(--sab))]` centering on backdrop (`NeuModal.tsx:65,80`); revisit with rendered iPad keyboard pass (**Q-N33-5**) |
| S2 | Palette bottom behind keyboard in phone landscape; no backdrop scroll | §5 math | `max-h-[calc(100dvh-14vh-…)]` on panel + `overflow-y-auto` on backdrop row; iPad portrait unaffected (**Q-N33-5**) |
| S2 | No numeric input modes anywhere (full iPad keyboard for numbers) | §5 grep 0 | Add `inputMode="numeric|decimal"` at numeric field sites (weather/calculators/lab) — owners N19/N20/N22; no visual change |
| S2 | Offline state invisible (no listener/indicator) | §8 | Topbar/dock connectivity badge — placement/copy is **Q-N33-7** (with N22 Q-N22-1/N35); do not invent copy here |
| S2 | TodayPanel toggle: 44px box, no glyph, row rhythm | §2.2 (`TodayPanel.tsx:38`) | Explicit `min-h-11 min-w-11` + visible check state (pattern `MonthlyGoals.tsx:41`); focus management stays N27/N22 |
| S3 | Sheet full-width uncapped on iPad (clutter) | `MenuSheet.tsx:37` | `max-w-[560px] mx-auto` cap (value **Q-N33-2**); tiles unchanged |
| S3 | Topbar page title hidden below `lg` (all iPad portrait) | `Topbar.tsx:67` | Show from `md` or always (truncated, title attr) — **Q-N33-3**; brand truncate stays |
| S3 | Dock row <296px effective width overflows symmetrically | §3 math | Options (shrink FAB to 48, allow bar scroll, reduce gaps) — **Q-N33-6** |
| S3 | Vertical safe-area gaps: NeuModal `pb-3`, palette `pt-[14vh]`, skip-link, Toaster | §3 | `pb-[max(12px,var(--sab))]`, `pt-[max(14vh,var(--sat))]`, skip-link `top:calc(1rem+var(--sat))`; Toaster offset per sonner API after rendered check |
| S3 | Wrapper scope: whole-panel scroll on MassRadius; T4 bare table | §4 | Unwrap `MassRadiusPanel.tsx:71` (keep `:122`); wrap T4 in `.ap-table-scroll` or adopt N25 F7 single-representation fix |
| S3 | Truncated titles (milestone/task/particle) | §6 | Upgrade `truncate` → wrap/`line-clamp-2`; DOM text already full, provenance qualifiers ("PO TERMÍNU" etc.) already separate spans — keep them |
| S3 | `.obs-columns` 280px floor; search `min-w` floors | §7.2–7.3 | `minmax(min(280px,100%),1fr)`; search floors → `min-w-[min(220px,100%)]` — pure CSS, no content change |
| S3 | One-shot `matchMedia` gate; `max-width:640px` overlaps | §6, §1 | Subscribe via `matchMedia` listener or CSS-only gate; leave 640 overlaps (cosmetic) |

**Verifier-gap proposal (flagged, not executed):** extend `layout-matrix.mjs` + e2e06 with
834×1194, 1194×834, 820×1180, 744×1133, a 320px-wide split-view pass, 200%-zoom reflow at 320,
and routes `/systems` + `/gw`; add one keyboard-viewport spec (focus palette input, assert
panel/list bottom above visualViewport) and one orientation-swap spec (open sheet at 834×1194,
rotate to 1194×834, assert focus/visibility sane). All per-file isolated runs per
`playwright.local.config.ts` pattern.

## 11. Questions flagged (never decided here)

- **Q-N33-1** Table chrome on iPad: page-scroll sticky thead + frozen first column vs
  capped-height nested scroll regions (extends N25 Q-TBL-STICKY). Deciding evidence = rendered
  iPad pass (browser blocked this session).
- **Q-N33-2** MenuSheet iPad width cap: value and centering (560px sketch) — design decision.
- **Q-N33-3** Topbar page title below `lg`: show from `md`, always-show truncated, or accept
  h1-only on iPad portrait?
- **Q-N33-4** Hover-reveal actions (pin/edit/delete): always-visible vs coarse-pointer-visible
  vs `focus-within` — one pattern for `ResearchPage.tsx:288,356` + `ResourcesPage.tsx:215`.
- **Q-N33-5** Keyboard viewport strategy for NeuModal/CommandPalette: `dvh` only vs
  `visualViewport` listener vs focus `scrollIntoView` — needs iPad Safari rendered check.
- **Q-N33-6** Dock below ~296px effective width: shrink FAB, tighten gaps, or allow the bar
  itself to scroll?
- **Q-N33-7** Offline indicator: placement + copy (shared with N22 Q-N22-1 / N35). DS:125
  requires visibility; wording is a copy decision.
- **Q-N33-8** T9 SpectralLines: keep card transform with dynamic `data-label` (live z) or drop
  cards for the scroll pattern (= N25 Q-TBL-CARDS).

## 12. Verification performed / not performed

Performed (all `nice -n19`): full reads of `index.css`, `styles/tokens.css`,
`styles/neumorphism.css`, `styles/observatory.css`, `DockBar/MenuSheet/Shell/Topbar/
CommandPalette/NeuModal/NeuInput/NeuToggle/NeuButton/TodayPanel/FocusTimer/MonthlyGoals`
components, `MathFormula`, layout-matrix + e2e inventory files (`06` audit, `05`, `02`, configs,
`layout-matrix.mjs`), `index.html`, manifest; grep inventories for breakpoints (sm 80/md 36/
lg 30/xl 4), safe-area tokens (14 hits), viewport units (6 hits: 4 `dvh` sites vs `88vh` modal + `100vh` fallback),
`visualViewport`/`inputMode`/`scrollIntoView`/`draggable` (0 hits), `data-inline-link` (0 hits),
`matchMedia` sites (9), hover-reveals, table wrappers (10) vs tables (9); static width arithmetic
for dock (280px), focus row (248px available @320), palette landscape (419 > 390) — pasted in
§3/§5/§7. `nice -n19 wt list`: worktree `pwa-ipad` at `64bb245`, dirty only by sibling agent
folders. Not performed per authorization: build, lint, vitest, **any Playwright/browser run**
(including the layout-matrix scripts inventoried in §9), server, rendered screenshots — every
rendered-size/behaviour claim above is static inference and marked **UNVERIFIED** where it
matters (TodayPanel box size §2.2, vh-under-keyboard §5, sheet rotation edge §3, dock squeeze
§3). No code was changed; only this report was written.
