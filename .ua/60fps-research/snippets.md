# 60fps.design — SNIPPETS slice

Source: <https://60fps.design/snippets> · fetched 2026-12-11 · 99 snippets in the catalog.

Method: the full 99-URL inventory came from the site sitemap plus its Framer search index
(both fetched once); 20 detail pages were then fetched sequentially, one by one, each with
its full SwiftUI source. Every snippet on the site is SwiftUI (iOS 17+); there is no web
code on the site. So for our React 19 + Vite PWA stack:

- **DIRECT-PORT** — the motion is reproducible with plain CSS/SVG/JS already in our stack
  (no new dependency), and it has a clear home in our UI.
- **ADAPT** — worth porting, but needs React state, DOM measurement, gesture handling or a
  layout-animation strategy (at most Framer Motion), or its app counterpart needs design work.
- **SKIP** — iOS-only (Liquid Glass, native keyboard, haptics as the whole point) or purely
  decorative with no counterpart in our app.

Classification for the 79 snippets I did not open is from the catalog description only;
fetched ones are classified from the actual code.

---

## 1. Inventory (99 snippets)

| Title | URL | Lang | Class |
|---|---|---|---|
| Acknowledgement Checklist Confirm Interaction | https://60fps.design/snippets/acknowledgement-checklist-confirm-interaction | SwiftUI | DIRECT-PORT — checkbox list + button enable state, plain CSS |
| Add To Added Wallet Card Interaction | https://60fps.design/snippets/add-to-added-wallet-card-interaction | SwiftUI | ADAPT — shared-element grow + card reorder + shimmer |
| Auto Submit Button Progress Interaction | https://60fps.design/snippets/auto-submit-button-progress-interaction | SwiftUI | DIRECT-PORT — 2 s width sweep + spinner swap |
| Backup Status Pill Spin Animation | https://60fps.design/snippets/backup-status-pill-spin-animation | SwiftUI | ADAPT — spinning mark + capsule width morph |
| Bottom Sheet Detail Expansion Interaction | https://60fps.design/snippets/bottom-sheet-detail-expansion-interaction | SwiftUI | ADAPT — measured height morph of a sheet |
| Bottom Tabs Active Tab Expansion Interaction | https://60fps.design/snippets/bottom-tabs-active-tab-expansion-interaction | SwiftUI | ADAPT — shared capsule + swipe selection |
| Button Border Stroke Pulse Animation | https://60fps.design/snippets/button-border-stroke-pulse-animation | SwiftUI | DIRECT-PORT — conic-gradient border sweep |
| Cancel Button Expand to Confirm Interaction | https://60fps.design/snippets/cancel-button-expand-to-confirm-interaction | SwiftUI | DIRECT-PORT — spring width morph + label crossfade |
| Card 3D Flip Interaction | https://60fps.design/snippets/card-3d-flip-interaction | SwiftUI | DIRECT-PORT — CSS 3D rotateY with slight overshoot |
| Card 3D Turn Color Picker Interaction | https://60fps.design/snippets/card-3d-turn-color-picker-interaction | SwiftUI | ADAPT — 3D card pager tied to swatches |
| Card Fire Burn Particle Effect Interaction | https://60fps.design/snippets/card-fire-burn-particle-effect-interaction | SwiftUI | SKIP — heavy canvas particle art, no app counterpart |
| Card Wheel Snap Picker Interaction | https://60fps.design/snippets/card-wheel-snap-picker-interaction | SwiftUI | ADAPT — drag + snap-to-nearest card stack |
| Category Chips Icon Animation Interaction | https://60fps.design/snippets/category-chips-icon-animation-interaction | SwiftUI | DIRECT-PORT — outline + tiny icon keyframes on the picked chip |
| Chapter Title Dissolve Progress Bar Interaction | https://60fps.design/snippets/chapter-title-dissolve-progress-bar-interaction | SwiftUI | ADAPT — blur/slide title swap synced to segmented bar |
| Check In Badge Ring Fill Animation | https://60fps.design/snippets/check-in-badge-ring-fill-animation | SwiftUI | DIRECT-PORT — SVG stroke-dash ring then solid fill |
| Checkbox Rows Square Pulse Interaction | https://60fps.design/snippets/checkbox-rows-square-pulse-interaction | SwiftUI | DIRECT-PORT — inner square scale-out/in with pulse |
| Circle Progress Fill Interaction | https://60fps.design/snippets/circle-progress-fill-interaction | SwiftUI | DIRECT-PORT — clock-driven ring sweep + digit reveal |
| Code Tiles Copied Letter Pop Interaction | https://60fps.design/snippets/code-tiles-copied-letter-pop-interaction | SwiftUI | DIRECT-PORT — code → springy COPIED → back |
| Comma Jump Number Input Interaction | https://60fps.design/snippets/comma-jump-number-input-interaction | SwiftUI | ADAPT — per-keystroke layout animation of digits/commas |
| Continue Button to Tick Animation | https://60fps.design/snippets/continue-button-to-tick-animation | SwiftUI | DIRECT-PORT — button → dots → check state sequence |
| Copy Link Toast Bounce Interaction | https://60fps.design/snippets/copy-link-toast-bounce-interaction | SwiftUI | DIRECT-PORT — parabolic hop + width spring toast |
| Curved Tab Bar Stretch Interaction | https://60fps.design/snippets/curved-tab-bar-stretch-interaction | SwiftUI | ADAPT — marker stretching along an arc |
| Delete to Confirm Button Interaction | https://60fps.design/snippets/delete-to-confirm-button-interaction | SwiftUI | DIRECT-PORT — blur + width/color morph to pink Confirm |
| Dropdown Menu Expand Morph Interaction | https://60fps.design/snippets/dropdown-menu-expand-morph-interaction | SwiftUI | ADAPT — measured chip rect grows into menu panel |
| Effort Slider Gradient Interaction | https://60fps.design/snippets/effort-slider-gradient-interaction | SwiftUI | ADAPT — custom slider + interpolated background gradient |
| Error Toast Capsule Expand Animation | https://60fps.design/snippets/error-toast-capsule-expand-animation | SwiftUI | DIRECT-PORT — critically damped width expand/collapse |
| Export Gradient Border Progress Animation | https://60fps.design/snippets/export-gradient-border-progress-animation | SwiftUI | DIRECT-PORT — gradient border draw + % counter |
| Feature Carousel Page Swipe Interaction | https://60fps.design/snippets/feature-carousel-page-swipe-interaction | SwiftUI | ADAPT — scroll-snap pages + delayed dots |
| Film Preset Card Rail Swipe Interaction | https://60fps.design/snippets/film-preset-card-rail-swipe-interaction | SwiftUI | ADAPT — rail where the edge card grows to show details |
| Flashcard Swipe Gesture Tip Animation | https://60fps.design/snippets/flashcard-swipe-gesture-tip-animation | SwiftUI | ADAPT — gesture tutorial overlay |
| Forward Toast Icon Animation | https://60fps.design/snippets/forward-toast-icon-animation | SwiftUI | DIRECT-PORT — toast slide-in + icon animation |
| Free Trial Switch Amount Change Interaction | https://60fps.design/snippets/free-trial-switch-amount-change-interaction | SwiftUI | DIRECT-PORT — toggle swaps price text and button label |
| Glass Orb Create Button Gradient Animation | https://60fps.design/snippets/glass-orb-create-button-gradient-animation | SwiftUI | ADAPT — animated conic/radial gradient orb |
| Graph Scrub Highlight Glow Interaction | https://60fps.design/snippets/graph-scrub-highlight-glow-interaction | SwiftUI | ADAPT — pointer scrub over SVG chart + glow point |
| Group Stage Table Timeline Tab Interaction | https://60fps.design/snippets/group-stage-table-timeline-tab-interaction | SwiftUI | DIRECT-PORT — sliding/stretching highlight window |
| Hide Sensitive Number Interaction | https://60fps.design/snippets/hide-sensitive-number-interaction | SwiftUI | DIRECT-PORT — amount dissolves to stars with shimmer |
| Hold to Commit Button Interaction | https://60fps.design/snippets/hold-to-commit-button-interaction | SwiftUI | ADAPT — hold gesture fill + cancel + success burst |
| Hold to Commit Fill Glow Interaction | https://60fps.design/snippets/hold-to-commit-fill-glow-interaction | SwiftUI | ADAPT — hold fill + glow + backdrop blur |
| Icon Tabs Label Morph Swipe Interaction | https://60fps.design/snippets/icon-tabs-label-morph-swipe-interaction | SwiftUI | ADAPT — weight-interpolated tab morph on swipe |
| Input Bar Gradient Light Pulse Animation | https://60fps.design/snippets/input-bar-gradient-light-pulse-animation | SwiftUI | SKIP — decorative star-light field, no app counterpart |
| Keyboard to Input Morph Interaction | https://60fps.design/snippets/keyboard-to-input-morph-interaction | SwiftUI | SKIP — relies on native keyboard geometry, not exposed on web |
| Lesson Bar Fill XP Count Animation | https://60fps.design/snippets/lesson-bar-fill-xp-count-animation | SwiftUI | DIRECT-PORT — segmented bar fill + XP count-up |
| Level Artwork Swipe Carousel Interaction | https://60fps.design/snippets/level-artwork-swipe-carousel-interaction | SwiftUI | ADAPT — drag carousel updating title/dots/accent |
| Line Graph Morph Interaction | https://60fps.design/snippets/line-graph-morph-interaction | SwiftUI | ADAPT — SVG path morph between ranges |
| List Fade Up from Down Interaction | https://60fps.design/snippets/list-fade-up-from-down-interaction | SwiftUI | DIRECT-PORT — reverse-stagger list entrance |
| List Item Accordion Expand Interaction | https://60fps.design/snippets/list-item-accordion-expand-interaction | SwiftUI | ADAPT — accordion list layout animation |
| Loader To Check Badge Animation | https://60fps.design/snippets/loader-to-check-badge-animation | SwiftUI | DIRECT-PORT — SVG arc → badge swell → check draw |
| Milestone Ruler Timeline Drag Interaction | https://60fps.design/snippets/milestone-ruler-timeline-drag-interaction | SwiftUI | ADAPT — ruler drag with edge bounce |
| Mini Player Play and Scrub Interaction | https://60fps.design/snippets/mini-player-play-and-scrub-interaction | SwiftUI | ADAPT — waveform under fixed playhead + time badge |
| Mood Pills Expand Morph Interaction | https://60fps.design/snippets/mood-pills-expand-morph-interaction | SwiftUI | ADAPT — pill morphs into expanded card |
| Notification Stack Pop Animation | https://60fps.design/snippets/notification-stack-pop-animation | SwiftUI | DIRECT-PORT — staggered scale/offset card pop-in |
| Number Flip with Reflection Interaction | https://60fps.design/snippets/number-flip-with-reflection-interaction | SwiftUI | DIRECT-PORT — rolling digits + mirrored reflection |
| OTP Input Pulse Fill Success Interaction | https://60fps.design/snippets/otp-input-pulse-fill-success-interaction | SwiftUI | DIRECT-PORT — OTP boxes → dot → tick + message |
| Paired Time Cards Ruler Drag Interaction | https://60fps.design/snippets/paired-time-cards-ruler-drag-interaction | SwiftUI | ADAPT — two-thumb ruler drag in 15-min steps |
| Period Switch Bar Chart Regrow Interaction | https://60fps.design/snippets/period-switch-bar-chart-regrow-interaction | SwiftUI | ADAPT — bars fade/grow/bounce on data change |
| Photo Grid Column Toggle Interaction | https://60fps.design/snippets/photo-grid-column-toggle-interaction | SwiftUI | DIRECT-PORT — grid column change with FLIP/view transitions |
| Plan Comparison Checks Stagger Animation | https://60fps.design/snippets/plan-comparison-checks-stagger-animation | SwiftUI | ADAPT — orchestrated multi-phase check stagger |
| Plan Switch Card Expand Interaction | https://60fps.design/snippets/plan-switch-card-expand-interaction | SwiftUI | ADAPT — one card expands while another folds |
| Plan Tabs Price Slide Interaction | https://60fps.design/snippets/plan-tabs-price-slide-interaction | SwiftUI | DIRECT-PORT — price/note/button slide together |
| Plus Button Menu Pop Interaction | https://60fps.design/snippets/plus-button-menu-pop-interaction | SwiftUI | ADAPT — plus morphs to cross and pops a menu |
| Plus to Tick Button Animation | https://60fps.design/snippets/plus-to-tick-button-animation | SwiftUI | DIRECT-PORT — SVG path trim plus → tick |
| Profile Card Rise Flip Interaction | https://60fps.design/snippets/profile-card-rise-flip-interaction | SwiftUI | ADAPT — card rises over blurred page and flips |
| Range Tabs Dot Grid Rearrange Interaction | https://60fps.design/snippets/range-tabs-dot-grid-rearrange-interaction | SwiftUI | ADAPT — dot grid relayouts on range change |
| Rating Histogram Scrub Interaction | https://60fps.design/snippets/rating-histogram-scrub-interaction | SwiftUI | DIRECT-PORT — pointer scrub highlights a column |
| Reaction Bar Expand Emoji Grid Interaction | https://60fps.design/snippets/reaction-bar-expand-emoji-grid-interaction | SwiftUI | ADAPT — bar grows into emoji grid with staggered springs |
| Reminder Toggle Time Wheel Interaction | https://60fps.design/snippets/reminder-toggle-time-wheel-interaction | SwiftUI | ADAPT — switch unfolds wheel pickers |
| Reward Toast Drop Spring Animation | https://60fps.design/snippets/reward-toast-drop-spring-animation | SwiftUI | DIRECT-PORT — spring drop toast over progress bar |
| Reward Voucher Fly To Counter Interaction | https://60fps.design/snippets/reward-voucher-fly-to-counter-interaction | SwiftUI | ADAPT — FLIP flight of voucher into counter |
| Ride Option Card Expand Interaction | https://60fps.design/snippets/ride-option-card-expand-interaction | SwiftUI | ADAPT — selected card expands + illustration scales |
| Ring Pulse Loading Animation | https://60fps.design/snippets/ring-pulse-loading-animation | SwiftUI | DIRECT-PORT — CSS ring thickening pulse |
| Score Light Fill Reveal Animation | https://60fps.design/snippets/score-light-fill-reveal-animation | SwiftUI | DIRECT-PORT — light band sweep with color shift |
| Score Ring Fill Count Animation | https://60fps.design/snippets/score-ring-fill-count-animation | SwiftUI | DIRECT-PORT — arc sweep + knob + number swap |
| Search Bar Private Mode Eyes Toggle Interaction | https://60fps.design/snippets/search-bar-private-mode-eyes-toggle-interaction | SwiftUI | ADAPT — eyes close + incognito label + panel darkens |
| Search Suggestion Scroll Into Field Interaction | https://60fps.design/snippets/search-suggestion-scroll-into-field-interaction | SwiftUI | ADAPT — scroll-linked suggestion text mask |
| See all Menu Expand Interaction | https://60fps.design/snippets/see-all-menu-expand-interaction | SwiftUI | ADAPT — panel grows into two rows of tiles |
| Selection to Illustration Animation | https://60fps.design/snippets/selection-to-illustration-animation | SwiftUI | ADAPT — sketch illustration scales with picked count |
| Setup Card Ring Check Collapse Interaction | https://60fps.design/snippets/setup-card-ring-check-collapse-interaction | SwiftUI | ADAPT — card draws ring+check then collapses to a row |
| Sparkle Badge Turn Glow Animation | https://60fps.design/snippets/sparkle-badge-turn-glow-animation | SwiftUI | DIRECT-PORT — mask sweep + quarter-turn |
| Spin to Circle Animation | https://60fps.design/snippets/spin-to-circle-animation | SwiftUI | DIRECT-PORT — ring spin/fill breathing |
| Star Rating Gradient Feedback Interaction | https://60fps.design/snippets/star-rating-gradient-feedback-interaction | SwiftUI | ADAPT — gradient follows finger, feedback opens |
| Step Number To Check Strike Interaction | https://60fps.design/snippets/step-number-to-check-strike-interaction | SwiftUI | DIRECT-PORT — badge pinches to check + strikethrough |
| Steps Orb Fill Digit Drop Animation | https://60fps.design/snippets/steps-orb-fill-digit-drop-animation | SwiftUI | ADAPT — orb fill + per-digit drop |
| Streak Plant Line Drawing Animation | https://60fps.design/snippets/streak-plant-line-drawing-animation | SwiftUI | ADAPT — SVG line drawing |
| Subscribe Button Change Interaction | https://60fps.design/snippets/subscribe-button-change-interaction | SwiftUI | DIRECT-PORT — pill background wash + label swap |
| Success Seal Check Shine Animation | https://60fps.design/snippets/success-seal-check-shine-animation | SwiftUI | DIRECT-PORT — spring seal + check draw + shine |
| Swipe Decision Card Stack Check Interaction | https://60fps.design/snippets/swipe-decision-card-stack-check-interaction | SwiftUI | ADAPT — drag physics + expanding rings |
| Swipe To Check Task Row Interaction | https://60fps.design/snippets/swipe-to-check-task-row-interaction | SwiftUI | ADAPT — swipe drag + traced checkbox |
| Tactile Button Interaction | https://60fps.design/snippets/tactile-button-interaction | SwiftUI | DIRECT-PORT — 4 pt press translate, no spring |
| Tactile Category Pills Press Interaction | https://60fps.design/snippets/tactile-category-pills-press-interaction | SwiftUI | DIRECT-PORT — press sink + icon turn |
| Tap to Hold Button Pulse Morph Interaction | https://60fps.design/snippets/tap-to-hold-button-pulse-morph-interaction | SwiftUI | ADAPT — tap-vs-hold state machine + dome morph |
| Terms List Sequential Check Interaction | https://60fps.design/snippets/terms-list-sequential-check-interaction | SwiftUI | DIRECT-PORT — staggered checks + button dots |
| Theme Picker Circle Reveal Interaction | https://60fps.design/snippets/theme-picker-circle-reveal-interaction | SwiftUI | DIRECT-PORT — circular clip-path theme reveal |
| Timeline Card Carousel Swipe Interaction | https://60fps.design/snippets/timeline-card-carousel-swipe-interaction | SwiftUI | ADAPT — carousel tied to a timeline dash |
| Toolbar Glass Buttons Morph Interaction | https://60fps.design/snippets/toolbar-glass-buttons-morph-interaction | SwiftUI | SKIP — iOS Liquid Glass material |
| Virtual Card Shadow Sweep Animation | https://60fps.design/snippets/virtual-card-shadow-sweep-animation | SwiftUI | DIRECT-PORT — curved shadow + silver reflection sweep |
| Voice Card Carousel Border Pulse Interaction | https://60fps.design/snippets/voice-card-carousel-border-pulse-interaction | SwiftUI | ADAPT — centered card border breathing glow |
| Voice Composer Orbiting Stroke Interaction | https://60fps.design/snippets/voice-composer-orbiting-stroke-interaction | SwiftUI | ADAPT — orbiting stroke around composer |
| Workout Set Rows Add Swipe Delete Interaction | https://60fps.design/snippets/workout-set-rows-add-swipe-delete-interaction | SwiftUI | ADAPT — row highlight, insert expansion, swipe delete |
| Year Month Tab Page Swipe Interaction | https://60fps.design/snippets/year-month-tab-page-swipe-interaction | SwiftUI | ADAPT — headers slide, cards follow a beat later |

