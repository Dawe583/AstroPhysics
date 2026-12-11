# N15-FIX verification against HEAD (pwa-ipad @ 48d6049)

Status: **ALREADY-DONE**. The committed `webapp/src/lib/astro/__tests__/science-battery.test.ts`
(783 lines, 17 describe, 105 `it` executed) already contains the patched battery (780 lines,
17 describe, 105 `it`). The only difference is one test that was deliberately updated after the
`bptEfficiency` contract changed at HEAD: the patch's old clamp assertions were replaced by the
current throw/retrograde contract. No assertion from the patch is missing; HEAD is a strict
superset of the pin set. No `patch.rebased.diff` is produced (nothing genuinely missing).

## Exact comparison

Extracted the patch's file body (780 lines) and diffed it against HEAD:

```
$ diff -u patched-science-battery.test.ts webapp/src/lib/astro/__tests__/science-battery.test.ts
--- patched-science-battery.test.ts
+++ webapp/src/lib/astro/__tests__/science-battery.test.ts
@@ -745,9 +745,12 @@
     expect(() => distanceModulus(0)).toThrow();
   });

-  it("bptEfficiency clamps spin do [0; 0,9998]", () => {
-    expect(bptEfficiency(-0.5)).toBe(bptEfficiency(0));
-    expect(bptEfficiency(2)).toBe(bptEfficiency(0.9998));
+  it("bptEfficiency přijímá retrográdní spin a vyhazuje mimo |a*| <= 1", () => {
+    expect(bptEfficiency(-0.5)).toBeLessThan(bptEfficiency(0));
+    expect(bptEfficiency(-0.5)).toBeGreaterThan(bptEfficiency(-1));
+    expect(bptEfficiency(1)).toBe(bptEfficiency(0.9998));
+    expect(() => bptEfficiency(2)).toThrow();
+    expect(() => bptEfficiency(-2)).toThrow();
   });
```

Counts are equal: 107 raw `it(` matches in both files (105 executed; 2 matches are non-`it` text),
17 describe blocks in both.

Why the update is correct: HEAD `compact.ts:45-55` now does `assertFinite` + `throw` for
`|spin| > 1` and `a = Math.min(spin, 0.9998)` (negative spin reaches `iscoRadiusOverM`), i.e. the
clamp-only behavior the old test pinned no longer exists. The HEAD test pins the new contract and
also covers the retrograde branch (`-1`) and both throw boundaries.

## Verification runs (scratch /private/var/.../opencode/fix-N15, nice -n19, maxWorkers=1)

HEAD version of the file in the scratch checkout of HEAD:

```
$ cd webapp && nice -n19 npx vitest run --maxWorkers=1 src/lib/astro/__tests__/science-battery.test.ts
 RUN  v5.1.2 .../fix-N15/webapp
 Test Files  1 passed (1)
      Tests  105 passed (105)
   Duration  737ms
```

Patch's (old) version swapped into the same scratch checkout, to show the single difference is a
stale test, not a regression:

```
× bptEfficiency clamps spin do [0; 0,9998]
FAIL ... > kontrakty – výjimky a clamp (B20) > bptEfficiency clamps spin do [0; 0,9998]
AssertionError: expected 0.04514222695272385 to be 0.057190958417936755 // Object.is equality
Tests  1 failed | 104 passed (105)
```

Scratch was restored to the HEAD version afterwards (`git diff` empty). Nothing was written to the
real worktree except this file.

## Q flags

- Q-N15-3 (invalid-input contracts): the bpt clamp-vs-throw corner is now decided in code at HEAD
  (throw outside [-1,1], retrograde accepted, upper clamp 0.9998). Not decided by me; flagged for
  the user if the contract should be revisited.
- Q-N15-1 (me-derived constant cluster / B3), Q-N15-7 (kepler2d unit-scale only) remain open as in
  the N15 report; the committed battery skips/limits them accordingly.
- No new Q flags.
