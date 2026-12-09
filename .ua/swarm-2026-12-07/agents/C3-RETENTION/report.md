# C3-RETENTION — snapshot retention boundary test

## Terminal state

**Complete:** `patch.diff` contains one test-only addition; no existing test is changed or removed. The patch is not applied to the repository checkout. Verification was run in a temporary `git archive HEAD` copy with `patch.diff` applied. No commit, push, install, server start, source change, or full gate was performed.

## Scope and patch

- Source inspected: `server/workspace.py`, especially `_MAX_SNAPSHOTS_PER_SLOT = 100`, `save_snapshot`, its insert + prune + commit `try`, the `IntegrityError` path, and `delete_slot_snapshots`.
- Tests inspected: `server/tests/test_workspace.py`, including `save`, `register_and_get_client`, existing history tests, and `test_save_prunes_to_last_100_versions_per_slot`.
- Audit inspected: `.ua/swarm-2026-12-07/agents/N41/report.md`, especially verified prune arithmetic, F1–F7, N41 §5, open questions, and terminal state.
- Output patch: `server/tests/test_workspace.py`, insertion only. Prune predicate in `server/workspace.py` is unchanged.

Current `server/workspace.py` also shows that the N41 sketches for widening `try:` around insert/prune/commit and adding explicit DELETE `db.commit()` are already present in this checkout. The F1/F3 wording in the N41 report is therefore stale relative to current HEAD; this patch does not reapply them.

## Added test

**Name:** `test_prune_boundary_99_100_101_keeps_inclusive_window`

Reused existing helpers `register_and_get_client(client, email)` and `save(client, slot, base_version, payload)`. A local `versions()` helper reads `GET /api/workspace/main/history?limit=100`, checks HTTP 200, and returns `item["version"]`. History is returned in version-descending order; checks use `min`, `max`, `len`, first/last entries, and saved `version`, not a no-gaps assertion.

### Scenario checked

1. Insert versions `1..98` on a fresh `main` slot. For version `v`, `base_version` is `None` for `v=1`, otherwise `v-1`. Payload is `{"v": v}`.
2. PUT **v99** with `base_version=98`.
   - Saved `version == 99`.
   - History `len == 99`.
   - `min(versions) == 1`; `max(versions) == 99`.
   - `versions[0] == 99` (newest); `versions[-1] == 1` (oldest).
3. PUT **v100** with `base_version=99`.
   - Saved `version == 100`.
   - History `len == 100`.
   - `min(versions) == 1`; `max(versions) == 100`.
   - `versions[0] == 100`; `versions[-1] == 1`.
4. PUT **v101** with `base_version=100`.
   - Saved `version == 101`.
   - History `len == 100`.
   - `min(versions) == 2`; `max(versions) == 101`.
   - `versions[0] == 101`; `versions[-1] == 2`.

The inclusive retained window at v101 is `[V - M + 1, V] == [2, 101]`, inclusive on both ends. Version `1` is pruned; version `2` (the new lower bound) and version `101` (the new upper bound) remain. **No version-gap check was added:** N41 proves retention count independent of contiguity, and only says contiguity is not required; this test's fresh slot happens to create contiguous versions. Gaps are allowed.

The existing `test_save_prunes_to_last_100_versions_per_slot` remains untouched. It inserts through v103 and checks `4..103`, other-slot isolation, and latest version `103`. Tests swept into HEAD are not reverted or weakened; this patch only adds coverage. No B4 repair is attempted.

## Arithmetic verification

Let `M = _MAX_SNAPSHOTS_PER_SLOT`; here `M = 100`. On a successful PUT creating version `V`, current code assigns `V = current.version + 1`, or `V = 1` on a fresh slot. It inserts version `V`, then executes, scoped to the caller's `user_id` and `slot`:

```python
delete(WorkspaceSnapshot).where(
    ...,
    WorkspaceSnapshot.version < V - M + 1,
)
```

The exact SQLAlchemy expression in current source is:

```python
WorkspaceSnapshot.version < version - _MAX_SNAPSHOTS_PER_SLOT + 1
```

where `version` on the right is the local new version `V`, and `WorkspaceSnapshot.version` on the left is the stored row version. There is no `version - M + 1` lower-bound `<=` check: pruning uses strict `<`, which removes versions **strictly below** `L`, not `L` itself.

Define `L = V - M + 1`. Pruning deletes `row.version < L`; retained rows satisfy `row.version >= L`. The newly inserted version supplies `row.version <= V`. Hence the inclusive retained window is `[L, V]`, i.e. `[V - M + 1, V]`. Equality `row.version == L` is retained; `row.version == L - 1` is pruned; `row.version == V` is retained. On a contiguous fresh slot, the retained count is `min(V, M)`, and once `V >= M`, the retained versions are `V-M+1 .. V`. This is contiguity-independent for the cap itself per N41; after any successful PUT the number retained is at most `M`, and the prune deletes every stored version `< L`.

