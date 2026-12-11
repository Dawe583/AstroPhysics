# N20-FIX rebased

- Base: `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `48d6049`
  ("Merge pull request #23 from Dawe583/feature/system-uncertainty-detail").
- Status: **ALREADY_APPLIED_AT_BASE**. `patch.rebased.diff` is empty (0 bytes) by design: after
  rebasing this node's `patch.diff` onto HEAD, no residual change remains.
- Original patch base: `3832bc3` (after `491cee0`; see `report.md`). The base has moved since;
  every intent is now in HEAD.

## Apply order (documented, shared by the three reconciled nodes)

1. **N27-FIX** - foundation: `webapp/src/lib/overlayStack.ts`, consumed by both overlays and by
   N20's toggle guard (`isTopOverlay`).
2. **N33-FIX** - CSS-only geometry; touches the CommandPalette panel JSX adjacent to N20's
   `data-command-palette` marker.
3. **N20-FIX** (this node) - behavior (keyboard/filter/toggle); consumes `isTopOverlay` from N27
   and adds the `data-command-palette` marker used by the Shell guard, so it is applied last.

Because the union is already in the base, the order is documentary only; each node's sequential
patch (`patch.rebased.diff`) is empty.

## Hunk-by-hunk reconciliation (already at HEAD)

| Patch hunk | Intent | HEAD location | Landed via |
|---|---|---|---|
| 1 | `fold()` helper | `webapp/src/components/layout/CommandPalette.tsx:53-55` | `1d4e5d8` |
| 2 | folded filter on query + label | `CommandPalette.tsx:144-148` (superset: also folds `t(label)`) | `1d4e5d8`, i18n layer later |
| 3 | `toggle-command-palette` listener, topmost-guarded | `CommandPalette.tsx:168-182` | `1d4e5d8` |
| 4 | active option `scrollIntoView({block:"nearest"})` | `CommandPalette.tsx:190-194` | `1d4e5d8` |
| 5 | Home/End with `preventDefault` | `CommandPalette.tsx:242-247` | `1d4e5d8` |
| 6 | `data-command-palette=""` panel marker | `CommandPalette.tsx:284` | `1d4e5d8` |
| 7 | Shell Ctrl+K guards + toggle dispatch | `webapp/src/components/layout/Shell.tsx:138-151` | `1d4e5d8` |

## Drift / supersets (resolved manually in favor of HEAD)

- **Filter hunk**: HEAD has
  `return items.filter((i) => fold(i.label).includes(q) || fold(t(i.label)).includes(q));`
  instead of the patch's label-only line. The i18n layer landed after `1d4e5d8`; this is a
  superset of the intent (diacritics folding preserved, translations also searchable). Kept HEAD.
- **Palette inventory**: HEAD already covers `/systems`, `/gw`, `/prehled`
  (`CommandPalette.tsx:72-74`) and no longer has the duplicate `Laboratoř`/`Úkoly`/`Zdroje`
  entries or the `Viz lab` alias, via `7f6bb79` ("fix(palette): dedupe page commands and cover all
  routes"). That is upstream work beyond this patch, noted so Q-N20-2 is not re-opened blindly.
- Everything else is byte-equivalent in intent.

## Exact commands and pasted outputs

`git apply --check` of the original patch against HEAD (scratch clone of HEAD):

```
$ git apply --check .ua/swarm-2026-12-07/agents/N20-FIX/patch.diff
error: patch failed: webapp/src/components/layout/CommandPalette.tsx:49
error: webapp/src/components/layout/CommandPalette.tsx: patch does not apply
error: patch failed: webapp/src/components/layout/Shell.tsx:113
error: webapp/src/components/layout/Shell.tsx: patch does not apply
```

Hunk coverage against HEAD (`python3 hunk-coverage.py N20-FIX`):

```
===== N20-FIX =====
  hunk 1 [webapp/src/components/layout/CommandPalette.tsx]: 3/3 added lines present at HEAD | fully applied
  hunk 2 [webapp/src/components/layout/CommandPalette.tsx]: 1/2 added lines present at HEAD | MISSING: ['return items.filter((i) => fold(i.label).includes(q));']
  hunk 3 [webapp/src/components/layout/CommandPalette.tsx]: 19/19 added lines present at HEAD | fully applied
  hunk 4 [webapp/src/components/layout/CommandPalette.tsx]: 6/6 added lines present at HEAD | fully applied
  hunk 5 [webapp/src/components/layout/CommandPalette.tsx]: 1/1 added lines present at HEAD | fully applied
  hunk 6 [webapp/src/components/layout/Shell.tsx]: 8/8 added lines present at HEAD | fully applied
```

The single "MISSING" line is the superseded label-only filter (see Drift above), not a missing
intent.

Provenance (`git log -S <string>` in the worktree):

```
1d4e5d8 fix(palette): Home/End, keep active option in view, folded filter, Ctrl+K toggle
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

The oxlint warning is the pre-existing route-change `setMenuOpen` effect in Shell, exactly the one
noted in `report.md`; no new finding.

## Q flags (untouched; no decision taken here)

- **Q-N20-1** Home/End first/last and clamp semantics are implemented; whether Arrow should wrap
  remains open (HEAD still clamps).
- **Q-N20-2** routes/alias inventory: effectively addressed upstream by `7f6bb79`; confirm with
  the user that this is the desired inventory.
- **Q-N20-3** Ctrl+K in editable targets: HEAD implements the toggle with a palette-only
  exemption (`[data-command-palette]`); the policy choice is still open.
- **Q-N20-4** barrel export: untouched. **Q-N20-5** status wording: untouched (no live region).
  **Q-N20-6** focus-start off-route no-op: still open (the command still dispatches
  `planner-focus-start`). **Q-N20-7** mobile form factor: open. **Q-N20-8** inert background:
  open (also Q-N27-1).
- The pre-existing ArrowDown edge with 0 results (`activeIndex` can become -1) is still present
  and was deliberately not touched.

## Limits

Static + tooling evidence only; no browser/e2e run. The e2e spec 16 was not executed here.
Nothing in the worktree was modified by this node except the new untracked files `rebased.md` and
`patch.rebased.diff` in this directory.
