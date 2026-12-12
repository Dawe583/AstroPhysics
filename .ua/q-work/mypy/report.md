# mypy strict-ish on server/ - report

Work item: run mypy strict-ish on `server` and fix the type errors.
Result: **0 errors** under the strict-ish gate; source is fully `--strict` clean; plain `mypy server` stays green; 118 server tests and 159 total tests pass; ruff clean.

## Environment

- Base: worktree `.worktrees/pwa-ipad` archive (`server/` HEAD at task start; patch verified with `git apply --check` against current HEAD `cb87a36`).
- Python: `.worktrees/pwa-ipad/.venv/bin/python`, mypy 2.3.1.
- Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/q-mypy` (fresh git repo, base commit `c237332`).

## What "strict-ish" means here

- The documented project command is plain `mypy server` (`docs/api/backend-api.md`, `docs/guides/developer/setup.md`) and no mypy config has ever existed in this repo's history. Plain mypy was already green at base because the test suite is untyped.
- Strict-ish gate used: `mypy --strict --allow-untyped-defs server` - strict checks every body (incl. untyped test functions via `check_untyped_defs` and `--strict`'s flags) but does not demand annotating every test function.
- Full `mypy --strict server` was measured too; all remaining errors there are untyped test functions (see Residual).

## Before / after

| Run | Before | After |
|---|---|---|
| `mypy server` (documented command) | 0 errors | 0 errors |
| `mypy --strict --allow-untyped-defs server` (strict-ish gate) | 18 errors in 8 files | **0 errors** |
| `mypy --strict server` (non-test source only, 9 files) | 1 error | **0 errors** |
| `mypy --strict server` (full, incl. tests) | 133 errors in 11 files | 112 errors in 10 files |

Error codes before -> after under full `--strict`:
`no-untyped-def 119 -> 112`, `no-untyped-call 3 -> 0`, `no-any-return 3 -> 0`, `var-annotated 2 -> 0`, `union-attr 2 -> 0`, `type-arg 2 -> 0`, `attr-defined 2 -> 0`.

## Fix categories (all annotation-only, no behavior change)

1. **Generator dependency return type** - `server/deps.py`: `get_db(request: Request) -> Iterator[OrmSession]` (matches `db.session_scope -> Iterator[Session]`).
2. **Incomplete helper annotations** - `make_test_settings() -> Settings`, `make_test_client(settings: Settings) -> TestClient` (test_sync), `create_app_from_env(...) -> FastAPI` (test_app - it returns `create_app`, not a client), `save(...) -> Response`, `delete(...) -> Response` (test_workspace, test_account_delete).
3. **Generic type arguments** - `payload: dict[str, Any]` for JSON payload helpers (`save`, `put_as` in test_workspace).
4. **Required list annotations** - deep-nesting payload builder in test_request_guard: `payload: list[object]`, `current = payload`, `child: list[object]`.
5. **None-union guards** - `assert row is not None` after `session.get(SessionToken, ...)` (2x test_auth); no behavior change since the next line would raise AttributeError anyway.
6. **Casts at third-party Any boundaries** (justified: starlette 1.6.0 `TestClient` request methods return `Any`, and `TestClient.app` is typed `ASGIApp` callable):
   - `cast(str, response.cookies["astrolab_session"])` (3x)
   - `cast(Response, client.put(...) / client.request(...))` (2x)
   - `cast(FastAPI, client.app).state...` (2x: test_contract, test_workspace)

Files changed: `server/deps.py`, `server/tests/{test_account_delete,test_app,test_auth,test_contract,test_request_guard,test_sync,test_workspace}.py` (+50/-21).

## Residual (reported, not hacked)

Full `mypy --strict server` still reports 112 `no-untyped-def` errors, all in `server/tests/**` (test functions and fixtures with no annotations at all). Annotating the whole test suite is pure annotation churn (no type error is hidden behind it - bodies are fully checked under the strict-ish gate which is green), and tests are untyped by project convention. This is a project-wide style decision, not a minimal fix, so it was left out. The documented command `mypy server` does not report them.

## Commands and outputs

Before (base):

```
$ mypy --strict --allow-untyped-defs server
server/tests/test_account_delete.py:16: error: Returning Any from function declared to return "str"  [no-any-return]
...
server/tests/test_auth.py:333: error: Item "None" of "SessionToken | None" has no attribute "expires_at"  [union-attr]
Found 18 errors in 8 files (checked 21 source files)

$ mypy --strict server
Found 133 errors in 11 files (checked 21 source files)
```

After:

```
$ mypy --strict --allow-untyped-defs server
Success: no issues found in 21 source files

$ mypy server
Success: no issues found in 21 source files

$ mypy --strict server
Found 112 errors in 10 files (checked 21 source files)   # all no-untyped-def in server/tests/**
```

Tests and lint:

```
$ pytest server/tests -q -o addopts="" -p no:warnings
118 passed in 8.21s

$ pytest tests server/tests -q -o addopts="" -p no:warnings
159 passed in 6.97s

$ ruff check server
All checks passed!

$ ruff format --check server
21 files already formatted
```

Patch: `patch.diff` in this directory (`git apply --check` passes against worktree HEAD `cb87a36`).
