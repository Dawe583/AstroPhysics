# N48 — API test doubles and contract baseline (audit, no code applied)

Node: `papers/astrophysics-roadmap.tex:214-215` — "reusable make_client; contract helper;
fixture inventory; isolation" under "no production data; no shared mutation;
COOKIE_SECURE=false in test only; no test weakening". Depends on N01. This report is
read-only evidence + a refactor sketch (`patch.diff`, **not applied**). Open items are
flagged `Q-*`; nothing here decides them.

Method: full reads of `server/tests/test_{auth,workspace,sync,request_guard,app,db,settings}.py`,
`server/{settings,app,db,auth,routes,deps,main}.py`, `webapp/e2e/{fixtures,helpers}.ts`,
`webapp/{vitest.config,vitest.setup}.ts`, `webapp/package.json`, `webapp/playwright.config.ts`;
grep inventories for builders/`COOKIE_SECURE`/clocks/mocks; one permitted test run (below).

Verification run (single file, as authorized):
`nice -n19 /Users/dawe/Developer/AstroPhysics/.venv/bin/python -m pytest server/tests/test_auth.py -q`
→ **20 passed** (only Starlette/anyio deprecation warnings). No other suite run;
`test_app.py` deliberately not run (see Finding F1 — running it mutates the file DB).

## 1. Duplication inventory — server test-client builders

No `conftest.py` exists anywhere in the repo (glob `**/conftest.py` → 0 hits;
`server/tests/__init__.py` is empty). Every test file therefore re-implements its own
builder. Five distinct builder shapes across six client-using files:

| # | File:line | Shape | Client lifecycle |
|---|-----------|-------|------------------|
| B1 | `server/tests/test_auth.py:13-21` + fixture `:24-27` | `make_client(env)` via `Settings.from_env`, `sqlite:///:memory:`, forced `COOKIE_SECURE=false` | `with … yield` (lifespan entered) |
| B2 | `server/tests/test_workspace.py:12-20` + fixture `:23-26` | **byte-identical copy of B1** (verified programmatically: blocks equal) | `with … yield` |
| B3 | `server/tests/test_request_guard.py:9-19` | fixture builds `Settings.from_env({...})` inline, hardcoded `REGISTRATION_ENABLED=true`; **second** inline builder at `:98-106` inside `test_preflight_allows_delete` | `with … yield` |
| B4 | `server/tests/test_sync.py:10-27` | `make_test_settings()` constructs `Settings(...)` **directly** (bypasses `from_env` parsing; `host=127.0.0.1, port=8001, cookie_secure=False, registration_enabled=True`) + `make_test_client(settings)` passthrough | fixture `:30-34` returns bare `TestClient` — **no `with`, no close** |
| B5 | `server/tests/test_app.py:40-41` | `create_app_from_env(env)` = `create_app(Settings.from_env(env))`, no defaults injected | per-test bare `TestClient(...)` at `:8,15,21,29` — no `with`, no fixture |

Plus non-client doubles: `test_db.py:14,21` builds `Settings(database_url=f"sqlite:///{tmp_path/…}")`
directly (dataclass defaults fill the rest); `test_settings.py` uses `Settings.from_env`
directly (`:7,13,35,55,60,67`) — appropriate, it *is* the unit under test.

Secondary duplication (same contract, different double style):

- Authenticated-client helper exists twice in incompatible styles:
  `test_workspace.py:29-33 register_and_get_client()` relies on the TestClient cookie jar,
  while `test_sync.py:37-56 registered_user` fixture does register **+ login** and returns
  `(client, cookie_header)`, forcing every sync test to pass `headers={"Cookie": cookie}`
  manually (e.g. `test_sync.py:69,81,99`). Same server contract, two doubles.
- Rate-limiter replacement idiom repeated 3×: `test_auth.py:185` (`AttemptLimiter(2,60)`),
  `test_auth.py:201` and `test_request_guard.py:84` (`AttemptLimiter(1,60)`) — each mutates
  `client.app.state.*_limiter` after fixture creation.
