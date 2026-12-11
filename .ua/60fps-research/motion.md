# 60fps.design → AstroPhysics: MOTION slice research

Date: 2026-12-11. Source: https://60fps.design. Fetched sequentially, 11 pages total, no 404s, no websearch needed.
Scope: MOTION section of 60fps.design, mapped onto the AstroPhysics PWA (React 19 + Vite, Czech UI, `neu-` design system, dark/light, reduced-motion aware).

## 0. Headline finding (read this first)

The MOTION section is **not** a catalog of iOS UI animations with frame-by-frame breakdowns. It is a gallery of **brand motion reels and bento grids from studios** (175 pieces), one page per studio project, each page containing a video/bento grid, a prose description, tags and links to the studio's case study. The frame-by-frame iOS UI catalog is the separate **/shots** section (2193 entries), and the numeric motion values live only in the **/snippets** section (99 copy-ready SwiftUI snippets).

Evidence:
- `/motion` subtitle: "Motion design reels and bento grids from top studios and apps, with the details that make each one work."
- Three motion detail pages fetched (Powershop, Copilot, Fermat): prose + tags + related reels only. **No duration, easing or spring number appears anywhere.**
- One shots detail page fetched (Plasma transaction sheet): prose only ("slides upward ... with a subtle spring dynamic"), no numbers.
- Three snippet pages fetched: actual SwiftUI code with exact ms values, springs and reduce-motion branches (quoted in §2).

Consequence for this report: the Motion catalog is fully recorded in §1, but deep notes with numbers can only come from /snippets; Motion entries are video-only, so their notes stay descriptive.

## 1. Full catalog of the MOTION section

Only the first 10 of 175 entries are publicly listed on `/motion` page 1 ("Load More" for the rest; tag browsing beyond the first entries is a PRO feature). Tags are shown only for the three detail pages opened; entries not opened are marked so rather than guessed.

| Name | URL | Tags (as listed) | Stated timing | Relevance 1-5 |
|---|---|---|---|---|
| Powershop \ Lovework Studio | https://60fps.design/motion/powershop-by-lovework-studio | 3D, Identity, Logo, Motion, Social Media, Wordmark, Utilities, Green, Pink, Colourful, Sans Serif, Bold, Playful, Brand Identity | none stated | 2 |
| Fermat \ Office of Overview | https://60fps.design/motion/fermat-by-office-of-overview | 3D, Advertising, Billboard, Digital, Identity, Logo, Motion, Poster, Sign, Technology, Wordmark, Brand Identity, Blue, Metal, Bold, Editorial, Sans Serif | none stated | 2 |
| Copilot \ Microsoft Design | https://60fps.design/motion/microsoft-design-by-copilot | 3D, App, Digital, Identity, Logo, Motion, Website, Wordmark, Productivity, Technology, Colourful, Gradient, Shapes, Sans Serif, Geometric | none stated | 3 |
| air up \ Mother Design | https://60fps.design/motion/air-up-by-mother-design | not opened | none stated | 1 |
| THE O2 ARENA \ Art&Graft | https://60fps.design/motion/the-o2-arena-by-art-graft | not opened | none stated | 1 |
| Rovex \ Red Antler | https://60fps.design/motion/rovex-by-red-antler | not opened | none stated | 1 |
| Elm \ Classmate Studio | https://60fps.design/motion/elm-by-classmate-studio | not opened | none stated | 1 |
| Zap Energy \ M A N U A L | https://60fps.design/motion/zap-energy-by-m-a-n-u-a-l | not opened | none stated | 1 |
| Tula Louise \ Twice Shy | https://60fps.design/motion/tula-louise-by-twice-shy | not opened | none stated | 1 |
| Visit Highlands \ Matey | https://60fps.design/motion/visit-highlands-by-matey | not opened | none stated | 1 |

Secondary catalog: the `/motion/tag/app` page ("40 brand reels") lists these app-related pieces publicly (all video-only, none opened except Copilot):

