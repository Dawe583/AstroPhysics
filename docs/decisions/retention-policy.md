# Data retention policy (Q-RET, Q-RET-1..3)

- Date: 2026-12-12 · Work item: Night Q-RET (owner delegated decisions 2026-12-11: keep the existing 100-version retention semantics explicit)
- HEAD measured: `44ab6ba` (worktree `.worktrees/pwa-ipad`)
- Sources: `server/workspace.py`, `server/models.py`, `server/routes.py`, `server/db.py`, `webapp/src/store/useDashboard.ts`, `webapp/src/lib/learn/srs.ts`, `webapp/src/lib/sync/syncStore.ts`, `webapp/src/components/SettingsModal.tsx`; reports `N37`, `N41`, `C3-RETENTION`, `N50/q-decision-sheet.md`; docs `guides/user/sync.md`, `api/index.md`, `api/server.md`, `api/backend-api.md`, `workspace-sync-feature.md`, `guides/user/getting-started.md`.
- Companion: `docs/decisions/backup-policy.md` (Q-N36) owns the full local backup path inventory. This document does not repeat it; it records retention windows, deletion paths, and the server side.
- Status legend: **DELEGATED** = owner kept the current semantics; **IMPLEMENTED** = behavior measured in code at HEAD; **OPEN** = owner-level choice, not decided here.

Scope: server workspace snapshot history, server sessions, deployment database backups, and the local browser slots the PWA retains. Nothing in this document changes the code or decides an open question.

## 1. Retention layers at a glance

| Layer | Unit retained | Window | Pruned by | Survives explicit delete? |
|---|---|---|---|---|
| Server workspace history | one row per user+slot+version | 100 newest versions per slot after each PUT | `PUT /api/workspace/{slot}` (same transaction as insert) | No — `DELETE /{slot}` removes all versions; account deletion cascades |
| Server sessions | one row per login | until logout or expiry (default 24 h, 1–168 h) | logout; expired rows on next login; account deletion | No |
| Deployment DB backups | none defined in this repo | not specified | not specified | n/a |
| Local dashboard primary | `astrophysics-dashboard-v3` (+ legacy v2) | until overwritten | every persist | reset removes both |
| Local corrupt rotation | `.backup` + `.backup.prev` per key (v3, v2) | depth 2 per key (≤4 payloads) | next distinct corrupt/lossy read | reset removes them |
| Local pre-restore | `${STORAGE_KEY}.pre-restore` | exactly 1 payload | overwritten by next import/pull/reset | **kept by reset** (by design) |
| Local SRS corrupt | `astrophysics.srs.v1.corrupt` | exactly 1 payload | next corruption | reset removes it |

## 2. Server workspace snapshot retention

### 2.1 What is stored

`WorkspaceSnapshot` rows (`server/models.py:59-75`): `user_id` FK, `slot` (≤64 chars), `version` (BIGINT), `payload` (bytes), `created_at` (server default). `UNIQUE (user_id, slot, version)` (`server/models.py:60-62`) is the ordering backstop. There is no snapshot timestamp supplied by the client and `created_at` is never used for pruning (`server/workspace.py:163-169` prunes on `version` only).

### 2.2 Cap: 100 versions per slot (DELEGATED, unchanged)

`_MAX_SNAPSHOTS_PER_SLOT = 100` (`server/workspace.py:26`). On a successful PUT that creates version `V`, the retained window is `[V - 99, V]`, inclusive: prune deletes `version < V - 99` (`server/workspace.py:163-169`). Oldest-first means a strict lower-version cut, not age.

| New `V` | Prune predicate | Retained (contiguous history) | Count |
|---:|---|---|---:|
| 99 | `< 0` | 1..99 | 99 |
| 100 | `< 1` | 1..100 | 100 |
| 101 | `< 2` | 2..101 | 100 |
| 103 | `< 4` | 4..103 | 100 |
| 151 (legacy 150 + PUT) | `< 52` | 52..151 | 100 |

After any successful PUT the count is ≤ 100 even with version gaps: the unique constraint allows at most one row per integer in the 100-wide window `[V-99, V]`, and no row can exceed `V`. With gaps the retained set can be smaller than 100. Pinned by `server/tests/test_workspace.py:266` (v103 → 4..103) and `:286` (boundary 99/100/101).

### 2.3 When pruning happens