The stage arithmetic, with `M=100`, matches N41 §1:

| New version `V` | Prune predicate | Prune threshold `L = V - M + 1` | What is deleted on contiguous fresh slot | Retained len | Retained contiguous range | Oldest | Newest |
|---:|---|---:|---|---:|---|---:|---:|
| 98, after inserting `1..98` | `version < -1` | `-1` | nothing | 98 | `1..98` | 1 | 98 |
| 99 | `version < 0` | `0` | nothing (`version < 0`) | 99 | `1..99` | 1 | 99 |
| 100 | `version < 1` | `1` | nothing (`version < 1`); v1 remains because `1 < 1` is false | 100 | `1..100` | 1 | 100 |
| 101 | `version < 2` | `2` | v1 only (`1 < 2`); v2 remains because `2 < 2` is false | 100 | `2..101` | 2 | 101 |

Requested boundary checks are therefore:

- **v99:** `99 - 100 + 1 = 0`; len `99`; inclusive `[1,99]`.
- **v100:** `100 - 100 + 1 = 1`; len `100`; inclusive `[1,100]`.
- **v101:** `101 - 100 + 1 = 2`; len `100`; inclusive `[2,101]`; oldest `2`, newest `101`.

Pruning is by integer `version`, not `created_at`; versions are monotonic per user/slot. `UniqueConstraint("user_id", "slot", "version")` backs one row per integer version. Actual N41 arithmetic rows `new=99`, `new=100`, `new=101`, plus existing `new=103`, were read; actual boundary `99/100/101` was executed by the added test in the patched temporary copy.

## N41 items remaining

### Findings

- **F1 concurrent duplicate PUT:** current HEAD already has `try:` around `db.add`, prune `db.execute`, and `db.commit`, with `except IntegrityError` rollback + re-read + 409; the N41 “flush outside try” wording is stale. **Remaining:** no concurrent duplicate test was added here, and N41 **Q-N41-2** remains open for `OperationalError` / SQLite `database is locked` mapping (409 vs 503 vs retry / `busy_timeout`); flush-time `IntegrityError` handling itself was not disproved, only not reproduced in this test-only patch.
- **F2 DELETE racing in-flight PUT:** remains. DELETE is unconditional per caller/user + slot; a PUT that read old state may insert after DELETE, producing an empty slot or singleton version `V` with a gap. **Q-DEL-N41-1** remains: unconditional delete vs version-conditional delete vs tombstone/generation, plus any future UI offline-state reset. No concurrency test or semantic fix in this patch.
- **F3 DELETE commit:** current HEAD already calls `db.commit()` at the end of `delete_slot_snapshots`; N41 “relies on teardown commit” wording is stale. No F3 code change in this patch; commit-failure behavior was not separately reproduced.
- **F4 history limits / total / legacy:** remains. History silently clamps `limit` to `1..100`, returns only a page in version-descending order, has no `total`, `truncated`, offset, or cursor; a legacy slot with >100 rows can list only newest 100 before a PUT prunes older unseen rows. Relevant open items: **Q-N41-1** (`total`, paging, or page-length honesty; owner N42), **Q-N41-3** (clamp vs 422 for out-of-range `limit`; owner N42), F4 legacy retention honesty. Not addressed by boundary test.
- **F5 empty / cross-user DELETE shape:** remains contractual and test-coverage item. DELETE returns bare 204 for own empty, never-existing, cross-user, and own populated slots; caller-filtered delete affects no foreign rows. **Q-DEL-N41-2** remains: anti-enumeration 204 vs 404. Not covered by this patch. Current test pins first delete on an own populated slot + idempotent second delete; N41 notes first-delete-on-never-existed, cross-user DELETE, cross-user history, and unauthenticated DELETE coverage gaps remain.
- **F6 account deletion:** remains. No account-deletion endpoint exists; no policy choice is made. Schema-only readiness includes ORM `cascade="all, delete-orphan"`, FK `ON DELETE CASCADE`, and SQLite foreign keys, but no endpoint/account-deletion test. **Q-DEL-N41-3** / standing **Q-DEL** remains open for endpoint existence, password re-confirmation, session revocation scope, immediate email reuse, response shape, etc.
- **F7 boundary 99/100/101:** addressed **test-coverage only** by `test_prune_boundary_99_100_101_keeps_inclusive_window`, verified in patched temporary copy. Existing v103 test remains. N41 F7 wording about current checkout lacking stage tests describes the baseline; after applying `patch.diff`, those specific stage assertions exist. No product-code defect is claimed.

