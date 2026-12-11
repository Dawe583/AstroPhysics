# 60fps.design pattern mining for AstroPhysics

Source: https://60fps.design (catalog of recorded iOS UI animations, 2193 shots at fetch time).
Slice: element/pattern shots most relevant to AstroPhysics (React 19 + Vite PWA, Czech UI, `neu-` design system, dark/light, `prefers-reduced-motion` respected).
Date: 2026-12-11. Worktree: `.worktrees/pwa-ipad`.

## 1. Method, evidence and limits

What a public shot page actually exposes (verified on 17 detail pages):

- Title, one-paragraph prose summary, and a tag list ("Interaction: Bottom Sheet, Card, Fade, Modal, Slide, Spring Physics, Tap").
- A recorded video (mp4 via Gumlet) and "Copy prompt" / "Copy link" controls.
- Related shots and app links.

What it does **not** expose publicly: a numeric frame-by-frame table (keyframes, ms, spring stiffness/damping). The "Copy prompt" control and the filter note "Access all shot filters with PRO subscription" indicate that the machine-readable breakdown is a PRO feature. The prose is written by the curators and is the only text evidence available without an account.

Consequence for this report, stated honestly:

- **Stated** = what the page text says (motion vocabulary, sequencing, reversibility, overshoot).
- **Derived recipe** = my design proposal with concrete tokens. These numbers are *inferred from the prose/tags plus the existing AstroPhysics motion tokens*, not measured from the videos. They must be tuned in the browser before shipping.
- Every shot is video-first; none has a public text breakdown. Thin/rich notes below only reflect how much prose the curators wrote.

Fetch log (29 requests, 28 unique URLs, cap was ~25 - overrun noted: 1 duplicate HTML probe + 4 extra detail pages; no further fetches made):

Home + categories: `/`, `/shots/filter/bottom-sheet`, `/toast`, `/tabs`, `/segmented-control`, `/slider`, `/checkmark`, `/progress`, `/success-state`, `/empty`, `/spring-physics`.
Details: `plasma-transaction-detail-sheet-open-interaction`, `cmra-bottom-sheet-logo-variant-flip-interaction`, `duolingo-copy-link-toast-bounce-interaction`, `x-tabs-text-morph-swipe-interaction`, `airbnb-tactile-tab-button-interaction`, `harvee-tab-switch-graph-morph-interaction`, `cred-ticket-pop-on-slider-interaction`, `habitastic-daily-check-in-timeline-scroll-interaction`, `apple-tv-add-to-watchlist-check-path-animation`, `burnbar-progress-and-confetti-animation`, `opal-code-copied-text-pop-interaction`, `fold-cards-empty-state-animation`, `district-something-went-wrong-empty-state-animation`, `numo-toast-slide-interaction`, `duolingo-battery-fill-up-interaction`, `revolut-card-ready-animation`, `detail-tab-switch-morph-interaction`.
Duplicate probe: the Plasma sheet page fetched once more as HTML to check for hidden breakdown text (none found).

Existing AstroPhysics motion inventory used as the anchor (from `webapp/src/lib/motion.ts` and `webapp/src/styles/tokens.css`):

```ts
easeOutExpo        [0.16, 1, 0.3, 1]        // == --ease-out-expo
transitionHover    { duration: 0.15 }
transitionOpen     { duration: 0.2 }        // palette, sheet, modal
modalEnter         { duration: 0.24 }       // dialogs and sheets
transitionSmooth   { duration: 0.3 }
springTap          { type: "spring", stiffness: 420, damping: 30, mass: 0.9 }
dockMorph          { type: "spring", stiffness: 380, damping: 30, mass: 0.8 }
```

`--dur-150 | --dur-200 | --dur-300` exist as CSS tokens. `NeuTabs` already uses an inline `layoutId` pill with spring `480/38`.

## 2. Category shortlist (12)

