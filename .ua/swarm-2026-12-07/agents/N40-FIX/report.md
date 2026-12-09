# N40-FIX — Atomic limiter check+record (implementation node)

Inputs: N40 report F4 (`.ua/swarm-2026-12-07/agents/N40/report.md:184-205`) and
N39 F2 (`.../N39/report.md:81-95`). Worktree `.worktrees/pwa-ipad`, branch
`pwa-ipad`, HEAD `6b32c68`, clean at start. Repo read-only for this node: only
this report and `patch.diff` are written in-repo. The patch was applied and
tested in a scratch copy under
`/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/n40fix`
(outside the repo), because a new test cannot run without a writable tree. No
commit, push, install, server run, or full gate.

## What the patch does

`patch.diff` (applies cleanly to HEAD, `git apply --check` OK):

- `server/auth.py` (hunk `@@ -101,6 +101,30 @@`): adds
  `try_record(key, now=None) -> bool` and `undo_last(key)`. `try_record` holds
  `self._lock` across `_prune` + limit check + append — one critical section
  for one key. `allowed()`, `record()`, `clear()`, `retry_after()` are
  untouched, so the public API is stable (the routes are the only consumers
  that switch, to the combined method).
- `server/routes.py`: register IP (base `:92-94`) becomes one `try_record`;
  login IP + email (base `:134-138`) become two `try_record` calls; the
  `Argon2Busy` path (base `:143-144`) undoes the email reservation; the
  failure path (base `:145-147`) no longer records (the reservation already
  did); success still `clear()`s at `:148`.
- `server/tests/test_auth.py`: `import threading` + 4 tests (below).

Sequential semantics are unchanged: `try_record` reproduces exactly the
prune order and the FIFO eviction of `allowed()`+`record()`. The logout cookie
flags noted in N40 are already fixed at `server/routes.py:175-181` in this
HEAD, so they are not part of this patch.

## Race analysis

Before (HEAD):

- Register IP, `routes.py:92` then `:94`: two separate lock holds. T1
  `allowed()` sees `len == max-1` → True; T2 `allowed()` also sees
  `max-1` → True; T1 `record()`; T2 `record()` → `max+1` events. With K
  concurrent requests the overshoot is up to K-1; `max` bounds nothing.
- Login email, `allowed()` at `:137`, `record()` only at `:146` after the DB
  lookup (`:139`), dummy-hash selection (`:140`) and Argon2 verify (`:142`).
  The 2-permit semaphore (`auth.py:20-21,40-41`) bounds concurrent verifies,
  not requests that already passed `allowed()`: every request admitted to
  verify can append later, so the 5/900 s bucket can hold far more than 5
  events. Busy-429 (`:143-144`) appends nothing, but permits cycle and fresh
  requests keep passing the stale check.
- The per-instance lock (`auth.py:73`) only made each individual method
  atomic; nothing composed check + append.

After:

- `try_record` holds `self._lock` across prune/check/append, and every
  mutator of `_events` takes the same lock, so for a single key at most
  `_max_attempts` admissions can exist inside a window. Extra callers get
  False without touching the deque.
- Email path now reserves before verify: a wrong password keeps the
  reservation (same count as before, one per failure), success clears
  (`routes.py:148`), `Argon2Busy` undoes. Under concurrency the bucket can no
  longer exceed the limit, and excess requests get 429 before doing Argon2
  work.
- Scope of the guarantee: per process only (instances on `app.state`,
  `app.py:176-181`); N workers/replicas still multiply the cap (Q-G5
  inherited). `retry_after` is still a separate lock acquisition after
  `try_record` returns False: a concurrent email `clear()` can make it return
  0, so `Retry-After: 0` on a 429 remains possible (`auth.py:112-114`,
  Q-A1). `undo_last` pops the newest timestamp, which under concurrency may
  belong to a sibling attempt: count-equivalent, not identity-exact. It also
  cannot restore a key evicted at the `max_keys` cap during the reservation
  insert.

## Eviction policy (Q-A1) explicitly not decided

`try_record` keeps the exact FIFO behaviour of `record()` (base
`auth.py:98-99`): at `max_keys`, evict the oldest-inserted key. No policy
change, no lockout-window change. If Q-A1 later picks fail-closed or
oldest-event eviction, `try_record` is now the single place to change it
(admission and cap handling share one lock section).

## Tests added (`server/tests/test_auth.py`)

1. `test_attempt_limiter_window_expiry` — inclusive prune at exactly
   `t0+window` (event at 0.0 gone at now=60.0), re-admission after expiry,
   still blocked while full, and `allowed()` recovers once the whole window
   has passed (now=131).
2. `test_attempt_limiter_retry_after` — unknown key → 0; countdown 60/30;
   ceil-to-1 floor at now=69; exactly at the window edge → key pruned → 0
   (pins `auth.py:112-114`, the N40 missing-test #9 case).
3. `test_attempt_limiter_try_record_is_atomic` — 16 barrier-synchronized
   threads, limit 5, fixed `now=100.0`: exactly 5 True / 11 False.
   Deterministic (one timestamp, no sleeps); before the patch this test fails
   with `AttributeError` (no `try_record`), which is the intended TDD red.
4. `test_register_rate_limit_response_has_retry_after` — route-level 429
   carries `Retry-After` in [1, 60] and no session cookie.

## Verification

- Baseline in the worktree (allowed gate):
  `nice -n19 /Users/dawe/Developer/AstroPhysics/.venv/bin/python -m pytest server/tests/test_auth.py -q`
  → `....................  [100%]`, exit 0 (`pyproject.toml:61` already sets
  `addopts = "-q"`, so the summary line is suppressed; 20 dots = 20 passed).
- Patched scratch copy:
  `... -m pytest server/tests/test_auth.py -o addopts="" -q`
  → `24 passed, 2 warnings in 1.52s` (20 existing + 4 new).
- `git apply --check patch.diff` in the worktree → OK.
- Not run (outside this node's allowed runs): ruff, mypy, other test files,
  server, e2e. The repo was not modified (`git status` shows only other
  agents' untracked `.ua` directories).

## Q flags (not decided here)

- **Q-A1** (open): eviction policy at 10 000 keys is unchanged (fail-open
  FIFO); `Retry-After: 0` race remains; whether reserve-before-verify for the
  email limiter is accepted is the same Q-A1 question N40 raised. This patch
  makes the atomicity real but decides none of the policy.
- **Q-G5** (inherited): in-memory per-process limiter; atomicity does not
  cross workers, replicas, or restarts.
- **Q-G2** (inherited): client-IP source / proxy trust unchanged.
- Untouched: Q-A2, Q-A3, Q-A4, Q-A5, Q-A6, Q-DEL.
