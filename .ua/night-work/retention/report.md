# Q-RET report (Night Q-RET, 2026-12-12)

- HEAD: `44ab6ba` (worktree `.worktrees/pwa-ipad`, read-only)
- Deliverable: `docs/decisions/retention-policy.md` (new file, 158 lines) in `patch.diff`
- Patch verified in a clean `git archive HEAD` copy: `git apply --check` exit 0, applied file byte-identical to the authored file
- No other file changed; `check-docs` gate unaffected (new doc is not in its checked list)

## Summary

The server keeps at most 100 versions per user+slot after every successful PUT
(`server/workspace.py:26,163-169`): prune is `version < V-99`, oldest-first, in the same
transaction as the insert, on PUT only (no TTL, no periodic job). The newest version is
never pruned by the cap, but there is no pin/legal-hold feature; `DELETE /{slot}` removes
all versions and account deletion cascades snapshots and sessions. A slot written before
the cap existed can hold >100 rows until its next PUT, and its history tail is unlistable
(no offset/cursor/total) before being pruned unseen. Local browser slots (corrupt rotation
depth 2, one pre-restore, one SRS corrupt) are detailed in the policy doc and in
`docs/decisions/backup-policy.md`; no byte budget exists.

## Documentation mismatches (details with refs in the policy doc §4)

| # | Doc claim | Verdict |
|---|---|---|
| 1 | `api/backend-api.md:345` "(the 100-version retention bounds the list anyway)" | IMPRECISE: page is bounded by `limit`; legacy slot can exceed 100 until next PUT |
| 2 | `workspace-sync-feature.md:221` "Regular database backups" | NOT IMPLEMENTED: no backup script/job/retention exists in the repo |
| 3 | `guides/user/getting-started.md:74` "Vymazat všechna data (nevratné)" | OUTDATED: reset keeps a verified `.pre-restore` and the UI offers restore |
| 4 | `guides/user/getting-started.md:59` all data under `astrophysics-dashboard-v3` | INCOMPLETE: SRS, theme, activity, timer, backup slots use other keys |
| 5 | `guides/user/sync.md:32,73`, `workspace-sync-feature.md:30,114,231` "512 KB" | UNIT: code is 512 KiB (524 288 B) |
| 6 | `decisions/backup-policy.md:101` account deletion "no endpoint exists" | STALE: endpoint exists at `server/routes.py:191`, tested |
| 7 | `sync.md:72`, `api/index.md:63`, `api/server.md:155` 100-version retention | MATCH (sync.md alone carries the legacy >100 caveat) |

No claim about the 100-version cap itself is false.

## Q items (not decided here)

- `Q-RET-1` (OPEN): local backup budget - keep implicit depths vs named constants/byte cap, prune `.prev` on quota, `storage.estimate()` pre-check, SRS depth.
- `Q-RET-2` (OPEN, partially resolved): `.pre-restore` restore UI exists and is tested; `.backup`/`.prev` are write-only - extend reader or accept manual recovery. Decision log `papers/astrophysics-roadmap.tex:70` already records "restore UI: implemented".
- `Q-RET-3` (OPEN): on rotation failure, block preserving the corrupt primary vs proceed with seeds (current: proceeds; rotation boolean ignored at `useDashboard.ts:855,860,864`).

Related non-Q-RET questions are listed in the policy doc §6 (`Q-N41-*`, `Q-DEL-N41-*`, `Q-DEL`, `Q-DEL-2`, `Q-N36-8`).

## Evidence (nice -n19)

```
$ node webapp/scripts/check-docs.mjs 230
... 21 checks ok, exit=0
(this file is not among check-docs's checked documents)

$ .venv/bin/python -m pytest server/tests/test_workspace.py -o addopts='' -q -k "prune or history"
7 passed, 18 deselected, 2 warnings in 0.92s
```

## Limits

- Static audit plus the two gate commands above; no server started, no real DB backup/restore exercised (none exists), localStorage quota paths are code-traced, not injected.
- `patch.diff` is not applied to the worktree; only this report and `patch.diff` are written under `.ua/night-work/retention/`.
