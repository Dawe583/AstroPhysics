# N35-FIX — rebase verification against HEAD 48d6049

- Worktree: `.worktrees/pwa-ipad`, measured `git rev-parse HEAD` = `48d6049` (merge of PR #23, latest main).
- Status: **ALREADY_APPLIED** — every hunk of `patch.diff` is in HEAD. No rebase was needed and no file was changed.
- `patch.rebased.diff` **intentionally not created**: the deliverable is defined as `git diff -p1` against HEAD and the result is empty.
- Scratch copy: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/fix-N35` (archive of HEAD, own git repo, `node_modules` symlinked from the worktree). No tracked file in the worktree was modified.

## 1. Intended behavior (from report.md + patch.diff)

- **Standalone truth (H3):** `InstallPage` derives the green pill and the "Běžíš v režimu samostatné aplikace" panel only from `environment.standalone` (iOS `navigator.standalone` or `display-mode: standalone`). `appinstalled` in a normal tab (`installed && !standalone`) shows the installed panel without the standalone claim. No new copy.
- **Update-toast lifecycle (H4):** `offeredWorker` records the worker that owns the visible `pwa-update` toast; a superseded worker going `redundant` can no longer dismiss the newer toast or reset consent. `Později`, Toaster close and swipe persist a 1 h snooze in `localStorage["astrophysics-pwa-update-snoozed"]`; `Aktualizovat` clears it; a redundant worker never writes it.
- **SW registration status (H5):** `pwaUpdate` exposes `"pending" | "registered" | "failed" | "unsupported"` through `getServiceWorkerStatus()` + `subscribeServiceWorkerStatus()` (consumed by `useSyncExternalStore`), and `InstallPage` renders the existing platform-table boolean row `["Service Worker", status === "registered"]`.

## 2. Already-applied check at HEAD

- The patch was applied by commit `e2d090c` "fix(pwa): honest standalone state, update-toast guards, persisted snooze" (message ends "From N35-FIX"), which touches exactly the three files:
  `webapp/src/lib/__tests__/pwaUpdate.test.ts | 175 ++++`, `webapp/src/lib/pwaUpdate.ts | 72 ++`, `webapp/src/pages/InstallPage.tsx | 19 ++`.
- `git merge-base --is-ancestor e2d090c HEAD` → `e2d090c is ancestor of HEAD`.
- `git apply --check` of the old patch against a scratch archive of HEAD → exit 1, all three files "patch does not apply" (already applied).
- The same `git apply --check` against the pre-application base `e2d090c^` → exit 0 (the old patch is exactly that commit's input).
- Reconstructed base+patch and diffed it against HEAD (in `.compare`):
  - `webapp/src/lib/pwaUpdate.ts`: **empty diff** (HEAD is byte-identical to base+patch).
  - `webapp/src/pages/InstallPage.tsx`: same logic; later commits only wrapped existing strings in `t("…")` (i18n), added `useI18n`, and renamed `rounded-full` → `rounded-nm-full`.
  - `webapp/src/lib/__tests__/pwaUpdate.test.ts`: same tests; later additions are `vi.mock("../../store/useDashboard", …)`, a 30 s timeout on the module-reset hook and one comment.

## 3. Changes vs old patch

None semantically. All ten added tests are present at HEAD (`SW8b, SW8c, SW9, SW9b, SW9c, SW9d, SW9e, SW10, SW11, SW12`), the H3 standalone split is intact behind i18n, and `pwaUpdate.ts` is unchanged since the patch landed.

## 4. Verification in scratch (HEAD content, commands run with `nice -n19`)

`cd $SCRATCH/webapp && npx oxlint -c .oxlintrc.json src/lib/pwaUpdate.ts src/pages/InstallPage.tsx src/lib/__tests__/pwaUpdate.test.ts`

```
src/pages/InstallPage.tsx:27:5: warning react(set-state-in-effect): Calling setState synchronously within an effect can trigger cascading renders help: Effects should synchronize React with external systems. Calling setState synchronously inside an effect starts another render and is usually unnecessary. Derive the value during render, initialize state directly, or update it from the event that caused the change. Use an effect only when synchronizing with an external system.
oxlint exit=0
```

Only that pre-existing warning (same rule was reported at `InstallPage.tsx:25` before the patch; the line moved with the later i18n edits). No new findings.

`cd $SCRATCH/webapp && npx vitest run src/lib/__tests__/pwaUpdate.test.ts`

```
 RUN  v5.1.2 /private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/fix-N35/webapp

 Test Files  1 passed (1)
      Tests  13 passed (13)
   Duration  776ms (tests 55%, environment 32%, setup 7%, transform 5%)

vitest exit=0
```

(The `test.poolOptions` deprecation line Vitest prints is unrelated config noise.)

## 5. Q flags

- **Q-COPY** stays open: the installed-in-tab panel wording and any distinction of `pending`/`failed`/`unsupported` in the Install UI were deliberately not written by this patch.
- **Snooze TTL** is a 1 h policy constant (`UPDATE_SNOOZE_MS`), not copy; changing it is a coordinator decision.
- **Q-PUSH / Q-VERCEL** unaffected by this rebase check.

## 6. Limits

- Only oxlint on the three changed files and the single `pwaUpdate.test.ts` Vitest file were run, as tasked; no build, `tsc`, e2e, browser or device run.
- The scratch run uses the worktree's symlinked `node_modules`; it is the same dependency tree the parent gates use.
