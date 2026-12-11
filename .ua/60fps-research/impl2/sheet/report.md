# Impl 2 - Sheet spring + background recede

Work item: 60fps SHEET SPRING + BACKGROUND RECEDE (patterns rank 2, motion A4).
Base: worktree .worktrees/pwa-ipad at HEAD 5157ebe. Date 2026-12-11.
Scope: 3 files, no copy changes (Q-COPY untouched), no code comments added.

## Changes

### webapp/src/components/ui/NeuModal.tsx
- Panel enter now uses `sheetEnter` (320 ms, cubic-bezier(0.32, 0.72, 0, 1)); exit keeps
  `transitionOpen` (200 ms) via a variant-level transition. Backdrop fade stays `transitionOpen` = 200 ms.
- Added `useReducedMotion()`: under reduced motion the panel animates opacity only
  (200 ms), no y/scale.
- The overlay is now rendered with `createPortal(..., document.body)` so the page
  behind can be transformed without transforming the modal itself. Focus trap, Esc,
  scroll lock, `aria-modal`, overlay stack and focus restore logic are unchanged.
- Sets `html[data-neu-modal-count]` (counter, nested-safe) while open, removed on close.

### webapp/src/components/layout/MenuSheet.tsx
- Sets `html[data-menu-sheet-open="true"]` while open, removed on close (same effect as
  `recordDockUsage`). Vaul continues to own drag, focus trap and dismissal.

### webapp/src/index.css
- `#main-content`: 240 ms transform/opacity transition (compositor only).
- `html[data-menu-sheet-open]` / `html[data-neu-modal-count]` → `#main-content`
  `scale(0.98)` + `opacity: 0.92` (scrim supplies the dim). Restores on close.
- Vaul overrides: drawer `animation-duration`/`transition-duration` 320 ms, overlay
  fade 200 ms. Vaul's own curve is already cubic-bezier(.32,.72,0,1); only the
  duration changes (0.5 s → 0.32 s). `sheetEnter` itself is used in NeuModal.
- Reduced motion: recede disabled (`transform: none; opacity: 1`), vaul slide replaced
  by a 150 ms opacity fade (`nm-sheet-fade-in/out`), overlay fade 150 ms.

## Reduced-motion

- NeuModal: `useReducedMotion()` → opacity-only enter/exit, no scale/translate.
- MenuSheet: CSS `@media (prefers-reduced-motion: reduce)` disables the vaul slide
  (fade in/out 150 ms) and the background recede.
- Verified at runtime by a scratch test (below): panel has no `scale`/`translateY`.

## Verification (scratch copy of HEAD, nice -n19)

- `npx oxlint -c .oxlintrc.json src/components/layout/MenuSheet.tsx src/components/ui/NeuModal.tsx`
  → exit 0, no findings.
- `npx tsc --noEmit -p tsconfig.app.json` → exit 0.
- Scratch behavioral tests (jsdom, deleted before the patch):
  - NeuModal: dialog is portaled to body, `aria-modal="true"`, `data-neu-modal-count`
    lifecycle, Esc calls onClose, focus restored to the previous element.
  - NeuModal reduced motion: no `scale`/`translateY` on the panel.
  - MenuSheet: `data-menu-sheet-open` set while open, removed on close.
  - `npx vitest run --maxWorkers=1 src/__tests__/sheet-motion.test.tsx src/__tests__/sheet-motion-reduced.test.tsx`
    → `Test Files 2 passed (2) · Tests 4 passed (4)`.
- Full suite (same patch, scratch tests present): `npx vitest run --maxWorkers=1`
  → `Test Files 50 passed (50) · Tests 430 passed (430)` (427 repo tests + 3 scratch
  tests at that moment; duration 55 s).
- New CSS block parsed in isolation with lightningcss: `CSS_BLOCK_OK bytes=1110`
  (whole-file parse fails on pre-existing `@import` ordering, unrelated to this patch).

## Risks / Q flags

- No rendered browser check was possible (shared Playwright browser launch is broken in
  this environment). The numbers (320 ms, scale 0.98, opacity 0.92, origin top center)
  are the 60fps-derived proposal and need a visual pass on the iPad/desktop.
- NeuModal now portals to `document.body`; no consumer relied on DOM nesting (grep), and
  e2e specs use document-wide locators or `elementFromPoint`, so they are unaffected.
- Recede targets `#main-content` only, not Topbar/Dock: scaling `#root` would break
  fixed-position descendants (dock/topbar).
- Vaul overrides key off vaul's `data-vaul-*` attributes; a vaul upgrade could require
  refreshing them (vaul is pinned).
- `modalEnter` in motion.ts is now unused; left in place (motion.ts is outside this
  task's file ownership).
- Q-DEL/Q-COPY/Q-VERCEL/Q-PUSH/Q-PENTAD untouched; no user decision taken.
