# N27 — Focus management inventory (static, read-only)

- Node: N27 per `papers/astrophysics-roadmap.tex:151-152` — "Correct focus order and return"
  for dialog; palette; sheets; routes; forms; transitions. Expected: "focus visible; trap
  where modal; return target; no lost focus; no focus during animation assumption".
  Verifiers named there: testing-library; Playwright keyboard; reduced motion.
- Contract source: `papers/astrophysics-design-system.tex:107` (dialogs trap, return to
  trigger, Escape, outside-close guard when work would be lost, scroll restoration, no
  animation-dependent focus), `:104` (focus-visible is a required state), `:89` (z contract:
  sheet 50, palette 60, toast 70, modal 90).
- Method: static read of every overlay surface in `webapp/src`, plus installed-library
  defaults in `webapp/node_modules/vaul` (1.1.2, `webapp/package.json:37`) and
  `webapp/node_modules/sonner` (2.0.8, `:35`). **No browser run in this node: all rendered
  behavior is UNVERIFIED.** Pre-existing assertions in `webapp/e2e/16-command-palette-a11y.spec.ts`
  are cited as recorded evidence (not re-run). N20 (palette) and F09 are treated as done and
  only cross-surface deltas are added here.
- Stop rule respected: route focus (`Shell.tsx` main-focus effect) is inventoried only as
  the race counterpart / fallback target; no route-behavior redesign is proposed.

## Surface inventory

Surfaces found by grep (`role="dialog"`, `aria-modal`, `Drawer.`, `fixed inset-0`,
`window.confirm/alert`, `toast(`, `.focus()`): exactly **3 modal-ish overlays** (NeuModal,
CommandPalette, Vaul MenuSheet), **1 non-modal popover** (Topbar overflow menu), **1 tooltip
primitive**, **native `window.confirm/alert` dialogs**, and **Sonner toasts**.
`SettingsModal.tsx` is **not an overlay** — it exports `SettingsBody`, rendered as a route
page (`webapp/src/pages/SettingsPage.tsx:9`).

| Surface | Initial focus | Trap | Escape | Return to trigger | Inert / bg-hidden | Scroll lock |
|---|---|---|---|---|---|---|
| NeuModal (`ui/NeuModal.tsx`) | panel container, sync `.focus()` (:38) | hand-rolled Tab wrap (:46-53) | ✓ window handler (:40-44) | ✓ captured at open, restored in cleanup (:36,:58) — no `isConnected`/visible guard | **none** | ✓ body overflow hidden (:56-58) |
| CommandPalette (`layout/CommandPalette.tsx`) | input via `requestAnimationFrame` (:166) | degenerate wrap to sole tabbable input (:180-188) | ✓ (:173-178) | ✓ with `isConnected` guard (:193); e2e-verified (16:32-42,101-112) | **none** (N20 Q-N20-8) | **none** |
| MenuSheet / Vaul (`layout/MenuSheet.tsx`) | **none — stays on dock opener** (library `autoFocus=false` default, see §3) | Radix FocusScope via Vaul `modal=true` default | Radix default close | overridden to dock opener via querySelector (:33-36) | Radix modal aria-hidden (library) | body `position:fixed` (library, modal only) |
| Topbar overflow menu (`layout/Topbar.tsx:89-123`) | stays on trigger (correct disclosure) | n/a (non-modal) | ✓ close + trigger focus (:44-46) | ✓ on Escape/item click (:110); ✗ on outside pointerdown (:41-43) | n/a | n/a (correct) |
| NeuTooltip (`ui/NeuTooltip.tsx`) | n/a (non-focusable, :30-37) | n/a | ✗ never hides on Escape (hide only on blur :25) | n/a | n/a | n/a |
| Toasts / Sonner (`App.tsx:71-77`) | none (correct; `aria-live=polite` dist :1151-1152) | n/a | collapses expanded list only if focus inside (dist :1115-1128) | ✗ no per-toast restore; focused toast unmount → `<body>` | n/a | n/a |
| SettingsBody (`SettingsModal.tsx`, page body) | n/a (route page) | n/a | only native `window.confirm` (:184) | native confirm returns focus (engine behavior) | n/a | n/a |

## Per-surface evidence

### 1. NeuModal — the home-grown primitive (1 call site)

File: `webapp/src/components/ui/NeuModal.tsx` (98 lines). Only consumer:
`webapp/src/pages/LearnPage.tsx:328-349` (particle detail; trigger = `ParticleCell` button,
`LearnPage.tsx:265-273`; content is static `<dl>` text, :330-347 — no inputs).

