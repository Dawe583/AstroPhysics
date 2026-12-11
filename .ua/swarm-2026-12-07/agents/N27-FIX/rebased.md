# N27-FIX rebased

- Base: `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `48d6049`
  ("Merge pull request #23 from Dawe583/feature/system-uncertainty-detail").
- Status: **ALREADY_APPLIED_AT_BASE**. `patch.rebased.diff` is empty (0 bytes) by design: after
  rebasing this node's `patch.diff` onto HEAD, no residual change remains.
- Original patch base: `6b32c68` (see `report.md`). The base has moved since; every intent is now
  in HEAD, partly in a later, improved form.

## Apply order (documented, shared by the three reconciled nodes)

1. **N27-FIX** (this node) - foundation: `webapp/src/lib/overlayStack.ts` is consumed by both
   hand-rolled overlays and by N20's Ctrl+K toggle guard.
2. **N33-FIX** - CSS-only geometry; touches the CommandPalette panel JSX adjacent to N20's
   `data-command-palette` marker.
3. **N20-FIX** - behavior (keyboard/filter/toggle); consumes `isTopOverlay` from N27 and the
   `data-command-palette` marker used by the Shell guard.

Because the union is already in the base, the order is documentary only; each node's sequential
patch (`patch.rebased.diff`) is empty.

## Hunk-by-hunk reconciliation (already at HEAD)

| Patch hunk | Intent | HEAD location | Landed via |
|---|---|---|---|
| 1 (NeuModal import) | overlayStack import | `webapp/src/components/ui/NeuModal.tsx:6` | `491cee0` |
| 2 (NeuModal effect) | per-instance overlay id, push on open | `NeuModal.tsx:39-40` | `491cee0` |
| 2 (NeuModal Escape) | topmost-only Escape | `NeuModal.tsx:46` | `491cee0` |
| 2 (NeuModal lock/cleanup) | `lockBodyScroll`, pop, restore | `NeuModal.tsx:62-69` | `491cee0` |
| 3 (Palette import) | overlayStack import | `webapp/src/components/layout/CommandPalette.tsx:28` | `491cee0` |
| 4 (Palette const) | `PALETTE_OVERLAY` | `CommandPalette.tsx:42` | `491cee0` |
| 5 (Palette onOpen) | `isTopOverlay` guard before opening | `CommandPalette.tsx:159` | `491cee0` |
| 6 (Palette effect) | `pushOverlay` on open | `CommandPalette.tsx:198` | `491cee0` |
| 7 (Palette Escape) | topmost-only Escape | `CommandPalette.tsx:201` | `491cee0` |
| 8 (Palette lock/cleanup) | `lockBodyScroll`, unlock/pop in cleanup | `CommandPalette.tsx:219-225` | `491cee0` |
| 9 (new overlayStack.ts) | stack + `isTopOverlay` + body scroll lock | `webapp/src/lib/overlayStack.ts:1-30` | `491cee0`, lock refactored in `ca511ff` |

The NeuModal restore fallback (`#main-content` when the trigger is disconnected) is present at
`NeuModal.tsx:67-68` (`491cee0`).

## Drift / supersets (resolved manually in favor of HEAD)

- **overlayStack scroll lock**: the old patch used naive save/restore
  (`const previous = document.body.style.overflow; ...`). HEAD has a refcounted,
  idempotent-release implementation (`scrollLockCount`, `previousBodyOverflow`) from `ca511ff`
  ("adversarial review findings F1-F4"). Keeping HEAD is correct: nested overlays no longer
  clobber the previous overflow value. This is why the hunk-coverage check reports 16/18 lines
  present - the two missing lines are the superseded naive lock, not a missing intent.
- Everything else is byte-equivalent in intent.

## Exact commands and pasted outputs

`git apply --check` of the original patch against HEAD (scratch clone of HEAD):

