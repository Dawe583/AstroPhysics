# V-A11Y-1 — ARIA value text, HighContrast switch name, TodayPanel done label

- Node: V-A11Y-1 (implementation), spawned from N29 MED-1/MED-2 findings
  (`papers/astrophysics-roadmap.tex:157-158`, design system `:111-113` forms).
- Worktree: `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `0ad98c4` (`git log -1`).
- Deliverable: `.ua/swarm-2026-12-07/agents/V-A11Y-1/patch.diff` (5 files, 6 attribute
  edits). Read-only node: no source file was modified here; the coordinator applies it.
- Pattern source: `OrbitPanel.tsx:104` (`aria-valuetext={`${cs(r0Km, 0)} kilometrů`}`)
  and `BlackbodyChart.tsx:35` (`aria-valuetext={`${temp} kelvinů`}`).

## Changes

| # | File:line (post-patch) | Change | Why |
|---|---|---|---|
| 1 | `webapp/src/components/viz/SpectrumExplorer.tsx:17` | temperature range: add `aria-valuetext={`${T} kelvinů`}` | raw 3000–12000 announced without unit; visible UI shows `{T} K` |
| 2 | `webapp/src/components/viz/LightCurveAnalyzer.tsx:20` | depth range: add `aria-valuetext={`${(depth * 100).toFixed(1)} %`}` | raw 0.005–0.08 announced while UI shows `%` (worst mismatch in N29 §4) |
| 3 | `webapp/src/components/viz/StudioPanel.tsx:78` | slider: add `aria-valuetext={displayParam(d, raw[d.key] ?? d.value)}` | `displayParam` formatting + unit was only in the unassociated sibling span (`:67`); same expression now feeds the value text |
| 4 | `webapp/src/components/ui/HighContrastToggle.tsx:57` | `label={enabled ? t("Zapnuto") : t("Vypnuto")}` → `label={t("Vysoký kontrast")}` | switch was named by its state; `aria-checked` already carries on/off. Matches the pre-mount branch `:41` |
| 5 | `webapp/src/components/planner/TodayPanel.tsx:38` | static `aria-label={`Splnit úkol ${t.title}`}` → `aria-label={t.done ? `Znovu otevřít úkol ${t.title}` : `Splnit úkol ${t.title}`}` | `aria-pressed={t.done}` flips but the name did not; mirrors `TasksPage.tsx:339` and `StudiesPage.tsx:169` |

Full diff of each edit is in `patch.diff`.

## Decisions / scope

- **LightCurve period (`:21`) and noise (`:22`) left native.** Period is a sample
  index (`synthLightCurve` in `lib/viz/lightcurve.ts` uses `i % period`, displayed as
  `{period}`) and noise is a dimensionless flux fraction displayed as
  `{noise.toFixed(3)}`; the native announcement already equals the visible string.
  An `aria-valuetext` there would duplicate the value and there is no unit in the UI
  to reuse. Only depth has a real formatting mismatch (`%`).
- **Unit strings reused, no new copy:** `kelvinů` from `BlackbodyChart.tsx:35`;
  the done-task labels are the exact templates already used in `TasksPage.tsx:339`
  and `StudiesPage.tsx:169`. No Q-COPY candidate.
- **No restructuring of the wrapping labels.** The value stays in the label text
  (same LOW redundancy N29 recorded for OrbitPanel `:104`); this patch fixes the
  value announcement, not the name churn. Moving the value out of the label is a
  layout change outside this node's stated task.
- **TodayPanel note:** `todayTasks` filters `!t.done` (`TodayPanel.tsx:22`), so the
  done branch cannot render today; the change is defensive consistency with
  `aria-pressed` and the other two task lists. The `title="Splnit"` tooltip on `:38`
  is unchanged (copy decision if done tasks ever render).

## Verification

- Patch applies to HEAD:

```
$ git apply --check --verbose .ua/swarm-2026-12-07/agents/V-A11Y-1/patch.diff
Checking patch webapp/src/components/viz/SpectrumExplorer.tsx...
Checking patch webapp/src/components/viz/LightCurveAnalyzer.tsx...
Checking patch webapp/src/components/viz/StudioPanel.tsx...
Checking patch webapp/src/components/ui/HighContrastToggle.tsx...
Checking patch webapp/src/components/planner/TodayPanel.tsx...
APPLIES-CLEAN
```

- TSX syntax of every patched file (TypeScript `transpileModule`, patched content
  held in memory — no file written):

```
webapp/src/components/viz/SpectrumExplorer.tsx: syntax OK
webapp/src/components/viz/LightCurveAnalyzer.tsx: syntax OK
webapp/src/components/viz/StudioPanel.tsx: syntax OK
webapp/src/components/ui/HighContrastToggle.tsx: syntax OK
webapp/src/components/planner/TodayPanel.tsx: syntax OK
```

- `npx oxlint` on the 5 files: no errors; one pre-existing warning unrelated to the
  patch (untouched line):

```
src/components/ui/HighContrastToggle.tsx:13:5: warning react(set-state-in-effect): Calling setState synchronously within an effect can trigger cascading renders
```

- `npx vitest run --maxWorkers=1` (baseline, patch not applied): 13 files, 198 tests
  passed. These suites do not cover the changed components (no component tests exist
  in `webapp/src` outside `lib/__tests__`).

## Not verified / limits

- No browser or screen reader run (node rules): the actual announcement strings are
  spec-level, **UNVERIFIED** in a live AT.
- `tsc -b` / full build not run (read-only node; coordinator gate after applying).
- No e2e expectation breaks: `17-a11y-names.spec.ts:53,63` assert `/Splnit úkol/`,
  which remains the name for open tasks; no test asserts the switch's "Zapnuto"
  label or slider value text.
- i18n keys `Zapnuto`/`Vypnuto` remain in `translations.ts` but are now unused by
  HighContrastToggle (dictionary cleanup is not this node's scope).
