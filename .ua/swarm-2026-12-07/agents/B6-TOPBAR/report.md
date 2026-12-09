# B6-TOPBAR — Topbar overflow: disclosure semantics + focus contract

- Node: B6-TOPBAR (implementation of the disclosure branch of Q-N29-1, delegated by the
  user; source: N29 report §3 and Q list).
- Repo/worktree: `AstroPhysics/.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `e6beb06`.
- Constraint honoured: read-only node. `patch.diff` written here, **not applied** to the
  source tree. Foreign dirty files (`server/auth.py`, `webapp/src/store/useDashboard.ts`)
  were not touched.

## Current markup (measured at HEAD)

| Element | Location | Detail |
|---|---|---|
| Trigger | `webapp/src/components/layout/Topbar.tsx:90-100` | `<button type="button">`, `aria-label="Další akce"` `:94`, `aria-expanded={menuOpen}` `:95`, `aria-controls="topbar-overflow-menu"` `:96` |
| Popup container | `Topbar.tsx:101-122` | `<div id="topbar-overflow-menu">` `:103`, `role="group"` `:104`, `aria-label="Další akce"` `:105`, conditional render `:101` |
| Item 1 | `Topbar.tsx:108-116` | native `<button>` "Notifikace"; `onClick` only closes + refocuses trigger `:110` (dead action) |
| Item 2 | `Topbar.tsx:117-120` | `<div>` row: `<ThemeToggle />` + text "Motiv"; ThemeToggle is a native `<button aria-pressed>` (`webapp/src/components/ui/ThemeToggle.tsx:18`) |
| Close paths | `Topbar.tsx:39-53` | outside `pointerdown` closes `:41-43`; Escape closes + refocuses trigger `:44-46` |
| e2e contract | `webapp/e2e/17-a11y-names.spec.ts:124-135` | AX20 "topbar overflow is a disclosure, not a menu": asserts no `role=menu`/`menuitem`, `aria-controls` target visible, Escape hides and trigger refocused |

Measured: `grep -rEn 'role="(menu|menubar|menuitem)"|aria-haspopup' webapp/src` → **0**
matches. No menu pattern exists anywhere in the app.

## Classification: disclosure, not menu

The popup is not a menu: it holds one ordinary action button and one `aria-pressed`
toggle (`ThemeToggle`). APG menu semantics require homogeneous menu commands plus a
composite-widget keyboard contract (roving focus, ArrowUp/Down, Home/End, first-letter
typeahead, `aria-haspopup`). Putting a pressed-state control inside `role="menu"` is an
ARIA anti-pattern, and the existing e2e test already encodes the disclosure intent.

Chosen pattern: **APG Disclosure** (`button` with `aria-expanded` + `aria-controls`,
content immediately after in DOM order, ordinary Tab order into the content, no
`aria-haspopup`, no menu roles). This matches N29's recommendation and the
design-system rule (native semantics first). There are no links in this popover, so
"links remain links" is satisfied vacuously; the nav drawer is a separate dialog.

## Patch (`patch.diff`, 2 hunks, no copy/test/dependency changes)

1. `Topbar.tsx:35-36` + `:39-42` — add `panelRef = useRef<HTMLUListElement>(null)` and,
   when the panel opens, focus its first focusable control
   (`querySelector("button, a[href]")`). Escape already restores focus to the trigger.
2. `Topbar.tsx:101-122` — replace the `role="group"` `<div>` with a plain `<ul>`/`<li>`
   list. Kept: `id="topbar-overflow-menu"`, `aria-label`, all visual classes, native
   buttons (Notifikace button, ThemeToggle button). Removed: the unnecessary
   `role="group"`. Not added: `role="menu"`, `aria-haspopup`, roving tabindex, arrow
   handlers (not required for a disclosure with two controls).

Resulting focus contract: open via pointer or Enter/Space → first control receives
focus; Tab/Shift+Tab moves naturally through the two controls and out; Escape → close +
focus returns to the trigger; outside pointerdown → close (focus follows the pointer,
as in the APG disclosure example).

e2e selectors unchanged: accessible name "Další akce" and
`#topbar-overflow-menu` are preserved; AX20 passes by construction.

## What remains Q

- **Q-N29-1 formal classification** still belongs to the user. This node implements the
  delegated disclosure branch; the menu branch would require roving focus, arrows,
  Home/End, typeahead and `aria-haspopup`, and would exclude the theme toggle.
- **Dead "Notifikace" action** (`Topbar.tsx:110` only closes): product bug, not ARIA;
  unchanged (no new copy or behaviour invented).
- **"Motiv" text** is visual only, not programmatically associated with the toggle
  (the toggle carries its own `aria-label`): pre-existing, outside this node.
- `aria-controls` references an element that exists only while open. Kept conditional
  rendering to avoid mounting the panel permanently; strict IDREF validity while
  collapsed would be a separate decision.

## Verification run

- `git apply --check .ua/swarm-2026-12-07/agents/B6-TOPBAR/patch.diff` → **APPLY_CHECK_OK**
  (patch applies cleanly to the HEAD worktree).
- `npx oxlint src/components/layout/Topbar.tsx` (current, unpatched file) → 1
  pre-existing warning `react(only-export-components)` at `:5`; no new lint surface is
  measurable without applying the patch (node is read-only).
- `npx playwright test e2e/17-a11y-names.spec.ts --list` → AX20 listed; 10 tests in 1 file.
- Not run (node rules): browser/e2e execution, build, tsc, full gates. The patched file
  was not compiled, so type/lint status of the patched content is UNVERIFIED beyond the
  apply check; the added code reuses existing types and patterns.
