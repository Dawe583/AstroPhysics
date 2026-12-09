# N41 — Snapshot retention and deletion audit

Node: N41 (`papers/astrophysics-roadmap.tex:193-194`): bounded snapshots and ownership;
acceptance "oldest-first cap; no cross-user access; empty state; idempotent delete;
no foreign data; no unauthorized deletion"; verifier "pytest; boundary 99/100/101;
ownership tests"; stop rule "stop if Q-DEL requires user choice".
Baseline: worktree `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `d29f96e`, tree clean
before this node except parallel swarm agent dirs (`git status --porcelain`, measured).
Scope: read-only audit + this report + code-only `patch.diff` (`git apply --check` = OK,
not applied). No commit/push/install/server/full gates. One workspace test file attempted
(§6). **Deletion/account semantics are flagged as Q-DEL-*, never decided here.**

## 1. Verified retention mechanics (file:line)

| Fact | Evidence |
|---|---|
| Retention cap constant | `server/workspace.py:26` `_MAX_SNAPSHOTS_PER_SLOT = 100`; history cap `:25` `_MAX_HISTORY_LIMIT = 100`, default `:24` = 20 |
| Prune runs only on PUT, in same transaction as insert | `workspace.py:144-153`: `db.add(...)`, then `delete(...).where(user_id==…, slot==…, version < version - _MAX_SNAPSHOTS_PER_SLOT + 1)`, then `db.commit()` |
| Version assignment | `:126-143`: latest-per-(user,slot) lookup (`_latest_snapshot` `:72-83`, `ORDER BY version DESC LIMIT 1`); missing slot + `base_version=None` → v1 (`:127-133`); existing slot requires `base_version == current.version` else 409 (`:135-142`); new version = `current.version + 1` (`:143`) |
| Uniqueness backstop | `server/models.py:61-63` `UniqueConstraint("user_id","slot","version")`; conflict catch `workspace.py:152-164` (rollback + re-read + 409) — **but see F1: the catch does not cover the flush** |
| Order basis | Prune is by **version number**, not `created_at` (`:149`); versions are monotonic per slot (`:143` + unique constraint), so version order = insertion order absent manual DB edits. `created_at` is server-default only (`models.py:72-74`) and never used for pruning |
| Slot bound on first save after deploy | `docs/guides/user/sync.md:71` caveat ("slot not saved since deployment may temporarily hold >100") matches on-save-only prune. `docs/api/index.md:61` states the cap without the caveat (incomplete, not false) |
| DELETE slot | `workspace.py:207-219`: `DELETE /{slot}` → 204, single bulk `delete(...).where(user_id==…, slot==…)` (`:214-219`), **no `db.commit()` in handler, no rowcount check**, slot validated first (`:213`, `_validate_slot` `:59-65`) |
| History | `workspace.py:177-204`: `GET /{slot}/history`, `ORDER BY version DESC`, `.limit(min(max(limit, 1), _MAX_HISTORY_LIMIT))` (`:192`); response model `:54-56` is only `{slot, snapshots[]}` — **no total, no truncated flag, no offset/cursor**; item = `{version, size=len(payload bytes), created_at}` (`:48-51,197-201`) |
| Auth on every workspace route | `Depends(get_current_user)` on latest/PUT/history/DELETE (`:89,112,181,210`); `server/deps.py:23-44` — missing/expired cookie → 401 (`:28-29,39-43`) before any handler body |
| DB/session plumbing | SQLite `PRAGMA foreign_keys=ON` + WAL on connect (`server/db.py:17-36`); `session_scope` commits after yield, rolls back on exception (`db.py:48-57`); `get_db` = `yield from session_scope` (`deps.py:18-20`) |
| No webapp caller today | `webapp/src/lib/sync/client.ts:105-179` (`api` object: register/login/logout/me/saveSnapshot/latestSnapshot/conflictVersion — **no DELETE, no history call**; grep `DELETE`/`history` in `webapp/src/lib/sync/` = 0 hits); `syncStore.ts:105-111` maps only 409→conflict, 413→too-large, other `ApiError`→generic failure |

### Prune arithmetic (executed, pure formula — §6)

```
new=99  prune< 0    kept=99  range=1..99
new=100 prune< 1    kept=100 range=1..100
new=101 prune< 2    kept=100 range=2..101
new=102 prune< 3    kept=100 range=3..102
new=103 prune< 4    kept=100 range=4..103
new=151 prune< 52   kept=100 range=52..151
legacy150+PUT151    kept=100 range=52..151
```

Proof of the cap after any successful PUT (contiguity-independent): the new version
`V = max+1`; prune deletes every row with `version < V-99`; rows `> V` cannot exist;
the unique constraint allows at most one row per integer in `[V-99, V]` — a 100-wide
window — so the post-commit count is ≤ 100 even for sparse/legacy version sets.
Oldest-first holds because the deleted predicate is a strict lower-version cut.

## 2. Findings

### F1 (MEDIUM) — Concurrent duplicate PUT: loser gets 500, not the designed 409

`workspace.py:144-153` order: `db.add(new row)` → `db.execute(delete(prune))` →
`try: db.commit()` → `except IntegrityError` (409). The session factory
(`db.py:40-41`) does not disable autoflush, so `db.execute(...)` at `:145` flushes the
pending INSERT **before** the `try:` at `:152` is entered. Two concurrent PUTs with the
same `base_version` (the normal two-device sync race) both compute the same `V`
(`:126-143`); the loser's flush then raises `IntegrityError` (unique violation,
`models.py:62`) — or `OperationalError: database is locked` on SQLite file DBs — at
`:145`, **outside** the catch. `session_scope` rolls back (`db.py:53-55`), so no
corruption and the winner's row + prune stand, but the client sees an unhandled 500
instead of `409 {current_version}`. Client impact: `syncStore.ts:105-111` routes 409
into the conflict-resolution flow; 500 falls to generic "Uložení na server se nezdařilo"
with no `currentVersion` to restore/push against. Fix sketch: widen the `try:` to cover
add+prune+commit (`patch.diff` hunk 1; `git apply --check` OK). Whether SQLite-locked
should map to 409/503/retry is a policy choice — **Q-N41-2**, not decided here.
Status: inferred from code order (deterministic), **not reproduced** — test execution
blocked (§6).

### F2 (MEDIUM, Q-gated) — DELETE slot racing an in-flight PUT can resurrect the slot

DELETE (`:214-219`) is unconditional: no version predicate, no tombstone/generation.
A PUT that already read `current` (`:126`) and computed `V` (`:143`) before the DELETE
commits will insert `V` afterwards; lock ordering decides the outcome — empty slot
(DELETE last) or a singleton slot containing only version `V` with a version gap
(PUT last, resurrecting a slot the user just deleted). No data corruption beyond that
semantic ambiguity, and no current webapp caller issues DELETE (§1), but the endpoint
is live API. Which outcome is correct (unconditional delete vs version-conditional
delete vs tombstone) is a deletion-semantics decision — **Q-DEL-N41-1**, flagged only.

### F3 (LOW) — DELETE relies on teardown commit; PUT commits in-handler

PUT commits explicitly before responding (`:153`). DELETE (`:207-219`) has no commit;
persistence depends on `session_scope` committing when the `get_db` yield-dependency
exits (`db.py:48-52`, `deps.py:18-20`) — i.e. after the 204 response is already
rendered. A commit failure there (e.g. locked DB) rolls back silently from the
client's perspective: it received 204 for a delete that did not persist. Static risk,
not reproduced. Mechanical fix: explicit `db.commit()` in the handler
(`patch.diff` hunk 2; teardown commit then becomes a no-op). No semantics change.

### F4 (LOW) — History has silent clamping and no total; legacy tail is unreachable, then pruned unseen

- `limit` is clamped, never rejected: `limit=0`/`-5` → 1 item, `limit=1000` → 100
  (`:192`; existing test `test_workspace.py:181-184` pins 0/-5 on a 5-row slot).
  Docs say "limit: 1–100" (`docs/api/server.md:156`, `sync.md:71`) without stating the
  clamp-vs-422 choice — contract owner N42 (**Q-N41-3**).
- Response carries no `total`/`truncated` (`:54-56`), so `len(snapshots)` honestly
  means "returned page", never "retained count" (default page is 20 of ≤100).
  Additive `total` (+ optional `truncated`) is sketched in §5 for N42; not in
  `patch.diff` (contract change, additive).
- Legacy interaction: a pre-retention slot with 150 rows lists only the newest 100
  (no offset to reach 1..50), and the first PUT then deletes 1..51 — history the API
  never exposed is destroyed by the same save that fixes the cap. The `sync.md:71`
  caveat covers the >100 storage, not this unlistability.

### F5 (LOW) — Empty and cross-user DELETE both return bare 204 (anti-enumeration by construction)

DELETE filters `user_id == caller` (`:216`) and never checks rowcount, so: deleting
your own populated slot, your own empty slot, a never-existing slot, and **another
user's populated slot** all return identical `204` with no body. That is the
privacy-correct shape (no existence oracle — same pattern: cross-user latest → 404
`:72-83,94-95`; cross-user history → `200 []` `:187-190`; cross-user PUT creates your
own independent v1, tested `test_workspace.py:201-214`). There is no 403 anywhere in
workspace routes (the only server 403 is registration-disabled, `routes.py:89`).
Whether 204-on-empty/cross-user is the *desired* contract (vs 404) is a deletion
semantics choice — **Q-DEL-N41-2**, flagged only. Test gap: only the *second* delete
is pinned (`test_workspace.py:263-270`); first-delete-on-never-existed and cross-user
DELETE are untested (§4).

### F6 (INFO) — Account-deletion cascade exists in schema, but no account deletion exists

No endpoint deletes a user: all routes are health/register/login/logout/me
(`routes.py:24,80,123,163,177` — measured by grep `^@`) and the four workspace routes
(`workspace.py:86,104,177,207`). Grep for user deletion in `server/` finds only
logout's single-session delete (`routes.py:171-173`) and expired-session purge
(`routes.py:150`). The schema-side guarantee is nonetheless complete, belt and braces:
ORM `cascade="all, delete-orphan"` on `User.sessions` and `User.workspaces`
(`models.py:36-41`) **and** FK `ondelete="CASCADE"` on both child tables
(`models.py:49,67`), with SQLite FK enforcement on (`db.py:20`). So a future
`db.delete(user)` (ORM) or bulk `DELETE FROM users` (FK) would remove all sessions +
all snapshots; an orphaned session cookie then fails closed with 401
(`deps.py:41-43`). The cascade is **dormant and untested** — no test deletes a user.
Any account-deletion endpoint/policy is the standing **Q-DEL** (roadmap `:47`,
`:194` stop rule) — **Q-DEL-N41-3**, flagged only; nothing here decides endpoint
shape, password re-confirmation, all-session revocation, or email reuse.

### F7 (LOW) — Boundary 99/100/101 (roadmap verifier) is not pinned stage-by-stage

Existing `test_save_prunes_to_last_100_versions_per_slot` (`test_workspace.py:243-260`)
saves 103 versions and asserts final DB versions `4..103` plus other-slot isolation
and latest=103. That pins the steady-state cap exactly (a keep-99 or keep-101 variant
fails the `range(4,104)` assertion), but never asserts the intermediate states the
roadmap names: after 99 saves all kept `1..99`; after 100 saves still `1..100`
(prune predicate `<1` deletes nothing); after 101 saves `2..101` (v1 gone). A variant
that prunes only from v102 onward would pass today's test while violating the cap at
v101. Stage assertions are sketched in §5.

## 3. Scenario table

Verdicts are from code reading + existing tests where cited; "predicted" = not executed (§6).

| # | Scenario | Expected (roadmap `:194`) | Actual (code) | Verdict |
|---|---|---|---|---|
| 1 | PUTs 1..99 on fresh slot | all 99 retained | prune `<0` at v99 deletes nothing (§1 arithmetic) | PASS (static) |
| 2 | 100th PUT | 100 retained, none pruned | prune `<1` deletes nothing | PASS (static); untested stage (F7) |
| 3 | 101st PUT | oldest (v1) drops, 2..101 = 100 | prune `<2` deletes v1 only | PASS (static); untested stage (F7) |
| 4 | PUTs to v103 | 4..103 retained; other slot untouched | matches `test_workspace.py:243-260` assertions | PASS (test exists, not executed §6) |
| 5 | Legacy slot with 150 rows, first PUT (base=150) | cap enforced, newest 100 kept | v151 inserted, `<52` deleted → 52..151 | PASS (static); caveat `sync.md:71` correct |
| 6 | Legacy 150 rows, GET history (no PUT yet) | ≤100 listed | newest 100 only, no offset; 1..50 unreachable until pruned unseen (F4) | PARTIAL |
| 7 | Two concurrent PUTs, same `base_version` | one 201, loser 409 + current_version | loser 500 predicted: flush at `:145` outside `try:` `:152` (F1) | **FAIL (predicted)** |
| 8 | Two PUTs, chained bases (1 then 2) | both 201, sequential prune | sequential commits each prune atomically | PASS (static) |
| 9 | DELETE own populated slot | all versions gone, then latest 404 / history `[]` | bulk delete by (user,slot) `:214-219` | PASS (`test_workspace.py:263-270`) |
| 10 | DELETE own empty slot (again) | idempotent 204 | 0-row delete, no rowcount check → 204 | PASS (`:270` second delete) |
| 11 | DELETE never-existing own slot (first call) | idempotent 204 | same 0-row path as #10 | PASS (static); untested |
| 12 | DELETE **other user's** populated slot | no foreign deletion; no oracle | 204, deletes 0 of caller's rows; foreign rows intact (`:216`) | PASS (static); **untested** — Q-DEL-N41-2 for 204-vs-404 |
| 13 | GET latest, other user's slot | 404, no oracle | user-filtered lookup `:72-83` → `404 No snapshot found` (same as empty own) | PASS (static) |
| 14 | GET history, other user's slot | empty, no oracle | user-filtered `:187-190` → `200 []` (same as empty own/deleted) | PASS (static); untested |
| 15 | PUT same slot name as another user | independent own slot | own v1 created; isolation tested `:201-214` | PASS (test exists) |
| 16 | DELETE/PUT/latest/history unauthenticated | 401 | `get_current_user` 401 before handler (`deps.py:28-40`) | PASS latest/PUT/history tested `:43-58`; DELETE unauth untested |
| 17 | DELETE invalid slot | 422, nothing deleted | `_validate_slot` `:213` raises 422 before delete (latest/PUT pinned `:120-125`; DELETE untested) | PASS (static) |
| 18 | PUT after DELETE, `base_version=null` | fresh v1 | no current + null base → v1 (`:127-133`) | PASS (static) |
| 19 | PUT after DELETE, stale `base_version=5` | 409, `current_version=null` | `:128-132` | PASS (static; missing-slot variant tested `:106-110`) |
| 20 | DELETE racing in-flight PUT | deleted slot stays deleted | PUT may resurrect singleton `V` (F2) | **Q-DEL-N41-1** |
| 21 | History `limit=1000` on 103-version slot | capped page, honesty about total | silent clamp to 100, newest 100, no total field (F4) | PARTIAL — Q-N41-1/Q-N41-3 |
| 22 | History `limit=0` / `-5` | 1 item (clamped) | `max(limit,1)` `:192`; tested on 5 rows `:181-184` | PASS (clamp behaviour; contract Q-N41-3) |
| 23 | User row deleted in DB (no API exists) | sessions+snapshots cascaded | ORM cascade + FK CASCADE + FK pragma (F6) | PASS schema; **no endpoint — Q-DEL-N41-3** |

## 4. Ownership summary (404 vs 403)

Every workspace query carries `user_id == caller` (latest `:77-80`, PUT prune
`:146-149`, history `:187-190`, DELETE `:215-218`), so cross-user existence is
indistinguishable from emptiness on every verb: latest 404, history `200 []`,
DELETE 204-noop, PUT creates the caller's own slot. No 403 path exists in
`workspace.py` (grep: zero `403` hits there; the server's only 403 is
registration-disabled `routes.py:89`). This satisfies "no cross-user access / no
foreign data / no unauthorized deletion" (roadmap `:194`) by construction; the
residual questions are purely contractual — **Q-DEL-N41-2** (204 vs 404 on
empty/cross-user DELETE) — and test coverage (cross-user DELETE/history and
unauthenticated DELETE unpinned, §3 #12/#14/#16).

## 5. Patch sketch (coordinator applies; nothing applied here)

`patch.diff` (code-only, `git apply --check` OK):

1. `workspace.py` — widen the `try:` at `:152` to cover `db.add` + prune `db.execute`
   + `db.commit`, so a flush-time `IntegrityError` reaches the existing
   rollback→409 path (F1). Move only; no predicate changes.
2. `workspace.py` — add explicit `db.commit()` at the end of `delete_slot_snapshots`
   (F3), mirroring PUT.

Explicitly **not** in `patch.diff` (decisions/test-owner first): concurrent
DELETE+PUT semantics (Q-DEL-N41-1), 204-vs-404 (Q-DEL-N41-2), account deletion
(Q-DEL-N41-3), history total/offset (Q-N41-1, owner N42), lock-error mapping
(Q-N41-2). Test additions for the coordinator, sketched not applied
(style follows `test_workspace.py:36-40` `save()` helper; DB visibility via
`client.app.state.session_factory()` as at `:249`):

```python
def _db_versions(client, slot):
    with client.app.state.session_factory() as db:
        return db.scalars(
            select(WorkspaceSnapshot.version)
            .where(WorkspaceSnapshot.slot == slot)
            .order_by(WorkspaceSnapshot.version)
        ).all()