Counts: 42 DIRECT-PORT, 53 ADAPT, 4 SKIP.

---

## 2. Verbatim candidates (12 of the 20 fetched)

Each block below is copied verbatim from the snippet page; the URL under the heading is the
attribution. Only non-essential surrounding code was cut, never altered.

### 2.1 Tactile Button Interaction

Source: <https://60fps.design/snippets/tactile-button-interaction> · DIRECT-PORT

What it does: a button face sits 4 pt above a darker "edge"; pressing drops the face onto the
edge in one frame, releasing snaps it back. The point is the *absence* of animation.

```swift
private struct TactileButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        ZStack(alignment: .top) {
            RoundedRectangle(cornerRadius: 10)
                .fill(Color(red: 30 / 255, green: 142 / 255, blue: 210 / 255))
                .frame(height: 40)
                .offset(y: 4)
            configuration.label
                .background(Color(red: 30 / 255, green: 166 / 255, blue: 245 / 255), in: RoundedRectangle(cornerRadius: 10))
                // Press and release each change in one 60 Hz sample. The face and
                // label move 4 pt together; no scale, spring, or timed release.
                .offset(y: configuration.isPressed ? 4 : 0)
        }
        .frame(height: 44, alignment: .top)
        .contentShape(Rectangle())
        // This direct state change also respects Reduce Motion: there is no
        // interpolated or repeating motion, including under a parent's animation.
        .transaction { $0.animation = nil }
        .onChange(of: configuration.isPressed) { _, isPressed in
            if isPressed { UIImpactFeedbackGenerator(style: .light).impactOccurred() }
        }
    }
}
```