- DB-row expiry manipulation repeated 2×: `test_auth.py:127,285`.
- E2E: the `mockApi` state machine lives only in `webapp/e2e/08-account-flow.spec.ts:16-47`;
  `01-routes.spec.ts:9` separately fulfills `**/api/auth/me` inline. Same `/api/**` contract
  mocked independently per spec.

## 2. Fixture isolation

Good news first: all server `client` fixtures are default **function-scoped** (no `scope=`
anywhere), so each test gets a fresh `create_app` → fresh engine → fresh in-memory DB —
*except* F1. `make_engine` (`server/db.py:28-32`) gives `:memory:` SQLite a `StaticPool`
with `check_same_thread=False`, so all connections in one app share one in-memory DB and
nothing leaks between tests. `create_app` also builds fresh per-app limiters
(`server/app.py:176-181`), so limiter state does not leak between tests either.

### F1 (load-bearing) — `test_app.py` runs against the shared file DB, not `:memory:`

`create_app_from_env({})` (`test_app.py:40-41`) → `Settings.from_env({})` → default
`database_url="sqlite:///./astrolab.sqlite3"` (`server/settings.py:26`; also
`cookie_secure=True` default `:27`). The tests at `test_app.py:8,15,21,29` therefore open
the **cwd-relative production-shaped file DB** and `create_app` calls
`init_db` → `Base.metadata.create_all` (`server/app.py:182`, `server/db.py:44-45`) plus WAL
pragmas (`db.py:20-21`) on it. A worktree-root `astrolab.sqlite3` (45,056 bytes) already
exists, consistent with prior runs. This directly contradicts the roadmap acceptance
"no production data; no shared mutation" (`roadmap.tex:215`) if the suite is ever run in a
checkout holding a real DB, and makes `test_app` order/cwd-dependent (running from another
cwd silently creates a different file). The tests only assert `/health` + CORS headers, so
no test *needs* the file. → `Q-APP-DB` below.

### F2 — shared module-level mutable state across server tests

- `server/auth.py:21 _argon2_semaphore = BoundedSemaphore(2)` is process-global.
  `test_auth.py:240-249` and `:257-266` acquire both permits **before** the `try:` block;
  if the second `assert acquire(...)` ever fails, the first permit is never released and
  every later auth test in the process fails with `Argon2Busy` — a poisoned-suite failure
  mode, not a test failure. Releases are in `finally` (`:247-249, 264-266`), which is correct
  once inside the `try`.
- `auth._hasher` (`auth.py:18`) and `@lru_cache dummy hash` (`auth.py:50-56`) are shared but
  effectively read-only after first use; `test_auth.py:214-218` even asserts cache identity.
  Benign.
- Engines are never `dispose()`d by any fixture (TestClient `__exit__` closes the portal,
  not the SQLAlchemy engine). With function-scoped `:memory:` + `StaticPool` this is a
  per-test leak until GC; harmless at current scale, worth noting for the conftest sketch.

### F3 — inconsistent client lifecycle contract

`test_auth/test_workspace/test_request_guard` enter the client (`with … yield` → lifespan
runs, client closed); `test_sync` and `test_app` return bare clients (lifespan never runs,
never closed). Today `create_app` does all setup eagerly (`app.py:173-192`), so both work;
if a startup hook is ever added, B4/B5 tests would silently skip it. A shared conftest
should pick one contract (context-managed) — see sketch risk R2.

`test_db.py:13-21` is the good counter-pattern: `tmp_path`-based file DBs, one per test,
covering pragmas/FK enforcement that `:memory:`+`StaticPool` cannot express the same way.

## 3. COOKIE_SECURE test-only safety

Production chain (no inheritance path found):