def test_prune_boundary_99_100_101(client):  # F7, roadmap :194
    register_and_get_client(client, "bound@example.com")
    for v in range(1, 102):
        assert save(client, "main", None if v == 1 else v - 1, {"v": v}).status_code == 201
        if v == 99:  assert _db_versions(client, "main") == list(range(1, 100))
        if v == 100: assert _db_versions(client, "main") == list(range(1, 101))
        if v == 101: assert _db_versions(client, "main") == list(range(2, 102))

def test_cross_user_delete_is_noop_and_foreign_slot_survives(client):  # F5/#12
    register_and_get_client(client, "owner@example.com")
    assert save(client, "shared", None, {"owner": "a"}).status_code == 201
    client.post("/api/auth/logout")
    register_and_get_client(client, "stranger@example.com")
    assert client.delete("/api/workspace/shared").status_code == 204  # shape per Q-DEL-N41-2
    assert client.get("/api/workspace/shared/latest").status_code == 404
    client.post("/api/auth/logout")
    client.post("/api/auth/login", json={"email": "owner@example.com", "password": "longenough1"})
    assert client.get("/api/workspace/shared/latest").json()["payload"] == {"owner": "a"}
    assert client.delete("/api/workspace/never-existed").status_code == 204  # #11 first-empty

def test_history_caps_at_100_on_full_slot(client):  # F4/#21
    register_and_get_client(client, "histcap@example.com")
    for v in range(1, 104):
        assert save(client, "main", None if v == 1 else v - 1, {"v": v}).status_code == 201
    items = client.get("/api/workspace/main/history?limit=1000").json()["snapshots"]
    assert [i["version"] for i in items] == list(range(103, 3, -1))  # 103..4, len 100