- **Initial focus**: `panel?.focus()` in the `[open]` effect (:38) — container
  (`tabIndex={-1}`, :76), not first focusable. Runs synchronously on mount, before the
  0.24 s enter animation (`modalEnter`, `lib/motion.ts:19`) completes visually but focus
  does not *depend* on animation end — design-system:107 satisfied statically. First Tab
  from panel wraps to first focusable = close button (:84, handler :53). Panel focus ring:
  global `:focus-visible` (`index.css:49-52`) only; no panel-specific style
  (`styles/neumorphism.css:246-251`) — programmatic focus after mouse click typically shows
  no ring, after keyboard shows full-panel ring. LOW.
- **Trap**: textbook wrap logic (:46-53), empty-list guard re-focuses panel (:48), and the
  `!panel.contains(active)` clause (:52-53) recovers focus on the *next* Tab if the active
  element was unmounted/disabled mid-flight (focus momentarily on `<body>` — see §7).
  Weaknesses: `getFocusable` (:20-24) filters `aria-hidden` only on the element itself, not
  ancestors, and counts `opacity:0` elements (exit animation). Listener is bubble-phase on
  `window` (:55): a child-level Escape handler would run first — unreachable today (static
  content), fragile for reuse.
- **Escape**: ✓ (:40-44), but `stopPropagation()` does not stop other *window* listeners
  (same target) — see stacking finding §6.
- **Return**: `restoreRef` = `document.activeElement` at effect time (:36), focused in
  cleanup (:58) **without** the `isConnected` guard CommandPalette has (:193) and without
  any fallback if the trigger unmounted, was disabled, or is `display:none`. Current call
  site is safe (grid stays mounted behind backdrop), the primitive is not. Safari caveat
  (static DOM knowledge, UNVERIFIED here): Safari does not focus a `<button>` on click, so
  the capture can snapshot `<body>`/stale element for mouse-opened modals.
- **Scroll lock**: ✓ save/restore `body.style.overflow` (:56-58). Single-instance only —
  a second stacked modal would capture `"hidden"` as "previous" and restore wrongly.
- **Inert**: absent. Background stays in the accessibility tree (virtual-cursor reachable);
  `aria-modal="true"` (:74) is the only containment signal. Backdrop click closes (:70)
  with **no work-loss guard and no prop to express one** — design-system:107 requires
  "prevent outside close when it would lose work"; the primitive cannot represent it.
  Whether that guard is needed is **Q-N27-2**.
- `aria-describedby` points at the wrapper of *all* children (:74,:88) — whole content as
  description; SR may read everything on open. Referred to N29, one line only.

### 2. CommandPalette — N20/F09 done; N27 deltas only

Trap + return mechanics are **verified working** (`e2e/16-command-palette-a11y.spec.ts:25-52,101-112`;
N20 report §Focus). Static re-read agrees. Residual focus-relevant items not owned by N20:

- **No scroll lock**: the `[open]` effect (:170-195) never touches `body` overflow —
  wheel/touch over the scrim scrolls the page behind. NeuModal:56-58 is the in-repo
  precedent. (Also noted N20:82-84; kept here as cross-surface inconsistency.)
- **No inert/aria-hidden background** — already **Q-N20-8**; not re-raised, see Q-N27-1.
- **Restore hardening**: `restoreRef` captured on the custom event (:150-159), restored
  with `isConnected` guard (:193) but **no fallback** when disconnected, and never cleared
  after use — a later open whose capture falls through (Safari click on Topbar opener,
  `Topbar.tsx:70`, which dispatches without focusing itself) can restore to a *stale*
  element from a previous open. Keyboard path (Ctrl/Cmd+K, `Shell.tsx:114-123`) is exact
  (e2e 16:101-112).
- **Exit window**: cleanup removes trap + restores focus at `open=false` while the exit
  animation still shows the panel (~200 ms, `transitionOpen` `motion.ts:13`) with a
  naturally tabbable input. Same shape in NeuModal (§1). LOW edge, shared primitive fix P1.
- **Navigate race is resolved in Chromium**: Enter → route change → `#main-content` focus
  wins over palette restore (`e2e/16:93-99`). Static order risk remains for other paths —
  see MenuSheet §3, where the analogous race predicts the *wrong* winner.

### 3. MenuSheet (Vaul over Radix Dialog) — initial focus never enters the sheet

