# N33-FIX — conservative responsive patches (palette clamp, modal safe-area, focus row wrap)

- Worktree `.worktrees/pwa-ipad`. Patch written against HEAD `1ac0627` (HEAD moves under
  sibling nodes; `git apply --check` was re-run at patch time and passed). Nothing applied to
  the repo, nothing committed/pushed, nothing installed, no server, no build, no browser.
- Input: `.ua/swarm-2026-12-07/agents/N33/report.md` (N33 audit at HEAD `64bb245`). Since then
  the components moved into subdirectories (`layout/`, `ui/`, `planner/`), but every touched
  line is byte-identical to the N33 evidence lines, so the report's line numbers still match
  the current files (verified by reading each file at this HEAD).
- Deliverable: `patch.diff` (3 files, 4 hunks). Rendered behaviour **UNVERIFIED** (static
  reasoning only). Verification actually run is listed in §4.

## 1. Hunks

### H1/H2 — CommandPalette: clamp the panel to the dynamic viewport (dvh + safe area), keep list cap

Evidence (N33 report): §5 bullet `CommandPalette` (`CommandPalette.tsx:161-168,239,252,286`)
— "panel ≈ input 52 + list 288 + padding/gaps ≈ 364px … iPhone landscape (390h): 55 + 364 =
419 > 390 — the list bottom is behind the keyboard with no backdrop scroll. **S2.**" §10 row
S2 sketch: "`max-h-[calc(100dvh-14vh-…)]` on panel … (**Q-N33-5**)". §7.7 width already passes.

Current code (HEAD): `CommandPalette.tsx:239` `pt-[14vh]` on the scrim; `:252` panel has no
height limit; `:254` search row; `:286` list `max-h-72 overflow-y-auto`.

Patch:
- `:252` panel += `flex max-h-[calc(100dvh-14vh-var(--sab)-var(--sp-2))] flex-col`
- `:254` search row += `shrink-0`
- `:286` list += `min-h-0` (stays `max-h-72 overflow-y-auto`)
- `:239` untouched: the 14vh offset is the existing design intent and is not the overflow.

Rationale (static math, iPad Safari): the clamp equals viewport height minus the existing
14vh top offset, the bottom safe area and one `--sp-2` (8px) slack. Panel natural height ≈364px
(52 input + 8 gap + 288 list + 16 padding). iPad portrait 1366h: 1366 − 191 − 20 − 8 = 1147 >
364 → clamp is inert, exactly the old look. Landscape phone 390h: 390 − 55 − 0 − 8 = 327 →
the list shrinks to ≈251px and keeps scrolling; before, the panel ran 29px past the viewport.
`max-h-72` still caps the list whenever space allows (behaviour kept), `min-h-0` lets the flex
child shrink instead of forcing the panel taller, `shrink-0` protects the input row.

Remains Q: **Q-N33-5** keyboard-viewport strategy. `dvh` shrinks with browser chrome, not with
the iOS on-screen keyboard (the keyboard overlays the layout viewport), and there is still no
`visualViewport` listener and no `scrollIntoView` in `webapp/src` (N33 §5, grep 0). With the
keyboard up the list bottom can still be hidden; this patch bounds the panel to the visible
viewport and safe areas but does not place it above the keyboard. **Q-N33-2** (MenuSheet width
cap) is not touched here.

### H3/H4 — NeuModal: max-height from dvh minus safe areas, safe-area backdrop padding

Evidence (N33 report): §3 gap "NeuModal vertical safe-area" (`NeuModal.tsx:65`) — top/bottom
padding ignores `--sat/--sab`, "footer buttons ride the indicator area. **S3.**"; §5 bullet
NeuModal (`NeuModal.tsx:65,80`) — "`88vh` not `dvh` … with the on-screen keyboard up the panel
can extend under it … **S2 latent.**"; §10 row S2 sketch: "`max-h-[88dvh]` +
`pb-[calc(12px+var(--sab))]` … (**Q-N33-5**)".

Current code: `NeuModal.tsx:65` backdrop `pt-3 pb-3 … sm:pt-6 sm:pb-6` with horizontal
`max(--sp-3/6, --sal/sar)`; `:80` panel `max-h-[88vh] overflow-y-auto`.