- Only inside `save_snapshot` (`PUT /api/workspace/{slot}`), in the same transaction as the insert: `db.add` → prune `db.execute(delete(...))` → `db.commit()` (`server/workspace.py:159-170`).
- No TTL, no age-based expiry, no periodic job (`docs/workspace-sync-feature.md:222` states this and matches).
- Reads (`GET latest`, `GET history`) never prune (`server/workspace.py:87-102`, `:194-225`).
- Consequence: a slot written before the cap existed can hold >100 rows until its next PUT. `docs/guides/user/sync.md:72` documents this caveat; the history endpoint can only reach the newest 100 (no offset/cursor), so a legacy tail is unlistable before it is pruned unseen (N41 F4).

### 2.4 What is never deleted by the cap

- The newest version `V` is always inside the window; the current version is never pruned by the retention predicate.
- There is **no pin / legal-hold / keep-forever flag** in the code. A version is protected only while it is among the newest 100.
- Retention is not a backup: `DELETE /api/workspace/{slot}` deletes every version of the caller's slot (`server/workspace.py:228-241`; documented at `docs/api/index.md:64`, `docs/api/server.md:210-217`), and account deletion removes the user plus all sessions and snapshots via ORM cascade and FK `ON DELETE CASCADE` (`server/routes.py:191-214`, `server/models.py:36-41,49,67`; `docs/api/index.md:57`).
- No server-side database backup is implemented in this repository (see §2.7).

### 2.5 Slot bound

`_MAX_SLOTS_PER_USER = 100` (`server/workspace.py:27`) is checked only when creating a new slot (`current is None`, `server/workspace.py:141-147`) and returns `403 Too many slots`. Existing slots are never blocked. The count is `COUNT(DISTINCT slot)` at check time; the code comment (`server/workspace.py:135-140`) calls it an abuse bound, not a strict invariant, because concurrent creates for distinct slots can overshoot. Documented as a limit at `docs/api/index.md:63`, `docs/api/server.md:155,160`.

### 2.6 Read paths

- `GET /{slot}/latest`: newest version, `404 No snapshot found` when empty (`server/workspace.py:87-102`).
- `GET /{slot}/history`: newest first, `limit` default 20, clamped to `1..100` (`server/workspace.py:194-225`). The response has no `total`, `truncated`, offset or cursor (`server/workspace.py:49-57`), so page length never equals retained count when `limit < 100`. A non-integer `limit` is a 422 validation list; out-of-range values are silently clamped (contract question `Q-N41-3`).

### 2.7 Sessions and database backups

- Sessions: created at login, deleted at logout (`server/routes.py:165-183`), expired rows deleted on the next login (`server/routes.py:150`), cascaded on account deletion. TTL is `SESSION_HOURS`, default 24 h, range 1–168 (`server/settings.py:28,36-37`; `docs/api/index.md:55`). There is no periodic purge job, so expired rows can linger until the next login.
- Database backups: no backup script, cron job, snapshot policy or restore procedure exists in the repo. `docs/workspace-sync-feature.md:221` ("Backups: Regular database backups") is an operational recommendation, not an implemented mechanism; no retention for DB backups is defined. This is a documentation gap, not a code behavior to change here.

### 2.8 Failure semantics (server)

| Path | Behavior | Evidence |
|---|---|---|
| Unauthenticated | 401 before slot validation | `server/deps.py` via `Depends(get_current_user)` on every route |
| Invalid slot / non-UTF-8 payload / too deep | 422 | `server/workspace.py:60-66,117-125` |
| Payload > 512 KiB (compact UTF-8) | 413 `Payload too large`; raw body > 1 MiB guarded separately | `server/workspace.py:23,126-127` |
| New slot with non-null `base_version` | 409 `{detail: "Slot does not exist", current_version: null}` | `server/workspace.py:129-134` |
| Stale `base_version` | 409 `{detail: "Version conflict", current_version: N}` | `server/workspace.py:149-158` |
| 101st slot on create | 403 `Too many slots` | `server/workspace.py:141-147` |
| Unique-constraint race | rollback, re-read, 409 (current_version may be null) | `server/workspace.py:171-181` |
| Other DB error during insert/prune/commit | transaction rolls back; insert and prune are atomic, so no half-pruned history; unhandled → 500 (e.g. SQLite `database is locked`, `Q-N41-2` open) | `server/db.py:48-57`; `server/workspace.py:159-170` |
| Slot deleted between commit and response re-read | 500 `Snapshot missing` after the version was committed | `server/workspace.py:182-185` |
| DELETE racing an in-flight PUT | slot may be resurrected with a singleton version (open `Q-DEL-N41-1`) | `server/workspace.py:228-241`; N41 F2 |
| DELETE empty / never-existing / foreign slot | bare 204, idempotent, no existence oracle (open `Q-DEL-N41-2` for 204 vs 404) | `server/workspace.py:228-241`; N41 F5 |

