# N31 — Typography scale: static audit (no rendered claims)

- Node: N31 "Typography scale" (`papers/astrophysics-roadmap.tex:163-164`):
  *Readable type without breaking scientific notation*; outputs *scale; line height;
  measure; truncation rules; numeric tabular; formula checks*; acceptance *no hidden
  qualifier; units readable; Czech diacritics intact; zoom/reflow; long titles*;
  verifiers *build; responsive rendered checks; KaTeX test*; stop rule *font change
  requires external assets or licensing*. Design-system contract:
  `papers/astrophysics-design-system.tex:88` (Chakra Petch → Sora display, Sora UI,
  JetBrains Mono mono, self-hosted Fontsource; Czech diacritics, tabular, readable
  measure/line-height/reflow required; KaTeX fonts stay KaTeX's own) and `:116`
  (tables: caption, `scope`, units, numeric tabular, qualifiers preserved responsively).
  `DESIGN.md:32-36` adds the stricter local scale 12/14/16/20/24/32, 11px uppercase
  metadata only for table categories, no new `text-[8px]/text-[10px]`.
- Worktree: `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`, HEAD `64bb245`.
- Mode: STRICT read-only except this report + `patch.diff` (sketch, UNAPPLIED) in this
  directory. No commit/push/install/server/full gates, no browser. All shell `nice -n19`.
  Every count below is from a static scan of `webapp/src/**/*.{ts,tsx,css}` (191 files)
  run this session; `webapp/dist/assets/index-IQewXcR1.css` (pre-built, present in
  worktree) is cited only as shipped-CSS evidence, not rebuilt.
- Terminal state: **complete as static audit**. Rendered acceptance (glyphs on screen,
  zoom/reflow, KaTeX test, long titles) is explicitly NOT verified here — blocked by the
  no-browser instruction; see B-N31-1/Q-N31-2.

## Verdict in one paragraph

There is **no project type-scale token set at all**: `tokens.css:131-134` defines only the
three family stacks (`--font-display/ui/mono`); `--text-*`, `--leading-*`, `--tracking-*`,
`--fs-*` definitions = **0**. Sizes therefore come from (a) Tailwind v4 defaults
(413 standard `text-*` uses) and (b) **93 arbitrary `text-[Npx]` uses** that duplicate
off-scale values (11px ×55, 10px ×18, 13px ×9, 15px ×4, 8px ×2, 9px ×1). The single
hard defect found is font subsetting: the 20 Fontsource imports in `main.tsx:6-25` use
per-subset files that carry **no `unicode-range`**, while the two subset WOFFs are
disjoint (latin = áéí… but no čďěňřšťůž; latin-ext = caron letters but *no basic a–z at
all*, proven by cmap parse below) — so correct Czech rendering depends on UA face
fallback order, not on a declared contract. Dist CSS ships 20 `@font-face`, **0**
`unicode-range`. Everything else is drift to tokenize (tracking eyebrow ×20 verbatim,
three different negative display trackings, measure only in 3 places) or flag
(truncation hiding qualifiers, §4). No decision is taken on any Q-item.

## 1. Font-size inventory vs scale tokens

### 1.1 What exists

| Source | Evidence |
|---|---|
| Project scale tokens (`--text-*`/`--fs-*`/`--leading-*`/`--tracking-*` in `tokens.css`, `index.css` `@theme`) | **0 definitions.** `index.css:3-8` `@theme inline` maps only `--radius-nm-*`. |
| Family tokens | `tokens.css:132-134` `--font-display: "Chakra Petch","Sora",system-ui,…`, `--font-ui: "Sora",…`, `--font-mono: "JetBrains Mono",ui-monospace,…` |
| Tailwind v4 default scale (implicit) | dist CSS: `.text-2xl{font-size:var(--text-2xl);…}`, default `--font-mono:ui-monospace,…` at dist offset 6592, overridden by tokens block `--font-mono:"JetBrains Mono",…` at offset 50267 (later `:root` wins — static cascade order confirmed) |

### 1.2 Standard Tailwind sizes (n=413 uses, 9 distinct)

`text-xs` ×183 (12px), `text-sm` ×169 (14px), `text-base` ×17 (16px), `text-xl` ×12
(20px), `text-lg` ×12 (**18px**), `text-2xl` ×10 (24px), `text-3xl` ×6 (**30px**),
`text-4xl` ×3 (**36px**), `text-7xl` ×1 (`NotFoundPage.tsx:9`, 404 numeral).
Against the documented 12/14/16/20/24/32 scale (`DESIGN.md:35`): `lg/3xl/4xl` (18/30/36,
21 uses) are off-document-scale but on Tailwind-default scale — Q-N31-4 decides whether
the document or Tailwind defaults win.

### 1.3 Arbitrary `text-[…]` — sizes separated from colors (n=93 size uses)

`text-[var(--nm-*)]` color arbitraries (437 uses: muted ×238, accent ×85, text ×70, …)
are a color-token bypass, out of N31 scope except as a note. Size arbitraries:

| Value | n | Representative `file:line` |
|---|---|---|
| `text-[11px]` | 55 | `components/lab/ConstantsPanel.tsx:38,45`, `components/planner/TodayPanel.tsx:23` (eyebrow), `pages/OverviewPage.tsx:76` |
| `text-[10px]` | 18 | `components/layout/CommandPalette.tsx:274,292`, `components/planner/TaskKanban.tsx:37,45`, `pages/ResearchPage.tsx:338,346` |
| `text-[13px]` | 9 | `components/ui/NeuInput.tsx:40`, `pages/LadderPage.tsx:71,80,198,229,241` |
| `text-[15px]` | 4 | `pages/RoadmapPage.tsx:94,237`, `components/layout/CommandPalette.tsx:272` (search input), `pages/LadderPage.tsx:63` |
| `text-[16px]` | 3 | inputs only — `components/ui/NeuInput.tsx:61`, `components/surge/SpectralLinesPanel.tsx:22,34` (iOS zoom guard, deliberate; cf. `index.css:165-169`) |
| `text-[8px]` | 2 | `components/widgets/StudyHeatmap.tsx:56,61` ("běží", "—") |
| `text-[9px]` | 1 | `components/widgets/StudyHeatmap.tsx:51` (week number) |
| `text-[32px]` | 1 | `pages/LearnPage.tsx:331` (display symbol; equals scale 32/`obs-kpi-value`) |
| `text-[clamp(2rem,4.8vw,3.6rem)]` | 1 | `pages/OverviewPage.tsx:79` (hero H1; only fluid size in codebase) |

Notes: (a) 93 size + 413 standard = 506 size uses; arbitrary share 18.4%.
(b) `text-[11px]` same-line co-occurrence with `tracking-[0.2em]`: 14/55 lines — the
"mono eyebrow" pattern (`TodayPanel.tsx:23`, `DashboardSurgeWidgets.tsx:16,36`,
`EphemerisPanel.tsx:18`, …). The other 11px uses are plain/meta (descriptions,
`ConstantsPanel.tsx:45`), i.e. 11px is a *de facto* third body size, not only the
documented uppercase table-category metadata (`DESIGN.md:35`). (c) `text-[8px]/[10px]`
(21 uses) directly contravene `DESIGN.md:36`; lowest-risk instances are heatmap
micro-labels (`StudyHeatmap.tsx:51,56,61`) and overdue pill (`TodayPanel.tsx:40`).
(d) CSS `font-size:` declarations: 34 uses / 16 distinct (`index.css`, `observatory.css`,
`neumorphism.css`, `tokens.css:319` debug overlay 10px), dominated by on-scale 12px ×10,
11px ×4, 14px ×4, 32px ×2; plus rem-oblique set in `MarkdownPreview.tsx:8`
(1.05/.95/.85rem headings, .8em code) — off every scale, see §3.

## 2. Line-height & letter-spacing

### 2.1 Counts

- Utilities: `leading-relaxed` ×13, `leading-7` ×8, `leading-6` ×3, `leading-tight` ×2,
  `leading-none/snug/[1.05]` ×1 each (**29 uses total**). `leading-[…]` arbitrary: exactly
  1 (`OverviewPage.tsx:79`, paired with the clamp hero).
- `tracking-[…]` arbitrary: **26 uses / 5 distinct** — `[0.2em]` ×20 (the eyebrow stamp,
  e.g. `SettingsModal.tsx:191,209,217,230,270`, most `surge/*` panel headers),
  `[0.22em]` ×3 (`SectionHeader.tsx:32`, `InstallPage.tsx:86`, `OverviewPage.tsx:76`),
  `[0.18em]` ×1 (`CommandPalette.tsx:292`), `[0.14em]` ×1 (`StatCard.tsx:58`),
  `[-0.02em]` ×1 (`OverviewPage.tsx:79`). Named tracking: `tracking-widest` ×6,
  `tracking-tight` ×3, `tracking-wide` ×1.
- CSS: `line-height:` 7 uses (1.2–1.7, all in `observatory.css`/`index.css`);
  `letter-spacing:` 12 uses / 7 distinct (0.08em ×4 table/label contexts;
  **−0.03em ×2** `observatory.css:2,83`, **−0.025em ×1** `index.css:39` (all h1–h3 +
  `.display`), **−0.02em ×2** `observatory.css:13,46` + hero arbitrary above,
  −0.01em ×1 mobile `.display` `index.css:116`, 0.1em ×1 `observatory.css:41`).

### 2.2 Findings

1. **Display tracking is thrice-defined for the same job.** h1/h2/h3 get −0.025em
   (`index.css:39`), `.obs-page h1` overrides to −0.03em (`observatory.css:2` and again
   `:83`), `.obs-verdict-title`/`.obs-h2` use −0.02em (`observatory.css:13,46`), hero
   `[-0.02em]`. No token; any future display-size change must hunt 4 values.
2. **Body line-height is mostly implicit.** Of `<p>` lines with `text-sm`, 43 have no
   `leading-*` (inherit Tailwind sm 20px/14px = 1.43) vs 12 with explicit leading;
   21 `<p>` lines total carry `leading-*`. Long-form EN timeline text
   (`LearnPage.tsx:382`, `text-sm` no leading, inside `max-w-5xl` page) and glossary
   backs (`LearnPage.tsx:409` has `leading-relaxed` ✓) are inconsistent.
3. Eyebrow tracking `[0.2em]` ×20 verbatim is the strongest token candidate in the
   codebase (§6 sketch: `--tracking-eyebrow` / utility class), with `[0.22em]` ×3 a
   near-duplicate drift.

## 3. Measure (`max-width`) in prose surfaces

Inventory: `max-w-*` utilities **23 uses** (3xl ×6, xl ×3, 5xl ×2, full ×3, sm/md/lg/2xl
×1, `[45ch]` ×1, `[65ch]` ×1, `[1400px]` ×1, `[280px]` ×1, calc ×1). CSS `max-width:`
only `100%` guards + `.obs-verdict p{max-width:72ch}` (`observatory.css:16`).
`prose` class: **0** (no typography plugin). `--page-max:1400px` (`tokens.css:153`) has
**0 `var(--page-max)` usages** — the shell hardcodes the same value
(`components/layout/Shell.tsx:156` `max-w-[1400px]`); token is dead.

Prose surfaces, judged statically (ch counts estimated at rendered font; NOT measured):

| Surface | Measure today | Risk |
|---|---|---|
| `.obs-verdict p` (`observatory.css:16`) | `72ch`, lh 1.6 | ✓ model pattern |
| `SectionHeader` desc (`SectionHeader.tsx:40`) | `65ch`, `leading-6`, `text-balance` | ✓ |
| `EmptyState` text (`EmptyState.tsx:26`) | `45ch` | ✓ (short copy) |
| `InstallPage` paras (`InstallPage.tsx:94,97`) | `max-w-3xl` (768px) + `leading-7`, page `max-w-5xl` | ~85–95ch at 14px — overlong-ish, but bounded |
| `RoadmapPage:94` intro | `max-w-3xl`, `text-[15px] leading-relaxed` | bounded, off-scale size (§1.3) |
| `LadderPage` page (`LadderPage.tsx:120`) | container `max-w-3xl`; rung paragraphs unbounded within (13px ×5, §1.3) | ~100ch at 13px inside rungs |
| `LearnPage` timeline/concepts (`LearnPage.tsx:382,409`) | page `max-w-5xl` (1024px); cards in 2-col grid ⇒ ~480px col, but single-col mobile-full and timeline `<p>` has no own measure/lh | measure varies by breakpoint; long EN sentences at lh 1.43 |
| `MarkdownPreview` (`components/research/MarkdownPreview.tsx:7-8`) | **no measure, no lh token**; container `text-sm leading-relaxed`, inner sizes .85–1.05rem/.8em arbitrary; rendered wherever ResearchPage puts it (full column width) | ⚠ research notes are the longest prose in the app; width = column, likely ≫72ch on desktop |
| `OverviewPage` hero sub (`OverviewPage.tsx:82`) | `max-w-xl` (576px) `text-base leading-7` | ✓ bounded short |

Static conclusion: measure discipline exists only where a component remembered it
(3 `ch` uses). The two longest-prose surfaces (notes preview, Learn timeline) rely on
page/container width. Q-N31-3: is 65–72ch the intended prose measure, and does
`MarkdownPreview` get it?

## 4. Truncation hiding scientific qualifiers

Full inventory: `truncate` ×7 lines, `line-clamp-*` ×2, CSS ellipsis mechanisms ×2
(`index.css:175 .ap-truncate`, `observatory.css:72 .obs-bar-label`). Per instance:

| # | Location | Content | Qualifier risk | Mitigation present |
|---|---|---|---|---|
| T1 | `pages/ResearchPage.tsx:335` `line-clamp-4` | full research note body `{note.content}` | **HIGH** — note text can carry caveats/limits ("only for…", uncertainties); clamped with no expand control *on this element* (full text reachable only via edit flow elsewhere on the card, not statically verified) | none on element (no `title`, no button) |
| T2 | `pages/ResourcesPage.tsx:190` `line-clamp-2` | resource `{r.note}` | **MEDIUM-HIGH** — provenance/applicability notes are exactly qualifier-shaped; external-source card links out but note itself is the qualifier | none |
| T3 | `components/planner/TodayPanel.tsx:39` `truncate` | task title | LOW (planner, not science copy) but long titles silently cut | adjacent complete-button `aria-label` includes full title (`:38`); span itself no `title` |
| T4 | `pages/LearnPage.tsx:271` `truncate` | particle name (`lang="en"`) | LOW-MEDIUM — name is identifier, distinguishes e.g. hypothetical particles; mass line below (`:272`) is separate | button `aria-label` = full name (`:268`) ✓ |
| T5 | `pages/OverviewPage.tsx:233` `truncate` | roadmap stage title | LOW | none (`title` attr absent; sibling period line `:236` untruncated) |
| T6 | `components/layout/Topbar.tsx:60,64` `.ap-truncate` | app wordmark only ("AstroPhysics") | NONE (brand) | by design (`index.css:171-175` comment) |
| T7 | `observatory.css:72` `.obs-bar-label` used `SystemsPage.tsx:139` | planet id (`r.id`) | LOW — short ids; ellipsis only on extreme narrow | none; value also in table above (`SystemsPage.tsx:104`) |

N31 acceptance is *no hidden qualifier*: **T1/T2 fail it statically** unless the
coordinator confirms an expansion path renders the remainder (B-N31-1). T3–T5 lose
nothing scientific but lose the full string for sighted users (no `title=` on the
truncated node in any of the 7 cases; `title=` optimisation is in the sketch, decision
in Q-N31-5). Long-title acceptance (*long titles*, roadmap) is otherwise untested —
no rendered check performed.

## 5. Mono / tabular in numeric tables

Tables (`<table`): **9 total / 8 files** — 8× `class="obs-table"`
(`MassRadiusPanel.tsx:123`, `OrbitPanel.tsx:154`, `TessLightCurvePanel.tsx:118,168`,
`GwEventsPage.tsx:58`, `ObservatoryPage.tsx:102,139`, `SystemsPage.tsx:85`), 1× plain
(`SpectralLinesPanel.tsx:26` `w-full text-sm`).

| Surface | Family | Tabular | Evidence |
|---|---|---|---|
| `.obs-table` (8 tables) | JetBrains Mono 12px whole table (`observatory.css:58`) | ✓ `font-variant-numeric: tabular-nums` (`observatory.css:87`) | text columns (host, source) also mono — by existing design; `SystemsPage.tsx:119` source cell re-declares mono 11px (`.obs-source-cell`, `observatory.css:69`) |
| `SpectralLinesPanel` table (`:26-28`) | Sora `text-sm`; only λ cell `className="mono"` (`:28`) | ✗ none on table/cells | numeric λ/z columns in proportional Sora inside `.ap-table-scroll` whose `td` rule (`index.css:221-225`) sets padding only — no `font-variant-numeric`. **The one table that violates design-system `:116` "numeric tabular figures"** |
| `.ap-table-scroll th` (`index.css:210-220`) | display 0.72rem uppercase 0.08em | n/a | applies to both table kinds; conflicts with `.obs-table` mono th via cascade order (both target th; observatory.css imported after index.css in `main.tsx:26-27` — specificity equal, later file wins for font-family) — not rendered-verified |
| KPI / bars / source (`observatory.css:42,75,67-69,80`) | mono + tnum declared on `.obs-kpi-value`, `.obs-bar-value`, `.obs-source(-cell)` | ✓ | duplicated declarations `:87-90` repeat tabular for 4 selectors (drift risk, harmless) |

Non-table numeric text (for context, not table contract): `.tnum` custom class
(`index.css:43`) used on 33 TSX lines (FocusTimer `mono tnum` `:89`, StatCard `:49,55`,
Ladder values `:91,210`, Learn KPIs `:143,272`, heatmap `:51-60`, …); `tabular-nums`
utility proper ×7 (`NeuProgress.tsx:54`, `NeuTabs.tsx:50`, …). Gaps: calc results in
Sora semibold (`CalcCard.tsx:40`), `SatellitePanel.tsx:19-22` and `SnrCalculator.tsx:30-32`
big numbers in Sora extrabold (no mono/tnum), `ConstantsPanel.tsx:44` mono ✓ but no
tnum. Whether those must be mono/tnum is Q-N31-6 (design-system mandates tabular in
*tables*; KPI contract in `DESIGN.md:41` says mono).

### 5.1 Family/weight resolution gaps (affects mono/display rendering)

- `font-display` utility: **0 class usages** (headings use custom `.display`,
  `index.css:39`); dist CSS contains no `.font-display` rule — consistent, not a bug,
  but the Tailwind-default expectation ("--font-display token ⇒ utility") is false
  because the token lives in plain `:root`, not `@theme`. Sketch optionally registers it.
- `font-mono` utility: 8 TSX lines (`LibraryPanel.tsx:112`, `StudioPanel.tsx:67,87,93,96,97,106,108`)
  — resolves to JetBrains stack only via the cascade accident in §1.1 (dist: utility
  `font-family:var(--font-mono)` + later `:root` override). Works today; fragile to
  import-order changes. Custom `.mono` is the dominant path (71 class lines match).
- **Weights requested but not imported:** imports are Chakra 500/600/700, Sora
  400/500/600/700, JetBrains 400/600/700 (`main.tsx:6-25`). Usage: `font-extrabold`
  (800) ×21 and `font-black` (900) ×2 (`InstallPage.tsx:90`, `NotFoundPage.tsx:9`) —
  Sora 800 exists in the package but is *not imported*; Chakra has no 800 at all
  (metadata weights ≤700). `font-medium` (500) on mono (`.mono`/`.tnum` contexts, e.g.
  `NeuProgress.tsx:54`) has no JetBrains 500 import either. UA will pick nearest face
  (700) — static fact; visual consequence unverified.
- **Italics:** no italic faces imported for any family (Sora package is normal-only;
  Chakra/JetBrains italic files exist but unused). `italic` utility ×3 lines
  (`TodayPanel.tsx:51` quote, `DashboardSurgeWidgets.tsx:37`, `RoadmapPage.tsx:237`)
  + `.kh-tex-fallback{font-style:italic}` (`MarkdownPreview.tsx:8`) ⇒ synthetic oblique
  of Sora. Czech quotes in synthetic oblique: acceptable or not = Q-N31-7 (importing
  italics = subset-file additions, still self-hosted).

## 6. Czech diacritics — font subsetting (main finding)

### 6.1 Imports today

`main.tsx:6-25`: 20 imports = per-subset files `{latin,latin-ext}-{weight}.css`
(Chakra 500/600/700 ×2, Sora 400/500/600/700 ×2, JetBrains 400/600/700 ×2), latin listed
before latin-ext within each weight. `index.css` itself imports no fonts (correct).
All self-hosted via `@fontsource/*@5.3.0` (`package.json`) — stop-rule compliant.

### 6.2 The subset files declare no `unicode-range` (measured)

Static parse of the installed packages (this session, stdlib-only WOFF cmap decode):

- `@fontsource/sora/latin-400.css` and `latin-ext-400.css`: 250/262 bytes, **no
  `unicode-range` descriptor** (identical pattern verified for chakra/jetbrains subset
  files). The *combined* `@fontsource/sora/400.css` instead carries both faces **with**
  `unicode-range` (latin-ext first: `U+0100-02BA,…`; latin: `U+0000-00FF,…`).
- Dist CSS confirms shipment: 20 `@font-face`, **`unicode-range` count = 0**, faces in
  import order (Chakra 500 latin → 500 latin-ext → 600 …).
- Cmap membership (WOFF decode, 400/600 weights spot-checked per family): **latin**
  files contain áéíóúýÁÉ… but **none** of čďěňřšťůžČĎĚŇŘŠŤŮŽ (223–229 codepoints);
  **latin-ext** files contain the caron letters but **none of `a–zA–Z0-9`** and not
  áéíóúý either (143–253 codepoints). This matches `unicode.json` in each package:
  caron letters live in `U+0100-02BA` (latin-ext), acute letters in `U+0000-00FF` (latin).

### 6.3 Consequence

With no `unicode-range`, both faces claim `U+0-10FFFF` for identical
family/style/weight descriptors. Which face a UA selects per character — and whether
it falls through to the *other face of the same family* when a glyph is missing, or
straight to `system-ui` — is implementation-defined font-matching behaviour, not
declared by the code. Worst case (last-face-wins): basic Latin renders in fallback
system font while č/ř render in Sora/JetBrains — mixed texture inside single Czech
words, and mono metrics (tabular alignment, §5) silently broken for digits. Best case
(face-per-glyph fallback): everything renders correctly *by accident of UA internals*.
**Which case occurs cannot be decided statically and no browser was permitted** —
hence Q-N31-2 (coordinator rendered glyph check: screenshot/inspect `čřšžě` + digits in
mono on Observatory/Systems) precedes any "diacritics intact" acceptance claim.
The fix needs no new assets: the combined weight files (`@fontsource/sora/400.css` etc.)
already in the installed packages declare proper `unicode-range` for latin+latin-ext.
Trade-off: combined Chakra/JetBrains weight files also declare thai/vietnamese(/cyrillic,
greek) faces (4–6 faces/weight) — with `unicode-range` present those cost CSS bytes
only (no download unless matching glyphs appear); Sora combined = exactly latin+latin-ext.
Alternative fix (keep subset imports, add local `@font-face` with `unicode-range` in
`index.css`) duplicates Fontsource descriptors — sketch prefers combined imports.

KaTeX note: formula fonts are KaTeX's own (`design-system.tex:88`, `index.css:82-109`
`.math-formula*`); Czech text inside `\text{}` in TeX strings (e.g. `LearnPage.tsx:284`
`Kvark`, `Nabitý lepton`) renders in KaTeX_Main, whose coverage was **not** audited
here — needs the KaTeX test verifier (B-N31-1).