| # | Category | Filter URL | Why it matters for AstroPhysics | Fetched |
|---|----------|------------|--------------------------------|---------|
| 1 | Bottom Sheet | `/shots/filter/bottom-sheet` | `MenuSheet` (vaul drawer), mobile branch of `NeuModal`, any lab detail sheet | yes |
| 2 | Modal | `/shots/filter/modal` | `NeuModal`, `SettingsModal`, `ShortcutsHelp` | no (budget) |
| 3 | Toast | `/shots/filter/toast` | sonner `Toaster` in `App.tsx`; every save/copy/logout confirmation | yes |
| 4 | Tabs | `/shots/filter/tabs` | `NeuTabs`, `DockBar`, research panels (`LibraryPanel`, `DiaryPanel`, `ObsLogPanel`) | yes |
| 5 | Segmented Control | `/shots/filter/segmented-control` | theme/language/high-contrast toggles, lab mode switches, chart range pickers | yes |
| 6 | Slider | `/shots/filter/slider` | `MassRadiusPanel`, `SnrCalculator`, `LightcurveLab`, `UnitConverter`, `WorkbenchCalcs` | yes |
| 7 | Picker | `/shots/filter/picker` | date/unit/sort pickers in labs and planner | no (budget) |
| 8 | Checkmark | `/shots/filter/checkmark` | task done (`TaskKanban`), studies done, tour steps, read/favorite toggles | yes |
| 9 | Progress | `/shots/filter/progress` | `NeuProgress`, `ProgressRing`, `FocusTimer`, `StreakHeatmap`, `StudyHeatmap` | yes |
| 10 | Success State | `/shots/filter/success-state` | auth success, exercise solved, weekly review, install page | yes |
| 11 | Empty State | `/shots/filter/empty` | `EmptyState.tsx` across library/diary/logs; command palette "Nic nenalezeno" | yes |
| 12 | Spring Physics | `/shots/filter/spring-physics` | cross-cutting vocabulary for all of the above | yes |

Also relevant but out of budget: Search (command palette), Badge, Counter, Tooltip, Widget, Error State, Loading, Streak, Timer.

## 3. Deep notes

Legend: **Stated** (page text) / **Derived recipe** (proposal, not measured) / **App** / **Sketch** / **Motion-safety** (`useReducedMotion` branch + a11y must be preserved).

### 3.1 Sheets and overlays

#### 1. Plasma Transaction Detail Sheet Open Interaction
URL: https://60fps.design/shots/plasma-transaction-detail-sheet-open-interaction (2165)

- **Stated**: tapping a transaction row opens a card-like detail sheet that slides up from the bottom edge with a subtle spring; the screen behind dims and recedes; the sheet shows purchase details, cashback, card id, help actions. Tags: bottom-sheet, card, fade, modal, slide, spring-physics, tap.
- **Text depth**: thin summary, no timing data.
- **Derived recipe**: scrim opacity 0→1 in 200 ms `easeOutExpo`; background content `scale 1→0.97, y 0→8, opacity 1→0.9` in 240 ms; sheet `y 100%→0` with spring `{ stiffness: 320, damping: 34, mass: 1 }` (settles ≈380 ms, little visible overshoot); sheet radius transitions to `var(--r-lg)` at the top; drag handle fades in 120 ms after 80 ms delay.
- **App**: `MenuSheet` (vaul already owns the drag), mobile `NeuModal` (`items-end` branch), any future lab detail sheet. Add the "background recede" to the modal backdrop wrapper, not to the page content itself.
- **Sketch**:

```tsx
const sheet = { type: "spring", stiffness: 320, damping: 34, mass: 1 } as const;
<motion.div
  initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
  transition={reduceMotion ? { duration: 0.15 } : sheet}
  drag="y" dragConstraints={{ top: 0 }} dragElastic={0.2}
/>
```

- **Motion-safety**: reduced motion → opacity-only 150 ms, no scale on the background; focus trap and `aria-modal` stay exactly as `NeuModal` has them today.

#### 2. CMRA Bottom Sheet Logo Variant Flip
URL: https://60fps.design/shots/cmra-bottom-sheet-logo-variant-flip-interaction (2185)

- **Stated**: at the top of an onboarding sheet the central app icon does a snappy 3D horizontal flip; during the 180° y-rotation a blue camera badge becomes a yellow brand badge. Tags: 3d, bottom-sheet, flip, icon, logo, onboarding, spring-physics.
- **Text depth**: summary, no timing data.
- **Derived recipe**: container `perspective: 600px`; `rotateY 0→180°` over ≈420 ms with spring `{ stiffness: 260, damping: 22 }` (≈6° overshoot); `scale 1→1.08→1` peaking at 50%; front/back faces `backface-visibility: hidden`; badge color crossfades 120 ms at the midpoint.
- **App**: `SettingsModal` header mark, `OnboardingTour` logo step, Topbar brand on first load, auth success card. Keep it to one element - a 3D flip on every icon would be noise.
- **Sketch**:

```tsx
<motion.div style={{ transformStyle: "preserve-3d", perspective: 600 }}
  animate={{ rotateY: 180 }} transition={{ type: "spring", stiffness: 260, damping: 22 }}>
  <div style={{ backfaceVisibility: "hidden" }}>{blueBadge}</div>
  <div style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>{yellowBadge}</div>
</motion.div>
```

- **Motion-safety**: reduced motion → 120 ms crossfade between the two badges; never animate a logo that is the only signifier of state.

### 3.2 Toasts and micro-feedback

