# N28 — Motion tokens audit (static only)

- Worktree: `.worktrees/pwa-ipad`, HEAD `64bb245` at audit start.
- Method: static grep/read audit only (`nice -n19`). **No browser, no server, no install, no
  commit/push, no full gates.** Every rendered/computed-style claim is marked UNVERIFIED.
  No timing was measured; all numbers below are counts or values written in code/library types.
- Contract sources:
  - Roadmap `papers/astrophysics-roadmap.tex:154-155` (N28): *Framer Motion usage; CSS transitions;
    View Transitions; token durations … durations/easing tokenized; no essential info only in
    motion; no animation storms; reduced motion tested. Stop if animation requires new dependency.*
  - Design system `papers/astrophysics-design-system.tex:91`: `--ease-out-expo=cubic-bezier(0.16,1,0.3,1)`;
    `--dur-150/200/300` only; reduced-motion overrides must disable nonessential transitions/animations.
  - Same file `:131`: *"No parallax, gratuitous 3D, scroll hijacking or infinite motion."*
  - `DESIGN.md:28`: motion row `150 / 200 / 300 ms, ease-out-expo`.
  - Token truth: `webapp/src/styles/tokens.css:137-140`.
- Versions (installed, `webapp/node_modules`): framer-motion `^13.2.0` (chunk `vendor-motion`,
  `webapp/vite.config.ts:13`), tailwindcss `^4.3.3`, recharts `^3.10.1`.
- Scope scanned: `webapp/src` 185 `.ts/.tsx` files + 6 `.css` files.

## 0. Counts

| Surface | Count | Evidence |
|---|---:|---|
| Token definitions (`--dur-150/200/300`, `--ease-out-expo`) | 4 lines | `styles/tokens.css:137-140` |
| CSS lines using `var(--dur-*)` | 8 | §2.1 |
| CSS lines using `var(--ease-out-expo)` | 9 (8 above + ProgressRing inline style) | §2.1–2.2 |
| JS mirror presets in `lib/motion.ts` | 7 duration presets + 3 spring presets | §1 |
| `transition={…}` props (framer) | 26, of which inline object literals `{{…}}` | 8 sites / §2.4 |
| `<motion.*>` elements | 43 (div 29, span 6, button 7, input 1) | grep |
| `<AnimatePresence>` openings | 9 (`mode="popLayout"` ×3) | §5 |
| Files importing `framer-motion` / `@/lib/motion` | 27 / 21 | grep |
| `whileHover` / `whileTap` / `whileInView` | 4 / 5 / 2 | grep |
| Tailwind transition/duration/animate class hits | 25 (17 transition primitives, 6 `duration-*`, 2 `animate-*`) | §2.5 |
| CSS `@keyframes` | 2 (`slide-up`, `nm-shimmer`) | §4 |
| `@media (prefers-reduced-motion: reduce)` CSS blocks | 6 | §3.2 |
| `matchMedia("(prefers-reduced-motion…")` JS sites | 3 | §3.3 |
| `useReducedMotion()` call sites | 1 (`NeuProgress`) | §3.3 |
| `MotionConfig` | 1 (`main.tsx:33`, `reducedMotion="user"`) | §3.1 |
| Recharts series `isAnimationActive={false}` / no prop | 8 / 3 | §3.4 |
| `layoutId` occurrences | 1 | §5 |
| Framer `repeat:` / View Transitions API | 0 / 0 | grep (§4, §5) |

## 1. Token contract vs the JS mirror (`src/lib/motion.ts`)

`lib/motion.ts:4` mirrors the CSS easing exactly (`[0.16, 1, 0.3, 1]` = `--ease-out-expo`), and
`easeSmooth:5` aliases it. Durations in the mirror, judged against the allowed 150/200/300 ms scale:

| Preset | Value | Verdict |
|---|---|---|
| `transitionSmooth` (`lib/motion.ts:7`) | 0.3 s, `easeSmooth` | on-token (300 ms) |
| `transitionHover` (`lib/motion.ts:10`) | 0.15 s, `easeOutExpo` | on-token (150 ms) |
| `transitionOpen` (`lib/motion.ts:13`) | 0.2 s, `easeOutExpo` | on-token (200 ms) |
| `fade200` (`lib/motion.ts:16`) | 0.2 s, `easeOutExpo` | on-token (200 ms) |
| `modalEnter` (`lib/motion.ts:19`) | **0.24 s** | **off-scale (240 ms)** → Q-MOTION-2 |
| `fadeUp.show` (`lib/motion.ts:26`) | **0.6 s**, delay `0.06*i` | **off-scale (600 ms = 2× token max)** → Q-MOTION-1 |
| `itemVariants.show` (`lib/motion.ts:39`) | **0.32 s** | **off-scale (320 ms)** → Q-MOTION-2 |
| `staggerChildren` (`lib/motion.ts:30`) | stagger 0.06, delayChildren 0.05 | delay values, not durations; not on any token scale |
| `listVariants` (`lib/motion.ts:34`) | stagger 0.045, delayChildren 0.04 | same |
| `useStagger()` (`lib/motion.ts:46`) | stagger 0.05, delayChildren 0.04 | same; third near-duplicate stagger preset |
| `springTap` (`lib/motion.ts:42`) | spring 420/30/0.9 | no duration/ease token equivalent → Q-MOTION-8 |
| `dockMorph` (`lib/motion.ts:66`) | spring 380/30/0.8 | same |

`fadeUp` (the 600 ms preset) is the highest-blast-radius literal in the app. Consumers (10):

`components/layout/Shell.tsx:156` (every route change — `key={pathname}` remount),
`pages/OverviewPage.tsx:75,104,142,151,162`, `pages/RoadmapPage.tsx:92`,
`components/ui/StatCard.tsx:37`, `components/ui/SectionHeader.tsx:27`,
`components/ui/EmptyState.tsx:18`.
`itemVariants` (320 ms) consumers: `components/layout/CommandPalette.tsx:306`,
`components/widgets/StudyHeatmap.tsx:34`, `components/widgets/UpcomingList.tsx:33`.

## 2. Hardcoded durations / easings inventory

### 2.1 CSS on-token (correct pattern)

| File:line | Declaration |
|---|---|
| `src/index.css:31` | `transition: background-color/color var(--dur-300) var(--ease-out-expo)` |
| `src/index.css:60` | skip-link `top var(--dur-200) var(--ease-out-expo)` |
| `src/index.css:125` | `.animate-slide-up { animation: slide-up var(--dur-300) var(--ease-out-expo) }` (class has 0 usages in `.tsx` — §4) |
| `src/styles/neumorphism.css:43` | `.nm-card-hover` box-shadow/border 200 ms token |
| `src/styles/neumorphism.css:120` | `.nm-btn` transform/box-shadow 150 ms, background 200 ms, token ease |
| `src/styles/neumorphism.css:197` | `.nm-input` border/box-shadow 200 ms token |
| `src/styles/neumorphism.css:238` | `.nm-tab` color/transform 150 ms token |
| `src/styles/neumorphism.css:295` | late re-declaration of `.nm-btn/.nm-card/.nm-raised*` transition (200 ms token) — overrides `:120` for `.nm-btn` (150→200 ms) and adds transition to cards; sits *after* the reduced-motion block `:289-293` (see §3.2) |

### 2.2 CSS / inline-style literals

| File:line | Literal | Verdict |
|---|---|---|
| `src/components/planner/ProgressRing.tsx:21` | `transition: "stroke-dashoffset 0.3s var(--ease-out-expo)"` | ease on-token; duration is a literal `0.3s` (numerically 300 ms) instead of `var(--dur-300)` — only inline `style={{transition}}` in the app |
| `src/index.css:194` | `.page-transition { animation-duration: 280ms !important }` (≤640 px) | **off-scale (280 ms)**; target element is a framer `motion.div` (`Shell.tsx:156`) whose animation is JS-driven, so this CSS rule is very likely dead — UNVERIFIED rendered. Q-MOTION-10 |
| `src/styles/neumorphism.css:274` | `animation: nm-shimmer 1.6s infinite` | literal duration, **infinite**, no easing token named → §4 |
| `src/styles/neumorphism.css:290` | reduced-motion `transition-duration: 100ms !important` | off-scale reduced override → §3.2, Q-MOTION-4 |
| `src/styles/high-contrast.css:182-183` | reduced-motion `0.01ms !important` (both) | reduced override, but scoped to `[data-high-contrast="true"]` only → §3.2 |