```
$ git apply --check .ua/swarm-2026-12-07/agents/N27-FIX/patch.diff
error: patch failed: webapp/src/components/ui/NeuModal.tsx:3
error: webapp/src/components/ui/NeuModal.tsx: patch does not apply
error: patch failed: webapp/src/components/layout/CommandPalette.tsx:25
error: webapp/src/components/layout/CommandPalette.tsx: patch does not apply
error: webapp/src/lib/overlayStack.ts: already exists in working directory
```

Hunk coverage against HEAD (`python3 hunk-coverage.py N27-FIX`):

```
===== N27-FIX =====
  hunk 1 [webapp/src/components/ui/NeuModal.tsx]: 1/1 added lines present at HEAD | fully applied
  hunk 2 [webapp/src/components/ui/NeuModal.tsx]: 3/3 added lines present at HEAD | fully applied
  hunk 3 [webapp/src/components/ui/NeuModal.tsx]: 8/8 added lines present at HEAD | fully applied
  hunk 4 [webapp/src/components/layout/CommandPalette.tsx]: 1/1 added lines present at HEAD | fully applied
  hunk 5 [webapp/src/components/layout/CommandPalette.tsx]: 1/1 added lines present at HEAD | fully applied
  hunk 6 [webapp/src/components/layout/CommandPalette.tsx]: 1/1 added lines present at HEAD | fully applied
  hunk 7 [webapp/src/components/layout/CommandPalette.tsx]: 2/2 added lines present at HEAD | fully applied
  hunk 8 [webapp/src/components/layout/CommandPalette.tsx]: 3/3 added lines present at HEAD | fully applied
  hunk 9 [webapp/src/lib/overlayStack.ts]: 16/18 added lines present at HEAD | MISSING: ['const previous = document.body.style.overflow;', 'document.body.style.overflow = previous;']
```

Provenance (`git log -S <string>` in the worktree):

```
491cee0 fix(overlays): single overlay stack, topmost-only Escape, shared scroll lock
ca511ff fix(store+security+layout): adversarial review findings F1-F4
```

Shared verification on HEAD files (scratch tree, symlinked node_modules):

```
$ nice -n19 npx oxlint -c .oxlintrc.json src/components/layout/CommandPalette.tsx src/components/layout/Shell.tsx src/components/ui/NeuModal.tsx src/lib/overlayStack.ts src/components/planner/FocusTimer.tsx
src/components/layout/Shell.tsx:155:5: warning react(set-state-in-effect): ...
OXLINT EXIT: 0

$ nice -n19 npx vitest run src/lib/__tests__/overlayStack.test.ts src/components/planner/__tests__/FocusTimer.test.tsx src/components/layout/__tests__/Shell.test.tsx
 Test Files  3 passed (3)
      Tests  10 passed (10)
VITEST EXIT: 0
```

The oxlint warning is pre-existing (the route-change `setMenuOpen` effect in Shell, listed in
N20-FIX's report too); the patch adds no new finding.

## Q flags (untouched; no decision taken here)

- **Q-N27-6** stacking policy: HEAD implements "palette cannot open while a modal is topmost"
  for the two hand-rolled overlays only; Vaul MenuSheet is still not registered in the stack.
- **Q-N27-5** restore fallback: `#main-content` is used in NeuModal; policy still open.
- **Q-N27-1** inert/aria-hidden background: not implemented. **Q-N27-2** outside-close work-loss
  guard: not implemented. **Q-N27-3** MenuSheet initial focus: not implemented. **Q-N27-4**
  MenuSheet navigation landing: not implemented. **Q-N27-7** shared landing policy: open.
  **Q-N27-8** Sonner defaults: open.
- The refcounted lock resolves the nested-scroll-lock instance-counting caveat noted in
  `report.md`; non-LIFO restore is now safe.

## Limits

Static + tooling evidence only; no browser/e2e run. Nothing in the worktree was modified by this
node except the new untracked files `rebased.md` and `patch.rebased.diff` in this directory.
