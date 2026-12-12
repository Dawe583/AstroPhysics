# widgets-rm: adapt motion-reduced.test.tsx to the merged StudyHeatmap DOM

## Failure at HEAD fef12c9 (scratch)

`StudyHeatmap renders every status and never applies the tap scale` failed:

```
AssertionError: expected 'week-keys' to contain 'motion-safe:scroll-smooth'
Expected: "motion-safe:scroll-smooth"
Received: "week-keys"
  at src/components/widgets/__tests__/motion-reduced.test.tsx:71:32
```

## Why the DOM changed

Commit `3b53187` ("Rework the study desk, planning controls and device preferences")
replaced the old root scroller:

- old root `motion.div`: `grid snap-x snap-proximity grid-flow-col auto-cols-[minmax(2.75rem,1fr)] gap-2 overflow-x-auto overscroll-x-contain motion-safe:scroll-smooth`
- new root `motion.div`: `week-keys` (plain grid in `webapp/src/styles/fieldbook.css`: `display: grid; grid-template-columns: repeat(auto-fit,minmax(44px,1fr)); gap: .5rem`), no overflow / no smooth scrolling at all.

The heatmap is no longer a horizontal scroller, so the old assertion
`container.firstElementChild.className` contains `motion-safe:scroll-smooth`
can no longer match. The reduced-motion intent of the test is preserved: if
any smooth scrolling ever exists in this widget it must still be motion-safe
gated.

## Old -> new assertion

```diff
-    const scroller = container.firstElementChild as HTMLElement;
-    expect(scroller.className).toContain("motion-safe:scroll-smooth");
+    const root = container.firstElementChild as HTMLElement;
+    expect(root.className).toContain("week-keys");
+    for (const el of container.querySelectorAll<HTMLElement>('[class*="scroll-smooth"]')) {
+      expect(el.className).toContain("motion-safe:scroll-smooth");
+    }
```

The rest of the test is untouched: all three week buttons render, pointerDown
does not change the button style and never applies a scale, and click calls
`onToggle(1)`. Nothing was deleted or skipped.

## Evidence (scratch, nice -n19, --maxWorkers=1)

- file: `Tests 3 passed (3)` (Vitest 5.1.2), repeated 3x green
- `src/components/widgets`: `Test Files 2 passed (2)`, `Tests 5 passed (5)`
- `npx oxlint src/components/widgets/__tests__/motion-reduced.test.tsx`: exit 0

Note: one intermediate run of the same file flaked on the neighbouring
`OverviewCharts` reduced-motion test (framer-motion first-mount timing); it
passed on every rerun and is outside this file-ownership scope. No source
changes were made.
