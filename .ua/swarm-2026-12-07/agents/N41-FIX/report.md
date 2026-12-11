# N41-FIX — Q-DEL policy implementation (account deletion + reset gate)

Owner decision (2026-12-11): verified backup gate before reset; 204 response; account
deletion endpoint with password re-confirmation and revocation of all sessions.
Baseline: worktree `.worktrees/pwa-ipad`, HEAD `fd84107`. Scratch copy:
`/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/impl-qdel`
(`git archive HEAD` + fresh `git init`). No tracked file in the worktree was modified;
only this `N41-FIX/` directory was written.

## Files changed

| File | Change |
|---|---|
| `server/routes.py` | `DeleteAccountRequest` model + `DELETE /api/auth/account` (204) |
| `server/tests/test_account_delete.py` | NEW — 6 tests (auth, password, cascade, replay, busy) |
| `webapp/src/store/useDashboard.ts` | none — the verified-backup gate is already at HEAD (commit `2ac6f2f`) |

`server/auth.py` needed no change: password verification reuses `auth.verify_password`
and the existing `Argon2Busy` → 429 mapping; session revocation is the ORM cascade on
`User.sessions` (`server/models.py:36-38`) plus the FK `ondelete="CASCADE"` backstop
(`server/models.py:49`), both exercised by the new tests.

## Endpoint contract

```
DELETE /api/auth/account
Content-Type: application/json
Cookie: astrolab_session=<raw>

{"password": "<current password>"}
```

Route is on `auth_router` (`prefix="/api/auth"`, `server/routes.py:19`), so the path is
`/api/auth/account` — consistent with the existing `/api/auth/me` and the documented
base path (`docs/api/server.md:44`). `DELETE /api/account` would need a new router
mount in `server/app.py`, which is outside this node's file ownership.

| Case | Status | Body / headers |
|---|---|---|
| Valid password | 204 | empty body; `Set-Cookie: astrolab_session=""; … Max-Age=0; Path=/; HttpOnly; SameSite=lax` (+ `Secure` when configured) |
| Wrong password | 401 | `{"detail": "Invalid credentials"}` (same string as login) |
| No cookie | 401 | `{"detail": "Not authenticated"}` |
| Revoked/expired token | 401 | `{"detail": "Invalid or expired session"}` |
| Missing/empty/oversized password | 422 | FastAPI validation list |
| Argon2 semaphore exhausted | 429 | `{"detail": "Too many attempts"}`, `Retry-After: 1` |

Effects, in order (`server/routes.py:191-214`):

1. `get_current_user` authenticates the session row before the handler.
2. `auth.verify_password(body.password, user.password_hash)` re-confirms the password
   (same Argon2 helper and busy-429 mapping as login).
3. Wrong password stops before any mutation.
4. `db.delete(user)` + explicit `db.commit()`: deletes the user row, cascading to
   **all** `session_tokens` and `workspace_snapshots` for that user. The explicit commit
   means a commit failure surfaces as 500, not a false 204.
5. Session cookie is cleared with the same attributes as issuance.

Anti-enumeration: a replay of the old token after deletion is indistinguishable from
any unknown token (401 `Invalid or expired session`); there is no 404/403 oracle.

Email reuse (measured, not decided): no tombstone is kept, so the same email can be
registered again immediately after deletion.

```
register: 201 delete: 204 re-register: 201
```

(`make_client({"REGISTRATION_ENABLED": "true"})`, ad-hoc run, not committed as a test.)

## Webapp reset gate (already at HEAD, no new change)

`Q-DEL, option (c)` was recorded in the roadmap Decision log
(`papers/astrophysics-roadmap.tex:53`) and implemented in commit `2ac6f2f`:

- `writeVerifiedPreRestoreBackup` (`webapp/src/store/useDashboard.ts:1264-1275`) writes
  the current state to `astrophysics.dashboard.v3.pre-restore`, reads it back, compares
  the string and an FNV hash, and requires `JSON.parse` to be a record.
- `resetAll` (`:1297-1305`) aborts with
  `"Zálohu dat před resetem se nepodařilo ověřit. Reset byl zrušen."` and returns
  `{ok:false, removed:[], failed:[]}` **before** deleting anything when the gate fails.
- `RESET_KEYS` (`:1277-1287`) deletes `.backup`, `.backup.prev`, legacy `.pre-restore`
  and the other data keys but **not** `${STORAGE_KEY}.pre-restore`, so the verified
  backup survives the reset and is restorable (`restoreBackup`, `:1201-1220`).
- Existing tests: `webapp/src/store/__tests__/reset.test.ts` (gate abort on read-back
  mismatch, gate abort on write throw, aggregate result, failed-key reporting) and
  `restore.test.ts` (restore round-trip after reset). They pass unchanged.

## Tests added (`server/tests/test_account_delete.py`)

| Test | Pins |
|---|---|
| `test_delete_account_requires_session` | no cookie → 401, no deletion |
| `test_delete_account_requires_password` | `{}` body → 422 |
| `test_delete_account_rejects_wrong_password` | 401; user + session survive; `/me` still 200 |
| `test_delete_account_revokes_all_sessions_and_deletes_data` | 204, empty body, cookie cleared; user/sessions/workspace rows all 0; both raw tokens replay 401 |
| `test_second_delete_with_replayed_token_is_401` | repeat delete → 401 (anti-enumeration, no 404 oracle) |
| `test_delete_account_returns_429_when_argon2_busy` | both Argon2 permits held → 429 |

## Commands and outputs (scratch, `nice -n19`)

```
$ <venv>/bin/python -m pytest server/tests/test_account_delete.py -q -o addopts="" -p no:warnings
......                                                                   [100%]
6 passed in 0.48s

$ <venv>/bin/python -m pytest server/tests -q -o addopts="" -p no:warnings
........................................................................ [ 64%]
........................................                                 [100%]
112 passed in 6.40s

$ <venv>/bin/python -m ruff check server
All checks passed!

$ npx vitest run --maxWorkers=1 src/store   (from webapp/)
 Test Files  3 passed (3)
      Tests  29 passed (29)
```

`<venv>` = `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad/.venv/bin/python`.
No full build was run. The Playwright/e2e suites were not touched.

## Remaining Q sub-items (documented here, not decided)

- **Q-DEL-2** (SRS corrupt slot): `resetSrs` keeps `astrophysics.srs.v1.corrupt` while
  `resetAll` deletes it (`RESET_KEYS` contains the key, `:1284`). One semantics for both
  resets is still an owner choice; this patch does not change the key list.
- **Q-DEL-3** (`RESET_KEYS` scope): preference keys (language, high contrast, tour-done,
  push subscription, dock usage/picks) are not in `RESET_KEYS`, while the Settings copy
  says "Smaže všechna data". Copy-vs-scope is still an owner choice.
- **Email reuse** (part of Q-DEL-N41-3): immediate reuse is the measured behavior above;
  a tombstone or cooldown policy is not decided and no test pins it.
- **Q-DEL-N41-1** (DELETE slot vs in-flight PUT resurrection) and **Q-DEL-N41-2**
  (204 vs 404 on empty/cross-user slot DELETE) are separate from account deletion and
  remain open; the existing 204 behavior is unchanged.
- **Docs/UI**: `docs/api/server.md` does not list the new endpoint and the webapp has no
  delete-account client/UI yet; both files are outside this node's ownership.