#### 3. Duolingo Copy Link Toast Bounce
URL: https://60fps.design/shots/duolingo-copy-link-toast-bounce-interaction (1864)

- **Stated**: after tapping "Copy link" in the QR modal, a dark "Profile link copied" toast slides up from the bottom edge; distinct spring curve with a slight overshoot before settling; playful. Tags: bounce, button, grow, morph, reveal, slide, spring-physics, tap, text, toast.
- **Text depth**: rich summary (explicitly mentions overshoot), no numbers.
- **Derived recipe**: enter `y 24→0, opacity 0→1, scale 0.92→1` with spring `{ stiffness: 500, damping: 24, mass: 0.8 }` (≈260 ms, 3-4 px overshoot); exit `y 8, opacity 0` 140 ms `easeOutExpo`; auto-dismiss 2.4 s, paused while hovered/focused; leading icon pops `scale 0.6→1.1→1` 60 ms after the text.
- **App**: sonner `Toaster` configured in `App.tsx` (used by `AccountSection` for "Připojeno.", "Účet vytvořen.", "Odhlášeno - data zůstávají v prohlížeči."). Also copy-link actions in `JournalExportPanel` and settings.
- **Sketch**:

```tsx
<Toaster toastOptions={{ duration: 2400, className: "nm-toast" }} />
```

```css
.nm-toast { animation: nm-toast-in 260ms cubic-bezier(.34,1.56,.64,1); }
@keyframes nm-toast-in { from { transform: translateY(24px) scale(.92); opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .nm-toast { animation: none } }
```

- **Motion-safety**: sonner keeps `aria-live`; do not move focus to the toast; keep the text change as the only confirmation (motion is decorative).

#### 4. Numo Toast Slide Interaction
URL: https://60fps.design/shots/numo-toast-slide-interaction (1127)

- **Stated**: pill reward toast slides down from the top bezel over a segmented progress bar, shows "+10 XP Create profile", pauses, then retracts to reveal the bar; snappy spring with subtle overshoot. Tags: badge, gamification, mascot, onboarding, progress, reveal, reward, slide, spring, toast.
- **Text depth**: rich summary.
- **Derived recipe**: enter `y -48→0` spring `{ stiffness: 480, damping: 26, mass: 0.8 }` ≈240 ms; hold 1.8-2.4 s; exit `y -48` 220 ms `easeOutExpo`; the progress bar underneath stays mounted (no layout shift); toast has `nm-raised` + pill radius.
- **App**: top-position sonner toasts for XP/streak events (`StudyOdeExercise`, `WeeklyReview`), install/offline notices. On mobile keep it below the Topbar controls so it never covers the theme toggle.
- **Sketch**: same sonner hook with `position="top-center"`; CSS keyframes mirror of shot 3 with negative Y.
- **Motion-safety**: reduced motion → simple 150 ms fade; never auto-dismiss a message that carries an action.

#### 5. Opal Code Copied Text Pop
URL: https://60fps.design/shots/opal-code-copied-text-pop-interaction (2049)

- **Stated**: tapping a referral code turns its characters into individually tilted tiles spelling "COPIED"; letters scale with organic overshoot and subtle random rotations before settling. Tags: bounce, card, grow, invite, reveal, reward, shrink, spring, stagger, success-state, tap, text.
- **Text depth**: rich summary.
- **Derived recipe**: split into per-character spans with fixed width (`ch` or inline-grid) to avoid layout shift; old chars exit `scale 1→0.6, opacity→0` 120 ms staggered 15 ms; tiles enter `scale 0.5→1.08→1` spring `{ stiffness: 500, damping: 20, mass: 0.7 }`, rotation random in `-8..8deg`, stagger 22 ms; revert after 1.2 s.
- **App**: copy buttons for referral/invite codes and share links (settings/account, `JournalExportPanel`), plus the "Zkopírováno" confirmation. Do not replace the toast - this is an inline variant for short codes only.
- **Sketch**:

```tsx
{"COPIED".split("").map((c, i) => (
  <motion.span key={i} className="nm-raised-sm inline-grid place-items-center rounded-md"
    initial={{ scale: 0.5, opacity: 0, rotate: 0 }}
    animate={{ scale: 1, opacity: 1, rotate: ((i * 37) % 13) - 6 }}
    transition={{ type: "spring", stiffness: 500, damping: 20, delay: i * 0.022 }}>{c}</motion.span>
))}
```

- **Motion-safety**: announce "Zkopírováno" once via `aria-live="polite"`; per-tile motion is decorative and skipped under reduced motion (instant text swap).

### 3.3 Tabs, segmented controls and content morphs

#### 6. X Tabs Text Morph Swipe Interaction
URL: https://60fps.design/shots/x-tabs-text-morph-swipe-interaction (2045)

