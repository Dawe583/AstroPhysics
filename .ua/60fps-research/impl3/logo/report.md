# Logo 3D flip - implementation record

- Agent summary: one-shot 3D flip of the logo mark (`rotateY 0→360`, 600 ms easeOutExpo, `preserve-3d` + perspective 600) in `OnboardingTour.tsx` (each tour step) and `SettingsPage.tsx` (on page open).
- Reduced motion: `useReducedMotion()` - the flip does not start under prefers-reduced-motion. Transform-only, no layout shift.
- Coordinator verification (worktree HEAD): `npx oxlint` on both files exit 0 (one pre-existing `set-state-in-effect` warning at `OnboardingTour.tsx:32`); `npx vitest run OnboardingTour.test.tsx SettingsModal.test.tsx` → 2 files / 12 tests passed.
- Patch: `patch.diff` in this directory (87 lines, only the 2 owned files).
- Q flags: no rendered visual check yet; brand mark duplicated in both files due to file ownership; this is a visual change to confirm with the owner.