Patch:
- `:65` `pt-3`→`pt-[max(var(--sp-3),var(--sat))]`, `pb-3`→`pb-[max(var(--sp-3),var(--sab))]`,
  same for the `sm:` pair with `--sp-6`. Horizontal insets unchanged.
- `:80` `max-h-[88vh]` → `max-h-[min(88dvh,calc(100dvh-var(--sat)-var(--sab)))]`.

Rationale: desktop `--sat=--sab=0` and `dvh=vh`, so `min(88dvh, 100dvh)` = 88dvh = the old
88vh exactly (intent preserved). On notched phones the panel can no longer exceed
`100dvh − sat − sab`, and because the backdrop padding is now `max(12px, sat/sab)`, the panel
bottom (mobile `items-end`) clears the home indicator instead of sitting 12px from the edge;
the panel already scrolls internally (`overflow-y-auto`), so content stays reachable. `min()`
keeps 88dvh as the normal case and only tightens on short viewports.

Remains Q: **Q-N33-5** again (dvh does not track the iOS keyboard; no visualViewport strategy
chosen). **Q-N33-2** not touched.

### H5 — FocusTimer: let the button row wrap

Evidence (N33 report): §7.1 "**FocusTimer button row** — `FocusTimer.tsx:90` `flex
justify-center gap-2` (no wrap) … Available at 320px viewport: 320 − 32 (main padding) − 40
(card) = **248px → overflow ~30–60px** … **S1 for phone/split, S2 for full iPad.** Sketch:
`flex-wrap`". §10 row S1 same.

Current code: `FocusTimer.tsx:90` `<div className="flex justify-center gap-2">` containing the
three `NeuButton size="sm"` (Start/Pozastavit, Reset, Pauza/Fokus).

Patch: `:90` → `flex flex-wrap justify-center gap-2`.

Rationale: at 248px available the ~280–310px row overflowed; wrapping puts the third button on
a second line (or two per line) while keeping all three actions, their ≥44px heights and their
full Czech labels (no truncation). At iPad widths the row fits on one line as before, so the
change is inert there. Card height grows only where it already overflowed.

Remains Q: none of the two flagged Qs is resolved or affected by this hunk; **Q-N33-2** and
**Q-N33-5** stay open (and **Q-N33-6** dock width is unrelated).

## 2. Explicitly out of scope (per node brief)

- MenuSheet iPad width cap (**Q-N33-2**) — no hunk; `MenuSheet.tsx:37` untouched.
- Keyboard-viewport strategy beyond CSS clamping (**Q-N33-5**) — no `visualViewport` listener,
  no focus `scrollIntoView`; those need rendered iPad Safari evidence.
- Hover-reveal pattern (Q-N33-4) and dock redesign (Q-N33-6) — untouched.

## 3. What the patch does NOT prove

All class strings are static; no rendered check was possible in this node (no browser).
Tailwind v4 must emit the arbitrary values at build time (`max()`, `min()`, `calc()`, `dvh`
inside brackets; the repo already ships `max()`, `dvh` and `calc()` arbitrary values in
`NeuModal.tsx:65`, `MenuSheet.tsx:37`, `CommandPalette.tsx:252`, so the syntax is
pre-existing practice, not new). The coordinator's build is the first real check that the
utilities are generated.

## 4. Verification actually performed (nice -n19)

- `git apply --check --verbose .ua/swarm-2026-12-07/agents/N33-FIX/patch.diff` at HEAD
  `1ac0627` → `Checking patch webapp/src/components/layout/CommandPalette.tsx... / ...ui/NeuModal.tsx... / ...planner/FocusTimer.tsx...` → **APPLY-CHECK: OK** (no writes).
- oxlint 1.82.0 on the patched files, applied to a temp copy (repo config `.oxlintrc.json`):
  exit 0, one warning `FocusTimer.tsx:42 react(set-state-in-effect)`. Baseline oxlint on the
  unpatched files: identical single warning, exit 0. → the patch introduces **no new lint
  findings**.
- Not run (per authorization): build, vitest, Playwright/browser, server, full gates.