| Name | URL | Stated timing | Relevance 1-5 |
|---|---|---|---|
| Copilot \ Microsoft Design | https://60fps.design/motion/microsoft-design-by-copilot | none stated | 3 |
| Nubank \ Koto | https://60fps.design/motion/nubank-by-koto | none stated | 3 |
| CardNexus \ Call Me Lord | https://60fps.design/motion/cardnexus-by-call-me-lord | none stated | 2 |
| Hily \ O0 | https://60fps.design/motion/hily-by-o0 | none stated | 1 |
| Cadmus \ Lovework Studio | https://60fps.design/motion/cadmus-by-lovework-studio | none stated | 2 |
| Purple Garden \ Mother Design | https://60fps.design/motion/purple-garden-by-mother-design | none stated | 1 |
| Sanamekan \ Fuha | https://60fps.design/motion/sanamekan-by-fuha | none stated | 1 |
| Instagram \ Koto | https://60fps.design/motion/instagram-by-koto | none stated | 2 |
| Sanity \ Bleed | https://60fps.design/motion/sanity-by-bleed | none stated | 2 |
| Gridscout \ Skogen | https://60fps.design/motion/gridscout-by-skogen | none stated | 1 |

Relevance is my judgment for AstroPhysics, not a site field. Every Motion entry is video-only with no textual breakdown.

## 2. Deep notes (the items that actually carry text)

### M1. Powershop \ Lovework Studio (motion)
Prose: identity built around a smiling power icon, hot pink + neon lime, 3D household-energy objects; "the main mark blinks and radiates concentric shockwaves, social media carousel posts scroll continuously, and 3D inflatable forms bounce beneath bold poster typography."
Transferable idea: a single mark that pulses with concentric rings as a celebration accent. No timing stated.

### M2. Copilot \ Microsoft Design (motion)
Prose: "fluid glassmorphic ribbons shifting across cyan, emerald, and warm orange gradients", geometric grid precision contrasted with soft prompt bars; "Motion highlights seamless shape morphing, text entry, and dynamic layout synthesis."
Transferable idea: slow gradient morph behind a hero/onboarding surface. No timing stated. This is the closest Motion entry to actual product UI.

### M3. Fermat \ Office of Overview (motion)
Prose: metallic tubular asterisk rotating in full 3D against a natural sky; "The motion contrast pairs smooth, continuous 3D object rotation with quick crossfading typography posters featuring censored character replacements."
Transferable idea: idle continuous rotation for a logo/loading mark, contrasted with fast type crossfades. No timing stated.

### S1. Plasma transaction detail sheet (shot)
Prose only: card sheet "slides upward from the bottom edge with a subtle spring dynamic while the primary screen behind it slightly dims and recedes." No numbers. Confirms the Shots section is also textless for timing.

### N1. Copy Link Toast Bounce (snippet; SwiftUI + TimelineView)
Exact values from the published code:
- Dot rise: "about 60 points for 200 ms", then falls for 230 ms (two parabolic halves: `-20 - 60*(1-(1-t/0.2)^2)` then `-80 + 80*((t-0.2)/0.23)^2`).
- Expansion into the toast: 170 ms (`(t-0.43)/0.17`) with cubic ease-out `1 - (1-x)^3`.
- Exit: 170 ms (`(t-5.1)/0.17`, width multiplied by `1-exit^2`); total lifetime `t < 5.3` s.
- Text fade-in 70 ms starting 70 ms after expansion, fade-out 70 ms at t≈5.03.
- Reduced motion: offset 0, fixed width 360 and height 64, 120 ms opacity fade.

### N2. Terms List Sequential Check (snippet; springs)
Exact values:
- Button dim: `.easeOut(duration: 0.20)` (reduced motion: `0.08`).
- Check mark spring: `.spring(duration: 0.19, bounce: 0.15)` (reduced motion: `.linear(duration: 0.08)`).
- Sequence: first check "130 ms after the tap and then every 100 ms" (`.delay(0.13 + 0.1*index)`); four terms.
- Loading dots: three 4×4 px circles, 5 px apart, opacity `0.28 + 0.4*(1+cos(elapsed*8 - index*1.1))/2`, animation sampled at 30 fps (`minimumInterval: 1/30`); reduced motion: static 0.65 opacity.
- Accessibility: `accessibilityLabel("Loading")`, `accessibilityValue("Accepted"/"Required")`, combined term rows, contained list.

