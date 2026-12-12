# Documentation drift report - pwa-ipad waves

Date: 2026-12-12. Owner: q-docdrift subagent.

## Snapshot

- Worktree: `.worktrees/pwa-ipad`.
- Prompt stated HEAD `7d2445c`. Actual HEAD at start: `e4f8af5`; HEAD moved to `619733a` during the run (another session is committing in this worktree). I did not chase it further.
- Scratch snapshot was taken from `e4f8af5`. The patch touches only `CHANGELOG.md` and `docs/workspace-sync-feature.md`; later commits (`d40a6b7`, `e4f8af5`, `619733a`) do not touch either file, and `git apply --check` confirms the patch applies cleanly to `619733a`.
- `VERSION`: no `VERSION` file exists anywhere in the repo - nothing to bump. Release identity lives in git tags (`webapp/package.json` is `0.0.0`, `pyproject.toml` `0.1.0`).

## Drift found

1. `CHANGELOG.md` - the `[Unreleased]` section had no entries for the 40 commits after `48d6049`: motion waves 1-3, visual/wrapping polish, CSP report-only, jittered retry, form semantics + 422 mapping, prograde-only ISCO, Q-DEL account deletion, `seed.sql` fix, Vercel config consolidation, a11y fixes. Added 12 lines in existing style: 3 Added, 5 Changed, 4 Fixed.
2. `docs/workspace-sync-feature.md` - server test count `106` was stale in two places (lines 139 and 337): `106 server testů` -> `118 server testů`.

## Re-measured counts at worktree HEAD

| Count | Command | Recorded | Measured | Doc action |
| --- | --- | --- | --- | --- |
| e2e tests | `cd webapp && npx playwright test --list` (node_modules symlinked into scratch) | 230 in 32 files | **230 tests in 32 files** | none - no drift |
| account-flow e2e | `npx playwright test --list e2e/08-account-flow.spec.ts` | 20 | **20 tests in 1 file** | none |
| server tests | `.venv/bin/python -m pytest --collect-only -q server/tests` | 106 | **118** | updated 2 places |
| all python tests | `.venv/bin/python -m pytest --collect-only -q tests server/tests` | 147 | **159** | not stated in docs |
| vitest files | `cd webapp && npx vitest list --filesOnly` | 49 | **50** | not stated in current docs (only the historical handoff report) |

Per-file pytest breakdown (server/tests = 118): account_delete 6, app 12, auth 29, contract 6, db 2, request_guard 11, settings 19, sync 8, workspace 25. tests/ = 41.

Notes:
- The check interpreter recorded in project memory (`/var/.../opencode/astrophysics-check/bin/python`) no longer exists; I used the worktree's `.venv/bin/python` (3.14).
- `docs/releases/v0.2.0-beta.1.md` (historical "106/106 Playwright tests") and the `CHANGELOG.md` Errata (historical gate5/gate7 figures) were intentionally left untouched - they are records of past runs, not current claims.

## Docs gate

`node webapp/scripts/check-docs.mjs 230` in scratch -> exit 0, 21 `ok` lines, including `docs se shoduji na poctu e2e testu (230)` and all four count docs containing 230.

## Patch

`patch.diff`: `CHANGELOG.md` +12, `docs/workspace-sync-feature.md` +2/-2 (14 insertions, 2 deletions).