File: `webapp/src/components/layout/MenuSheet.tsx`. Trigger: `DockBar.tsx:177-195`
(`aria-controls="mobile-menu-sheet"` :182). Mounted lazily once, kept mounted
(`Shell.tsx:150-154`).

- **Library defaults (installed dist 1.1.2)**: `Root` defaults `modal = true`,
  `autoFocus = false` (`webapp/node_modules/vaul/dist/index.js:901`). Content's
  `onOpenAutoFocus` calls `e.preventDefault()` when `autoFocus` is false (dist :1498-1504).
  MenuSheet sets **neither** `autoFocus` on `Drawer.Root` (:22) **nor** `onOpenAutoFocus`
  on `Drawer.Content` (:29-38).
- **Consequence (static inference from dist; rendered UNVERIFIED)**: on open, focus is
  *not* moved into the sheet — it stays on the dock opener behind the scrim. The dialog
  (`Drawer.Title` :44, `aria-label` :32) is therefore not announced on open; the first Tab
  is pulled into the container by Radix's trapped FocusScope (focusin redirection), so
  keyboard use likely recovers, but the *initial* visible focus and SR entry point are
  wrong. This is the one surface where design-system:107 "return focus to trigger" implies
  an initial move that never happens. **Severity MEDIUM-HIGH.** Which element should
  receive initial focus is **Q-N27-3**.
- **Trap / Escape / scroll lock / bg hiding**: present via Radix modal Dialog + Vaul body
  `position:fixed` scroll lock gated on `modal` (dist :861-895, `setPositionFixed` :878).
  Escape-to-close is the Radix default (MenuSheet does not override). All library-present,
  rendered UNVERIFIED.
- **Return — two defects**:
  1. *Navigation-close race (predicted wrong winner).* Tapping a `NavLink` calls
     `onClose` (:64); `Shell` also closes on pathname change (`Shell.tsx:126-128`) and
     focuses `#main-content` (`Shell.tsx:136-140`). Vaul's overridden `onCloseAutoFocus`
     (:33-36) focuses the dock opener when Radix finishes closing — i.e. plausibly *after*
     Shell's route focus, stealing focus back to the FAB on the new page. Ordering is an
     inference from Radix close sequencing, not observed — but unlike the palette path
     (e2e 16:93-99 proves main wins there), no test covers this sheet path. **MEDIUM-HIGH,
     UNVERIFIED.** Desired landing after navigation is **Q-N27-4**.
  2. *Hidden trigger.* The return target is found by global `querySelector` (:35) and
     `.focus()`ed unconditionally. At `lg` the dock is `display:none` (`DockBar.tsx:172`)
     — focusing it is a silent no-op → focus to `<body>`. Reachable by opening the sheet
     then rotating/resizing past the breakpoint (sheet itself is also `lg:hidden`, :37).
     Same failure class as Topbar menu (§4). LOW-MEDIUM.
- Focus loss *inside* the sheet: content is static links + close button (:45-79); the only
  unmount-of-focused case is close itself, handled by `onCloseAutoFocus` (modulo above).

### 4. Topbar overflow menu — non-modal disclosure (mobile)

File: `webapp/src/components/layout/Topbar.tsx:89-123` (`sm:hidden` wrapper). Not in the
original surface list; included because it is the second mobile menu.

- **Initial focus**: stays on trigger (:93) — correct for a disclosure; panel (`role="group"`
  :104) follows in DOM so Tab reaches items (:108-120). No `aria-haspopup`; semantics are
  N29's, noted only.
- **Escape**: ✓ close + `triggerRef.focus()` (:44-46) — but no `preventDefault`/
  `stopPropagation`: if another overlay is open, its Escape handler also fires (§6).
- **Outside close**: `pointerdown` outside closes (:41-43) **without** focus return. For
  pointer modality the clicked element takes focus naturally — acceptable; there is no
  keyboard path to this branch.
- **Focus loss edges**: (a) crossing the `sm` breakpoint while open sets `display:none` on
  the focused item's ancestor (:89) → focus to `<body>`. (b) Menu does not close on route
  change (Topbar is persistent, `Shell.tsx:147`); reachable while open only via a
  palette navigation (Ctrl+K), which also races focus (§6). Both LOW.
- Item click returns focus (:110) — that item is a dead button (no action); the action
  itself is out of N27 scope, the focus return is correct.

### 5. SettingsModal — not an overlay; two interior focus defects

`SettingsModal.tsx` exports `SettingsBody` (:143), rendered as the `/settings` route
(`SettingsPage.tsx:9`). No trap/Escape/return contract applies. Interior findings:

- **Busy-disable focus loss (concrete)**: `NotificationsSection` sets `busy=true` during
  the async toggle (:78,:102) and passes `disabled={... || busy}` (:130) to `NeuToggle`,
  a real `<button disabled>` (`ui/NeuToggle.tsx:24`). Activating the focused switch
  disables it mid-operation → focus drops to `<body>` — the exact N18 mechanism (§7).
- `window.confirm` for destructive reset (:184): native modal; focus containment and
  return are engine behavior. Whether native dialogs are acceptable vs a verified
  primitive (design-system:107) is a pattern decision — flagged, not decided (see also
  the same pattern at `ResourcesPage.tsx:213`, `TasksPage.tsx:153,291,394`,
  `ResearchPage.tsx:368`, `AccountSection.tsx:224,261`, planner panels — inventory only).
- Hidden file input (:248-258, `className="hidden"`) is not focusable and is invoked from
  the Import button (:245) — focus correctly stays on/restores to the button. ✓
  `role="status"` import feedback (:247) announces without stealing. ✓

### 6. Stacking — no overlay manager (cross-surface, HIGH)

All overlays register independent bubble-phase `window` keydown listeners
(`NeuModal.tsx:55`, `CommandPalette.tsx:190`, `Topbar.tsx:48`, `Shell.tsx:121` Ctrl/Cmd+K).
`stopPropagation()` at `window` does not stop other listeners on the same target. Concrete
reachable stack: on LearnPage's zoo tab, open the particle NeuModal, then press Ctrl/Cmd+K
— `Shell` has no guard (:114-123) and dispatches palette open; palette `z` 60 renders
*under* modal `z` 90 (design-system:89) while its `requestAnimationFrame` focus (:166)
steals focus into the covered palette; both Tab traps then fight (each wraps to its own
first/last when focus is outside — last-registered handler effectively wins per keypress),
and one Escape closes **both** overlays and runs **both** focus restores in registration
order. Same shape, lesser reachability: palette over Topbar menu; palette over MenuSheet.
There is no stack, no topmost-only Escape, no "ignore Ctrl+K while modal open" rule.
Resolution choice is **Q-N27-6**.

### 7. Toasts (Sonner) — non-modal, but tab-stop and unmount-loss issues

Mount: `App.tsx:71-77` (`closeButton`, `richColors`; no `closeButtonAriaLabel`, no
`containerAriaLabel`, no `hotkey` override).

- **Appear**: no focus steal ✓; `aria-live="polite"` region (dist :1151-1152). But the
  region's accessible name is the library default English `"Notifications Alt+T"`
  (dist :987-990 defaults, composed :1150) and the close button's name is the default
  English `"Close toast"` (dist :502) — in a Czech UI. LOW (copy = Q-COPY; wiring sketch C6).
- **Tab-stop pollution**: every toast `<li>` is `tabIndex={0}` (dist :714), plus the close
  button, plus per-toast action/cancel buttons — e.g. the persistent PWA-update toast
  (`lib/pwaUpdate.ts:7-21`, `duration: Infinity` :9) adds itself + "Aktualizovat" +
  "Později" + close to every Tab cycle until acted on. Alt+T (dist :1117-1121) focuses the
  list (`tabIndex={-1}` ol) — undiscoverable, and its label is the English default above.
  Whether to keep library defaults is **Q-N27-8**.
- **Escape**: only collapses the expanded list when focus is already inside; never
  dismisses (dist :1115-1128). No conflict with modal Escape (different condition), but
  also no keyboard dismissal path for a focused toast besides its buttons.
- **Focus loss on unmount**: a focused toast/close/action element unmounts on expiry,
  dismiss, or action-click (PWA action dismisses by default) → focus to `<body>`. Sonner
  tracks a last-focused element for the *list* (dist ~:1133), but there is no per-toast
  restore to any app trigger (app code has none to give — `toast.` call sites :
  `store/useDashboard.ts:2`, `OverviewPage.tsx:35`, `AccountSection.tsx:2`, `pwaUpdate.ts:1`).
  LOW-MEDIUM.

### 8. Precedents — focus loss on unmount/disable is a repo-wide mechanism

Three verified instances of one DOM mechanism (focused element unmounts or gains
`disabled` → focus to `<body>`, no app-level recovery):

