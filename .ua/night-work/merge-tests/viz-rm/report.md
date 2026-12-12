# motion-reduced.test.tsx (viz) — merge adaptation report

Worktree: `.worktrees/pwa-ipad` @ `fef12c9` (merge of origin/main already committed).
Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/mt-vizrm`.
Changed file (only): `webapp/src/components/viz/__tests__/motion-reduced.test.tsx`.
Source changes: none.

## Cause

The merge replaced the recharts-based `HrDiagram` with the upstream interactive
stellar plate (`webapp/src/components/viz/HrDiagram.tsx`, `stellarField.ts`,
`webapp/src/styles/stellar-plate.css`). The old test mocked `recharts` and
asserted `Scatter.isAnimationActive === false`, so:

- `HrDiagram disables chart series animation` failed with `expected +0 to be 3`
  (no `Scatter` is rendered anymore).
- `HrDiagram keeps filters interactive` failed with
  `Unable to find an accessible element with the role "button" and name "Bílí trpaslíci"`:
  the filter buttons now carry a count (`<b>29</b>`), so the accessible name is
  `Bílí trpaslíci 29`, not `Bílí trpaslíci`.

The reduced-motion intent still holds in the new plate, but through a different
mechanism: the only animation is `.stellar-sight { animation: stellar-focus ... }`,
declared exclusively inside
`@media (prefers-reduced-motion: no-preference)` (`stellar-plate.css:70-73`), and the
component adds no inline `animation`/`transition` styles.

## Old → new assertion

Old (`HrDiagram disables chart series animation`):
```ts
render(<HrDiagram />);
expect(scatterProps.length).toBe(3);
for (const props of scatterProps) expect(props.isAnimationActive).toBe(false);
expect(screen.getByRole("img", { name: /HR diagram/ })).toBeInTheDocument();
```

New (`HrDiagram plate has no running animation under reduced motion`):
```ts
const { container } = render(<HrDiagram />);
expect(screen.getByRole("img", { name: /HR diagram/ })).toBeInTheDocument();
const slider = screen.getByRole("slider", { name: "Hvězda podle teploty" });
const start = Number(slider.getAttribute("aria-valuenow"));
const max = Number(slider.getAttribute("aria-valuemax"));
expect(slider).toHaveAttribute("tabindex", "0");
expect(start).toBeGreaterThanOrEqual(1);
expect(max).toBeGreaterThan(start);
expect(slider.getAttribute("aria-valuetext")).toContain("Slunce");
fireEvent.keyDown(slider, { key: "ArrowRight" });
expect(Number(slider.getAttribute("aria-valuenow"))).toBe(start + 1);
fireEvent.keyDown(slider, { key: "End" });
expect(Number(slider.getAttribute("aria-valuenow"))).toBe(max);
expect(container.querySelector(".stellar-sight")).not.toBeNull();
for (const el of container.querySelectorAll<HTMLElement>("[style]")) {
  expect(el.style.animation).toBe("");
  expect(el.style.transition).toBe("");
}
const css = plateCss();
const animate = mediaBlock(css, "prefers-reduced-motion: no-preference");
expect(animate).toContain(".stellar-sight { animation: stellar-focus");
expect(css.replace(animate, "")).not.toMatch(/animation:/);
```

Old (`HrDiagram keeps filters interactive`):
```ts
const filter = screen.getByRole("button", { name: "Bílí trpaslíci" });
fireEvent.click(filter);
expect(filter).toHaveAttribute("aria-pressed", "true");
```

New:
```ts
const all = screen.getByRole("button", { name: /Všechny hvězdy/ });
expect(all).toHaveAttribute("aria-pressed", "true");
const dwarfsFilter = screen.getByRole("button", { name: /Bílí trpaslíci/ });
const count = Number(dwarfsFilter.querySelector("b")?.textContent);
fireEvent.click(dwarfsFilter);
expect(dwarfsFilter).toHaveAttribute("aria-pressed", "true");
expect(all).toHaveAttribute("aria-pressed", "false");
expect(screen.getByRole("slider", { name: "Hvězda podle teploty" }))
  .toHaveAttribute("aria-valuemax", String(count));
```

Intent preserved: test 2 still asserts there is no running animation under
reduced motion, now against the real contract (the plate's animation lives only
in the `no-preference` media block and nothing is animated inline), plus the
plate's slider semantics and keyboard stepping. Test 3 still asserts a filter
toggles `aria-pressed` and actually filters the plotted sample. The recharts mock
and `scatterProps` were removed because no rendered component imports recharts.
Test 1 (framer-motion probe) and test 4 (MassRadiusPanel reveal) are unchanged.
Nothing deleted: 4 tests before, 4 after.

## Evidence

File (scratch, `--maxWorkers=1`):
```
✓ framer-motion reports the reduced-motion preference
✓ HrDiagram plate has no running animation under reduced motion
✓ HrDiagram keeps filters interactive
✓ MassRadiusPanel reveal has no initial offset
Test Files  1 passed (1)
     Tests  4 passed (4)
```

Mutation check (temporarily flipped the CSS gate to
`@media (prefers-reduced-motion: reduce)` in scratch): the new animation test
fails with `expected '' to contain '.stellar-sight { animation: stellar-f…'`;
CSS restored afterwards. So the test catches removal of the reduced-motion gate.

`src/components/viz` dir:
```
Test Files  1 failed | 3 passed (4)
     Tests  3 failed | 14 passed (17)
```
The 3 failures are all in `ChartAccessibility.test.tsx` (spectrum / light-curve /
HR names) and pre-exist at HEAD fef12c9, independent of this change; that file is
owned by the sibling `chart-a11y` node (`.ua/night-work/merge-tests/chart-a11y/`,
whose report says 6/6 after its patch). `motion-reduced`, `stellarField` and
`traceProjection` suites are fully green.

oxlint on the file: `exit=0`.