The only `cubic-bezier(...)` literal in `src` is the token definition itself
(`styles/tokens.css:137`). No other easing curves are hardcoded in CSS.

### 2.3 Framer presets bypassed entirely (no `transition` prop, library defaults)

Two pages animate `motion.div` with `initial/animate/exit` objects and **no `transition` prop and
no `@/lib/motion` import**, i.e. framer-motion defaults apply (code-reading; rendered values
UNVERIFIED):

- `src/pages/ResearchPage.tsx:270-275` (`initial y:14`, `exit scale:0.95`)
- `src/pages/StudiesPage.tsx:140-145` (`initial y:14`, `exit scale:0.95`)

Files importing `framer-motion` but not `@/lib/motion`: `main.tsx` (MotionConfig only),
`pages/ResearchPage.tsx`, `pages/StudiesPage.tsx`, `components/ui/NeuTabs.tsx`,
`components/ui/NeuTooltip.tsx`.

### 2.4 Inline framer `transition={{…}}` — 8 sites

| File:line | Literal | Verdict |
|---|---|---|
| `src/components/ui/NeuTooltip.tsx:33` | `{ duration: 0.16 }` — **no ease named** | **off-scale (160 ms) + easing not the token** → highest-risk single literal, P0 in §6 |
| `pages/ResourcesPage.tsx:172` | `{ duration: 0.2, ease: easeOutExpo }` | numerically on-token; duplicates `fade200`, which this file already imports (`:28`) |
| `pages/ResourcesPage.tsx:249` | `{ duration: 0.2, ease: easeOutExpo }` | same |
| `src/components/ui/ThemeToggle.tsx:20` | `{ duration: 0.15, ease: easeOutExpo }` | numerically on-token; duplicates `transitionHover` |
| `src/components/ui/ThemeToggle.tsx:23` | `{ duration: 0.2, ease: easeOutExpo }` | numerically on-token; duplicates `fade200`/`transitionOpen` |
| `pages/RoadmapPage.tsx:128` | `{ duration: 0.3, ease: easeOutExpo, delay: allowStagger ? idx*0.05 : 0 }` | numerically on-token; duplicates `transitionSmooth` + computed delay |
| `pages/RoadmapPage.tsx:135` | `{ ...springTap, delay: … }` | spring preset + computed delay |
| `src/components/ui/NeuTabs.tsx:45` | `{ type:"spring", stiffness:480, damping:38 }` (mass unspecified) | third spring parameter set, not in `lib/motion.ts` → §5, Q-MOTION-8 |

The remaining 18 `transition={…}` props reference `lib/motion.ts` presets
(`fade200`, `springTap`, `transitionOpen`, `modalEnter`, `transitionHover`, `transitionSmooth`,
`dockMorph`) — tokenized by construction, except the presets flagged in §1.

### 2.5 Tailwind utility classes (25 hits, all in `.tsx` class strings)

