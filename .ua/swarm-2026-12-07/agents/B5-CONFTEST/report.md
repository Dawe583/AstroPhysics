# B5-CONFTEST — shared server test client (applied, verified, reverted)

Node: implementation of the N48 §7 sketch / `Q-CONFTEST-IMPORT`. Scope is pure
structural dedup of test-client builders: no test function, assertion, payload
or expected status was changed, added or removed.

Delegated decision: unify into `server/tests/conftest.py`; direct call sites use
`from server.tests.conftest import make_client` (not a fixture factory), per the
task instruction. Files whose builder encodes different semantics keep a local
variant (documented below).

## 1. Patch summary (`patch.diff`, 5 files, 6 hunks)

| File | Before | After | Change |
|------|--------|-------|--------|
| `server/tests/conftest.py` | — | 24 lines (new) | Canonical `make_client(env)` + function-scoped `client` fixture |
| `server/tests/test_auth.py` | 391 | 372 | Deleted local `make_client` + `client` fixture and now-unused `TestClient`/`create_app`/`Settings` imports; imports `make_client` from conftest |
| `server/tests/test_workspace.py` | 270 | 250 | Deleted byte-identical `make_client` + `client` fixture and unused `pytest`/`create_app`/`Settings` imports; `TestClient` kept for annotations; fixture injected by name |
| `server/tests/test_contract.py` | 161 | 149 | Deleted a third byte-identical `make_client` copy and unused `create_app`/`Settings` imports; imports `make_client` from conftest |
| `server/tests/test_request_guard.py` | 115 | 91 | Deleted local fixture (semantically identical env); second inline builder replaced by `make_client({"CORS_ORIGINS": ...})`; unused `pytest`/`TestClient`/`create_app`/`Settings` imports removed |
| `server/tests/test_sync.py` | 249 | 249 | **Kept** local direct-`Settings` builder + bare-client fixture (see §2) |
| `server/tests/test_app.py` | 67 | 67 | **Kept** local `create_app_from_env` env-merge helper (see §2) |

Line counts for `test_auth.py` are from the current on-disk file (includes the
uncommitted limiter tests added by another session in this worktree).

## 2. Semantics table

| File | Builder before | Settings actually constructed | Lifecycle | Decision | Why |
|------|----------------|-------------------------------|-----------|----------|-----|
| `test_auth.py` | B1 `make_client` + fixture | `from_env({DATABASE_URL: :memory:, **env, COOKIE_SECURE: false})` | context-managed | Migrate | Canonical shape; fixture and direct call sites (`test_registration_disabled_by_default`, `test_session_cookie_attributes`) keep identical env and ordering |
| `test_workspace.py` | B2 `make_client` + fixture | Byte-identical to B1 (programmatic block equality `True`) | context-managed | Migrate | Exact duplicate; only the fixture is used, so no conftest import is needed |
| `test_contract.py` | Third `make_client` copy | Byte-identical to B1 (equality `True`) | context-managed | Migrate | Exact duplicate at direct call sites |
| `test_request_guard.py` | Inline fixture; second inline builder in `test_preflight_allows_delete` | Fixture: `{DATABASE_URL: :memory:, REGISTRATION_ENABLED: true, COOKIE_SECURE: false}`. Second: `{DATABASE_URL: :memory:, CORS_ORIGINS: https://app.example, COOKIE_SECURE: false}` | context-managed | Migrate | Fixture env equals the shared fixture env; second builder equals `make_client({"CORS_ORIGINS": ...})` (registration not needed for preflight, and is absent in both) |
| `test_sync.py` | `make_test_settings()` direct `Settings(...)` + passthrough `make_test_client` | `host=127.0.0.1, port=8001, service_name="test-server", version="0.1.0-test", cors_origins=(), database_url=:memory:, cookie_secure=False, session_hours=24, registration_enabled=True` | bare `TestClient`, never entered/closed | **Keep** | `from_env` would yield `port=8000`, `service_name="astrophysics-server"`, `version="0.1.0"` and exercise string parsing instead of direct construction. No sync test asserts those values, but unifying changes the settings contract and the fixture lifecycle. `Q-SYNC-SETTINGS` stays open |
| `test_app.py` | `create_app_from_env(env)` | `from_env({DATABASE_URL: :memory:, COOKIE_SECURE: false, **env})` — caller env wins | bare `TestClient` | **Keep** | Merge order is the opposite of `make_client`, which forces `COOKIE_SECURE` after caller env. Current callers (`{}`, `CORS_ORIGINS`) do not exercise the difference, but replacing it would silently change the helper's override contract. `Q-APP-DB` no longer applies: the current helper already uses `:memory:` |

Non-touched files: `test_db.py` builds `Settings(database_url=...)` directly for
`tmp_path` pragma/FK tests (intentional), `test_settings.py` tests `from_env`
itself (intentional).

## 3. Shared conftest contract

```python
def make_client(env: dict[str, str] | None = None) -> TestClient:
    settings = Settings.from_env(
        {"DATABASE_URL": "sqlite:///:memory:", **(env or {}), "COOKIE_SECURE": "false"}
    )
    return TestClient(create_app(settings))


@pytest.fixture()
def client():
    with make_client({"REGISTRATION_ENABLED": "true"}) as c:
        yield c
```

- `COOKIE_SECURE` is spread **after** caller env: test-only override that no caller
  can undo; production default remains `true` (`server/settings.py:27,67`).
- Import path: `server/__init__.py` and `server/tests/__init__.py` exist, so pytest
  loads the file as `server.tests.conftest`; `from server.tests.conftest import
  make_client` resolves the same module (no double import).
- `test_sync.py` defines a module-level `client` fixture that shadows the conftest
  one in that module only (pytest resolution order) — intentional, unchanged.

## 4. Verification

Command (one full run, patch applied to the dirty worktree):

```
nice -n19 /Users/dawe/Developer/AstroPhysics/.venv/bin/python -m pytest server/tests -q -p no:warnings
```

Result: `exit=0`, 94 tests executed, all dots. Double `-q` (pyproject `addopts=-q`
plus CLI `-q`) suppresses the final "N passed" line, so the count is confirmed by
collection:

```
test_app 5, test_auth 27, test_contract 6, test_db 2,
test_request_guard 7, test_settings 19, test_sync 8, test_workspace 20  = 94
```

After the run the six files were restored byte-identically (`shasum -c` → `OK` for
all six) and the new `server/tests/conftest.py` was removed; this node leaves no
test file modified.

## 5. Limits / open items

- No ruff/mypy run (not authorized for this node); imports were kept
  isort-compatible by hand.
- No new tests: N48's R5 (secure-cookie branch), R6 (semaphore guard) and R7
  (limiter time units) remain open.
- The worktree is shared with concurrent sessions (`server/auth.py`,
  `test_auth.py` tail, `webapp/src/store/useDashboard.ts` were dirty while this ran);
  the patch was generated from the files as they were on disk and applies cleanly
  to them.
- Resolved here: `Q-CONFTEST-IMPORT` (module import). Still open:
  `Q-SYNC-SETTINGS`, `Q-APP-DB` (superseded by current `test_app.py`), `Q-CLOCK`.
