# Slider Tactility (60fps.design) — implementation report

Work item: research rank 8, "Slider tactile feedback (thumb grow, ticker, optional particles)" in the science labs.
Patch: `patch.diff` (3 files: `SnrCalculator.tsx`, `LightcurveLab.tsx`, `MassRadiusPanel.tsx`).

## Finding that shapes this patch

At the worktree HEAD there is **no slider / range input** in any of the three owned files:

- `webapp/src/components/surge/SnrCalculator.tsx` — five controlled numeric `NeuInput` text fields.
- `webapp/src/components/surge/LightcurveLab.tsx` — one controlled CSV `textarea` (plus file input and buttons).
- `webapp/src/components/viz/MassRadiusPanel.tsx` — one controlled `<details>` disclosure (`showAll`).

The research mapping ("App: `MassRadiusPanel` (mass/radius), `SnrCalculator`, `LightcurveLab` (exposure)") assumes sliders that this snapshot does not have. Adding new range controls would need invented ranges and new visible min/max copy, which the work item forbids (Q-COPY open). So the pattern was adapted to the controlled inputs that do exist, per its own wording "sliders/controlled inputs", keeping the two hard rules: feedback never gates the value, and reduced motion removes it.

## What changed

### `SnrCalculator.tsx`

- Local `TactileValue`: wraps each computed output (SNR, stacked SNR, limiting magnitude) in a `motion.span` keyed by the formatted text. The number is computed and rendered synchronously; only the span's transform settles from `y 5 → 0, scale 0.97 → 1` with the existing `springTap` token (420/30/0.9). Text and opacity are never animated, so the value is readable at once.
- `fieldGrow` class on the five `NeuInput`s: `focus-within:scale-[1.01]` over 150 ms ease-out while a field is active (the "thumb grows" analogue for a field; 1.15 is thumb-sized and would overflow the 5-column grid). Under reduced motion the class is not applied at all.

### `LightcurveLab.tsx`

- Same `TactileValue` on the six statistics (n, mean, median, σ, min–max, amplitude): the number is right immediately; the visual settle is a transform-only spring.
- Textarea focus grow (`focus:scale-[1.005]`, 150 ms) while it is the active control; skipped under reduced motion.

### `MassRadiusPanel.tsx`

- `motion.summary` press feedback (`whileTap` scale 0.985, `springTap`) on the controlled disclosure, and the table body settles (`y -4 → 0`) whenever `showAll` changes, keyed by the open state.

No copy was changed (every visible string is the same `t(...)` call), no ARIA was removed (`NeuInput` labels, textarea `aria-label`, summary/region/table semantics are intact), and no comments were added.

## Reduced-motion handling

Repo pattern `useReducedMotion()` from `framer-motion` (same as `NeuButton`, `NeuProgress`, `NeuTabs`, `DockBar`):

- `TactileValue` passes `initial={false}`, so the value appears in its final state with no spring.
- `fieldGrow` / textarea grow classes are omitted.
- `whileTap` is `undefined` and the disclosure body uses `initial={false}`.

Reduced motion changes only visuals; the numeric text and the disclosure state are identical.

## Verification (scratch copy of HEAD 5157ebe)

Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/impl2-slider`.

### 1. Lint

```
$ cd webapp && nice -n19 npx oxlint -c .oxlintrc.json \
    src/components/surge/SnrCalculator.tsx \
    src/components/surge/LightcurveLab.tsx \
    src/components/viz/MassRadiusPanel.tsx
exit=0
```

No findings.

### 2. Existing tests touching the changed components

`grep -rln "SnrCalculator\|LightcurveLab\|MassRadiusPanel" webapp/src --include='*.test.*'` → `LightcurveLab.test.tsx`, `OnboardingTour.test.tsx`.

```
$ nice -n19 npx vitest run --maxWorkers=1 \
    src/components/surge/__tests__/LightcurveLab.test.tsx \
    src/components/surge/__tests__/OnboardingTour.test.tsx
 Test Files  2 passed (2)
      Tests  9 passed (9)
```

### 3. Scratch behavioral tests (written, run, removed before generating the patch)

Two temporary files under `webapp/src/components/surge/__tests__/`, five cases:

1. SnrCalculator: after `fireEvent.change` on "Expozice (s)" the new SNR text is already in the DOM and the value span carries the spring start transform `translateY(5px) scale(0.97)` (visual-only animation).
2. LightcurveLab: after editing the CSV, the mean is already `20.500` and its span is mid-spring.
3. MassRadiusPanel: the controlled details opens through its `toggle` handler and the table is rendered.
4. Reduced motion, SnrCalculator: value updates and the span has no translate/scale transform.
5. Reduced motion, LightcurveLab: statistics render with no translate transform.

```
$ nice -n19 npx vitest run --maxWorkers=1 \
    src/components/surge/__tests__/TactileImmediate.scratch.test.tsx \
    src/components/surge/__tests__/TactileReduced.scratch.test.tsx
 Test Files  2 passed (2)
      Tests  5 passed (5)
```

The scratch files are not part of `patch.diff`. Patch applies to HEAD: `git apply --check -R patch.diff` on the modified tree → OK (equivalently forward on HEAD).

## Risks / Q flags

- **No range input exists in the owned files**, so thumb-drag growth (1→1.15), detent tick marks and particles are not implemented. If sliders should be *added* to these labs (e.g. exposure in SnrCalculator), that is a product decision with ranges and min/max copy → needs a Q answer, not a subagent guess.
- Scale values are adapted to element size (1.01 field, 1.005 textarea, 0.985 press), not the 1.15 thumb value.
- `TactileValue` replays on every keystroke; it is transform-only and short (~200 ms), but a rapid typist will see repeated settles. Reduced motion disables it.
- The `key={value}` remount is deliberate (restarts the spring); it is covered by the scratch tests but has no permanent regression test (test ownership was limited to the three files).
- MassRadiusPanel feedback is on the disclosure, the only controlled input in that file; the chart itself is static.
- No full build was run (per instructions); lint and the targeted vitest suites are the evidence.