Timing: none. Face travel 4 pt, instant. Haptic on press only.

Portability: pure CSS `:active { transform: translateY(4px); transition: none }` on a
two-layer button (face + edge). No Framer Motion. Keep `:focus-visible` ring outside the
transform.

### 2.2 Theme Picker Circle Reveal Interaction

Source: <https://60fps.design/snippets/theme-picker-circle-reveal-interaction> · DIRECT-PORT

What it does: picking Light/Dark grows the new theme as a circle from the tapped radio button
until it covers the screen; the old theme stays underneath.

```swift
                // The reference pauses 50 ms after selection, then the circle grows to a 610 point
                // radius in 0.45 seconds on a 0.42, 0, 0.58, 1 curve, without overshoot.
                let t = context.date.timeIntervalSince(revealStart)
                let revealing = !reduceMotion && t < 0.5
                let radius = 610 * Curve.value(min(max((t - 0.05) / 0.45, 0), 1))
```

```swift
                        page(dark: dark, height: canvasHeight)
                            .mask(Circle().frame(width: radius * 2, height: radius * 2)
                                .position(x: origin.x, y: origin.y + (canvasHeight - 844) / 2))
                            .allowsHitTesting(false)
```

```swift
    private func changeTheme(to target: Bool, row: Int) {
        guard target != dark else { return }
        previousDark = dark
        dark = target
        guard !reduceMotion else { return }
        // The circle starts at the tapped row's radio button.
        origin = CGPoint(x: 348, y: 394.4 + CGFloat(row) * 56)
        revealStart = Date()
    }
```