### N41 patch sketch items not in this patch

- N41 §5 patch hunks 1–2: not emitted; current source already contains insert + prune + commit inside `try`, and explicit DELETE commit.
- N41 optional `test_cross_user_delete_is_noop_and_foreign_slot_survives`: not added; Q-DEL-N41-2 remains, with test coverage still open.
- N41 optional `test_history_caps_at_100_on_full_slot`: not added; F4 / Q-N41-1 remain.
- N41 optional `test_legacy_overfull_slot_prunes_on_first_put`: not added; legacy F4 / scenario #5/#6 remain.
- N41 optional `test_concurrent_duplicate_base_version_one_wins_other_409`: not added; F1 concurrency / Q-N41-2 remain, though `IntegrityError` handling appears structurally ready.
- N41 optional history `total` (and any paging): not added; Q-N41-1 remains.
- No F2 / F5 / F6 deletion-semantics decisions; no Q-DEL / Q-DEL-N41-* resolution.

### Open N41 questions, all still open

- **Q-DEL-N41-1** — concurrent DELETE + in-flight PUT: unconditional, version-conditional, or tombstone/generation; possible UI reset.
- **Q-DEL-N41-2** — empty-slot and cross-user DELETE: bare 204 anti-enumeration vs 404.
- **Q-DEL-N41-3** / **Q-DEL** — account deletion policy and mechanics.
- **Q-N41-1** — history `total` (and paging?) vs documenting page length != retained count; owner N42.
- **Q-N41-2** — concurrent-write failure mapping for `IntegrityError` vs `OperationalError`, including retry/backoff / locked-DB policy; owners N38/N39/N48 per N41.
- **Q-N41-3** — out-of-range history `limit`: silent clamp vs 422; owner N42.

## Verification evidence

All runs used `nice -n19`; no full gates. Python: `/Users/dawe/Developer/AstroPhysics/.venv/bin/python`. Project `pyproject.toml` already sets pytest `addopts = "-q"`; `-o addopts='' -q` was used on summary runs only to make pytest print counts. `-p no:cacheprovider` was not needed for verification of test outcomes; no test cache contents are part of `patch.diff`.

### Patch shape

```text
$ git apply --check .ua/swarm-2026-12-07/agents/C3-RETENTION/patch.diff
(no output, exit code 0)
```

Repository checkout remains unpatched; `git diff -- server/workspace.py server/tests/test_workspace.py` is empty. Patch has one hunk in `server/tests/test_workspace.py`, additions only.

### Baseline test run

```text
$ nice -n19 /Users/dawe/Developer/AstroPhysics/.venv/bin/python -m pytest server/tests/test_workspace.py -o addopts='' -q
....................                                                     [100%]
=============================== warnings summary ===============================
... two unrelated Starlette deprecation warnings omitted here ...
20 passed, 2 warnings in 1.38s
```

### Patched test run in temporary copy

```text
$ tmp=$(mktemp -d ...)
$ git archive HEAD | tar -x -C "$tmp"
$ git -C "$tmp" apply .../C3-RETENTION/patch.diff
$ nice -n19 /Users/dawe/Developer/AstroPhysics/.venv/bin/python -m pytest server/tests/test_workspace.py -o addopts='' -q   # run inside "$tmp"
.....................                                                    [100%]
=============================== warnings summary ===============================
... two unrelated Starlette deprecation warnings omitted here ...
21 passed, 2 warnings in 2.52s
```

**Required command compatibility:** `nice -n19 <python> -m pytest server/tests/test_workspace.py -q` was run on baseline; it prints `[100%]`, while the project’s existing `-q` plus CLI `-q` suppress the final count. Counts above are from identical runs with only `-o addopts=''` to expose pytest’s summary. The patched run was performed in `$tmp`, not in repo HEAD. Patched summary output, verbatim from pytest, is `21 passed, 2 warnings in 2.52s`. Baseline summary output is `20 passed, 2 warnings in 1.38s`.

The only warnings are unrelated existing deprecations:

- `starlette.testclient` uses deprecated `httpx`, requests `httpx2`.
- `starlette.testclient._PortalFactoryType` alias `anyio.abc.BlockingPortal` is deprecated in favor of `anyio.from_thread.BlockingPortal`.

### Checks not run

No full pytest, lint, typecheck, build, docs, science, browser/e2e, concurrency, server, commit, push, install, or deploy gates. Source behavior was not changed; concurrency and N41 items listed above were not tested. F1/F3 source reads are not concurrency reproductions or commit-failure tests.