| Class | Count | Sites |
|---|---:|---|
| `duration-150` | 5 | `components/layout/DockBar.tsx:152,160`, `MenuSheet.tsx:68`, `Shell.tsx:57`, `components/ui/LanguageSelector.tsx:34` |
| `duration-200` | 1 | `components/layout/Shell.tsx:47` |
| `transition-opacity` (no duration class) | 6 | `SettingsModal.tsx:289`, `DockBar.tsx:160`, `Shell.tsx:57`, `pages/ResearchPage.tsx:288,356`, `pages/TasksPage.tsx:397` |
| `transition-colors` (no duration) | 3 | `DockBar.tsx:152`, `components/ui/NeuToggle.tsx:29`, `pages/ProjectsPage.tsx:265` |
| `transition-transform` (no duration) | 5 | `components/research/ExternalsPanel.tsx:24,29,34`, `components/ui/NeuButton.tsx:100`, `pages/OverviewPage.tsx:182` |
| `transition-all` (no duration class on same el. except below) | 1 | `components/ui/LanguageSelector.tsx:34` (paired with `duration-150`) |
| `transition-[…]` arbitrary (no duration) | 2 | `Shell.tsx:47` (paired `duration-200`), `MenuSheet.tsx:68` (paired `duration-150`) |
| `animate-spin` | 1 | `components/ui/NeuButton.tsx:94` (loading only) |
| `animate-pulse` | 1 definition site, 8 `<Skeleton>` usages | `components/ui/Skeleton.tsx:9` → §4 |
| `ease-*` classes | **0** | — |
| `animate-ping` / `animate-bounce` | 0 | — |

Library evidence (installed tailwindcss 4.3.3): `node_modules/tailwindcss/theme.css:492-493` —
`--default-transition-duration: 150ms`, `--default-transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1)`.
App source overrides `--default-transition-*`: **0 hits** in `src`. Therefore, by code-reading:

- the 6 `duration-150/200` classes match token *values* (150/200 ms) but are Tailwind's scale, not `var(--dur-*)`;
- the 17 transition primitives without an explicit duration use the 150 ms default duration with
  **cubic-bezier(0.4,0,0.2,1), not `--ease-out-expo`** — UNVERIFIED rendered (computed style not read, no browser);
- elements carrying both an `nm-*` CSS transition and a Tailwind `transition-*` utility
  (e.g. `ResearchPage.tsx:288` `nm-btn` + `transition-opacity`) have two competing transition
  declarations; which one wins per property is UNVERIFIED.

## 3. Reduced-motion coverage

### 3.1 Framer Motion — global config

Single global: `src/main.tsx:33` `<MotionConfig reducedMotion="user">`.
Installed type documentation (`node_modules/framer-motion/dist/index.d.ts:230-231`): *"will respect
the device prefersReducedMotion setting by switching **transform** animations off."*
Code-reading consequence: under reduce, framer **transform/layout** animation is switched off by
the library, but **opacity animations still run with their coded durations** (e.g. `fadeUp` opacity
0→1 at 0.6 s, tooltip/modal fades). Rendered behaviour UNVERIFIED (no browser in this audit).
Only one component additionally zeroes duration under reduce (§3.3). → Q-MOTION-3, and the
rendered reduced-motion test the roadmap requires (`astrophysics-roadmap.tex:155`) does not exist
yet (§3.5); N26 (`agents/N26/report.md:343,369`) explicitly left *"the rendered reduced-motion
test"* to N28.

### 3.2 CSS media-query blocks — 6

| # | Block | Effect (code-reading) |
|---|---|---|
| 1 | `src/index.css:118-120` | `html { scroll-behavior: auto }` — counters `html{scroll-behavior:smooth}` at `:16`. Live media query. `scrollIntoView({behavior:"smooth"})`: 0 hits in `src`. |
| 2 | `src/index.css:196-198` | `.page-transition { animation:none; transition:none !important }` — only the Shell route wrapper class; framer inline transform is not a CSS transition (see §3.1). |
| 3 | `src/styles/neumorphism.css:141-144` | `.nm-btn { transition:none !important }`; `:active` transform reduced to `scale(0.98)` (instant state change, still a transform) |
| 4 | `src/styles/neumorphism.css:289-293` | `*,*::before,*::after { animation:none !important; transition-duration:100ms !important }`, `.nm-stars/.nm-star-canvas { display:none }`, `.nm-skeleton::after { animation:none }` |
| 5 | `src/styles/observatory.css:92` | `.obs-page,.obs-panel,.obs-kpi,.obs-link { transition:none; animation:none }` (no `!important`) |
| 6 | `src/styles/high-contrast.css:180-185` | `[data-high-contrast="true"] * { animation/transition-duration: 0.01ms !important }` — only when high-contrast attribute is set; not a global reduce block |