def test_legacy_overfull_slot_prunes_on_first_put(client):  # #5/#6 sync.md:71
    # seed 150 rows directly (bypassing PUT), then PUT base=150 -> DB holds 52..151,
    # and pre-PUT history?limit=100 returns exactly versions 150..51.
    ...

def test_concurrent_duplicate_base_version_one_wins_other_409(client):  # F1/#7
    # two threads / two clients, same user, same base_version=1 ->
    # exactly one 201, other 409 with current_version=2 (after patch hunk 1);
    # assert DB afterwards holds exactly versions {1,2} (loser prune rolled back).
    ...
    # NOTE: choose file-backed SQLite for the race (in-memory StaticPool
    # serialises on one connection); coordinator to validate flakiness.
```

Optional N42-owned history honesty addition (sketch only, additive):
`SnapshotHistoryResponse` gains `total: int` from a `func.count()` over the same
(user, slot) filter, so `total=100, len(snapshots)=20` (default limit) is
distinguishable from an empty slot. Offset/cursor deliberately not sketched —
retention window is ≤100 post-PUT, so total + limit=100 already exposes the full
retained set; only legacy >100 slots need paging, and those converge on first PUT.

## 6. Execution evidence (measured, this node)

One workspace test file attempted, `nice -n19`, no install:

```
$ nice -n19 /Library/Frameworks/Python.framework/Versions/3.13/bin/python3 \
    -m pytest server/tests/test_workspace.py -q -p no:cacheprovider