```swift
/// The cubic Bezier timing curve through (0, 0), (0.42, 0), (0.58, 1) and (1, 1).
private enum Curve {
    static func value(_ x: Double) -> Double {
        // Solve x(t) = x by bisection, then read y(t).
        var low = 0.0, high = 1.0
        for _ in 0..<24 {
            let t = (low + high) / 2
            let bx = 3 * (1 - t) * (1 - t) * t * 0.42 + 3 * (1 - t) * t * t * 0.58 + t * t * t
            if bx < x { low = t } else { high = t }
        }
        let t = (low + high) / 2
        return 3 * (1 - t) * t * t + t * t * t
    }
}
```

Timing: 50 ms delay, 0.45 s growth, `cubic-bezier(0.42, 0, 0.58, 1)`, radius 610 pt,
origin at the radio button. Reduce Motion: instant switch.

Portability: on web use `document.startViewTransition` (React 19 supports it natively in
event handlers) with `clip-path: circle(0 at var(--x) var(--y))` →
`circle(150% at ...)`, 450 ms, same curve. This is one of the best fits for our dark/light
toggle. No Framer Motion needed.

### 2.3 Circle Progress Fill Interaction

Source: <https://60fps.design/snippets/circle-progress-fill-interaction> · DIRECT-PORT

What it does: a 1.6 s clock drives a step ring clockwise, the center fills green, and the
number 5,052 resolves character by character instead of counting through values.

```swift
    private func ring(time: Double) -> some View {
        let sweep = min(1, max(0, (time - 0.03) / 0.63))
        let fill = smooth((time - 0.73) / 0.23)
        let pulse = time > 0.95 && time < 1.22 ? sin((time - 0.95) / 0.27 * .pi) * 0.04 : 0
        return ZStack {
            Circle().stroke(ink.opacity(0.055), lineWidth: 14).frame(width: 214, height: 214)
            Circle().trim(from: 0, to: sweep)
                .stroke(green, style: StrokeStyle(lineWidth: 14, lineCap: .round)).rotationEffect(.degrees(-90))
                .frame(width: 214, height: 214)
            Circle().fill(green).scaleEffect(fill).opacity(fill)
                .frame(width: 228, height: 228)
            ForEach(0..<44, id: \.self) { i in
                Circle().fill(fill > 0.6 ? .white.opacity(0.8) : Double(i) / 44 < sweep ? green : ink.opacity(0.17))
                    .frame(width: 4, height: 4).offset(y: -91)
                    .rotationEffect(.degrees(Double(i) / 44 * 360))
            }
            VStack(spacing: 2) {
                Image(systemName: "shoeprints.fill").font(.system(size: 30, weight: .bold))
                    .foregroundStyle(fill > 0.5 ? .white : green).padding(.bottom, 1)
                RevealingTotal(text: "5,052", time: time, size: 44)
                    .foregroundStyle(fill > 0.5 ? .white : ink).frame(height: 50)
                ZStack {
                    Text("of 3,000 steps").opacity(1 - fill)
                    Text("168% OF GOAL").font(.system(size: 12, weight: .medium, design: .rounded))
                        .padding(.horizontal, 7).padding(.vertical, 1)
                        .overlay(Capsule().stroke(.white.opacity(0.4), lineWidth: 1.5)).opacity(fill)
                }.font(.system(size: 13, design: .rounded))
                    .foregroundStyle(fill > 0.5 ? .white.opacity(0.6) : muted).frame(height: 20)
            }
        }
        .frame(width: 214, height: 214)
        .scaleEffect(1 + pulse)
        .frame(width: 242, height: 242)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("5,052 steps. 168 percent of goal")
    }

    private func smooth(_ value: Double) -> Double {
        let p = min(1, max(0, value))
        return p * p * (3 - 2 * p)
    }
```

```swift
/// The video reveals final glyphs in a wave, with shrinking blur and vertical settling.
/// It does not roll through every integer between zero and the displayed total.
private struct RevealingTotal: View {
    let text: String
    let time: Double
    let size: CGFloat

    var body: some View {
        ZStack(alignment: .leading) {
            Text("---").opacity(max(0, 1 - (time - 0.12) / 0.15))
            HStack(spacing: 0) {
                ForEach(Array(text.enumerated()), id: \.offset) { index, character in
                    let p = min(1, max(0, (time - 0.12 - Double(index) * 0.017) / 0.20))
                    Text(String(character)).opacity(p).blur(radius: (1 - p) * 3.2)
                        .scaleEffect(0.82 + p * 0.18, anchor: .bottomLeading)
                        .offset(y: (1 - p) * 8)
                }
            }
        }
        .font(.system(size: size, weight: .semibold, design: .rounded))
        .fixedSize()
        .accessibilityElement(children: .ignore).accessibilityLabel(text)
    }
}
```

Timing: total 1.6 s. Ring sweep 0.03 → 0.66 s (`/0.63`), center fill 0.73 → 0.96 s
(smoothstep `/0.23`), pulse 0.95 → 1.22 s (sin, ±4%). Digit reveal starts 0.12 s, stagger
0.017 s per glyph, each glyph 0.20 s: opacity 0→1, blur 3.2→0, scale 0.82→1, y 8→0.

Portability: SVG circle with `stroke-dasharray`/`stroke-dashoffset` + `requestAnimationFrame`
(or CSS `@property` on the offset). Per-glyph reveal is a CSS transition with
`transition-delay: calc(var(--i) * 17ms)`. No Framer Motion.

### 2.4 Score Ring Fill Count Animation

Source: <https://60fps.design/snippets/score-ring-fill-count-animation> · DIRECT-PORT

What it does: 80 ms rest, a 0.35 s ease-out arc sweep with a white knob on its tip, then the
number snaps from 9 to 95 at the halfway point and fades in.

```swift
    private func ring(progress: Double) -> some View {
        ZStack {
            Circle().stroke(.black.opacity(0.055), lineWidth: 18)
            Circle().trim(from: 0, to: progress * 0.95)
                .stroke(AngularGradient(colors: [.yellow.opacity(0.7), .white.opacity(0.85), .yellow.opacity(0.55), .yellow.opacity(0.24)], center: .center, startAngle: .degrees(0), endAngle: .degrees(360)), style: StrokeStyle(lineWidth: 18, lineCap: .round))
                .rotationEffect(.degrees(-90))
            Circle().fill(.white).frame(width: 15, height: 15)
                .offset(y: -54).rotationEffect(.degrees(progress * 342))
            // The number reads 9 until the sweep is half done, then 95.
            Text(progress > 0.5 ? "95" : "9")
                .font(.system(size: 40, weight: .bold, design: .rounded))
                .opacity(progress)
        }
        .frame(width: 108, height: 108)
        .shadow(color: .yellow.opacity(0.18), radius: 10)
    }
```