## 7. Questions (flagged, never decided here)

- **Q-N31-1** (scale source of truth): tokenize Tailwind defaults via `@theme --text-*`,
  or adopt `DESIGN.md:35` 12/14/16/20/24/32 and remap `lg/3xl/4xl` (21 uses)? Sketch
  assumes tokenizing current Tailwind values + micro 11px; coordinator decides.
- **Q-N31-2** (diacritics rendered truth): which UA behaviour occurs today (§6.3)?
  Coordinator glyph check required before accepting/rejecting the subset-import fix.
- **Q-N31-3** (measure): adopt 65ch/72ch as prose measure token? Apply to
  `MarkdownPreview` and Learn timeline paragraphs?
- **Q-N31-4** (11px status): legitimize 11px as token (`--text-micro`) given 55 uses,
  or enforce `DESIGN.md:36` ban and bump 8/9/10px (21 uses) to 11/12px? Heatmap
  micro-labels at 8px are below any readable floor — bump changes widget density.
- **Q-N31-5** (truncation): T1/T2 — remove clamp, add expand affordance, or keep with
  reachable full text? T3–T5 `title=` mitigation acceptable, or wrap-to-2-lines?
- **Q-N31-6** (numeric non-table): must CalcCard results / Satellite / SNR numbers be
  mono+tnum (§5), or tables-only per design-system `:116`?
