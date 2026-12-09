# B4-LIMITER — AttemptLimiter eviction: prune expired first, never silently reset a live victim

Node: implementation (delegated by the coordinator).
Inputs: N40 report F5 (`.ua/swarm-2026-12-07/agents/N40/report.md:207-225`), N39 report F2,
and the landed atomicity fix `a0fc70b` (`try_record`/`undo_last`, N40-FIX).
File: `server/auth.py` (`AttemptLimiter`). Baseline when the node started: worktree
`.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `8cee8e1`, clean. HEAD advanced during the
node from concurrent commits (`3150b9d` at the end) — see the collision section.

Deliverables: `patch.diff` here; worktree left unchanged (patch applied only to run the
permitted test file, then reverted).

## Problem restated

`record`/`try_record` inserted a new key by deleting the oldest-*inserted* key when
`len(self._events) >= max_keys` (FIFO, silent). Insertion order was never refreshed on
use, and `_prune` removes only the target key's emptied bucket, so an actively-attacked
victim key stayed at the head forever: one flood of `max_keys` distinct keys permanently
reset the victim's failure counter (5/900 s email bucket). The eviction also happened
without any observable trace.

## Policy options at capacity (after expired-first pruning)

| # | Policy | Victim counter | Availability | Notes |
|---|---|---|---|---|
| 0 | Current FIFO eviction (baseline) | reset by one flood, silently | unaffected | the bug being fixed |
| A | Reject admission of new keys (`try_record` → False → 429) | fully preserved (no live entry ever evicted) | attacker can fill the table and 429 every new login/registration for a whole window (900 s email, renewable) → global auth DoS | `retry_after(new_key)` is 0 because the key was never stored → `Retry-After: 0`; needs an extra window fallback |
| B | **LRU eviction (chosen)** | preserved while the key is being attempted (each attempt refreshes recency); still resettable by a full flood after the last attempt | unaffected | O(1) eviction, deliberate and counted (`evictions`) |
| C | Fail-open untracked (admit new key without storing events) | preserved | unaffected | limiter becomes a no-op for exactly the keys an attacker creates; worst option |

## Chosen: B (LRU) + expired-first pruning + observable counter

Rationale:

1. **The limiter is defense-in-depth, not the authentication control.** Passwords are
   Argon2id-verified and sessions are strong random tokens. Turning table saturation into
   a full login/registration lockout (A) makes any attacker who can mint `max_keys`
   distinct keys the outage operator. With 2 Argon2 permits and no-Argon2 key creation
   (email keys are inserted before verify, `server/routes.py:135`), 10 000 keys inside a
   900 s window is cheap for a distributed attacker; rejection then 429s every email
   that is not already in the table.
2. **LRU removes the permanent-reset property that made FIFO exploitable.** Every use
   (append or rejected attempt) moves the key to the most-recently-used end, so eviction
   hits the key that has gone unused longest, and an actively-guessed victim is the last
   candidate, not the first. An attacker must re-flood after each victim touch instead of
   once ever.
3. **Nothing is silent.** Each eviction increments `AttemptLimiter.evictions` (exposed as
   a thread-safe property), so a flood is visible in a test, a debugger, or future
   metrics wiring. No entry is removed without a trace.
4. **Expired-first pruning keeps eviction rare.** `_prune_all` runs only at capacity; any
   key whose whole window elapsed is dropped before a live key is considered. Under
   normal load the table is far below `max_keys`, so no eviction happens at all.

Residual risk (documented, not decided here): LRU is not absolute victim protection.
An attacker who stops touching the victim and floods `max_keys` keys still evicts it
once, regaining `max_attempts` guesses per flood. Absolute protection is option A, whose
DoS cost is a product tradeoff (Q-A1 in N40). This node implements the delegated
recommendation, leaving Q-A1 open.

## Implementation (`server/auth.py`)

- `_prune_all(now)`: prunes every bucket with the same inclusive cutoff as `_prune`
  (`event <= now - window`), deleting emptied keys. O(n), only reached at capacity.
- `_bucket(key, now)` (must be called under `_lock`):
  - existing key: prunes, then `del` + reinsert to refresh LRU position (the deque object
    is preserved), returns it;
  - new key: if at capacity, `_prune_all` first; then while still at capacity, pop
    `next(iter(self._events))` (least recently used) and increment `_evictions`.
- `record`/`try_record` both go through `_bucket`; `try_record` still checks the attempt
  cap and appends atomically under one lock hold (the `a0fc70b` guarantee is unchanged).
- Reads (`allowed`, `retry_after`) do not mutate recency; `clear`/`undo_last` unchanged.
- A rejected `try_record` (over the attempt cap) still refreshes recency: an attempt is a
  use. Determinism comes from the existing `now=` parameter; the patch adds no clock use.

## Tests added (`server/tests/test_auth.py`)

1. `test_attempt_limiter_prunes_expired_keys_before_eviction` — `max_keys=2`, window 10:
   `stale` at 0, `live` at 5, `new` at 11. Asserts `evictions == 0`, `stale` gone,
   `live` keeps 4 s, `new` has the full 10 s.
2. `test_attempt_limiter_capacity_evicts_least_recently_used` — exactly N keys: touching
   `a` at capacity evicts nothing (`evictions == 0`); inserting `c` evicts `b`
   (`evictions == 1`), while `a` keeps 57 s of its window and `c` has 60 s.
3. `test_attempt_limiter_victim_counter_survives_while_attempted` — victim locked at 2/2,
   flood interleaved with a victim attempt; the next insert evicts `flood-1`, victim
   still has 54 s and is still rejected at 7 s.

## Verification

Applied `patch.diff` to the worktree, ran the only permitted test file, then reverted:

```
$ nice -n19 /Users/dawe/Developer/AstroPhysics/.venv/bin/python -m pytest server/tests/test_auth.py -q -p no:warnings -o addopts=""
...........................                                              [100%]
27 passed in 1.77s
```

(`-o addopts=""` overrides the repo's `addopts = "-q"` so the summary is printed; 24
pre-existing tests + 3 new.) No commit, push, install, server start, or other gate was
run by this node.

## Collision with a concurrent node (needs coordinator action)

The worktree is shared with other running nodes. While this node's patch was temporarily
applied for the run above, B5 committed `3150b9d` ("refactor(tests): shared server
conftest…") and swept the **test half** of this node's temporary edit into its commit
(`git log -S prunes_expired_keys_before_eviction` → `3150b9d`). The `server/auth.py` half
had already been reverted by then, so current HEAD contains the 3 new tests without
`evictions`/`_prune_all`:

```
$ nice -n19 .../python -m pytest server/tests/test_auth.py -q -p no:warnings -o addopts=""
...
FAILED server/tests/test_auth.py::test_attempt_limiter_prunes_expired_keys_before_eviction
FAILED server/tests/test_auth.py::test_attempt_limiter_capacity_evicts_least_recently_used
FAILED server/tests/test_auth.py::test_attempt_limiter_victim_counter_survives_while_attempted
3 failed, 24 passed in 1.08s   (AttributeError: 'AttemptLimiter' object has no attribute 'evictions')
```

This node may not commit, so the resolution is a coordinator write. Verified command that
applies only the missing `auth.py` half on current HEAD
(`git apply --check --exclude=server/tests/test_auth.py …` passes):

```
git apply --exclude=server/tests/test_auth.py .ua/swarm-2026-12-07/agents/B4-LIMITER/patch.diff
```

Alternatively revert the 3 tests from `test_auth.py` if Q-A1 changes the policy. The
worktree itself was left untouched by this node: `server/auth.py` and
`server/tests/test_auth.py` have no uncommitted changes; concurrent webapp edits belong to
other nodes (B6-TOPBAR etc.) and were not touched.