```swift
/// SwiftUI's easeOut curve, a cubic Bezier through (0, 0), (0, 0), (0.58, 1) and (1, 1).
private enum EaseOut {
    static func value(_ x: Double) -> Double {
        // Solve x(t) = x by bisection, then read y(t).
        var low = 0.0, high = 1.0
        for _ in 0..<24 {
            let t = (low + high) / 2
            let bx = 3 * (1 - t) * t * t * 0.58 + t * t * t
            if bx < x { low = t } else { high = t }
        }
        let t = (low + high) / 2
        return 3 * (1 - t) * t * t + t * t * t
    }
}
```

Timing: 80 ms delay, 0.35 s sweep, arc capped at 95% of the circle, knob rotates
`progress * 342°`, number swaps at progress 0.5, cycle 5.15 s.

Portability: identical to 2.3 (SVG dash + knob rotation + text swap). No Framer Motion.

### 2.5 Copy Link Toast Bounce Interaction

Source: <https://60fps.design/snippets/copy-link-toast-bounce-interaction> · DIRECT-PORT

What it does: a small dot hops up from the bottom edge, falls back, then stretches sideways
into a full-width toast; after ~5 s it narrows and drops away.

```swift
    // The dot rises about 60 points for 200 ms, then falls for 230 ms.
    // These two parabolic halves keep its visible bounce before expansion.
    private func offset(_ t: Double) -> Double {
        if reduceMotion { return 0 }
        if t < 0.2 { return -20 - 60 * (1 - pow(1 - max(t, 0)/0.2, 2)) }
        if t < 0.43 { return -80 + 80 * pow((t - 0.2)/0.23, 2) }
        return t > 5.1 ? 14 * min((t - 5.1)/0.17, 1) : 0
    }

    private func toast(time t: Double) -> some View {
        let expansion = min(max((t - 0.43)/0.17, 0), 1)
        let eased = 1 - pow(1 - expansion, 3)
        let exit = min(max((t - 5.1)/0.17, 0), 1)
        let width = reduceMotion ? 360 : (42 + 318 * eased) * (1 - exit * exit)
        let textOpacity = min(max((t - 0.53)/0.07, 0), 1) * (1 - min(max((t - 5.03)/0.07, 0), 1))
        return RoundedRectangle(cornerRadius: 18)
            .fill(ink)
            .overlay(RoundedRectangle(cornerRadius: 18).stroke(Color.white.opacity(0.09), lineWidth: 1.5))
            .overlay(alignment: .leading) {
                Text("Profile link copied").font(.system(size: 16, weight: .bold, design: .rounded))
                    .foregroundStyle(Color(red: 0.90, green: 0.95, blue: 0.96))
                    .fixedSize().padding(.leading, 16).opacity(reduceMotion ? 1 : textOpacity)
            }
            .frame(width: max(width, 0), height: reduceMotion ? 64 : 42 + 22 * eased)
            .clipped()
            .opacity(reduceMotion ? min(max(t / 0.12, 0), 1) * (1 - exit) : (t < 5.27 ? 1 : 0))
            .accessibilityLabel("Profile link copied")
    }
```

Timing: hop 0 → 0.2 s (60 pt, ease-in quad), fall 0.2 → 0.43 s, expand 0.43 → 0.6 s
(ease-out cubic), width 42 → 360, height 42 → 64, text fade 0.53 → 0.6 s, exit
5.1 → 5.27 s (width × (1−exit²), 14 pt drop), lifetime 5.3 s.

Portability: CSS keyframes for the hop + width transition with `cubic-bezier(0.33,1,0.68,1)`,
`setTimeout` for the 5 s dismissal. No Framer Motion.

### 2.6 Error Toast Capsule Expand Animation

Source: <https://60fps.design/snippets/error-toast-capsule-expand-animation> · DIRECT-PORT

What it does: the capsule edges slide out from the icon to reveal the message without
stretching the text, hold, then close back and the last dot fades.

```swift
    private func toast(width: CGFloat) -> some View {
        // Both edges travel out from the center. The text stays full size and is
        // revealed by the capsule's clipping boundary, rather than scaling with it.
        HStack(spacing: 11) {
            ZStack {
                Circle()
                    .fill(LinearGradient(colors: [Color(red: 1, green: 0.34, blue: 0.28), Color(red: 1, green: 0.10, blue: 0.12)], startPoint: .top, endPoint: .bottom))
                    .overlay(Circle().strokeBorder(.black.opacity(0.08), lineWidth: 0.7))
                Image(systemName: "exclamationmark.circle.fill")
                    .font(.system(size: 21, weight: .bold))
                    .foregroundStyle(LinearGradient(colors: [.white, Color(red: 1, green: 0.73, blue: 0.70)], startPoint: .top, endPoint: .bottom))
            }
            .frame(width: 34, height: 34)
            VStack(alignment: .leading, spacing: 1) {
                Text("Authentication failed")
                    .font(.system(size: 12.5, weight: .semibold))
                    .foregroundStyle(.black)
                Text("Please try again")
                    .font(.system(size: 11.5))
                    .foregroundStyle(.gray)
            }
            .fixedSize()
            Spacer(minLength: 0)
        }
        .padding(.horizontal, 7)
        .frame(width: width, height: 48, alignment: .leading)
        .background(Color(red: 0.97, green: 0.965, blue: 0.975))
        .clipShape(Capsule())
        .overlay(Capsule().strokeBorder(.white.opacity(0.55), lineWidth: 0.6))
        .shadow(color: .black.opacity(0.10), radius: 5, y: 6)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Authentication failed. Please try again.")
    }

    private func settle(_ time: Double, from start: Double) -> Double {
        // Measured widths at 0.1, 0.2 and 0.4 seconds are about 48%, 83%
        // and 98% of the travel. A critically damped response at 16 rad/s
        // follows those samples without overshooting either capsule edge.
        let t = max(time - start, 0)
        return 1 - (1 + 16 * t) * exp(-16 * t)
    }

    private func progress(_ time: Double, from start: Double, duration: Double) -> Double {
        let t = min(max((time - start) / duration, 0), 1)
        // The final dot fades smoothly after the horizontal collapse has nearly settled.
        return t * t * (3 - 2 * t)
    }
```

Timing: width 48 + 157 × expansion; expand from 0, collapse from 2.85 s, fade 3.23 s over
0.32 s (scale to 0.45), cycle 4.6 s. Critically damped ω = 16 rad/s.

Portability: width transition with a custom JS spring is optional; a CSS
`transition: width 0.45s cubic-bezier(0.22,1,0.36,1)` is visually close. Text must be
`white-space: nowrap; overflow: clip` inside the capsule. No Framer Motion.

### 2.7 Plus to Tick Button Animation

Source: <https://60fps.design/snippets/plus-to-tick-button-animation> · DIRECT-PORT

What it does: tapping shrinks the plus to a dot, slides the dot left, then draws a check from
it (short leg first); tapping again plays the same path backwards.