### N3. Year Month Tab Page Swipe (snippet; DragGesture)
Exact values:
- Header slide: `.easeOut(duration: 0.42)`.
- Option pages: `.timingCurve(0.4, 0, 0.2, 1, duration: 0.30).delay(0.13)`.
- Comment: "Headers lead by eight frames, cards then travel as rigid, clipped pages."
- Header travels 195 pt (half of 390) per page; cards travel a full 390 pt, clipped; edge titles masked with a 12%→88% gradient.
- Swipe: `DragGesture(minimumDistance: 22)`, accepted only if `|dx| > |dy|` and `|dx| > 35`.
- Reduced motion: animations nil, pages swap via opacity, offscreen page `accessibilityHidden`.

### N4. Cross-cutting: the site's reduce-motion contract
Every fetched snippet branches on `@Environment(\.accessibilityReduceMotion)` and either removes motion or falls back to a ≤80 ms linear fade, swapping movement for opacity. This is the single most adoptable principle from the site and matches our existing `prefers-reduced-motion` blocks.

### N5. Loading-state honesty
Both button snippets keep the button's box fixed (55 pt height, radius 15) while swapping label → dots, with `accessibilityLabel` updated ("Accepting terms, tap to reset"). No layout shift, label always current.

## 3. Adaptation backlog

Legend: **QUOTED** = value stated by 60fps code; **OURS** = proposed value mapped onto our existing tokens (`--ease-out-expo: cubic-bezier(0.16,1,0.3,1)`, `--dur-150/200/300`, `lib/motion.ts`: `transitionOpen` 200 ms, `modalEnter` 240 ms, `itemVariants` 320 ms, `listVariants` stagger 0.045, `springTap` stiffness 420 / damping 30 / mass 0.9, `dockMorph` 380/30/0.8).