- Default is secure: dataclass field `cookie_secure: bool = True` (`settings.py:27`) and
  env parsing `source.get("COOKIE_SECURE", "true").lower() != "false"` (`settings.py:67`) —
  anything except literal `false` (case-insensitive) yields `True`.
- The only production entrypoints are `server/main.py:9` (`Settings.from_env()` → real
  `os.environ`, no `.env`/dotenv loader anywhere in `server/`) feeding uvicorn's
  `factory=True` `create_app` (`main.py:11`), and `create_app(settings=None)` →
  `Settings.from_env()` (`app.py:164-165`). `vercel.json` is static-only (webapp build +
  SPA rewrite); there is no serverless server entrypoint inheriting test settings.
- `cookie_secure=False` occurs **only** in tests: `test_auth.py:18`, `test_workspace.py:17`,
  `test_request_guard.py:15,103`, `test_sync.py:19` (direct-construction form). Docs state
  production `true`: `docs/deployment/vercel.md:42`, `docs/api/server.md:23`,
  `docs/api/backend-api.md:31`.
- Usage: `routes.py:65 secure=settings.cookie_secure` in `_set_session_cookie`;
  `test_auth.py:137-147` asserts `Secure` absent under test settings — i.e. the current
  tests **cover only the insecure branch**. No test asserts `Secure` present when
  `COOKIE_SECURE=true` (the builder force-overrides it, see below), so a regression flipping
  the production default would not fail the suite. That is a coverage gap, not a leak.

Ordering nuance in B1/B2 (and the sketch): the env dict is
`{"DATABASE_URL": "sqlite:///:memory:", **(env or {}), "COOKIE_SECURE": "false"}`
(`test_auth.py:15-19`) — `COOKIE_SECURE` is spread **after** caller env, so no caller can
re-enable it through `make_client` (protective), but `DATABASE_URL` **can** be overridden by
caller env. Keeping that asymmetry explicit in one shared builder is the point of the
refactor. Note `Settings` is a public frozen dataclass — nothing structurally prevents
future prod code from constructing `Settings(cookie_secure=False)`; the guard is convention
+ env default, which is exactly why the forced-after-spread ordering should live in one
audited place.

## 4. Time and randomness — where freezing is (not) needed

Server (`server/auth.py`):

- `AttemptLimiter` (`auth.py:65-114`) uses `time.monotonic()` (`:89,94,109`) but every method
  accepts an optional `now` parameter — **no test passes it**. HTTP tests instead replace
  the app-state limiter with tiny limits (`AttemptLimiter(2,60)` / `(1,60)`,
  `test_auth.py:185,201`, `test_request_guard.py:84`) against production constants
  IP 30/60 s and email 5/900 s (`auth.py:59-62`, wired at `app.py:176-181`) and assert only
  the 429 status (`test_auth.py:196,211`), never `Retry-After` (nondeterministic under a
  real clock) and never window expiry/pruning. Current tests are fast (<1 s of argon2), so
  the real clock is not flaky *today*; but "window expires → allowed again" and
  `retry_after()` arithmetic are untestable through HTTP without either (a) direct unit
  tests injecting synthetic `now` values — possible with zero new deps, since the seam
  already exists — or (b) a production clock-injection change. Monkeypatching
  `auth.time.monotonic` is a trap: `auth.py:11` imports the stdlib `time` module object, so
  patching it patches every consumer process-wide. → `Q-CLOCK`.
- Session expiry is tested by rewriting the DB row to `now − 1 min`
  (`test_auth.py:127,285`) rather than freezing `dt.datetime.now(dt.UTC)` call sites
  (`routes.py:115,149`, `deps.py:32`): deterministic with a 1-minute margin, no freeze lib
  needed (and none declared — `pyproject.toml:52` server extras are pytest/sqlalchemy/
  argon2/psycopg only).