ERROR collecting server/tests/test_workspace.py
server/app.py:13: from .auth import (...)
server/auth.py:15: from argon2 import PasswordHasher
E   ModuleNotFoundError: No module named 'argon2'
1 error during collection (collection interrupted)
```

Also measured: remembered venv interpreter
`/var/folders/…/T/opencode/astrophysics-check/bin/python` — `No such file or
directory`; Homebrew `python3.14 -m pytest` — `No module named pytest`. This
matches N44 blocker B1 (`.ua/swarm-2026-12-07/agents/N44/report.md` §4).
**No workspace test was executed to completion in this node**; every behavioural
claim above rests on file:line reading, the existing test texts, and the executed
prune-arithmetic script in §1 — not on a green run. The coordinator's gate phase
(proper venv) must run `pytest server/tests/test_workspace.py` (plus the §5
additions after `patch.diff`) before any PASS is claimed. Concurrency outcomes
(F1 exact exception type, F2 lock ordering) are DB/timing-dependent predictions
from code order, not reproductions.

## 7. Open questions (flagged, never decided)

- **Q-DEL-N41-1** (family Q-DEL, roadmap `:47`): DELETE-slot vs in-flight PUT —
  unconditional delete (current), version-conditional delete, or tombstone/generation
  so a pre-delete PUT cannot resurrect the slot? Includes whether a future UI delete
  must also reset client offline state/`remoteVersion` (no DELETE caller exists today).
- **Q-DEL-N41-2**: empty-slot and cross-user DELETE both returning bare 204 —
  keep anti-enumeration 204, or distinguish 404? (Security shape favours 204;
  honesty shape favours 404. Not decided here.)
- **Q-DEL-N41-3** (= standing Q-DEL): account-deletion policy — endpoint existence,
  password re-confirmation, revoke all sessions vs current only, immediate email
  reuse after cascade, response code/shape. Schema cascade is ready (F6); policy is not.
- **Q-N41-1** (owner N42): history adds `total` (and paging?) or documents
  "page length ≠ retained count" only (§5 sketch).
- **Q-N41-2** (owners N38/N39/N48): concurrent-write failure mapping — flush-time
  `IntegrityError` → 409 (patch hunk 1), but SQLite `database is locked`
  (`OperationalError`) → 409/503/retry-with-backoff? Optional `PRAGMA busy_timeout`
  in `server/db.py:17-23`?
- **Q-N41-3** (owner N42): `limit` outside 1–100 — silent clamp (current) or 422?
  Docs (`api/server.md:156`) imply a range without naming the behaviour.

## 8. Terminal state

Audit **complete** for N41 as a read-only node: retention arithmetic proven,
ownership/idempotence behaviour mapped verb-by-verb, account cascade confirmed
schema-only, one predicted MEDIUM defect (F1) with a checked code-only patch.
Stop rule triggered for the Q-gated parts only (roadmap `:194`): F2/F5/F6
semantics and Q-N41-1..3 await owner decisions above; the mechanical parts
(`patch.diff` hunks 1–2 + §5 tests) need no user choice. Next: coordinator
applies `patch.diff`, adds §5 tests, runs the workspace file in a proper venv,
and routes §7 to Q-DEL / N42 / N48.
