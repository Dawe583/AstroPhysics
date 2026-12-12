# motion-reduced.test.tsx adaptation (layout-rm)

Worktree base: fef12c9 (read-only). Only file changed: `webapp/src/components/layout/__tests__/motion-reduced.test.tsx`.
No source changes. Patch: `patch.diff` (38 lines), verified with `git apply --check` against the worktree.

## What the merge changed in DockBar

- Dock items now render `SHORT_LABELS` (e.g. `/` shows **Obloha**, full label kept in `title="Pozorování"`), no `span.absolute` pill and no `span.relative` dot.
- Active indicator is pure CSS in `atlas.css` (`.atlas-dock > [aria-current=page]` background + `::before` bar). No inline style, no animation classes, no motion element to gate.
- Opener lost `aria-label`; it now carries a state-dependent `title` ("Otevřít menu" / "Zavřít menu"), visible text "Menu", `aria-expanded`, `aria-haspopup="dialog"` and `aria-controls` only when open.

## Old -> new assertions

| Old | New | Intent kept |
|---|---|---|
| `getByRole("link", { name: "Pozorování" })` | `getByRole("link", { name: "Obloha" })` + `title="Pozorování"` | Same active section identified by its new visible label, tied back to the full section name. |
| `active.querySelector("span.absolute")` not null; `pill.style` null | `active` has no `style`; `querySelectorAll("[style], [class*='animate'], [class*='transition'], [class*='motion-']")` length 0 | Pill stays static: the active indicator is CSS-only, so nothing in the active item's subtree can animate or carry inline motion. Stronger than the old single-style check. |
| dot `span.relative > span[aria-hidden='true']` has `motion-reduce:transition-none` | Same no-motion subtree scan as above | Old guard class is obsolete because the dot is gone; the scan fails if motion is reintroduced unguarded. |
| opener `aria-label="Otevřít menu"` | opener `title="Otevřít menu"` + `toHaveTextContent("Menu")` | Opener remains labelled in closed state. |
| opener `aria-expanded="true"`, `aria-label="Zavřít menu"` | opener `aria-expanded="true"`, `title="Zavřít menu"`, `aria-controls="mobile-menu-sheet"` | Expanded state kept, plus the control relationship the open state now exposes. |

No tests deleted; all 4 kept.

## Evidence

Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/mt-layoutrm` (fresh archive of HEAD, node_modules symlinked).

```
npx vitest run src/components/layout/__tests__/motion-reduced.test.tsx --maxWorkers=1
 Test Files  1 passed (1)
      Tests  4 passed (4)

npx vitest run src/components/layout --maxWorkers=1
 Test Files  2 passed (2)
      Tests  9 passed (9)

npx oxlint src/components/layout/__tests__/motion-reduced.test.tsx
 exit=0
```

All runs `nice -n19`, `--maxWorkers=1`.