## 3. Local browser retention (PWA)

Detailed path policy: `docs/decisions/backup-policy.md`. Retention-specific facts:

### 3.1 Slots

| Slot | Depth | Written by | Verified | Read back |
|---|---|---|---|---|
| `${key}.backup` / `.prev` (v3 + v2) | 2 per key, ≤4 payloads | corrupt/lossy/future-schema read (`useDashboard.ts:827-842,844-867`) | `.backup` read-back only (`:834`); `.prev` failure swallowed (`:831`) | only via manual localStorage extraction |
| `${STORAGE_KEY}.pre-restore` | 1 | import (`:1181`), sync pull (`syncStore.ts:64-70`), reset (`:1298`) | read-back equality (`:1245-1253`); reset adds hash + JSON parse (`:1264-1275`) | `restoreBackup` UI (`:1201-1220`; `SettingsModal.tsx:314-321`) |
| `astrophysics.srs.v1.corrupt` | 1 | `srs.ts:64-71` | none | none |
| Manual JSON export | user file | `exportState` (`:1144-1163`) | n/a | import (`:1172-1189`) |

Retention of the rotation slots is positional, not by age or bytes: the oldest generation is evicted by the next distinct corrupt read. `.pre-restore` is overwritten in place by the next destructive operation. The SRS corrupt slot is overwritten by the next corruption, losing the earlier one.

### 3.2 What reset deletes, what it keeps

`resetAll` first writes a verified `.pre-restore` copy; on verification failure it aborts with `ok:false` and state unchanged (`useDashboard.ts:1296-1305`). On success it removes `RESET_KEYS` (`:1277-1287,1311-1318`): primary v3+v2, `.backup`/`.prev` for both keys, the legacy `.pre-restore`, theme, SRS main+corrupt, study activity, focus timer. The v3 `.pre-restore` is intentionally **not** in `RESET_KEYS`, so a reset can be undone from the UI until the next destructive operation overwrites it (`reset.test.ts:59-101`, `restore.test.ts:82-106`). If any removal fails, `ok:false` is returned and seeds are **not** applied (`:1319-1326`).

### 3.3 Persistence failure semantics

Writes are debounced 150 ms, retried up to 5 times with exponential backoff capped at 30 s, keeping `pendingState`; pagehide/visibility flush is best effort (`useDashboard.ts:1013-1069,1099-1109`). There is no byte budget and no `navigator.storage.estimate()` pre-check; only a `navigator.storage.persist()` request (`:1138-1140`). Quota exhaustion can therefore block the backup gate exactly when data is largest (N37 H5) — the budget question is `Q-RET-1`.

## 4. Documentation cross-check

Claim vs code at HEAD:

| Doc claim | Verdict | Detail |
|---|---|---|
| `guides/user/sync.md:72` "nejvýše 100 nejnovějších verzí na slot; starší verze se mažou při uložení nové verze. Slot ... může dočasně obsahovat více než 100" | MATCH | Exactly `server/workspace.py:26,163-169` incl. the on-save-only caveat |
| `guides/user/sync.md:72` "Historie ... nejvýše 100 položek (limit, výchozí 20)" | MATCH (incomplete) | Clamp to 1..100 is documented only in `api/index.md:63` / `api/server.md:197` |
| `api/index.md:63` "retence 100 nejnovějších verzí na slot (prořezává se při uložení), limit ... max 100 (výchozí 20, mimo rozsah se clampuje), max 100 slotů" | MATCH | `server/workspace.py:26-27,141-147,163-169,212-213`. Omits the legacy >100 caveat present in sync.md |
| `api/server.md:155` "po uložení zůstává 100 nejnovějších verzí slotu; limit 100 různých slotů" | MATCH | Same lines; "po uložení" is precise |
| `workspace-sync-feature.md:222` "Old snapshots are pruned to 100 per slot on save ...; no periodic job exists" | MATCH | Measured: only prune site is `server/workspace.py:163-169` |
| `api/backend-api.md:345` "No offset/cursor/total (the 100-version retention bounds the list anyway)" | IMPRECISE (LOW) | The page is bounded by `limit` (default 20, max 100), not by retention. A legacy slot can hold >100 rows and history cannot reach the tail before the next PUT prunes it (N41 F4). Response shape claim itself is correct |
| `workspace-sync-feature.md:221` "Backups: Regular database backups" | NOT IMPLEMENTED (LOW) | No backup/restore mechanism exists in the repo (§2.7); operational recommendation presented as maintenance fact |
| `guides/user/getting-started.md:74` "Vymazat všechna data (nevratné)" | OUTDATED (LOW) | Reset now keeps a verified `.pre-restore` and the UI offers "Obnovit ze zálohy" (`SettingsModal.tsx:314-321`); it is reversible until the next destructive op |
| `guides/user/getting-started.md:59` "Všechna data jsou uložena ... pod klíčem astrophysics-dashboard-v3" | INCOMPLETE (INFO) | SRS, theme, activity, timer and the backup slots live under other keys (§3.1) |
| `guides/user/sync.md:32,73` / `workspace-sync-feature.md:30,114,231` "512 KB" | UNIT MISMATCH (LOW) | Code limit is 512 KiB = 524 288 B (`server/workspace.py:23`, `syncStore.ts:7`); `api/server.md:154` and `api/index.md:63` state KiB correctly. Not a retention claim |
| `api/index.md:57` account deletion deletes user, sessions, workspace data | MATCH | `server/routes.py:191-214`, `server/models.py:36-41,49,67`, `server/tests/test_account_delete.py` |
| `docs/decisions/backup-policy.md:101` "no endpoint exists" (account deletion) | STALE (INFO) | The endpoint exists at `server/routes.py:191` and is tested; the sibling policy is Q-N36 scope and is not edited here |

No claim about the 100-version cap itself was found to be false.

## 5. Open questions (Q-RET family, N37 = local backup retention)

These are owner-level product/privacy choices. Current behavior is recorded, nothing is decided here. Server-history questions are `Q-N41-*` / `Q-DEL-N41-*`, not `Q-RET`.

| Q | Status | What the owner must decide | Current behavior |
|---|---|---|---|
| `Q-RET-1` retention budget | **OPEN** | Keep the implicit depths (2 corrupt + 1 pre-restore + 1 SRS corrupt), or named constants with a byte budget: prune `.prev` on quota error, pre-check `storage.estimate()`, cap SRS depth? | Implicit slots only, no byte cap, no estimate pre-check; quota can block backup gates (N37 H5) |
| `Q-RET-2` restore surface | **OPEN (partially resolved)** | Is the `.pre-restore` UI enough, and is manual localStorage recovery the accepted contract for `.backup`/`.prev`, or must they get a reader too? | `.pre-restore` restore UI implemented and tested (`useDashboard.ts:1201-1220`, `restore.test.ts`); `.backup`/`.prev` remain write-only. The decision log already records "Q-RET-2, restore UI: implemented" (`papers/astrophysics-roadmap.tex:70`) |
| `Q-RET-3` corrupt-boot availability | **OPEN** | When rotation fails (quota), block with an error preserving the corrupt primary key, or proceed with seeds as today? | Proceeds with seeds; the `rotateRawBackup` boolean is ignored at `useDashboard.ts:855,860,864`. `backup-policy.md` P2 recommends fail-closed, but the choice is open |

## 6. Related open questions (not decided here)

`Q-N41-1` (history `total`/paging), `Q-N41-2` (locked-DB error mapping), `Q-N41-3` (history `limit` clamp vs 422), `Q-DEL-N41-1` (DELETE vs in-flight PUT), `Q-DEL-N41-2` (204 vs 404 on empty/cross-user DELETE), `Q-DEL`/`Q-DEL-N41-3` (account deletion policy), `Q-DEL-2` (SRS corrupt slot across resets), `Q-N36-8` (reset scope vs copy). The account-deletion endpoint now exists; its product policy is still the standing `Q-DEL`.

## 7. Evidence

Measured at `44ab6ba`, `nice -n19`:

```
$ node webapp/scripts/check-docs.mjs 230
... 21 checks ok, exit=0
(this file is not among check-docs's checked documents)

$ .venv/bin/python -m pytest server/tests/test_workspace.py -o addopts='' -q -k "prune or history"
7 passed, 18 deselected, 2 warnings in 0.92s
```

Static limits: no server was started; no backup/restore of a real database was exercised (none exists in the repo); local-storage quota behavior is code-traced, not injected.
