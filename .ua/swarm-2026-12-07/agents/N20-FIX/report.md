# N20-FIX — palette keyboard, filter folding, Ctrl+K toggle

Worktree `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `3832bc3` at final verification.
Base moved during this node: N20 audited `cd4e945`; `491cee0` ("fix(overlays): single overlay stack, topmost-only Escape, shared scroll lock") and later commits landed while the patch was being prepared. `patch.diff` is generated against the current tree and was `git apply --check`-verified again at `3832bc3`. Another node may still touch the file, so the integrator should re-run `git apply --check` before applying.

Deliverable: `patch.diff` beside this report. **Not applied, not committed.** This report + `patch.diff` are the only writes.

Inputs: `.ua/swarm-2026-12-07/agents/N20/report.md`, `webapp/e2e/16-command-palette-a11y.spec.ts` (9 tests, must keep passing semantically).

## Patch summary

```
 webapp/src/components/layout/CommandPalette.tsx |   37 +++++++++++++++++++++--
 webapp/src/components/layout/Shell.tsx          |   12 +++++--
 2 files changed, 41 insertions(+), 8 deletions(-)
```

| # | File:line (current base) | Change |
|---|---|---|
| 1 | `CommandPalette.tsx:139-143` | filter folds diacritics on query **and** label |
| 2 | `CommandPalette.tsx:212-224` | Home → first option, End → last option, both `preventDefault` |
| 3 | `CommandPalette.tsx:167-171` + new effect | active option `scrollIntoView({block:"nearest"})` on index/open change |
| 4 | `CommandPalette.tsx:152-165` | new `toggle-command-palette` listener: close when open, else open+reset; respects `isTopOverlay` |
| 5 | `CommandPalette.tsx:249-254` | panel marker `data-command-palette=""` for the Shell guard exemption |
| 6 | `Shell.tsx:114-123` | Ctrl/Cmd+K: editable-target + `repeat` + `isComposing` guards, dispatches **toggle** (not open), mounts palette |

**Scroll lock was already fixed upstream while this node ran**: `491cee0` added `lib/overlayStack.ts:16-22` (`lockBodyScroll`) and `CommandPalette.tsx:196` calls it, with restore at `:199`. This patch deliberately does **not** duplicate it (applying both would double-lock). The same commit added topmost-only Escape `:177-178`; the new toggle handler follows that rule.

## Detail

### 1. Diacritics-fold filter (`CommandPalette.tsx:139-143`)

New module-level helper after `getFocusable`:

```ts
function fold(value: string): string {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}
```

`const q = fold(query.trim())` and `items.filter((i) => fold(i.label).includes(q))`.
ASCII queries behave exactly as before; `zebri` now matches `Žebříček`, `lab` matches `Laboratoř`.

No shared fold helper exists to reuse: two local copies of the same one-liner are in `lib/research/catalog.ts:29-30` and `pages/LearnPage.tsx:230` (plus a different-purpose ASCII-initial fold in `lib/surge/journal.ts:14`). Extracting one would touch files outside this node's patch scope, so the established one-liner is copied.

### 2. Home/End (`CommandPalette.tsx:212-224`)

```ts
} else if (e.key === "Home") {
  e.preventDefault();
  setActiveIndex(0);
} else if (e.key === "End") {
  e.preventDefault();
  setActiveIndex(Math.max(filtered.length - 1, 0));
}
```

`preventDefault` stops the text caret from moving while the combobox owns the keys (design-system `:107` requires Home/End for the listbox). Clamp semantics are kept; no wrap is introduced.

### 3. Active option stays visible (new effect after `CommandPalette.tsx:167-171`)

```ts
useEffect(() => {
  if (!open) return;
  const option = panelRef.current?.querySelector<HTMLElement>(`#cmdk-opt-${activeIndex}`);
  option?.scrollIntoView({ block: "nearest" });
}, [activeIndex, open]);
```

The list is `max-h-72 overflow-y-auto` (`:294`) with 26 options, so the active option could previously scroll out of view. `block:"nearest"` is minimal scrolling and instant (no smooth behavior → no reduced-motion conflict). Option ids are flat-indexed via `groupOffsets` (`:226-234`), so the selector matches exactly.

### 4. Ctrl+K toggle listener (`CommandPalette.tsx:152-165`)

```ts
const onToggle = () => {
  if (!isTopOverlay(PALETTE_OVERLAY)) return;
  if (open) {
    setOpen(false);
    return;
  }
  onOpen();
};
window.addEventListener("open-command-palette", onOpen);
window.addEventListener("toggle-command-palette", onToggle);
return () => {
  window.removeEventListener("open-command-palette", onOpen);
  window.removeEventListener("toggle-command-palette", onToggle);
};
```

A re-press while open now closes instead of resetting the query. Closing goes through the existing `[open]` cleanup, which restores focus and unlocks scroll. `isTopOverlay` mirrors the Escape rule from `491cee0`: no opening over another overlay, no closing from beneath one.

### 5–6. Ctrl/Cmd+K (`CommandPalette.tsx:249-254`; `Shell.tsx:114-123`)

`Shell.tsx` replaces the old unconditional open dispatch:

```ts
if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k" || e.repeat || e.isComposing) return;
const target = e.target instanceof HTMLElement ? e.target : null;
const editable =
  !!target && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