```swift
/// One continuous path is trimmed so the short leg completes before the rising leg appears.
private struct WatchlistStroke: Shape {
    var progress: CGFloat
    var animatableData: CGFloat {
        get { progress }
        set { progress = newValue }
    }

    func path(in rect: CGRect) -> Path {
        let p = min(max(progress, 0), 1)
        let center = CGPoint(x: rect.midX, y: rect.midY)
        if p < 0.28 {
            let fraction = 1 - p / 0.28
            let arm = 7 * fraction * fraction
            return Path { path in
                path.move(to: CGPoint(x: center.x - arm, y: center.y))
                path.addLine(to: CGPoint(x: center.x + max(arm, 0.001), y: center.y))
                path.move(to: CGPoint(x: center.x, y: center.y - arm))
                path.addLine(to: CGPoint(x: center.x, y: center.y + max(arm, 0.001)))
            }
        }
        let start = CGPoint(x: center.x - 6, y: center.y)
        if p < 0.35 {
            let t = (p - 0.28) / 0.07
            let x = center.x - 6 * t
            return Path { path in
                path.move(to: CGPoint(x: x, y: center.y))
                path.addLine(to: CGPoint(x: x + 0.001, y: center.y))
            }
        }
        let check = Path { path in
            path.move(to: start)
            path.addLine(to: CGPoint(x: center.x - 1, y: center.y + 6))
            path.addLine(to: CGPoint(x: center.x + 8, y: center.y - 8))
        }
        return check.trimmedPath(from: 0, to: max(0.001, (p - 0.35) / 0.65))
    }
}
```

```swift
        // Reference: plus contracts for ~180 ms, then a dot travels left and the check draws.
        // Returning follows the same path backward, with a slightly shorter 600 ms duration.
        let duration = saved ? 0.65 : 0.60
        withAnimation(.linear(duration: duration)) { progress = saved ? 1 : 0 }
```

Timing: one linear 0.65 s forward / 0.60 s backward timeline; plus contracts 0–28%, dot
travel 28–35%, check draws 35–100%. Reduce Motion: instant state.

Portability: SVG path with `pathLength=1` and `stroke-dasharray: 1; stroke-dashoffset` animated
linearly; the plus is two lines scaled by `(1-p/0.28)²`. No Framer Motion.

### 2.8 Hold to Commit Button Interaction

Source: <https://60fps.design/snippets/hold-to-commit-button-interaction> · ADAPT

What it does: holding the pill sweeps a white fill left→right over 2 s; completing turns it
white with a check and a particle burst; releasing early cancels.

```swift
    private func beginHold() {
        guard !holding, !committed else { return }
        impact()
        withAnimation(.easeOut(duration: 0.18)) { holding = true }
        // Measured successful hold: ~1.05s to ~3.25s in the source.
        // Fill reaches the right edge at 2.0s; the label resolves 0.2s later.
        withAnimation(.linear(duration: 2.0)) { progress = 1 }
        holdTask = Task { @MainActor in
            // The source starts emitting just before the fill completes, while
            // “Keep Holding...” is still visible (~3.05s in the reference).
            do { try await Task.sleep(for: .seconds(1.95)) } catch { return }
            guard holding, !Task.isCancelled else { return }
            emitting = true
            do { try await Task.sleep(for: .seconds(0.25)) } catch { return }
            guard holding, !Task.isCancelled else { return }
            complete()
        }
    }

    private func complete() {
        withAnimation(.easeOut(duration: reduceMotion ? 0 : 0.18)) {
            committed = true
            holding = false
            progress = 1
        }
        UINotificationFeedbackGenerator().notificationOccurred(.success)
        emitting = true
        emissionTask?.cancel()
        emissionTask = Task { @MainActor in
            do { try await Task.sleep(for: .seconds(0.18)) } catch { return }
            emitting = false
        }
    }
```

Also relevant, the fill itself: `frame(width: max(0, (proxy.size.width + 36) * progress), height: 70)`
with `.blur(radius: reduceMotion ? 0 : 9)` and `scaleEffect(holding && !reduceMotion ? 0.95 : 1)`
(scale 0.95 while holding, no explicit duration → default spring).

Timing: fill 2.0 s linear, label crossfade 0.2 s via `contentTransition(.opacity)`, committed
0.18 s ease-out, particle emission starts at 1.95 s for 0.25 s, hold scale 0.95.

Portability: React pointer events (`pointerdown` → start rAF/width transition, `pointerup`/
`pointerleave` → cancel) + CSS `transition: width 2s linear`. Confetti via `canvas-confetti`
(optional) or CSS dots. No Framer Motion needed for the core.

### 2.9 List Fade Up from Down Interaction

Source: <https://60fps.design/snippets/list-fade-up-from-down-interaction> · DIRECT-PORT

What it does: six list bands enter bottom-up (last row first), each growing 80% → 100% while
fading in, then an outline widens around the last row.

```swift
            ForEach(0..<6) { index in
                // Isha leads at 0.50 s; each band above it follows four 60 fps frames later.
                let progress = reduceMotion ? 1 : easeOut((time - 0.50 - Double(5 - index) / 15) / 0.35)
                let bandHeight = index == 5 ? max(height - top - rowHeight * 5, 1) : rowHeight
                ZStack(alignment: .top) {
                    bands[index]
                    HStack {
                        Text(names[index])
                        Spacer()
                        Text(times[index]).monospacedDigit()
                    }
                    .font(.system(size: 17 * unit, weight: index == 5 ? .medium : .regular, design: .rounded))
                    .foregroundStyle(ink.opacity(index == 5 ? 1 : 0.46))
                    .padding(.horizontal, 57 * unit)
                    .frame(height: rowHeight)
                    if index == 5 {
                        // The selected outline follows the band reveal, slowly widening without bounce.
                        let outline = reduceMotion ? 1 : easeOut((time - 0.95) / 0.65)
                        RoundedRectangle(cornerRadius: 17 * unit)
                            .strokeBorder(ink.opacity(0.52), lineWidth: 1.6 * unit)
                            .frame(width: width - 60 * unit, height: 57 * unit)
                            .scaleEffect(x: 0.94 + 0.06 * outline, y: 1)
                            .opacity(outline)
                            .padding(.top, (rowHeight - 57 * unit) / 2)
                    }
                }
                .frame(width: width, height: bandHeight)
                .scaleEffect(0.80 + 0.20 * progress)
                .opacity(progress)
                .offset(y: top + CGFloat(index) * rowHeight)
                .accessibilityElement(children: .combine)
            }
```

```swift
    private func easeOut(_ value: Double) -> Double {
        let value = min(max(value, 0), 1)
        return 1 - pow(1 - value, 3)
    }
```

Timing: last row starts 0.50 s; each row above +1/15 s (4 frames ≈ 66.7 ms); each row
0.35 s ease-out cubic; scale 0.8→1, opacity 0→1. Outline starts 0.95 s over 0.65 s,
scaleX 0.94→1.

Portability: CSS `animation: fadeUp 350ms cubic-bezier(0.33,1,0.68,1) both; animation-delay:
calc(var(--i) * 66.7ms)` with reversed index. No Framer Motion.

### 2.10 Bottom Sheet Detail Expansion Interaction

Source: <https://60fps.design/snippets/bottom-sheet-detail-expansion-interaction> · ADAPT

What it does: an options sheet grows upward into a details card; one animated progress value
drives height, clipping and the crossfade so incoming text never leads the clipping edge.

```swift
// Recompute the complete surface at each spring sample. This avoids separate
// layout animations moving incoming text ahead of the expanding clipping edge.
private struct MorphingSheet<Options: View, Details: View, Close: View>: View, Animatable {
    var progress: Double
    var options: Options
    var details: Details
    var close: Close

    nonisolated var animatableData: Double {
        get { progress }
        set { progress = newValue }
    }

    var body: some View {
        let p = min(max(progress, 0), 1)
        ZStack(alignment: .topLeading) {
            options.opacity(max(0, 1 - p * 1.5))
            details.opacity(min(1, p * 1.35))
            close.offset(x: 289, y: 25)
        }
        .frame(width: 358, height: 284 + 168 * p, alignment: .topLeading)
        .background(.white)
        .clipShape(RoundedRectangle(cornerRadius: 34, style: .continuous))
        .transaction { $0.animation = nil }
    }
}
```

