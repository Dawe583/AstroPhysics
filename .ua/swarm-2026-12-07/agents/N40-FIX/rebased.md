# N40-FIX rebase/verification

Status: **ALREADY-APPLIED at HEAD — no rebased patch needed** (`patch.rebased.diff` not written; the rebased diff is empty).

- Worktree: `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `48d6049c1f8d457e83bb46047bdf8ff49759109d`
  ("Merge pull request #23 from Dawe583/feature/system-uncertainty-detail").
- Scratch (fresh, exported from HEAD): `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/fix-N40`,
  `git init` + base commit `284bc95`.
- Inputs: N40 report F4, N39 report F2, `N40-FIX/report.md`, `N40-FIX/patch.diff`.

## Intended behavior

Atomic limiter check+record: one `try_record(key)` method that prunes, checks the
limit and appends inside a single lock hold (so concurrent requests cannot all pass
`allowed()` before any `record()`), plus `undo_last` for rollback. Routes switch to it:
register IP, login IP, login email (reserve before Argon2 verify; failure path no
longer records because the reservation already did; success `clear()`s; `Argon2Busy`
undoes). Tests pin window expiry, `retry_after` edges, thread-atomicity, and the
route-level 429 `Retry-After`.

## Check for already-applied parts at HEAD

All three files from the old patch are already at HEAD, with upstream refinements:

- `server/auth.py:122-138` — `try_record` and `undo_last` exist. HEAD's `try_record`
  is a refined version: it goes through `_bucket` (`auth.py:97-109`), which at the key
  cap first `_prune_all`s expired keys and only then evicts oldest-inserted, counting
  `self._evictions`. The old patch inlined `_prune` + unconditional eviction. HEAD also
  has the `evictions` property (`auth.py:76-79`) and `_prune_all` (`:93-95`).
- `server/routes.py` — exactly the old patch's final state: register
  `try_record` (`:92`), login IP `try_record` (`:133`), login email `try_record`
  (`:135`), `undo_last` on `Argon2Busy` (`:142`), no `record` on the failure path
  (`:144-145`), `clear` on success (`:146`). Reverse-apply of the old patch applies
  cleanly to this file.
- `server/tests/test_auth.py` — `import threading` (`:2`) and all 4 old-patch tests
  (`test_attempt_limiter_window_expiry` `:344`, `test_attempt_limiter_retry_after`
  `:356`, `test_attempt_limiter_try_record_is_atomic` `:366`,
  `test_register_rate_limit_response_has_retry_after` `:425`) plus 2 more eviction
  tests (`:386`, `:397`, `:410`).

## Applying the old patch in scratch

```
$ git -C "$SCRATCH" apply --check .../patch.diff
error: patch failed: server/auth.py:101
error: server/auth.py: patch does not apply
error: patch failed: server/routes.py:89
error: server/routes.py: patch does not apply
error: patch failed: server/tests/test_auth.py:1
error: server/tests/test_auth.py: patch does not apply
apply-check exit: 1
```

Reverse check confirms "already applied, but evolved":

```
$ git -C "$SCRATCH" apply -R --check .../patch.diff
error: patch failed: server/tests/test_auth.py:292
error: server/tests/test_auth.py: patch does not apply
error: patch failed: server/auth.py:101
error: server/auth.py: patch does not apply
reverse-apply-check exit: 1
```

(`server/routes.py` is not listed in the reverse errors → it is byte-equivalent to the
patched version. `auth.py`/`test_auth.py` differ because HEAD has the refined
implementation and additional tests.)

No hunk needed manual adaptation: there is nothing left to add. Applying the old patch
would only regress HEAD (replace `_bucket`-based eviction with unconditional FIFO and
drop tests), so it was not forced.

## Verification at HEAD (scratch copy)

```
$ nice -n19 <worktree-venv>/bin/python -m pytest server/tests/test_auth.py -q -o addopts=""
29 passed, 2 warnings in 1.49s
```

(the 2 warnings are Starlette/anyio deprecation warnings from site-packages; 29 = the
20 pre-patch tests + 4 old-patch tests + 5 further eviction/limiter tests added upstream.)

```
$ nice -n19 <worktree-venv>/bin/python -m ruff check server
All checks passed!
ruff exit: 0
```

Scratch tree left clean (`git status --porcelain` empty) because no change was applied.

## Q flags (not decided here)

- Q-A1 (open, inherited): eviction policy / `Retry-After: 0` race / reserve-before-verify
  acceptance. HEAD already implements prune-expired-first then evict-oldest with an
  `evictions` counter, but the policy remains a product decision.
- Q-G5 (inherited): per-process in-memory limiter; atomicity does not cross workers,
  replicas, or restarts.
- Q-G2 (inherited): client-IP source / proxy trust unchanged.