Cascade notes (code-reading, UNVERIFIED rendered):

- Block 4 sets `transition-duration: 100ms !important` for everything — i.e. generic CSS transitions
  still take 100 ms under reduce, except elements covered by blocks 2/3/5 with `transition:none`
  (class specificity beats `*` at equal `!important` for `.nm-btn`, consistent with the e2e assert §3.5).
- `neumorphism.css:295` re-declares `transition: … var(--dur-200) var(--ease-out-expo)` *after*
  block 4. The `!important` duration in block 4 wins for the duration component; the easing token
  from `:295` still applies. So under reduce, `.nm-card/.nm-raised*` transition at 100 ms with the
  expo curve rather than 0 ms.
- Blocks 1–6 are live media queries (react to OS change without reload), unlike the JS sites below.

### 3.3 JS manual checks — 4 sites, all mount-time / render-time reads, no `change` listener

| Site | Behaviour | Gap |
|---|---|---|
| `src/pages/RoadmapPage.tsx:32-35,128,135` | `allowStagger` = ≥1024 px AND not reduced → stagger delay (`idx*0.05`) zeroed under reduce | Header entrance at `:92` (`fadeUp`) and the `y:24→0` at `:125-126` are *not* gated here; they rely on MotionConfig (§3.1). Read per render, no subscription. |
| `src/components/ui/Starfield.tsx:72-81` | reduced → one static `drawFrame(…,t=0)`, no rAF loop | CSS block 4 (`:291`) sets `.nm-star-canvas{display:none}` under reduce, so the static frame is hidden anyway (double cover; the draw is dead under reduce). `ResizeObserver` re-runs `resize()` but never redraws. Effect re-runs only on `density` change. |
| `src/components/viz/OrbitSimulator.tsx:13-17,76` | `prefersReduced` via `useMemo([])`; initial `playing=false`; loop early-returns after one draw when `prefersReduced && !playing` | User pressing "Spustit" (`:138`) sets `playing=true` and the loop animates despite reduce — user-override reading. No OS-change listener. → Q-MOTION-9 |
| `src/components/ui/NeuProgress.tsx:31,48-50` | sole `useReducedMotion()` site: `initial={false}`, `transition={reduceMotion ? {duration:0} : transitionSmooth}` | The only framer surface that fully zeroes duration under reduce. Template pattern if Q-MOTION-3 decides opacity must also stop. (`useReducedMotion` grep count 2 = import + call.) |

### 3.4 Charts (Recharts animation flags)

Explicit `isAnimationActive={false}` (8 series, 6 files):
`components/viz/StudioCharts.tsx:47`, `components/viz/CosmologyGraph.tsx:36,38`,
`components/viz/HrDiagram.tsx:37`, `components/viz/LightCurveAnalyzer.tsx:31`,
`components/widgets/OverviewCharts.tsx:41,53`, `components/widgets/StatTrend.tsx:38`.

No prop (3 series): `components/lab/BlackbodyChart.tsx:53` (`Line`),
`components/surge/LightcurveLab.tsx:28` (`Line`), `components/viz/SpectrumExplorer.tsx:35` (`Area`).

Library evidence (installed recharts 3.10.1): default `isAnimationActive: 'auto'`
(`lib/cartesian/Line.js:136`, `Area.js:108`); type docs state `'auto'` *"will respect the user's
prefers-reduced-motion system preference"* (`types/cartesian/Line.d.ts:141-142`, `Area.d.ts:149`).
So the 3 unflagged series are **probably** reduced-motion-safe via the library, but they animate
under `no-preference` with library-default `animationDuration` 1500 (Line/Area;
`Line.d.ts:265`/`Area.d.ts:264` defaultProps) and easing `"ease"` — far outside the 150/200/300
token scale. The other 8 series never animate at all, in either mode. The split (8 explicit-off vs
3 implicit-auto) is inconsistent either way. → Q-MOTION-6. (CSS block 4 does not stop JS-driven
Recharts animation; only the library check does — cf. N26 §1.)