if (editable && !target?.closest("[data-command-palette]")) return;
e.preventDefault();
setPaletteMounted(true);
window.dispatchEvent(new CustomEvent("toggle-command-palette"));
```

- Editable guard follows the house pattern `hooks/useKeyboardShortcut.ts:30`, with one deliberate exemption: the palette's own input is editable but Ctrl+K there must still toggle it closed. The panel carries `data-command-palette=""` (`CommandPalette.tsx:249-254`) as the marker.
- `e.repeat` prevents a held key from toggling repeatedly; `e.isComposing` protects IME input.
- `setPaletteMounted(true)` is needed on first press because the palette is lazy (`Shell.tsx:18`) and the toggle listener does not exist yet; `PaletteMountReplay` (`Shell.tsx:20-25`) dispatches `open-command-palette` after mount and opens it.
- Event contract is split on purpose: `open-command-palette` stays open-only (Topbar `Topbar.tsx:29-31`, replay), `toggle-command-palette` is the Ctrl+K path. The replay must stay open-only because `React.StrictMode` (`main.tsx:32`) double-invokes effects in dev; a toggle there would open then close.

## Existing e2e 16 semantics (all 9 kept)

| Test (spec 16 line) | Why it still passes |
|---|---|
| `:13` AX6 input name | untouched |
| `:18` AX14 modal dialog | untouched |
| `:25` Escape while blurred | same global Escape handler; topmost check passes (no other overlay) |
| `:32` focus return (Escape + scrim) | same `restoreRef` cleanup |
| `:44` Tab/Shift+Tab trap | untouched |
| `:54` combobox + ArrowDown | `"viz"` folds to itself, still 2 options; ArrowDown still index 1; the scroll effect only scrolls |
| `:81` empty result + Enter no-op | `"zzzqq"` still 0 matches; `aria-expanded` expression untouched; Enter still no-ops |
| `:93` Enter navigates `žebří` | `fold("žebří") = "zebri"` is contained in `fold("Žebříček") = "zebricek"` |
| `:101` Ctrl+K opens + focus return | opener is a button (not editable) → toggle dispatched → palette mounts → replay opens; Escape cleanup restores focus |

No test was changed or weakened.

## Verification (pasted)

`git apply --check --verbose` from the worktree root:

```
Checking patch webapp/src/components/layout/CommandPalette.tsx...
Checking patch webapp/src/components/layout/Shell.tsx...
APPLY_CHECK_OK
```

oxlint on the **patched** copies (generated in the approved temp dir, repo `.oxlintrc.json`, temp files removed afterwards):

```
/var/folders/.../n20-fix/webapp__src__components__layout__Shell.tsx:131:5: warning react(set-state-in-effect): ...
oxlint exit=0
```

Only the pre-existing `setMenuOpen` warning on the route-change effect (`Shell.tsx:127` before the patch, shifted to `:131` by the 4 added lines); CommandPalette is clean. The unpatched baseline produced the same single warning.

`playwright test --list e2e/16-command-palette-a11y.spec.ts` (no browser):

```
Listing tests:
  [chromium] › 16-command-palette-a11y.spec.ts:13:1 › AX6: vstup palety ma pristupny nazev

  ...

  [chromium] › 16-command-palette-a11y.spec.ts:101:1 › guard: Ctrl+K otevre paletu a fokus se vraci na otviraci tlacitko
Total: 9 tests in 1 file
playwright --list exit=0
```

Not run: vitest (no unit test exists for CommandPalette), Playwright execution (shared browser broken in this session; strict node), `tsc`/build (not in the allowed list, and the patch must stay unapplied).

## Q flags (decisions for the integrator)

- **Q-N20-3 (Ctrl+K while editable)** — patch exempts only `[data-command-palette]`: Ctrl+K opens from non-editable targets, toggles closed from inside the palette, and does nothing in unrelated inputs. A strict house-pattern reading would also block it inside the palette input, making the toggle unreachable from the default focus position.
- **Q-N20-1 (Home/End + wrap)** — patch implements first/last (overriding caret) and keeps clamp; wrap-around is not introduced.
- **Event contract** — `toggle-command-palette` is a new window event. Any other dispatcher of `open-command-palette` keeps open semantics (Topbar, replay).
- **Overlay interplay** — toggle respects `isTopOverlay` like Escape after `491cee0`; if the integrator wants Ctrl+K to close a palette that is *not* topmost, drop the first line of `onToggle`.
- **Pre-existing ArrowDown edge** — with 0 results, `Math.min(i + 1, filtered.length - 1)` can set activeIndex to −1 (`CommandPalette.tsx:213-215`). Left untouched for minimal diff; End uses a clamp. Worth a one-line guard in a later cleanup.
- **Fold helper** — not extracted to `lib/`; that would require touching `catalog.ts`/`LearnPage.tsx` outside this patch's scope.

## Limitations

Static + tooling verification only: patch validity by `git apply --check`, lint by oxlint on patched copies, collection by Playwright `--list`. No runtime browser, screen-reader or type-check evidence; runtime behavior and `tsc` must be confirmed by the integrator after applying.