| Instance | Evidence | Status |
|---|---|---|
| N18 add-to-library disables focused button | `components/research/CatalogPanel.tsx:89-96` (`disabled={added}` :92) | N18 report:40 — FAIL on this axis |
| N19 quiz reveal/grade/reset swaps unmount focused button | `pages/LearnPage.tsx:171-177` (reveal) replaced by `:178-197` (grade buttons :189-191); grade sets `setRevealed(false)` :99 | N19 HIGH-2; landing target open as **Q-N19-01** — inherited, not re-decided |
| Settings notifications toggle disables itself while busy | `SettingsModal.tsx:78,102,130` + `ui/NeuToggle.tsx:24` | §5 above |

Inside hand-rolled modals the next Tab recovers via the `!contains(active)` wrap
(`NeuModal.tsx:52-53`, `CommandPalette.tsx:187-188`), but SR context is lost in between
and non-modal surfaces (catalog, quiz, settings) have no recovery at all. A shared landing
policy is **Q-N27-7** (with Q-N19-01).

### 9. Route-focus precedent (context, not redesign)

`Shell.tsx:136-140` focuses `#main-content` (`tabIndex={-1}`, :155) on pathname change —
the app's one explicit "land here after transition" rule, and the natural fallback target
for overlay restore failures. It already wins the palette race in Chromium
(e2e 16:93-99). The MenuSheet race (§3) is the unresolved counterpart. Fallback *choice*
(main vs heading vs accept-body) is **Q-N27-5**; this node proposes no route change
(roadmap stop rule).

### Test coverage today (static grep)

Focus assertions exist **only** for CommandPalette (`e2e/16`, 9 tests). Zero focus tests
for NeuModal, MenuSheet/Vaul, Topbar menu, toasts, or stacking (grep `toHaveFocus|activeElement`
over `webapp/e2e` → only the two `blur()` helpers at `13-keyboard.spec.ts:9`,
`16-command-palette-a11y.spec.ts:27`). No unit tests for any overlay component
(`webapp/src/**/__tests__` covers lib/store only).

## Severity-ranked patch sketch (NOT applied)

### Primitive-level fixes (do once, both hand-rolled modals inherit)

- **P1 — HIGH · Extract one shared overlay-focus hook; delete the duplicate.**
  `FOCUSABLE`/`getFocusable`/trap/restore/scroll-lock exist twice with divergent details
  (`NeuModal.tsx:17-24,39-58` vs `CommandPalette.tsx:41-48,170-195`: scroll lock only in
  NeuModal, `isConnected` guard only in Palette, sync panel focus vs rAF input focus).
  Sketch: `webapp/src/lib/useOverlayFocus.ts` — trap (with `!contains` recovery), scroll
  lock with instance *count* (not prev-overflow clobber), restore with
  trigger→`#main-content` fallback chain, `restoreRef` cleared after use, and
  focus-restore/trap-teardown deferred until exit animation completes
  (`AnimatePresence onExitComplete`) instead of at `open=false`. Call sites keep their
  initial-focus choice (panel vs input) as a parameter.
- **P2 — HIGH · Overlay stack / topmost-only Escape.** Register open overlays in a stack
  (module-level or context); only the topmost handles Escape/Tab; `Shell` Ctrl/Cmd+K
  consults the stack. Behavior when a second modal is requested over an open one is
  **Q-N27-6** — sketch assumes "ignore open-request while a modal is topmost" as the
  least-surprise option, flagged not decided.
- **P3 — MEDIUM · Scroll-lock parity.** Palette gains the lock via P1 (today: none,
  §2). Nested-instance counting from P1 prevents NeuModal+Palette clobbering.
- **P4 — MEDIUM · Background containment for hand-rolled modals.** Either (a) `inert` +
  `aria-hidden` on siblings while open (needs `inert` support check for target browsers),
  or (b) migrate NeuModal/Palette to native `<dialog>` / a verified Radix primitive
  (design-system:107 preference). **Q-N27-1** decides; sketch implements whichever is
  chosen inside P1's hook (a) or replaces the primitives (b). Vaul already provides this.
- **P5 — MEDIUM · Trigger capture that survives Safari click.** Accept an explicit
  trigger element/ref from the call site instead of snapshotting `document.activeElement`
  (`NeuModal.tsx:36`, `CommandPalette.tsx:152-154`); fall back to `#main-content` when the
  trigger is disconnected or `display:none` (covers §3 hidden-opener and §4 breakpoint
  cases generically). Fallback target choice: **Q-N27-5**.

### Vaul call-site fix (MenuSheet only)