### 3.5 Existing tests (static reading only; nothing run in this audit)

- `webapp/e2e/06-math-layout-install.spec.ts:365,419-423` — asserts `.nm-btn` computed
  `transitionDuration` is `0` under `reducedMotion:"reduce"` (the one component CSS block 3 zeroes).
  No other element asserted.
- `webapp/e2e/04-a11y.spec.ts:76` — page usable under reduced motion (390×844 context).
- `webapp/e2e/05-screenshots.spec.ts:20,57,85` — screenshot contexts run under reduce;
  comment claims *"longest declared 300 ms transition"* vs `fadeUp` 600 ms in code (§1) —
  under reduce the framer transform is off per §3.1, which is presumably why settle works; UNVERIFIED.
- `webapp/e2e/17-a11y-names.spec.ts:138` — starfield hidden under reduced motion (guard).
- No e2e/unit test found asserting framer opacity/transform, `layoutId` pill, tooltip, or chart
  animation under reduce. Roadmap-required *"browser reduced-motion test"* (`:155`) remains open.

## 4. Infinite / loop animation inventory

Design contract `astrophysics-design-system.tex:131` says *"no … infinite motion"* — the items
below exist today; whether loading indicators are an accepted exception is a user decision
(Q-MOTION-5), not decided here. Framer `repeat:`: **0 hits** (no framer loops at all).

| # | Loop | Site(s) | Trigger / pause | Under reduce (code-reading) |
|---|---|---|---|---|
| 1 | CSS shimmer `nm-shimmer 1.6s infinite` on `.nm-skeleton::after` | `styles/neumorphism.css:271-277` | whenever `Skeleton` rendered (8 JSX usages: `App.tsx:33-35`, `pages/LabPage.tsx:115,130` fallbacks, `pages/OverviewPage.tsx:156` fallback, `pages/VizPage.tsx:29-30`) | stopped by block 4 (`animation:none !important` + `:292`) |
| 2 | Tailwind `animate-pulse` on the same `Skeleton` element (opacity keyframes) | `components/ui/Skeleton.tsx:9` | same 8 usages — skeleton carries **two stacked infinite animations** (pulse on element + shimmer on `::after`) | stopped by block 4 `animation:none !important` |
| 3 | Tailwind `animate-spin` spinner | `components/ui/NeuButton.tsx:94` | only while `loading` (`:93`) | stopped by block 4 |
| 4 | Canvas rAF starfield drift + twinkle | `components/ui/Starfield.tsx:97,122,136,139` | continuous while relevant; pauses on `visibilitychange` (`:101-106`) and `IntersectionObserver` (`:109-117`) | static frame `:72-81`, but canvas `display:none` via block 4 `:291` |
| 5 | Canvas rAF orbit integration loop | `components/viz/OrbitSimulator.tsx:50,77,125` | while `playing`; pauses when `document.hidden` (`:44-52`) | initial-paused `:17,76`; manual Play overrides (§3.3) |
| 6 | `setInterval` 1000 ms focus countdown | `components/planner/FocusTimer.tsx:55` | only while `running` (`:54`) | not decorative motion; listed for completeness, no token question |

Finite CSS: `@keyframes slide-up` (`index.css:121-124`) played once at `var(--dur-300)` by
`.animate-slide-up` (`:125`), which has **0 usages** in `.tsx` (dead class or reserved) → Q-MOTION-10.
`html { scroll-behavior:smooth }` (`index.css:16`) is motion-adjacent; covered by block 1 above.
No parallax, no 3D/framer `rotateX/Y` loops found (single-shot `rotate` in `ThemeToggle`/`DockBar` only).

## 5. Layout-animation (`layoutId`) hermeticity