```swift
        // One interpolated value keeps the clipping edge, content origin, and
        // fades together. The reference grows 168 pt upward in about 20 frames.
        .animation(reduceMotion ? nil : .spring(response: 0.36, dampingFraction: 0.94), value: expanded)
```

Timing: height 284 → 452 pt (168 pt) on `spring(response: 0.36, dampingFraction: 0.94)`
(≈20 frames). Options fade out at 1.5×p, details fade in at 1.35×p.

Portability: drive a single `progress` value with a JS spring (or CSS `@property` +
`linear()` easing), then compute height/clip-path/opacity from it in one place. Framer
Motion's `useSpring`/`animate` is the easy route; plain CSS is possible if the sheet height
is fixed per state. This maps directly to our `MenuSheet`.

### 2.11 Icon Tabs Label Morph Swipe Interaction

Source: <https://60fps.design/snippets/icon-tabs-label-morph-swipe-interaction> · ADAPT

What it does: a fractional `progress` between tab indices drives every geometry: label width,
underline position and width, icon/tab color. Swiping holds two labels half-open; tapping
animates to an index with a timing curve.

```swift
            let weights = (0..<5).map { max(0, 1 - abs(progress - Double($0))) }
            let extra = (0..<5).reduce(CGFloat.zero) { $0 + extras[$1] * weights[$1] }
            let base = max((proxy.size.width - extra) / 5, 1)
            let widths = (0..<5).map { base + extras[$0] * weights[$0] }
            // Interpolate the underline between the fully expanded endpoints. Using
            // the half-collapsed slots would make it pinch halfway through a swipe.
            let restingBases = extras.map { max((proxy.size.width - $0) / 5, 1) }
            let underlineX = (0..<5).reduce(CGFloat.zero) {
                $0 + (CGFloat($1) * restingBases[$1] + 6) * weights[$1]
            }
            let underlineWidth = (0..<5).reduce(CGFloat.zero) {
                $0 + max(restingBases[$1] + extras[$1] - 12, 1) * weights[$1]
            }
```

```swift
        // The reference settles in about 18 frames at 60 fps, without spring overshoot.
        // Reduce Motion changes tabs immediately and removes the width/position morph.
        withAnimation(reduceMotion ? nil : .timingCurve(0.22, 0.75, 0.25, 1, duration: 0.30)) {
            selected = index
            progress = Double(index)
        }
```

Timing: 0.30 s `cubic-bezier(0.22, 0.75, 0.25, 1)`; drag maps
`progress = selected − dx / width`, clamped 0…4; release projects
`predictedEndTranslation`, threshold 0.18 of width.

Portability: React state `progress` updated on pointer move, CSS widths derived from it
(or Framer Motion `useMotionValue`). The weighted interpolation is plain JS math. No
library strictly required; Framer Motion makes the settle easier.

### 2.12 Number Flip with Reflection Interaction

Source: <https://60fps.design/snippets/number-flip-with-reflection-interaction> · DIRECT-PORT

What it does: a big counter rolls 45 → 50 with a numeric content transition, plus a mirrored,
blurred, masked copy underneath as reflection.

```swift
    private func counter(count: Int, ink: Color) -> some View {
        Text("\(count)")
            .font(.system(size: 154, weight: .bold).width(.expanded).italic())
            .monospacedDigit()
            .tracking(-6)
            .fixedSize()
            // SwiftUI handles the changing glyphs, including the 49 to 50 carry.
            // Both the main text and reflected text use this same transition.
            .contentTransition(.numericText(value: Double(count)))
            .animation(numberAnimation, value: count)
            .scaleEffect(x: 0.9, y: 1)
            .foregroundStyle(ink)
            .frame(height: 155)
    }
```

```swift
    // Only count changes animate.
    private var numberAnimation: Animation? {
        reduceMotion ? nil : .smooth(duration: 0.30)
    }
```

Reflection modifiers (verbatim from the page):

```swift
            counter(count: count, ink: ink)
                .scaleEffect(x: 1, y: -0.68)
                .blur(radius: 6)
                .mask(LinearGradient(colors: [.black.opacity(0.18), .clear], startPoint: .top, endPoint: .bottom))
                .opacity(activation)
                .frame(maxWidth: .infinity)
                .frame(height: 125)
                .offset(y: reflectionGap / 2)
                .accessibilityHidden(true)
```

Timing: 0.30 s smooth per digit change; reflection scaleY −0.68, blur 6, gradient mask
0.18 → clear; gap 141 pt; activation fade over 0.4 s.

Portability: `font-variant-numeric: tabular-nums` + a small component that animates the
changed digit (blur/translate, 300 ms). Reflection is CSS `transform: scaleY(-0.68)`,
`filter: blur(6px)`, `mask-image: linear-gradient(...)`. No Framer Motion.

---

## 3. Timing constants from the other fetched snippets

| Snippet | URL | Constants captured | Portability |
|---|---|---|---|
| Tap to Hold Button Pulse Morph | https://60fps.design/snippets/tap-to-hold-button-pulse-morph-interaction | Tap vs hold threshold 0.35 s; mic pill 98×48 → 116×60 while held; `easeInOut` 0.15 s (held), 0.27 s (searching), 0.2 s (busy); dome crest 0.5 s expand / 1.1 s recede via smoothstep; hint slide 0.22 s; demo recycle at 7.5 s; 16 ms tick loop | ADAPT — React pointer state machine + CSS variables; no Framer Motion needed |
| Cancel Button Expand to Confirm | https://60fps.design/snippets/cancel-button-expand-to-confirm-interaction | `spring(response: 0.35, dampingFraction: 0.88)` (Reduce Motion: `easeOut` 0.12 s); width 102 → 346 pt, height 49; neighbor buttons fade; press scale 0.96 with `easeOut` 0.1 s | DIRECT-PORT — CSS width transition with a spring-ish cubic-bezier |
| Loader to Check Badge | https://60fps.design/snippets/loader-to-check-badge-animation | 60 fps frame timeline; arc start/end sampled every 5 frames; success at frame 76; badge swell to 1.2 over ~400 ms and back by frame 125; check draw frames 89–105 (~267 ms); halo ripple frames 108–122 (~233 ms); 4 s cycle | DIRECT-PORT — SVG dash + keyframes |
| Bottom Tabs Active Tab Expansion | https://60fps.design/snippets/bottom-tabs-active-tab-expansion-interaction | Capsule travel `easeOut` 0.22 s; measured label widths [29, 49, 79, 51, 59]; drag minimum 8 pt; label width animates with capsule, text fades | ADAPT — shared capsule via FLIP or `view-transition-name` |
| Dropdown Menu Expand Morph | https://60fps.design/snippets/dropdown-menu-expand-morph-interaction | Open `spring(response: 0.34, dampingFraction: 0.88)`; body reveal +100 ms; pills `spring(response: 0.25, dampingFraction: 0.83)` staggered 45 ms; close `spring(response: 0.27, dampingFraction: 0.94)` then unmount after 330 ms; scrim to 0.74; 20 ms commit delay before animating | ADAPT — measured chip rect → fixed panel; Framer Motion helpful |
| Effort Slider Gradient | https://60fps.design/snippets/effort-slider-gradient-interaction | During drag `easeOut` 0.10 s smoothing; release `spring(duration: 0.20, bounce: 0)`; capsule height 33 + (effort−1)×13.5; 10 tick centers; background lerps between 5 color stops |
| Plan Comparison Checks Stagger | https://60fps.design/snippets/plan-comparison-checks-stagger-animation | 9 s loop; table fade 0.93 s over 0.4 s; free checks from 1.73 s every 0.1333 s (fade 0.13 s); PRO badge 2.60 s / 0.2 s; pale panel 3.53 s / 0.7 s; pro checks from 3.53 s every 0.1333 s with damped bounce `1 + 0.25·e^(−13e)·sin(24e)` and 8 pt rise over 0.20 s | ADAPT — CSS keyframes per row with delays |
| Search Suggestion Scroll Into Field | https://60fps.design/snippets/search-suggestion-scroll-into-field-interaction | No timers while dragging: scroll-linked. Rows 50 pt; outgoing label y = −travel, incoming y = 50 − travel; row alpha `(center − 44)/20`; snap to nearest 50 pt; row activation 300 ms `easeOut` | ADAPT — scroll listener + text mask; our CommandPalette could use it |