- **Stated**: swiping horizontally between profile sub-tabs morphs and slides the active indicator; inactive tabs show only icons, the active pill expands to reveal the text label with morphing and crossfading. Tags: fade, icon, morph, segmented-control, slide, swipe, tabs, text.
- **Text depth**: rich summary.
- **Derived recipe**: shared `layoutId` pill, spring `{ stiffness: 480, damping: 38 }` (matches `NeuTabs` today); label width `0→auto` via layout animation, opacity 0→1 in 120 ms delayed 60 ms; icon `translateX -2→0`; swipe gesture: drag with a 25% width threshold to commit, otherwise spring back.
- **App**: `NeuTabs` (the pill already exists - add the icon-only → icon+label expansion for narrow viewports), `DockBar`, Topbar filter segments, `MassRadiusPanel` sort switch.
- **Sketch**:

```tsx
{selected && <motion.span layoutId={`pill-${id}`} className="absolute inset-0 rounded-nm-sm"
  transition={{ type: "spring", stiffness: 480, damping: 38 }} />}
<AnimatePresence initial={false}>
  {selected && <motion.span initial={{ width: 0, opacity: 0 }} animate={{ width: "auto", opacity: 1 }}
    exit={{ width: 0, opacity: 0 }} className="overflow-hidden whitespace-nowrap">{label}</motion.span>}
</AnimatePresence>
```

- **Motion-safety**: the label must remain in the accessible name even when visually collapsed (`aria-label` on the tab); reduced motion → pill jumps, text swaps instantly.

#### 7. Airbnb Tactile Tab Button Interaction
URL: https://60fps.design/shots/airbnb-tactile-tab-button-interaction (2076)

- **Stated**: tapping a tab scales the button down slightly for tactile feedback; active state (subtle border + light background) shifts; the content area cuts instantly to skeleton loaders, then real cards slide and fade upward staggered. Tags: button, card, fade, loading, morph, search, segmented-control, slide, spring, stagger, tabs, tap.
- **Text depth**: rich summary.
- **Derived recipe**: press `scale 1→0.96` 90 ms ease-out, release spring `springTap` (420/30/0.9); active pill `layoutId` spring 480/38; content swap is *instant* to `Skeleton` (no crossfade - that is what makes it feel fast); cards `y 12→0, opacity 0→1` 260 ms `easeOutExpo`, stagger 40 ms, cap 6 items.
- **App**: `NeuTabs` + tab panels (`LibraryPanel`, `DiaryPanel`, `ObsLogPanel`), command palette result list (already staggers with `itemVariants`/`useStagger`), dashboard widgets (`OverviewCharts`) while data loads.
- **Sketch**: reuse `useStagger()` + `itemVariants` from `lib/motion.ts`; `Skeleton.tsx` already has `animate-pulse` - consider replacing pulse with the shimmer below.
- **Motion-safety**: skeleton has `role="status"` + Czech label already; keep it; reduced motion → no stagger, no slide, only opacity.

#### 8. Detail Tab Switch Morph Interaction
URL: https://60fps.design/shots/detail-tab-switch-morph-interaction (1703)

- **Stated**: switching "Talking Head"/"Podcast" tabs slides the indicator with a springy morph; the video preview card morphs aspect ratio vertical↔horizontal with crossfading content; the settings list below collapses/expands, irrelevant rows sliding and fading out staggered. Tags: ai, card, fade, morph, show/hide, spring, tabs, tap, text, video.
- **Text depth**: rich summary.
- **Derived recipe**: pill `layoutId` spring 480/38; card uses framer `layout` so width/height interpolate (spring `{ stiffness: 300, damping: 32 }`); inner content crossfades 140 ms at 60% of the morph; settings rows enter/exit with `height: auto` + stagger 30 ms, exit 120 ms.
- **App**: `NeuTabs` panels everywhere, `SettingsModal` sections, `StudioPanel` mode switch, `WorkbenchCalcs` calculator tabs, `MassRadiusPanel` view modes.
- **Sketch**:

```tsx
<motion.div layout transition={{ type: "spring", stiffness: 300, damping: 32 }}>
  <AnimatePresence mode="popLayout" initial={false}>{content}</AnimatePresence>
</motion.div>
```

- **Motion-safety**: `layout` animations can trigger vestibular issues - gate on `useReducedMotion` and fall back to instant swap; never animate `height` on the focusable rows while focus is inside (move focus first).

#### 9. Harvee Tab Switch Graph Morph Interaction
URL: https://60fps.design/shots/harvee-tab-switch-graph-morph-interaction (1681)

