# Tactile Button Press (60fps.design) — implementation report

Work item: adopt TACTILE BUTTON PRESS (+ plus→check success morph) in `webapp/src/components/ui/NeuButton.tsx`.
Patch: `patch.diff` (8 insertions, 2 deletions, single file).

## What changed

`webapp/src/components/ui/NeuButton.tsx` only:

- `pressTarget = { y: 3, transition: { duration: 0 } }` module constant.
- `whileTap={tapTarget}` on `motion.button`; `tapTarget` is `undefined` when the button is disabled/loading or `prefers-reduced-motion` is set.
- `transition={springTap}` unconditionally (was `hasMagnet ? springTap : undefined`), so the release uses the existing `springTap` token (420/30/0.9) from `lib/motion.ts` for every button, not just magnetic ones.
- `transformTemplate={(_transform, generatedTransform) => generatedTransform}` so a settled transform is written as `""` instead of inline `transform: none`. Without it, the first tap would permanently override the stylesheet hover lift `.nm-btn:hover { transform: translateY(-2px) }`. Verified by probe: default settles to `transform: none`; with the template it settles to `""`.

Mechanics: pointer down jumps the face 3 px down (within the required 2–4 px, and equal to the 3 px hard bottom edge already present in `--nm-btn-contact-shadow`), `transition: none`-equivalent via a zero-duration target; release springs back with `springTap`. Transform only: no scale, width, color or shadow is animated by this code. The existing `.nm-btn:active` pressed (inset) shadow still applies from the stylesheet, which is what makes the face read as sinking onto the edge. No public API change, no copy change (Q-COPY untouched), no comments added.

Success morph: **not implemented.** `NeuButton` has a `loading` spinner but no success state; adding one would add a prop and change the public API, which the work item forbids. Tactile press only.

## Reduced-motion handling

Repo pattern `useReducedMotion()` from `framer-motion` (same as `NeuProgress.tsx`, `StudyDerivativeExercise.tsx`, `StudyOdeExercise.tsx`). Under reduce, `whileTap` is `undefined`, so this component performs no transform animation at all. The pre-existing stylesheet rule `@media (prefers-reduced-motion: reduce) { .nm-btn:active { transform: translateY(0) scale(0.98) !important } }` still applies its static transform; that is existing CSS, outside this file's ownership.

## Verification (scratch copy of HEAD f84702d)

Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/impl-press/webapp`.

### 1. Lint

```
$ nice -n19 npx oxlint -c .oxlintrc.json src/components/ui/NeuButton.tsx
exit=0
```

No findings (this oxlint version prints nothing on a clean file).

Patch applies cleanly to HEAD f84702d: `git apply --check patch.diff` → OK (verified in scratch after `git checkout --` of the file).

### 2. Existing NeuButton tests

`grep -rl "NeuButton" webapp/src --include='*.test.*'` → none. Targeted regression run of the two test files that render components containing `NeuButton`:

```
$ nice -n19 npx vitest run --maxWorkers=1 src/components/research/__tests__/ResearchRadarPanel.test.tsx src/components/research/__tests__/NotesTools.test.tsx
 Test Files  2 passed (2)
      Tests  4 passed (4)
```

### 3. Scratch behavioral test (added, run, then removed before generating the patch)

`webapp/src/components/ui/__tests__/NeuButton.press.test.tsx`, 3 cases: press drops the face instantly and releases through spring samples; no movement under `prefers-reduced-motion`; no movement when disabled.

```
$ nice -n19 npx vitest run --maxWorkers=1 src/components/ui/__tests__/NeuButton.press.test.tsx
 Test Files  1 passed (1)
      Tests  3 passed (3)
```

Note: the reduced-motion case resets `hasReducedMotionListener.current` from `motion-dom`, because framer caches the matchMedia read process-wide; without the reset the preference cannot change between tests in one file.

### 4. Spring evidence (probe, framer `whileTap` on the real target shape)

Observed transform timeline after release with `springTap`: `translateY(2.44963px)` at +50 ms, overshoot `translateY(-0.0270005px)` at +200 ms, then settles. A zero-duration release would have shown `translateY(0)` immediately; the intermediate values and overshoot confirm the spring.

## Risks / Q flags

- **Focus ring vs transform:** the `:focus-visible` outline lives on the same element that translates, not on an untransformed ancestor. A true two-layer face/edge would require moving `.nm-btn` styling to an inner span, which would break hover/disabled/theme selectors across 83 usages. In practice pointer presses do not match `:focus-visible`; framer's press gesture also supports keyboard Enter/Space, where the ring would move with the face by 3 px during the press. Flagged rather than silently restructured.
- **`transformTemplate` identity:** needed to preserve the CSS hover lift after first tap; it is a framer-supported prop but looks cryptic without a comment (repo forbids comments).
- **motion.md conflict:** the A9/table row says "no scale/spring" for the tactile press, while this work item explicitly requires release with the existing spring. Followed the work item; `springTap` is unchanged.
- **Edge fidelity:** the darker bottom edge is the existing neumorphic contact shadow; no CSS file could be touched, so the edge is not a separate static layer.
- **Verify commands were run in the scratch copy**, not the real worktree; the real worktree was left untouched except for this report and `patch.diff`.
