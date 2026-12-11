# N33-FIX rebased

- Base: `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `48d6049`
  ("Merge pull request #23 from Dawe583/feature/system-uncertainty-detail").
- Status: **ALREADY_APPLIED_AT_BASE**. `patch.rebased.diff` is empty (0 bytes) by design: after
  rebasing this node's `patch.diff` onto HEAD, no residual change remains.
- Original patch base: `1ac0627` (see `report.md`). The base has moved since; every intent is now
  in HEAD.

## Apply order (documented, shared by the three reconciled nodes)

1. **N27-FIX** - foundation: `webapp/src/lib/overlayStack.ts`, consumed by both overlays and by
   N20's toggle guard.
2. **N33-FIX** (this node) - CSS-only geometry; touches the CommandPalette panel JSX adjacent to
   N20's `data-command-palette` marker.
3. **N20-FIX** - behavior (keyboard/filter/toggle); consumes `isTopOverlay` from N27 and the
   `data-command-palette` marker used by the Shell guard.

Because the union is already in the base, the order is documentary only; each node's sequential
patch (`patch.rebased.diff`) is empty.

## Hunk-by-hunk reconciliation (already at HEAD)

| Patch hunk | Intent | HEAD location | Landed via |
|---|---|---|---|
| 1 (Palette panel) | `flex flex-col`, `max-h-[calc(100dvh-14vh-var(--sab)-var(--sp-2))]` | `webapp/src/components/layout/CommandPalette.tsx:290` | `08e8560` |
| 1 (Palette search row) | `shrink-0` | `CommandPalette.tsx:292` | `08e8560` |
| 1 (Palette list) | `min-h-0` (keeps `max-h-72 overflow-y-auto`) | `CommandPalette.tsx:324` | `08e8560` |
| 2 (NeuModal backdrop) | `pt/pb` use `max(--sp-3/6, --sat/--sab)` | `webapp/src/components/ui/NeuModal.tsx:76` | `08e8560` |
| 2 (NeuModal panel) | `max-h-[min(88dvh,calc(100dvh-var(--sat)-var(--sab)))]` | `NeuModal.tsx:91` | `08e8560` |
| 3 (FocusTimer row) | `flex flex-wrap justify-center gap-2` | `webapp/src/components/planner/FocusTimer.tsx:113` | `08e8560` |

All hunks are byte-equivalent to the old patch (no superset, no drift).

## Drift / supersets

- None for this node: the six added lines are present exactly as proposed. The only surrounding
  drift is unrelated upstream work (e.g. the i18n `t()` layer in CommandPalette), which the
  rebase preserves untouched.

## Exact commands and pasted outputs

`git apply --check` of the original patch against HEAD (scratch clone of HEAD):

```
$ git apply --check .ua/swarm-2026-12-07/agents/N33-FIX/patch.diff
error: patch failed: webapp/src/components/layout/CommandPalette.tsx:249
error: webapp/src/components/layout/CommandPalette.tsx: patch does not apply
error: patch failed: webapp/src/components/ui/NeuModal.tsx:63
error: webapp/src/components/ui/NeuModal.tsx: patch does not apply
error: patch failed: webapp/src/components/planner/FocusTimer.tsx:87
error: webapp/src/components/planner/FocusTimer.tsx: patch does not apply
```

Hunk coverage against HEAD (`python3 hunk-coverage.py N33-FIX`):

```
===== N33-FIX =====
  hunk 1 [webapp/src/components/layout/CommandPalette.tsx]: 2/2 added lines present at HEAD | fully applied
  hunk 2 [webapp/src/components/layout/CommandPalette.tsx]: 1/1 added lines present at HEAD | fully applied
  hunk 3 [webapp/src/components/ui/NeuModal.tsx]: 1/1 added lines present at HEAD | fully applied
  hunk 4 [webapp/src/components/ui/NeuModal.tsx]: 1/1 added lines present at HEAD | fully applied
  hunk 5 [webapp/src/components/planner/FocusTimer.tsx]: 1/1 added lines present at HEAD | fully applied
```

Provenance (`git log -S <string>` in the worktree):

```
08e8560 fix(layout): clamp palette and modal to dynamic viewport with safe areas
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

## Q flags (untouched; no decision taken here)

- **Q-N33-5** keyboard-viewport strategy: HEAD has the CSS clamp only (no `visualViewport`
  listener, no focus `scrollIntoView`); still open.
- **Q-N33-2** MenuSheet iPad width cap: not implemented. **Q-N33-1** table chrome: open.
  **Q-N33-3** topbar page title below `lg`: open. **Q-N33-4** hover-reveal pattern: open.
  **Q-N33-6** dock below ~296px: open. **Q-N33-7** offline indicator: open.
  **Q-N33-8** T9 card transform: open.
- Nothing here re-decides any of them; the applied CSS is the conservative part of the audit's
  sketches.

## Limits

Static + tooling evidence only; no browser or rendered iPad pass. Nothing in the worktree was
modified by this node except the new untracked files `rebased.md` and `patch.rebased.diff` in
this directory.