- **Stated**: switching "7 Days"/"4 Weeks" morphs the whole dashboard: the dot-matrix graph reorganizes its grid (daily hourly → weekly), donut segments animate stroke lengths, labels crossfade, fluid spring physics. Tags: calendar, counter, fade, graph, morph, segmented-control, slide, spring, stats, tabs, tap.
- **Text depth**: rich summary.
- **Derived recipe**: interpolate datasets with `t 0→1` over 350 ms `easeOutExpo`; each dot lerps x/y/opacity with an 8 ms column stagger; donut `strokeDashoffset` spring `{ stiffness: 140, damping: 24 }` or 400 ms expo; labels crossfade 120 ms with a 2 px y shift; container height animates via `layout` to avoid a jump.
- **App**: `OverviewCharts`, `StudioCharts`, `StudyHeatmap` (7d/4w is literally the same switch), `StreakHeatmap`, `HrDiagram`, `CosmologyGraph` range change.
- **Sketch**: for SVG, keep path point counts equal and animate `d` with a `useSpring` on numeric arrays; for dot matrices, animate each `<circle>` with derived values:

```tsx
const t = useSpring(0, { stiffness: 140, damping: 24 });
useEffect(() => { t.set(target ? 1 : 0) }, [target]);
const cx = useTransform(t, [0, 1], [from.x, to.x]);
```

- **Motion-safety**: SVG morphs are decorative; the new numbers must also be rendered as text (and announced if they are the result of a user action); reduced motion → instant data swap.

### 3.4 Sliders and pickers

#### 10. CRED Ticket Pop on Slider Interaction
URL: https://60fps.design/shots/cred-ticket-pop-on-slider-interaction (2122)

- **Stated**: dragging a metallic thumb adjusts ticket count and price; miniature golden ticket particles pop upward with spring physics; counter and button total update with smooth numerical shifts. Tags: button, counter, drag, gamification, particles, reward, scrub, skeuomorphic, slider, spring, text, ticker, toast.
- **Text depth**: rich summary.
- **Derived recipe**: thumb `scale 1→1.12` on grab (120 ms) with shadow lift; track fill follows the pointer 1:1 (no easing while dragging); value ticker uses tabular numerals (`tnum` class exists), 90 ms per step, old digit `y 6→0, opacity`; particles only on detent crossing: 4-8 spans, each `y 0→-26px, x ±14, scale 0.7→0.4, opacity 1→0` 420 ms ease-out, stagger 30 ms; optional ring pulse `scale 1→1.6, opacity 0.4→0` 300 ms.
- **App**: `MassRadiusPanel` (mass/radius), `SnrCalculator`, `LightcurveLab` (exposure), `UnitConverter`, `WorkbenchCalcs`, `CalcCard` inputs.
- **Sketch**:

```tsx
const particles = useMemo(() => Array.from({ length: 6 }, (_, i) => ({ x: (i - 2.5) * 6, delay: i * 0.03 })), [detent]);
```

- **Motion-safety**: thumb has `role="slider"` + `aria-valuenow/valuemin/valuemax/aria-valuetext`; keyboard arrows must work identically; particles skipped under reduced motion; never gate the value update on the animation.

#### 11. Habitastic Daily Check-in Timeline Scroll
URL: https://60fps.design/shots/habitastic-daily-check-in-timeline-scroll-interaction (1827)