- `layoutId` occurrences in `src`: **1** — `components/ui/NeuTabs.tsx:45`,
  `layoutId="neu-tab-pill"`, inline spring `{stiffness:480, damping:38}` (mass not specified in code).
- `LayoutGroup`: 0 usages. `AnimateSharedLayout`: 0. Framer `layout` boolean prop / `layoutPropagation`: 0.
  I.e. the pill's shared-layout scope is the whole React tree by default.
- `<NeuTabs>` instances in app code: **1** (`pages/LearnPage.tsx:447`). The component is publicly
  exported (`components/ui/index.ts:12` re-export). Hermeticity risk is therefore *latent*: a second
  `NeuTabs` instance on the same page would share the literal `layoutId` and the pill would animate
  between unrelated tablists (code-reading; rendered collision UNVERIFIED, no second instance exists today).
- Under `MotionConfig reducedMotion="user"` the pill's layout/transform animation should be switched
  off per §3.1 (transform animations off) — but a `layoutId` element that mounts/unmounts against a
  disabled layout system can behave as plain mount/unmount; rendered behaviour UNVERIFIED → part of Q-MOTION-7.
- Adjacent layout-affecting presence (not `layoutId`): `<AnimatePresence mode="popLayout">` ×3 —
  `pages/ProjectsPage.tsx:146`, `pages/ResourcesPage.tsx:161`, `pages/TasksPage.tsx:312`
  (exiting elements are popped out of layout). The other 6 `AnimatePresence` blocks use default sync
  mode (`ResearchPage.tsx:266`, `ResourcesPage.tsx:242`, `StudiesPage.tsx:135`, `NeuModal.tsx:62`,
  `NeuTooltip.tsx:28`, `CommandPalette.tsx:231`). View Transitions API: 0 hits (roadmap names it; app does not use it).

## 6. Patch sketch, ordered by risk (not applied; see `patch.diff`)

Risk order = (a11y/reduced-motion exposure first), then (token-scale violations with wide blast
radius), then (consistency/dedupe with no behaviour change). Items gated on a Q decision are
marked; nothing here authorises itself.

1. **P0 — behaviour/a11y.** `NeuTooltip.tsx:33`: `0.16` + missing ease → `fade200` (200 ms,
   easeOutExpo). Only site violating scale *and* easing. No Q gate (token already exists, imported pattern common).
2. **P0 — Q-gated.** Retokenize `fadeUp` 0.6→0.3 (`lib/motion.ts:26`): touches every route
   (`Shell.tsx:156`) + 9 more sites; visible change everywhere. Gate: Q-MOTION-1.
   Same gate family: `itemVariants` 0.32→0.3 (`:39`), `modalEnter` 0.24→0.2 (`:19`). Gate: Q-MOTION-2.
3. **P0 — Q-gated.** Reduced-motion framer opacity: if Q-MOTION-3 decides opacity fades must stop
   under reduce, generalise the `NeuProgress.tsx:48-50` pattern (zero duration via
   `useReducedMotion`) — or accept the MotionConfig status quo and record it as policy. Also
   decide the CSS 100 ms remainder (block 4) → Q-MOTION-4. Rendered test required either way (§3.5).
4. **P1 — Tailwind easing, one line.** Add `--default-transition-timing-function: var(--ease-out-expo)`
   to the `@theme` block (`src/index.css:3-8`, next to existing radius tokens). Fixes the easing
   of all 17 `transition-*` primitives + 6 `duration-*` utilities at once, without touching
   components. Duration values already match the scale (150 default / explicit 150/200).
   Rendered computed-style check needed after change (UNVERIFIED today).
5. **P1 — Q-gated.** Recharts: add `isAnimationActive={false}` to the 3 unflagged series
   (`BlackbodyChart.tsx:53`, `LightcurveLab.tsx:28`, `SpectrumExplorer.tsx:35`) to match the
   repo majority — removes the 1500 ms library-default animation under no-preference.
   Gate: Q-MOTION-6 (alternative is explicit `'auto'` + token animationDuration on those 3).
