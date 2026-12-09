# V-CLEAN-1 — Dead-code cleanup (verified 0-consumer only)

- Worktree: `.worktrees/pwa-ipad`, HEAD `0ad98c4` (HEAD moves under the swarm; all counts measured at this HEAD).
- Inputs: N26 §2/§3.8/S2#13 (`StatTrend` dead, no consumer) and N47 F7 (`@tanstack/react-query` 0 uses).
- Method: static greps + `git apply --check` only, `nice -n19`, single process. No install, no build,
  no tsc, no full gates, no server, no browser, no commit/push. Wrote only this report and `patch.diff`.
- Rule applied: delete only what has **0 consumers**, proven below with pasted grep output. Dependencies
  are recommended, never patched (package.json change needs an install decision).

## 1. Candidate inventory (per-candidate reference counts at HEAD 0ad98c4)

| # | Candidate | Path(s) | External references | Verdict |
|---|---|---|---|---|
| 1 | `StatTrend` component + its barrel export | `webapp/src/components/widgets/StatTrend.tsx`, `widgets/index.ts:2` | **0** | **DELETED** (patch.diff) |
| 2 | `@tanstack/react-query` dependency | `webapp/package.json:24`, lockfile, `vite.config.ts:14` | **0** code uses | **KEPT** — Q flag, recommend removal after decision |
| 3 | widgets barrel `index.ts` as a module | `webapp/src/components/widgets/index.ts` | **0** importers | KEPT — module surface; only the StatTrend line removed |
| 4 | `UpcomingList` | `webapp/src/components/widgets/UpcomingList.tsx` | **0** | KEPT — same 0-ref evidence, not assigned to this node |
| 5 | `QuickActions` | `webapp/src/components/widgets/QuickActions.tsx` | **0** | KEPT — same 0-ref evidence, not assigned to this node |
| 6 | `StudyHeatmap` | `webapp/src/components/widgets/StudyHeatmap.tsx` | 1 (`StreakHeatmap.tsx:2`) | KEPT — has consumer |
| 7 | `OverviewCharts` | `webapp/src/components/widgets/OverviewCharts.tsx` | 1 (`OverviewPage.tsx:21`, lazy) | KEPT — has consumer |
| 8 | `void AU; void schwarzschildRadius;` dead-import keep-alive | `webapp/src/components/viz/StudioCharts.tsx:152-153` | symbol used only in import + `void` | KEPT — shared chart path owned by chart-fix nodes; fold into N26 P7 |

## 2. DELETED (in patch.diff)

### 2.1 `StatTrend` (N26 S2#13)

Proof (pasted):

```
$ rg -n "StatTrend" webapp/src
webapp/src/components/widgets/index.ts:2:export * from "./StatTrend";
webapp/src/components/widgets/StatTrend.tsx:5:interface StatTrendProps {
webapp/src/components/widgets/StatTrend.tsx:13:const toneColors: Record<NonNullable<StatTrendProps["tone"]>, string> = {
webapp/src/components/widgets/StatTrend.tsx:20:function StatTrendInner({ title, value, trend, icon: Icon, tone = "teal" }: StatTrendProps) {
webapp/src/components/widgets/StatTrend.tsx:46:export const StatTrend = memo(StatTrendInner);

$ rg -n "import .*StatTrend" webapp/src
(no matches, exit 1)
```

Repo-wide grep (excluding `node_modules`, `.ua`, `.git`) returns the same two files only, so the
5 matches are self-references (4 in its own file, 1 barrel re-export) and nothing imports the symbol.
The barrel itself is imported by nobody:

```
$ rg -n 'from "@/components/widgets"' webapp/src
(no matches, exit 1)
```

Also 0 test references:

```
$ rg -ln "widgets|StatTrend" webapp/src --glob '*.{test,spec}.{ts,tsx}'
(no matches, exit 1)
```

Patch: deletes `StatTrend.tsx` (46 lines) and drops `export * from "./StatTrend";` from
`widgets/index.ts:2`. `git apply --check` against the real worktree: **OK** (read-only check, no
files changed).

## 3. KEPT with reason

- **@tanstack/react-query** (§4) — declared but unused; removal needs an install decision, so it is
  not in the patch.
- **widgets/index.ts module** — 0 importers, but it is the re-export surface for the three
  remaining widget files; deleting the whole barrel is an API-surface decision, not a proven-dead
  single symbol. Only the StatTrend line is touched.
- **UpcomingList / QuickActions** — measured 0 references outside their own file + barrel
  (`rg -n "\bUpcomingList\b" webapp/src` / `\bQuickActions\b` → own file only). Not deleted because
  they were not assigned to this node and could be planned product surface; recommended follow-up
  node with the same proof standard.
- **StudyHeatmap / OverviewCharts** — each has exactly one consumer; never candidates.
- **`void AU; void schwarzschildRadius;`** (`StudioCharts.tsx:152-153`) — dead keep-alive: each
  symbol occurs only at its import (`:4`, `:6`) and the `void` line; `AU` also appears as prose
  `"0,465 % při 1 AU."` (`:106`, string, not the symbol). Kept: StudioCharts.tsx is a shared path
  with chart fixes pending in other nodes (one writer per shared path).

## 4. Dependency recommendations (Q flags)

**Q-DEP-TANSTACK (new; recommend removal after approval).** N47 F7 evidence re-measured:

```
$ rg -n "react-query|@tanstack|QueryClient|useQuery|useMutation" webapp/src webapp/scripts webapp/e2e webapp/api webapp/public
(no matches, exit 1)

$ rg -n "@tanstack" webapp/package.json webapp/vite.config.ts
webapp/vite.config.ts:14:  if (id.includes('@tanstack')  || id.includes('zustand') || id.includes('clsx')) return 'vendor-data';
webapp/package.json:24:    "@tanstack/react-query": "^5.102.8",

$ rg -c "@tanstack/react-query" webapp/package-lock.json
3
```

Recommendation (not applied): remove `@tanstack/react-query` from `webapp/package.json`, run
`npm install` to update the lockfile, then re-grep = 0 and `npm ci` clean install (N47 test 6).
Optionally drop the `@tanstack` clause in `vite.config.ts:14` (harmless either way). This shrinks the
dependency surface N47 F7 flagged. No package.json change is in `patch.diff`.

## 5. Verification run here

- `git apply --check --verbose patch.diff` in the worktree → `Checking patch …` for both files, OK.
- `oxlint src/components/widgets/index.ts` → exit 0, no output.
- Vitest: nothing to run — no test references widgets/StatTrend (grep above); running an unrelated
  single file would be noise.
- Not run (task constraints): tsc/build, full gates, server, browser, install.

## 6. Limits / stop rule

- Static evidence only: 0-reference greps + apply-check. No test covers StatTrend, so the deletion
  proof is the grep, not a test signal; if the coordinator wants a build proof, `npm run build` is
  the gate to run after applying.
- HEAD is moving under parallel nodes; re-run the two greps and `git apply --check` before applying.
- Q-DEP-TANSTACK is coordinator/user-owned; this node decides nothing.