- Randomness is handled correctly by read-back, not seeding: `secrets.token_urlsafe(32)`
  (`auth.py:119`) and `uuid4` PKs (`server/models.py:29`) are never stubbed; tests read the
  cookie and compare `hash_token` against the stored row (`test_auth.py:122-124,162-168`).
  `uuid.uuid4()` orphan in `test_db.py:27` is likewise fine. No seeding needed anywhere.

Webapp (vitest):

- `srs.ts` functions already accept `now = Date.now()` (`srs.ts:30,36,41,137,143,158`), but
  `srs.test.ts` never injects it — it asserts `updatedAt > 0` (`srs.test.ts:25-27`). The seam
  exists; the deterministic-time tests just aren't written.
- `utils.test.ts:21,25` uses live `Date.now() ± 86_400_000` — passes except in a midnight/
  DST-edge instant. `vi.useFakeTimers`/`setSystemTime` are used **nowhere** in the 12 files.
- Playwright e2e uses one real-clock dependency: a 200 ms delayed prompt
  (`07-final-integration.spec.ts:27`) and per-test `page.clock` is never used; all other
  time-like data is literal (`created_at: "2026-01-01T00:00:00"`, `08-account-flow.spec.ts:36`).

## 5. E2E fixture pattern (`webapp/e2e/fixtures.ts`)

Canonical and consistently adopted: all 17 spec files import `{ test, expect }` from
`"./fixtures"` (line 1 of each); the only `@playwright/test` references elsewhere are
type-only `import("@playwright/test").Page` annotations (`06-math-layout-install.spec.ts:7,13,17,255`,
`08-account-flow.spec.ts:16,50,55,62`), not a second test instance.

`fixtures.ts` extends base test with two overrides:

- `isolatedBrowser` (`:11-18`): launches a **new browser per test** (`playwright[browserName].launch`),
  closing it in teardown. Maximum isolation (no shared browser/process state) at maximum
  launch cost — this is the pattern that makes per-test single-process runs the norm on
  this machine.
- `context` (`:19-80`): rebuilds the context from ~25 individually forwarded options plus a
  `contextOptions` spread (`:51`). Drift risk: any future Playwright context option not in
  the forwarding list is silently dropped. A spec needing e.g. `bypassCSP` variants works
  only because it's enumerated.

Around it: `helpers.ts` holds shared constants/helpers (`ROUTES_13`, `collectConsoleErrors`,
`setTheme`, `rectsOverlap`, `noHorizontalScroll`, `:3-42`) but **no auth/session fixture** —
API mocking is per-spec (see §1). `playwright.config.ts`: single chromium project (`:22`),
`fullyParallel: true` (`:7`), no `workers` cap, `reuseExistingServer: true` against a shared
vite on :5173 (`:15-19`). With per-test browser launches, full parallelism is the main
resource-contention knob. → `Q-E2E-WORKERS`.

## 6. Webapp vitest setup (12 files)

Config (`webapp/vitest.config.ts`): `environment: 'jsdom'` (`:13`), `globals: true` (`:14`),
`setupFiles: ['./vitest.setup.ts']` (`:15`), include `src/**/*.test|spec.{ts,tsx}` (`:16`),
exclude `e2e` (`:17`), `pool: 'forks'` with **`singleFork: true`** (`:18-22`) — all files run
sequentially in one forked process, so module/global state can leak *between files* unless
each file resets modules itself. Deps present: `vitest ^5.1.2`, `jsdom ^31.0.1`,
`@testing-library/react ^16.3.3` (`package.json:42-53`); script `test: vitest run` (`:10`).

