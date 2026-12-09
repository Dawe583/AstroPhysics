# A8-ARIA — Studio tabpanel 1:1, Tasks help disclosure state, HR filter pressed state

- Node: A8-ARIA (implementation), spawned from N29 §1 MED-1, §2 MED-1, §5.3 MED-3
  (and the N26 §3.4 color-only HR filter finding).
- Worktree: `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `7f6bb79`
  (`git rev-parse --short HEAD`).
- Deliverable: `.ua/swarm-2026-12-07/agents/A8-ARIA/patch.diff` (5 files, 42 insertions,
  30 deletions). Read-only node: no source file was modified here; the coordinator applies it.
- Scope guard: Q-N29-2 (pressed-button groups → radiogroup/radios) was **not** converted.

## Changes

| # | File:line (post-patch) | Change | Evidence / why |
|---|---|---|---|
| 1a | `webapp/src/components/viz/StudioPanel.tsx:52` | tab `aria-controls` now `studio-panel-${p.id}` instead of the single `studio-panel` | Before, all 12 tabs pointed at one panel; N29 §1 MED-1. |
| 1b | `webapp/src/components/viz/StudioPanel.tsx:59-91` | one `role="tabpanel"` per preset: `id={`studio-panel-${p.id}`}`, `aria-labelledby={`studio-tab-${p.id}`}`, `hidden={sel !== p.id}`, content rendered only for the active preset | APG requires each tab's `aria-controls` to reference its associated tabpanel and each tabpanel's `aria-labelledby` to reference its associated tab. Same shape as `VizPage.tsx:73-90`. |
| 1c | `webapp/e2e/17-a11y-names.spec.ts:84` | locator `#studio-panel` → `#studio-panel-black-hole` | The studio preset tablist mounts with `STUDIO_PRESETS[0]` selected (`StudioPanel.tsx:6`), whose id is `black-hole` (`lib/studio/presets.ts:462-465`). Same visibility assertion, now against the active panel — not weakened. |
| 2a | `webapp/src/pages/TasksPage.tsx:301` | help trigger gets `aria-expanded={showHelp}` + `aria-controls="tasks-shortcuts-help"` | N29 §2 MED-1: state was visual-only. Accessible name (`? Zobrazit klávesové zkratky`) unchanged. |
| 2b | `webapp/src/pages/TasksPage.tsx:303` | help region gets `id="tasks-shortcuts-help"` | Target for 2a; same conditional-render shape as `ResourcesPage.tsx:228-245`. |
| 2c | `webapp/src/components/ui/NeuButton.tsx:24-25,54-55,85-86` | two optional pass-through props `"aria-expanded"` / `"aria-controls"` | NeuButton already forwards `aria-pressed`/`aria-describedby`; no other API change, no consumer affected. |
| 3 | `webapp/src/components/viz/HrDiagram.tsx:21` | filter buttons get `aria-pressed={filter === v}` (+ `type="button"`) | N29 §5.3 MED-3 / N26 §3.4: state was color/inset only. Labels are the existing `Vše` / `CLS_LABEL.*`; no new copy. |

## Decisions / scope

- **Studio (item 1):** the parent allowed either per-tab panel ids or an active-tab
  `aria-labelledby`. Verified in code that the shared panel *already* pointed at the
  active tab (`:59` pre-patch: `aria-labelledby={`studio-tab-${sel}`}`), so the residual
  defect was the many-to-one `aria-controls`. Chose per-tab panels because that is the
  only branch that satisfies APG 1:1 for inactive tabs. Inactive panels are empty but
  present and hidden; panel content still renders only for the active preset (identical
  to VizPage). No per-preset `raw` state was introduced. If the shared-panel variant is
  preferred after all, drop both Studio hunks and document the variant instead.
- **Tasks (item 2):** the region renders only while expanded, following the existing
  Resources disclosure precedent; `aria-controls` therefore has no target while
  collapsed (same accepted limitation as Resources). The always-mounted + `hidden`
  alternative was rejected because `ShortcutsHelp` carries an `<h2>` that would sit
  permanently in the Tasks heading outline (the AX17 e2e reads all headings regardless
  of visibility).
- **HR (item 3):** only state exposure; the group stays pressed buttons (Q-N29-2). No
  `role="group"` added: there is no existing group label to reuse and new copy is out
  of scope.
- No new user-visible copy anywhere; the added strings are ids only.

## Verification

- Patch applies to HEAD `7f6bb79`:

```
$ git apply --check --verbose .ua/swarm-2026-12-07/agents/A8-ARIA/patch.diff
Checking patch webapp/e2e/17-a11y-names.spec.ts...
Checking patch webapp/src/components/ui/NeuButton.tsx...
Checking patch webapp/src/components/viz/HrDiagram.tsx...
Checking patch webapp/src/components/viz/StudioPanel.tsx...
Checking patch webapp/src/pages/TasksPage.tsx...
APPLIES-CLEAN
```

- TSX/TS syntax of every patched file (TypeScript `transpileModule`, patched content
  held in memory — no file written):

```
webapp/src/components/viz/StudioPanel.tsx: syntax OK
webapp/src/components/viz/HrDiagram.tsx: syntax OK
webapp/src/pages/TasksPage.tsx: syntax OK
webapp/src/components/ui/NeuButton.tsx: syntax OK
webapp/e2e/17-a11y-names.spec.ts: syntax OK
```

- `oxlint -c webapp/.oxlintrc.json` on the 5 patched files: exit 0, no diagnostics.
- `npx vitest run --maxWorkers=1` (baseline, patch not applied; no unit test imports
  these components): 16 files, 225 tests passed, 14.57 s.

## Not verified / limits

- No browser and no screen reader: the e2e locator change is not executed here, and the
  announced tab/panel/disclosure state is spec-level **UNVERIFIED** in live AT.
- No `tsc -b`, build, or full gate: typecheck is the coordinator's gate after applying.
- Patched code was not executed (read-only node); all claims above are static.

## Remaining Q

- **Q-N29-2** untouched: the ~15 single-select pressed-button groups (HR filters,
  Studio choices, Tasks view, …) remain toggle buttons rather than radiogroup/radios.
- **Q-N29-6** has an implemented answer here (per-tab panels); the documented
  single-panel variant remains the alternative if the coordinator rejects the
  restructure.
- Untouched: Q-N29-1, Q-N29-3, Q-N29-4, Q-N29-5, Q-N29-7, Q-N29-8, Q-N29-9.
- GW table `aria-sort="none"` noise (N29 §6 LOW-1) is not part of this node's three items.