- **Stated**: horizontal ruler timeline for daily check-ins; drag/scrub with momentum and deceleration; a green highlight bar marks active periods and moves off-screen as the timeline scrolls (50, 75, 300); ticks and numeric labels scale and slide fluidly - tactile, high-precision. Tags: drag, graph, picker, progress, scroll, scrub, slide, slider, stats.
- **Text depth**: rich summary.
- **Derived recipe**: use native horizontal scroll + `scroll-snap-type: x mandatory` for momentum (cheapest, no JS inertia); a fixed center needle; per-tick `scale 0.8→1.15` and `opacity 0.35→1` based on distance from center (rAF-throttled scroll listener), 120 ms ease-out; green period band as an absolutely positioned segment whose width springs on range change; selection label crossfades 100 ms with tabular numerals.
- **App**: `StreakHeatmap`/`StudyHeatmap` scrub, `FocusTimer` duration picker, calendar filter (like Fold's year/month swipe), `EphemerisPanel` date scrub.
- **Sketch**:

```css
.nm-ruler { overflow-x: auto; scroll-snap-type: x mandatory; overscroll-behavior-x: contain; }
.nm-ruler > * { scroll-snap-align: center; }
```

- **Motion-safety**: this is a real input - keyboard (Home/End/arrows) and direct input must both update the value; reduced motion → snapping without scale/opacity modulation.

### 3.5 Progress, reward and success

#### 12. BurnBar Progress and Confetti Animation
URL: https://60fps.design/shots/burnbar-progress-and-confetti-animation (1987)

- **Stated**: flame-tipped progress bar fills left to right; on completion the screen swaps to a dashboard; confetti bursts from the center; drink counter 1.6→2.5 and calorie counter 488→753 tick up; the liquid in the glass rises; a small glass icon flies across. Tags: confetti, counter, gamification, illustration, loading, particles, progress, reward, slider, success-state, text, ticker.
- **Text depth**: rich summary.
- **Derived recipe**: fill width 300 ms `easeOutExpo` (`transitionSmooth`), flame flicker idle `scale 1↔1.04 / opacity` 900 ms alternate; screen swap crossfade 200 ms with content `y 12→0` stagger 60 ms; counters 700 ms `easeOutExpo` (spring on the number, render rounded); confetti 30-50 particles, 800-1400 ms, gravity ≈900 px/s², radial velocity 200-500 px/s, rotation 0-720°, fade in the last 30%; icon fly via a two-phase keyframe or `offsetPath`.
- **App**: `FocusTimer` completion, `WeeklyReview`/`WeeklyReflection`, `MonthlyGoals` completion, `StudyOdeExercise` solved, streak widget.
- **Sketch**: keep the existing `ProgressRing`/`NeuProgress` for the bar; confetti as absolutely positioned spans with Web Animations API (`el.animate([...], { duration, easing })`) - no dependency needed.

```ts
el.animate([
  { transform: "translate(0,0) rotate(0)", opacity: 1 },
  { transform: `translate(${vx}px, ${vy}px) rotate(${rot}deg)`, opacity: 0 },
], { duration: 900, easing: "cubic-bezier(.2,.6,.3,1)" });
```

- **Motion-safety**: confetti is the classic trigger for vestibular disorders - always skip under reduced motion; success must still be conveyed by text + `role="status"`; cap particles on low-end iPads.

#### 13. Duolingo Battery Fill Up Interaction
URL: https://60fps.design/shots/duolingo-battery-fill-up-interaction (2114)

- **Stated**: after solving the puzzle a success banner slides up while an oversized pink battery scales in with spring overshoot and particle bursts; the icon then shrinks and arcs to the top-right energy counter, which punches and increments 18→19. Tags: badge, bottom-sheet, bounce, button, counter, gamification, grow, mascot, particles, progress, reward, slide, spring, success, tap.
- **Text depth**: rich summary.
- **Derived recipe**: banner `y 24→0` spring 420/28; battery `scale 0→1.15→1` spring `{ 380, 16, 0.9 }` 320 ms + 2 glow rings; 10 spark particles radial 240 ms stagger 20 ms; fly-to-counter 480 ms `cubic-bezier(.3,.7,.2,1)` with scale `1→0.35`; counter punch `scale 1→1.2→1` spring 600/20, number swap 80 ms slide.
- **App**: gamification surfaces - `StudyHeatmap` streak, `WeeklyReview` XP, `ProgressRing` completion, Topbar badge.
- **Sketch**: measure the target with `getBoundingClientRect()` and animate a fixed-position clone (FLIP), then swap the real counter. Keep the clone `aria-hidden`.

```tsx
const r = targetRef.current!.getBoundingClientRect();
<motion.span aria-hidden className="fixed" style={{ left: r.left, top: r.top }}
  initial={{ x: fromX, y: fromY, scale: 1 }} animate={{ x: 0, y: 0, scale: 0.35 }}
  transition={{ duration: 0.48, ease: [0.3, 0.7, 0.2, 1] }} />
```

- **Motion-safety**: reduced motion → counter increments with a 150 ms fade; the number is the message.

#### 14. Revolut Card Ready Animation
URL: https://60fps.design/shots/revolut-card-ready-animation (2138)

- **Stated**: a large magenta gradient surface condenses into an angled 3D card; the card rotates into perspective and settles upper-center against a dark spiral background; success copy and the "Continue" CTA slide up and fade in. Tags: 3d, button, card, fade, onboarding, parallax, reveal, showcase, slide, spring, stagger, success, text.
- **Text depth**: rich summary.
- **Derived recipe**: phase 1 (0-200 ms) blob `scale 1→0.7`, radius → card radius, `rotateX 0→12°`; phase 2 (200-520 ms) card `rotateY -18→0, rotateX 12→8, y -12→0` spring `{ 220, 24 }`, shadow grows; copy `fadeUp` 300 ms delayed 320 ms, CTA delayed 400 ms (reuse `fadeUp` custom index); spiral background parallax 2 px on pointer (hover-capable only).
- **App**: auth success, onboarding completion (`OnboardingTour` final step), `SettingsModal` "Připojeno" state, install success page.
- **Sketch**: `transformPerspective: 900` on the wrapper; layered gradients via existing `--nm-accent`/`--nm-accent-2` tokens so both themes work.
- **Motion-safety**: reduced motion → crossfade card and copy; no parallax on touch (`useCanHover` exists).

### 3.6 Checkmark

#### 15. Apple TV Add to Watchlist Check Path Animation
URL: https://60fps.design/shots/apple-tv-add-to-watchlist-check-path-animation (1702)

- **Stated**: tapping the watchlist button morphs "+" into "✓"; strokes shift, rotate, resize; subtle springy bounce; tapping again reverses; container size unchanged. Tags: apple, button, checkmark, icon, morph, quick-actions, spring, success-state, tap.
- **Text depth**: summary.
- **Derived recipe**: two SVG paths with identical command counts if true morph is desired (e.g. both `M ... L ... L ...`); otherwise crossfade with `rotate -8→0°` and `scale 0.9→1` over 180 ms; pop `scale 1→1.12→1` spring `{ 500, 18 }`; color `--nm-muted → --nm-green` 150 ms; reverse on second tap.
- **App**: task completion (`TaskKanban`), study completion, `OnboardingTour` step ticks, read/favorite toggles in `LibraryPanel`, any `NeuBadge` "done" affordance.
- **Sketch**:

```tsx
<motion.button aria-pressed={done} onClick={() => setDone(!done)} className="nm-btn">
  <AnimatePresence mode="wait" initial={false}>
    <motion.span key={done ? "check" : "plus"} initial={{ scale: 0.9, rotate: -8, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }} exit={{ scale: 0.9, rotate: 8, opacity: 0 }}
      transition={{ type: "spring", stiffness: 500, damping: 18 }}>
      {done ? <Check size={17} /> : <Plus size={17} />}
    </motion.span>
  </AnimatePresence>
</motion.button>
```

- **Motion-safety**: `aria-pressed` carries the state; the icon swap must not be the only signal; reduced motion → instant swap with color change.

### 3.7 Empty and error states

#### 16. Fold Cards Empty State Animation
URL: https://60fps.design/shots/fold-cards-empty-state-animation (1935)

- **Stated**: an idle illustration on an empty screen: a credit card slides up and down out of a pocket in a continuous breathing loop, adding life without fatigue. Tags: card, empty-state, idle-animation, illustration.
- **Text depth**: summary.
- **Derived recipe**: 3.2 s `ease-in-out` infinite alternate, `y 0→-6px`, shadow opacity 0.15→0.25 in sync; pause when the tab is hidden or the element leaves the viewport; mask via `overflow: hidden` + rounded pocket.
- **App**: `EmptyState.tsx` (icon slot can host a small illustration), library/diary/logs panels, command palette "Nic nenalezeno".
- **Sketch**:

```css
@media (prefers-reduced-motion: no-preference) {
  .nm-breathing { animation: nm-breathe 3.2s ease-in-out infinite alternate; }
  @keyframes nm-breathe { to { transform: translateY(-6px) } }
}
```

- **Motion-safety**: pure decoration; no motion under reduced motion; keep `role="status"` and the Czech text.

#### 17. District Something Went Wrong Empty State Animation
URL: https://60fps.design/shots/district-something-went-wrong-empty-state-animation (1933)

- **Stated**: a purple car drives in from the left, decelerates with a springy tilt and stops centered; smoke puffs rise from the hood and fade; below, static error text and a "Try again" button. Tags: bounce, button, empty-state, error-state, fade, idle-animation, illustration, particles.
- **Text depth**: summary.
- **Derived recipe**: car `x -48→0` 420 ms spring `{ 200, 18 }` with `rotate -2→0°` and squash `scaleX 1.05→1`; 3 smoke puffs `scale 0.4→1.2, y 0→-10, opacity 0.5→0` 1.4 s ease-out stagger 180 ms, loop twice then stop; text/CTA use existing `fadeUp` delayed 150 ms; retry press `springTap`.
- **App**: `ErrorBoundary.tsx`, error variant of `EmptyState`, offline state when the API is unreachable.
- **Sketch**: inline SVG + framer variants; `Smoke` as three absolutely positioned circles with a shared `animate` and per-index delay.
- **Motion-safety**: one-shot animation, not an infinite loop; reduced motion → fade-in only; the "Zkusit znovu" button must be focusable as soon as the text is visible.

## 4. Cross-cutting token proposal

Add to `webapp/src/lib/motion.ts` (names follow the existing style):

| Token | Value | Used by |
|-------|-------|---------|
| `springSheet` | `{ type: "spring", stiffness: 320, damping: 34, mass: 1 }` | MenuSheet, mobile NeuModal |
| `springToast` | `{ type: "spring", stiffness: 500, damping: 24, mass: 0.8 }` | sonner enter |
| `springPill` | `{ type: "spring", stiffness: 480, damping: 38 }` | NeuTabs (extract the inline value) |
| `springPop` | `{ type: "spring", stiffness: 500, damping: 18 }` | checkmark, badge punch |
| `springCounter` | `{ type: "spring", stiffness: 600, damping: 20 }` | number punches |
| `exitFast` | `{ duration: 0.14, ease: easeOutExpo }` | toast/card exits |
| `pressScale` | `{ scale: 0.96 }` target + `springTap` release | every tappable |

CSS additions in `tokens.css`: `--dur-140`, `--dur-240`, `--dur-420` only if a keyframe needs them; otherwise reuse `--dur-150/200/300`.

Global policy, matching how the codebase already works:

1. Every animated component branches on `useReducedMotion()` (framer) or wraps keyframes in `@media (prefers-reduced-motion: no-preference)` (CSS). Reduced variants: opacity-only, 120-150 ms, no transforms except a ≤4 px fade-up.
2. Motion never carries meaning alone: toasts keep `aria-live`, checkmarks keep `aria-pressed`, progress keeps `aria-valuenow`, tab labels stay in the accessible name.
3. Exit animations must not delay focus restoration (`NeuModal` restores focus in the effect cleanup - keep it).
4. No infinite loops except idle illustrations, and those pause offscreen/hidden.

## 5. Adoption backlog (highest impact first)

| Rank | Pattern | Target | Effort | Why |
|------|---------|--------|--------|-----|
| 1 | Toast enter/exit spring | sonner `Toaster` in `App.tsx` | S | Seen after almost every action; today it is default sonner motion |
| 2 | Sheet spring + background recede | `MenuSheet`, mobile `NeuModal` | M | The overlay is the app's most-used surface; small change, big perceived quality |
| 3 | Segmented pill morph + icon/label expansion | `NeuTabs`, `DockBar` | S | Core navigation on every page; the pill already exists |
| 4 | Tab content: instant skeleton → staggered cards | tab panels, `OverviewCharts` | M | Makes data loads feel faster, not slower |
| 5 | Progress fill + counter tick | `NeuProgress`, `ProgressRing`, `FocusTimer` | S | Progress is a core widget family; current fills are single-easing only |
| 6 | Plus→check morph | `TaskKanban`, studies, tour steps | S | The most repeated "success" micro-moment |
| 7 | Success burst (confetti-lite) | `FocusTimer`, `WeeklyReview`, `MonthlyGoals` | M | Memorable milestone moment; must ship with reduced-motion off-switch |
| 8 | Slider tactile feedback (thumb grow, ticker, optional particles) | `MassRadiusPanel`, `SnrCalculator`, `LightcurveLab` | M | Labs are where precision matters; feedback must not delay the value |
| 9 | Chart morph between ranges | `StudyHeatmap`, `OverviewCharts`, `HrDiagram` | L | High value but SVG morphing is the riskiest; start with the donut/bar cases |
| 10 | Timeline scrub momentum | heatmap scrub, `FocusTimer` picker | M | Native scroll-snap keeps it cheap |
| 11 | Empty-state breathing illustration | `EmptyState` | S | Turns dead screens into a living one with 10 lines of CSS |
| 12 | Error state with retry | `ErrorBoundary`, offline state | M | Needs an illustration decision (brand), not just motion |
| 13 | Copy-code text pop | invite/share codes | S | Delightful but niche; depends on where codes are shown |
| 14 | Card-ready 3D reveal | auth success, onboarding end, install page | M | Onboarding-only; theme-dependent gradients need both-mode review |
| 15 | Logo 3D flip | `SettingsModal`, `OnboardingTour` | S | Nice detail; lowest frequency |

Suggested first PR: ranks 1 + 3 + 5 (S effort, highest frequency), with a `motion.ts` token extraction and tests for the reduced-motion branches.

## 6. Flagged shots (video-only, no public text breakdown)

All 17 researched shots are video-first. None exposes a frame table, spring parameters or durations in public HTML; the only text is the curator summary plus tags. Pages with the thinnest text: Plasma Transaction Detail Sheet Open (one sentence), Apple TV Add to Watchlist Check Path, Fold Cards Empty State, CMRA Bottom Sheet Logo Flip. Pages with the richest prose: Duolingo Copy Link Toast Bounce, Airbnb Tactile Tab Button, Harvee Graph Morph, Detail Tab Switch Morph, Habitastic Timeline, BurnBar Progress/Confetti, Duolingo Battery Fill Up.

The numeric layer would have to come from the PRO "Copy prompt" feature, which is not accessible in this session. All numbers in this report are therefore proposals derived from the prose and the existing AstroPhysics motion tokens - not measurements.