`vitest.setup.ts` installs: jest-dom matchers (`:1`), `configure testIdAttribute` (`:5`),
React `cleanup()` after each test (`:7-9`), `matchMedia` stub always `matches:false`
(`:12-24`), `IntersectionObserver`/`ResizeObserver` no-op stubs (`:27-38`), and a hand-rolled
in-memory `localStorage` (`:41-50`) that is **never cleared globally** — `srs.test.ts` clears
it in its own `beforeEach`, other files are on their own. No global
`restoreAllMocks`/`unstubAll*` either; each file that stubs globals cleans up ad hoc:
`client.test.ts:4-6` (`vi.unstubAllGlobals`), `push.test.ts:23-27`
(`unstubAllEnvs + restoreAllMocks + resetModules`), `pwaUpdate.test.ts:56` (`restoreAllMocks`),
`syncStore.test.ts:65` (`vi.clearAllMocks`).

The 12 files and their doubles: `sync/client.test.ts` (stubGlobal fetch ×3 patterns),
`sync/syncStore.test.ts` (two `vi.hoisted`+`vi.mock` module doubles, 302 lines — the heavy
one), `__tests__/pwaUpdate.test.ts` (sonner mock + per-test `resetModules` reimport),
`push/push.test.ts` (`stubEnv` + `resetModules` + navigator stubs), and eight mostly pure
files (`utils`, `compact`, `gwCatalog`, `ladder`, `quizbank`, `srs`, `markdown`,
`lightcurve`) with no module doubles. The reset/stub boilerplate is duplicated per-file
rather than shared from setup — acceptable today, brittle under `singleFork`. → `Q-VITEST-ISO`.

## 7. Refactor sketch — shared `server/tests/conftest.py`

Full illustrative diff in `patch.diff` (not applied). Shape:

```python
# server/tests/conftest.py
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from server.app import create_app
from server.settings import Settings


def make_client(env: dict[str, str] | None = None) -> TestClient:
    settings = Settings.from_env(
        {
            "DATABASE_URL": "sqlite:///:memory:",
            **(env or {}),
            "COOKIE_SECURE": "false",
        }
    )
    return TestClient(create_app(settings))


@pytest.fixture()
def client():
    with make_client({"REGISTRATION_ENABLED": "true"}) as c:
        yield c
```

Migration: delete B1/B2 builders + fixtures (`test_auth.py`, `test_workspace.py`), the B3
inline fixture and second inline builder (`test_request_guard.py`), collapse B4
(`test_sync.py` keeps its `registered_user` fixture but consumes the shared `client`), and
give B5 an explicit in-memory default (`test_app.py`:
`Settings.from_env({"DATABASE_URL": "sqlite:///:memory:", **env})` — deliberately **not**
the shared `make_client`, preserving `test_app`'s current `COOKIE_SECURE=true` default
branch). Call sites that used `make_client(...)` directly (`test_auth.py:37,138`,
`test_workspace.py:25`) import `make_client` from `server.tests.conftest`.

Risks / notes:

- **R1 import path**: test modules import conftest as a module only if root is on
  `sys.path` (`pyproject.toml:59 pythonpath=["src","."]`, and `server/tests/__init__.py`
  exists, so `server.tests.conftest` resolves when run from repo root — the documented
  invocation). Fixture injection by name needs no import at all; only direct
  `make_client()` call sites do. Alternative: expose `make_client` as a fixture factory to
  avoid the import — flagged, not decided (`Q-CONFTEST-IMPORT`).
- **R2 lifecycle change for B4/B5**: shared `client` is context-managed; `test_sync`'s
  fixture currently is not. `create_app` is eager today, so behavior should be identical,
  but this is the one behavioral change in the patch and must be proven by rerunning
  `test_sync.py` + `test_app.py` *in order* after the move (plus an isolation check: two
  clients, user registered on A is absent on B).
- **R3 `test_sync` settings regression risk**: B4's direct `Settings(...)` bypasses
  `from_env` string parsing (`COOKIE_SECURE`, `REGISTRATION_ENABLED`, port int cast).
  Moving to `make_client` *gains* parsing coverage but loses the custom
  `service_name/version/port=8001` values — no sync test asserts them (grep: no hits), so
  loss is inert. Still a deliberate change → `Q-SYNC-SETTINGS`.