Two of the 20 fetched pages are covered above only through the verbatim list (2.1–2.12);
the remaining eight are this table. The full source of every fetched page was read, but
only key fragments are reproduced here to keep the file usable.

---

## 4. Adaptation backlog (snippet → our component → change)

Real paths in this worktree:

| Snippet(s) | Our component/file | What to change |
|---|---|---|
| Tactile Button Interaction | webapp/src/components/ui/NeuButton.tsx | Add a pressed state that translates the face 2–4 pt onto a darker bottom edge with `transition: none`; no scale/spring. Keep `:focus-visible` outside the transform. |
| Theme Picker Circle Reveal | webapp/src/components/ui/ThemeToggle.tsx (+ webapp/src/styles/tokens.css) | Wrap the theme switch in `document.startViewTransition`; animate `clip-path: circle()` from the toggle's rect, 450 ms `cubic-bezier(0.42,0,0.58,1)`; instant under `prefers-reduced-motion`. New `::view-transition-*` CSS in tokens.css. |
| Error Toast Capsule Expand, Copy Link Toast Bounce, Reward Toast Drop Spring, Forward Toast Icon | Toast surface in webapp/src/App.tsx + webapp/src/store/useDashboard.ts (no dedicated component yet) | Extract `webapp/src/components/ui/NeuToast.tsx`: icon-dot → capsule width expand, 4.6–5.3 s lifetime, exit collapse+fade; variants error/copy/reward. Static under reduced motion. |
| Circle Progress Fill, Score Ring Fill Count | webapp/src/components/planner/ProgressRing.tsx | Clock-driven SVG dash sweep (0.35–0.63 s), knob rotation, per-character number reveal (17 ms stagger, blur 3.2→0). |
| Plus to Tick, Loader to Check Badge, Success Seal Check Shine | NeuButton success state / ProgressRing completion | SVG path trim on a shared timeline (linear 0.6–0.65 s): plus→dot→check, arc→badge→check. |
| Hold to Commit Button | webapp/src/components/ui/NeuButton.tsx (danger/confirm variant) | Pointer-hold state: fill width linearly over 2 s, cancel on `pointerleave`/`pointercancel`, commit at completion; optional confetti. |
| Cancel Button Expand to Confirm, Delete to Confirm | webapp/src/components/ui/NeuButton.tsx | Width morph 102→full with `spring`-like curve (0.35 s), label crossfade, sibling buttons fade; second tap confirms. |
| Bottom Sheet Detail Expansion | webapp/src/components/layout/MenuSheet.tsx | One `progress` value drives sheet height (284→452), clip radius and crossfade (options ×1.5 out, details ×1.35 in); spring 0.36/0.94. |
| Bottom Tabs Active Tab Expansion, Icon Tabs Label Morph | webapp/src/components/layout/DockBar.tsx, webapp/src/components/ui/NeuTabs.tsx | Shared capsule/underline that travels between tabs (FLIP or `view-transition-name`), label width measured, weight-interpolated morph on swipe, 0.22–0.30 s settle. |
| Dropdown Menu Expand Morph | MenuSheet.tsx / CommandPalette.tsx | Measure the trigger rect, animate a fixed panel from it; open spring 0.34/0.88, close 0.27/0.94, pills stagger 45 ms. |
| Number Flip with Reflection | webapp/src/components/ui/StatCard.tsx | `tabular-nums` + 300 ms digit blur/translate on change; optional mirrored reflection (`scaleY(-0.68)` + blur + mask). |
| List Fade Up from Down | Library/Research list entrances (webapp/src/pages) | Reverse stagger: `animation-delay: calc(var(--i) * 66.7ms)`, 350 ms ease-out cubic, scale 0.8→1 + fade. |
| Plan Comparison Checks Stagger | Pricing/plan checks in settings or onboarding | Row-by-row check stagger (133 ms) with damped bounce on the paid column; smoothstep ramps. |
| Effort Slider Gradient | Range sliders in calculators (e.g. webapp/src/components/viz/MassRadiusPanel.tsx) | Pointer-drag value with 0.10 s easing, settle on release, background color lerp between stops. |
| Search Suggestion Scroll Into Field | webapp/src/components/layout/CommandPalette.tsx, webapp/src/components/ui/NeuInput.tsx | Scroll-linked text mask (outgoing −travel, incoming 50 − travel), row dissolve near the field, snap per row. |
| OTP Input Pulse Fill Success | Auth forms (OTP entry) | Six boxes pulse-fill, collapse into a dot, then tick + success message. |
| Step Number to Check Strike, Terms List Sequential Check, Acknowledgement Checklist Confirm | Planner task rows: webapp/src/components/planner/TodayPanel.tsx, TaskKanban.tsx | Badge pinches into a check, label strikes through, sequential check stagger, confirm button enables only when all are ticked. |
| Photo Grid Column Toggle | Library grid (webapp/src/pages) | 2↔3 columns with FLIP or view transitions so every card resizes at once. |
| Sparkle Badge Turn Glow, Virtual Card Shadow Sweep, Score Light Fill Reveal | NeuBadge.tsx / NeuCard.tsx / StatCard.tsx | Gradient light sweep via `background-position` or a masked pseudo-element; curved shadow rise; color-shifting band. |
| Ring Pulse Loading, Spin to Circle | webapp/src/components/ui/Skeleton.tsx and loading states | CSS keyframes: ring thicken+glow snap-back; spinning arc that fills and breathes. |
| Hide Sensitive Number | webapp/src/components/AccountSection.tsx | Blur-out amount into stars with shimmer; tap to reveal. |
| Rating Histogram Scrub | Stats/viz panels (webapp/src/components/viz) | Pointer move over histogram highlights a column and swaps the summary value. |
| Group Stage Table Timeline Tab | Range/timeline tabs | A single highlight window that slides and stretches across stages. |

Not adopted (SKIP): Card Fire Burn (canvas particle art), Input Bar Gradient Light Pulse
(decorative star field), Keyboard to Input Morph (native keyboard geometry), Toolbar Glass
Buttons (iOS Liquid Glass).

Cross-cutting rules for every port: drive with our motion tokens, gate behind
`prefers-reduced-motion` (the snippets all check `accessibilityReduceMotion`), keep Czech
labels, and avoid layout thrash by animating transform/opacity/clip-path only.