- **Q-N31-7** (missing faces): import Sora 800 + JetBrains 500 (extrabold/black/medium-mono
  gaps, §5.1), and/or italic faces for the 4 italic sites? All are files already in the
  installed packages (no external assets), but each adds @font-face/download weight.
- **Q-N31-8** (font-display utility): register `--font-*` in `@theme` so `font-display/
  font-mono/font-ui` utilities are first-class (§5.1), or keep custom `.display/.mono`?

## 8. Blockers & limits

- **B-N31-1** Rendered acceptance (roadmap verifiers: build is pre-existing dist only,
  *responsive rendered checks; KaTeX test*) — out of scope per STRICT no-browser/
  no-full-gates. Zoom/reflow, long titles, glyph selection (§6.3), th cascade (§5),
  and T1 expand-path (§4) remain unverified. Static audit cannot prove "diacritics
  intact" — it can only prove the declaration is missing.
- **B-N31-2** Counts are regex-static: dynamic classnames assembled in strings
  (`cn(...)` branches) are counted where literal; Tailwind arbitrary values built by
  interpolation would be missed (none observed in sampled files). `dist` CSS cited is
  the pre-existing build artifact at HEAD `64bb245`-era worktree state, not rebuilt here.
- No external fonts proposed anywhere; patch sketch uses only files already in
  `node_modules/@fontsource/*` (stop rule respected).