- **V1 — MEDIUM-HIGH · Initial focus.** Add `autoFocus` to `Drawer.Root` (dist :901
  default false) or `onOpenAutoFocus` on `Drawer.Content` focusing the close button —
  target choice **Q-N27-3**. One prop; no library change.
- **V2 — MEDIUM-HIGH · Navigation-close return.** Suppress the opener return when the
  close was caused by link activation (e.g. `onClose` reason/flag from `Shell`, or skip
  `onCloseAutoFocus` when pathname just changed) so Shell's main-focus wins. Landing
  confirmation: **Q-N27-4**. Also guard the `querySelector` focus with a visibility check
  (P5 fallback covers it if routed through the shared helper).

### Per-call-site fixes

- **C1 — NeuModal/LearnPage: no change needed for current content.** Static `<dl>` only;
  trigger persists. Revisit only if inputs are added (bubble-phase Escape caveat, §1).
- **C2 — LOW · Topbar menu**: `preventDefault`+`stopPropagation` on its Escape branch
  (:44-46); close on route change (one `useLocation` effect mirroring `Shell.tsx:126-128`).
- **C3 — MEDIUM-LOW · SettingsBody toggle**: don't set `disabled` on the focused switch
  while busy (use `aria-disabled` + ignore activation), or move focus to the status text
  on busy-start. Which landing: **Q-N27-7**.
- **C4 — MEDIUM-LOW · CatalogPanel add-to-library** (`CatalogPanel.tsx:92`): same policy
  question **Q-N27-7**/**Q-N19-01** — sketch options: keep enabled with `aria-disabled`,
  or focus the "V knihovně" successor / card heading on activate. Not decided here.
- **C5 — LearnPage quiz reveal/grade**: inherit **Q-N19-01** (N19 HIGH-2); no new sketch.
- **C6 — LOW · Toaster wiring** (`App.tsx:71-77`): set `closeButtonAriaLabel` and
  `containerAriaLabel` (Czech; exact wording = Q-COPY), consider `hotkey={[]}` to remove
  the Alt+T focus jump — defaults decision **Q-N27-8**.

### Verification sketch (for the applying node; nothing run here)

Playwright keyboard matrix per surface — open by keyboard *and* mouse, assert initial
target, Tab/Shift+Tab cycle stays in (modal) / proceeds (disclosure), Escape closes topmost
only, focus returns to trigger; plus: trigger-unmounted fallback, trigger-disabled,
Ctrl+K-over-NeuModal stack, MenuSheet link-tap landing = `#main-content`, toast expiry
while its close button is focused, `prefers-reduced-motion` pass (roadmap verifier).
Existing `e2e/16` is the template; add specs for NeuModal (`LearnPage` zoo), MenuSheet
(mobile viewport), Topbar menu, stacking. testing-library alternative for P1 hook units.

## Open questions (flagged, never decided here)

- **Q-N27-1** — Hand-rolled modals: add `inert`/`aria-hidden` background (P4a) or migrate
  to native `<dialog>`/Radix primitive (P4b)? (Overlaps Q-N20-8.)
- **Q-N27-2** — Does the NeuModal primitive need a "prevent outside close when work would
  be lost" API now (design-system:107), or only when a form-bearing call site appears?
- **Q-N27-3** — MenuSheet initial focus target: close button, first nav link, or panel?
- **Q-N27-4** — MenuSheet navigation-close landing: confirm `#main-content` (Shell
  precedent) and suppress opener return on link activation? (V2)
- **Q-N27-5** — Universal restore fallback when trigger is gone/hidden: `#main-content`,
  page heading, or accept `<body>`?
- **Q-N27-6** — Ctrl/Cmd+K while NeuModal or MenuSheet is open: ignore, stack palette
  above, or close underlying first? (P2)
- **Q-N27-7** — One shared landing policy for disable/unmount focus loss (CatalogPanel
  add-to-library, LearnPage reveal/grade = Q-N19-01, Settings toggle busy), or per-surface?
- **Q-N27-8** — Sonner defaults: keep `tabIndex=0` toasts + Alt+T hotkey, or trim via
  Toaster props (C6)?

## Limits of this audit

Static only: no browser, no screen reader, no server, no tests run (per node constraints).
Vaul/Radix and Sonner behaviors are inferred from installed dist source (cited by line);
the MenuSheet initial-focus and navigation-race findings are therefore *predictions from
library defaults*, marked UNVERIFIED until a rendered keyboard pass confirms them.
Viewport-breakpoint focus loss (§3/§4) is standard DOM behavior applied to cited CSS
classes, likewise unobserved here.
