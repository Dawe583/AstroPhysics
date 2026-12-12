# motion-reduced.test.tsx — merge adaptation report

Worktree: `.worktrees/pwa-ipad` @ `fef12c9` (merge of origin/main already committed).
Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/mt-uirm`.
Changed file (only): `webapp/src/components/ui/__tests__/motion-reduced.test.tsx`.
Source changes: none.

## Cause

The merge brought origin/main's observatory shell: `NeuTabs` now delegates to
`InstrumentTabs` (`webapp/src/components/ui/NeuTabs.tsx:38-59`,
`InstrumentTabs.tsx`). The old sliding pill `<span class="absolute">` no longer
exists. The active indicator is now the CSS `::after` underline on the tab
button, driven by `aria-selected` (`webapp/src/styles/atlas.css:154-161`), and its
`transition` is only declared inside `@media (prefers-reduced-motion: no-preference)`.
So the reduced-motion intent still holds in the new DOM, but the old assertion
`first.querySelector("span.absolute")` is null and fails.

## Old → new assertion

Old (failing at line 107):
```ts
const pill = first.querySelector("span.absolute");
expect(pill).not.toBeNull();
expect(pill?.getAttribute("style")).toBeNull();
...
expect(screen.getByRole("tab", { name: "B" }).querySelector("span.absolute")).not.toBeNull();
expect(screen.getByRole("tab", { name: "A" }).querySelector("span.absolute")).toBeNull();
```

New:
```ts
expect(first).toHaveAttribute("aria-selected", "true");
expect(first.getAttribute("style")).toBeNull();
expect(screen.getByRole("tab", { name: "B" })).toHaveAttribute("aria-selected", "false");
const tablist = screen.getByRole("tablist");
expect(tablist.querySelectorAll("[aria-selected='true']")).toHaveLength(1);
...
expect(screen.getByRole("tab", { name: "B" })).toHaveAttribute("aria-selected", "true");
expect(screen.getByRole("tab", { name: "A" })).toHaveAttribute("aria-selected", "false");
expect(tablist.querySelectorAll("[aria-selected='true']")).toHaveLength(1);
expect(screen.getByRole("tab", { name: "B" }).getAttribute("style")).toBeNull();
```

Intent preserved: exactly one active indicator, it is static (no inline
transform/transition style under reduced motion), and it moves to the newly
active tab on change (click still calls `onChange("b")`). Test renamed
"active pill" → "active indicator". Nothing deleted.

## Evidence

File (scratch, `--maxWorkers=1`):
```
Test Files  1 passed (1)
     Tests  9 passed (9)
```

`src/components/ui` dir:
```
Test Files  6 passed (6)
     Tests  28 passed (28)
```

oxlint on the file: `exit=0`.