6. **P1 — `NeuTabs` hermeticity.** Move the inline spring to `lib/motion.ts` (e.g. `tabPillSpring`)
   and namespace the `layoutId` per instance (`useId()` prefix or `<LayoutGroup>`).
   Gate: Q-MOTION-7 (only needed if a 2nd instance is planned; cheap insurance either way).
7. **P2 — dedupe, no behaviour change.** `ResourcesPage.tsx:172,249` → `fade200` (already imported);
   `ThemeToggle.tsx:20` → `transitionHover`, `:23` → `fade200`; `RoadmapPage.tsx:128` →
   `{...transitionSmooth, delay:…}`. Removes 5 of 8 inline literals.
8. **P2 — literals to tokens.** `ProgressRing.tsx:21`: `0.3s` → `var(--dur-300)`.
   `index.css:194` 280 ms rule: delete if Q-MOTION-10 confirms dead on the framer element.
9. **P3 — cleanup, Q-gated.** Remove dead `.animate-slide-up`/`slide-up` (`index.css:121-125`) or
   adopt it somewhere; collapse the 3 stagger presets (`lib/motion.ts:30,34,46`) to one
   (delays are not durations — decide scale in Q-MOTION-2); name all 3 springs in `lib/motion.ts`
   under Q-MOTION-8.

## 7. Open questions (flagged, never decided here)

- **Q-MOTION-1** — `fadeUp` at 600 ms (`lib/motion.ts:26`, every route via `Shell.tsx:156`):
  intentional exception to the 150/200/300 scale, or retokenize to 300 ms?
- **Q-MOTION-2** — `modalEnter` 240 ms / `itemVariants` 320 ms: near-miss tolerances allowed, or
  strict scale? Same question for stagger/delay values (0.04–0.06) if they are meant as tokens.
- **Q-MOTION-3** — Under reduced motion, framer opacity fades still run (MotionConfig switches
  *transform* off only, per installed types). Acceptable policy, or must durations go to 0 under
  reduce everywhere (generalising `NeuProgress`)? Needs the rendered test in §3.5 either way.
- **Q-MOTION-4** — Global CSS reduced block leaves `transition-duration: 100ms` (neumorphism `:290`)
  while high-contrast block uses `0.01ms` and `.nm-btn` uses `none`: unify to 0, or is a 100 ms
  state-change ease intentional?
- **Q-MOTION-5** — Design system `:131` forbids infinite motion; app has infinite shimmer+pulse
  (Skeleton), spin (loading), starfield drift, orbit loop. Are loading-state loops exempt?
  Is the starfield's reduced-mode static frame (currently hidden by CSS anyway) the intended end state?
- **Q-MOTION-6** — Charts: unify on explicit `isAnimationActive={false}` (8 sites today, kills the
  1500 ms default animation) or on explicit `'auto'` with token duration (3 sites today)?
- **Q-MOTION-7** — Is a second `NeuTabs` instance planned? If yes, per-instance `layoutId`
  namespacing (P1.6) becomes required; also verify pill behaviour under reduce in a rendered test.
- **Q-MOTION-8** — Springs have no duration/easing token equivalent: exempt by policy, or define
  named spring tokens in `lib/motion.ts` (today: 3 parameter sets — `springTap`, `dockMorph`,
  NeuTabs inline)?
- **Q-MOTION-9** — `OrbitSimulator`: manual Play under OS reduced-motion currently animates.
  Acceptable as explicit user consent, or should reduce block playback entirely?
- **Q-MOTION-10** — Dead motion CSS: `.animate-slide-up` (0 usages) and `index.css:194` 280 ms
  `.page-transition` rule on a JS-animated element — delete, or keep for a planned use?

## 8. Verification limits of this audit

Static only, per instructions. Not verified: any rendered/computed-style value (Tailwind default
easing actually applied, cascade winner on dual-transition elements, MotionConfig effect on
`layoutId` pill and on opacity, Recharts `'auto'` in a real browser, starfield hidden-vs-static).
Next node should run the roadmap's browser reduced-motion test before/after any patch from §6.