## 9. Evidence commands (rerun, `nice -n19`, cwd worktree root)

Static scans were inline `python3` regex counters over `webapp/src` (patterns:
`text-\[[^\]]+\]`, `text-\[(xs|sm|base|lg|xl|[2-9]xl)\]`, `leading-…`, `tracking-…`,
`max-w-…`, `truncate|line-clamp`, `tabular-nums|\btnum\b`, `<table`, `font-(mono|display|ui)`),
plus: WOFF cmap decode (stdlib `zlib`+`struct`, format-4 cmap) over
`webapp/node_modules/@fontsource/*/files/*-{latin,latin-ext}-*-normal.woff`, and
`python3` substring counts over `webapp/dist/assets/index-IQewXcR1.css`
(`@font-face`=20, `unicode-range`=0). Key outputs are tabulated in §1–§6 above.

## 10. Patch sketch

`patch.diff` (same directory, UNAPPLIED, illustrative): (1) `main.tsx` 20 subset imports
→ 10 combined weight imports with `unicode-range`; (2) `tokens.css` type tokens
(`--text-micro`, `--tracking-eyebrow`, `--measure-prose`) + `--page-max` reuse note;
(3) `index.css` `@theme inline` registration of `--font-display` stack + tabular on
`.ap-table-scroll td`; (4) `title=` mitigations on T1–T5 truncated nodes; (5) eyebrow
pattern kept as-is pending Q-N31-1/Q-N31-4 (no 46-file class rewrite in a sketch).
Coordinator applies selectively after Q-N31-2 rendered check.