| # | Pattern (source) | AstroPhysics target | Proposed values | Risk / a11y |
|---|---|---|---|---|
| A1 | Toast hop → widen → exit (N1) | Toast component (`--z-toast: 70`), used for "uloženo", install hint, copy-link in Account | QUOTED: rise 200 ms, fall 230 ms, expand 170 ms cubic ease-out, exit 170 ms, text 70 ms, hold ≈5 s. OURS: reuse `--dur-200` for rise/fall, add a documented `--dur-170` exception (repo policy allows named exceptions in `lib/motion.ts`), exit `--dur-150`, hold 5000 ms, reduced motion = 120 ms opacity only | Auto-dismissing toast needs a dismiss control and pause on hover/focus (WCAG 2.2.1); `role="status"` + polite live region; never animate width/height on the main thread for a long list — clip or transform; do not let a toast be the only error channel |
| A2 | Sequential check stagger (N2) | Planner task checklist completion, lab step list, import/snapshot confirmation | QUOTED: 130 ms initial delay + 100 ms/item, spring duration 0.19 / bounce 0.15, dim easeOut 0.2 s, reduced-motion linear 0.08 s. OURS: new `checkStagger = { staggerChildren: 0.1, delayChildren: 0.13 }` and `springCheck = { type: "spring", duration: 0.19, bounce: 0.15 }`; cap at 6 items (≤0.73 s total) | One live-region announcement ("4 položek přijato"), not one per check; check needs shape/text, not color only; respects reduced motion |
| A3 | Header leads, page follows (N3) | Top tab bar / segmented controls (Overview, Systems, Observatory, Learn…), page switches, possibly Planner tabs | QUOTED: header easeOut 0.42 s; content timingCurve(0.4,0,0.2,1) 300 ms delay 130 ms; drag threshold 22/35. OURS: header `--dur-200` easeOutExpo (or a 420 ms exception), content `300 ms cubic-bezier(0.4,0,0.2,1)` delay 80–130 ms; reduced motion = instant swap + opacity | Swipe conflicts with horizontal lab sliders, carousels and charts; keyboard users need arrow-key tabs; move focus to the new panel; RTL not an issue (cs/en) but direction must follow logical order |
| A4 | Bottom sheet spring + receding backdrop (S1) | Sheets/modals (`--z-sheet: 50`, `--z-modal: 90`), e.g. task detail, settings on mobile | QUOTED: none (prose only). OURS: replace `modalEnter` 240 ms easeOutExpo with 320 ms `cubic-bezier(0.32, 0.72, 0, 1)`, backdrop 200 ms `--dur-200`, background scale 0.98 + dim | Focus trap, Esc, scroll lock, `aria-modal`, restore focus; iOS keyboard can resize the sheet; reduced motion = fade only |
| A5 | Loading dots (N2) | Async buttons (login, save, compute) and lab "processing" states | QUOTED: 3 dots 4 px, 5 px gap, opacity 0.28–0.68, angular rate 8 rad/s (period ≈0.785 s), phase 1.1 rad (≈0.1375 s), 30 fps sample, static 0.65 under reduced motion. OURS: CSS keyframes with `animation-delay: 0 / -0.1375 s / -0.275 s`, fixed button height | `aria-busy="true"` + accessible label; no layout shift; stop when request settles; reduced motion static |
| A6 | Ambient gradient morph (M2) | Overview hero, onboarding, install/splash screen | QUOTED: none. OURS: 30 s linear ambient loop on transform/opacity only, `animation-play-state: paused` under reduced motion and `document.hidden`; no `filter: blur()` on low-end devices | GPU/battery cost in a PWA; must be decorative (`aria-hidden`); never behind text without contrast check |
| A7 | Continuous 3D rotation (M3) | Logo/idle mark, Orbit lab planet, loading state | QUOTED: none. OURS: 20 s linear infinite rotation; reduced motion = static frame | Decorative only; pause offscreen; transform-only |
| A8 | Mark pulse + concentric ring (M1) | Streak/reward in Learn, success state, Studies completion | QUOTED: none. OURS: one-shot 600 ms scale 1→1.06→1 with a ring expanding to 1.4 and fading; no infinite loop | Celebration must not block input; reduced motion = static check; respect `aria-live` once |
| A9 | Tap press feedback | Any card/button | QUOTED: none fetched. Keep existing `springTap` (420/30/0.9); no change recommended without data | Already gated by `useCanHover` where relevant |
| A10 | Sheet-to-sheet morph family | Mobile settings/planner navigation | QUOTED: none (related entries listed, not opened) | Candidate only; needs a fetched breakdown before implementation |

## 4. What the site does NOT state (do not attribute to it)

- No frame counts, ms values, easing curves or spring constants anywhere in the MOTION section or on the fetched SHOTS page.
- The "frame by frame" breakdown is visual (the player / storyboard), not text; `webfetch` cannot see it.
- Motion entries are studio brand reels, not app UI interactions; do not treat them as interaction specs.
- No entry was paywalled on the pages fetched; however "Load More" and most tag filters require PRO, so the public catalog is partial.

## 5. Fetch log (11, sequential)

1. https://60fps.design/motion
2. https://60fps.design/motion/powershop-by-lovework-studio
3. https://60fps.design/motion/tag/app
4. https://60fps.design/motion/microsoft-design-by-copilot
5. https://60fps.design/motion/fermat-by-office-of-overview
6. https://60fps.design/shots
7. https://60fps.design/shots/plasma-transaction-detail-sheet-open-interaction
8. https://60fps.design/snippets
9. https://60fps.design/snippets/copy-link-toast-bounce-interaction
10. https://60fps.design/snippets/terms-list-sequential-check-interaction
11. https://60fps.design/snippets/year-month-tab-page-swipe-interaction

Local repo files read for token grounding: `webapp/src/styles/tokens.css` (motion easings/durations) and `webapp/src/lib/motion.ts`.