- **R4 F1 fix is behavior**, not just dedup: `test_app` stops touching `astrolab.sqlite3`.
  If the file-DB default construction was intended as a smoke test of defaults, the correct
  replacement is a `tmp_path` `DATABASE_URL`, not the repo file → `Q-APP-DB`.
- **R5 expose the secure branch**: add one test constructing settings with
  `COOKIE_SECURE=true` explicitly (not via `make_client`, which forces false) asserting
  `Secure` in `Set-Cookie`. Closes the §3 coverage gap; production default already
  covered for value (`test_settings.py` env tests) but not end-to-end at the cookie.
- **R6 semaphore guard** (optional, not in patch): wrap the two acquire-pairs
  (`test_auth.py:240-249,257-266`) so permits are released even if the second acquire
  fails; or an autouse fixture asserting permit count is restored after each test
  (reading `_value` is CPython-specific — prefer try/finally restructure).
- **R7 limiter time tests** (optional, not in patch): add direct `AttemptLimiter` unit
  tests injecting synthetic `now` (allowed/record/retry_after/prune at `auth.py:87-114`)
  instead of new infrastructure; HTTP-level expiry stays replaced-limiter style. No
  freezegun dependency needed either way.
- **R8 e2e/vitest**: no change proposed in `patch.diff`. Sketch only: lift `mockApi` from
  `08-account-flow.spec.ts` into a `page` fixture in `fixtures.ts` (risk: route-registration
  order semantics — later `page.route` wins for same URL, so specs that re-route must keep
  working); add global `vi.restoreAllMocks/unstubAll*` + `localStorage.clear()` to
  `vitest.setup.ts` afterEach (risk: `singleFork` files that assume stub persistence across
  tests within a file — verify per file; `pwaUpdate`/`push` already reset per test).

Suggested acceptance evidence for whoever applies it: `pytest server/tests` (user's
invocation, one file at a time under CPU discipline), a new isolation test (register on
client A, `GET /api/auth/me` on client B → 401), the R5 secure-cookie test, and
`git status` showing no `astrolab.sqlite3` mtime change from `test_app.py`.

## 8. Open questions (flagged, not decided)

- `Q-APP-DB`: Is `test_app.py`'s file-DB touch intentional default-settings smoke, or an
  oversight? (Determines the R4 replacement; roadmap acceptance currently violated.)
- `Q-CONFTEST-IMPORT`: import `make_client` from `server.tests.conftest`, or expose it as
  a fixture factory to avoid conftest-as-module imports?
- `Q-SYNC-SETTINGS`: May `test_sync.py` drop its direct `Settings(...)` builder (port 8001,
  `test-server` name) in favor of the shared `from_env` builder?
- `Q-CLOCK`: Cover limiter window-expiry/retry_after via direct `now=`-injected unit tests
  (no prod change), or is clock injection into `AttemptLimiter`/`create_app` wanted so the
  HTTP layer can be time-driven deterministically?
- `Q-E2E-WORKERS`: Cap Playwright `workers` / disable `fullyParallel` given per-test
  browser launches in `fixtures.ts`? (Resource policy on this machine.)
- `Q-VITEST-ISO`: Keep `singleFork: true` and add global stub/localStorage cleanup in
  `vitest.setup.ts`, or move to per-file forks (slower, stronger isolation)?

## 9. Evidence index

- Verbatim-duplicate proof: programmatic block equality of
  `test_auth.py:13-27` vs `test_workspace.py:12-26` → `True`.
- Run: `test_auth.py` 20 passed (command/output in header).
- Greps: builders/`COOKIE_SECURE` in `server/tests` (53 hits, §1/§3);
  `cookie_secure=False` repo-wide → tests only (§3); clock/secrets sites (§4);
  e2e fixture imports 17/17 specs (§5); vitest doubles per file (§6).
- Not run: full server suite, vitest, e2e, `test_app.py` (F1 mutation) — per node budget.
