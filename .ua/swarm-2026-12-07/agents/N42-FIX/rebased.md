# N42-FIX rebase/verification

Status: **ALREADY LANDED at HEAD (48d6049)**. Rebased patch is empty; no `patch.rebased.diff` produced.

Worktree: `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad` (branch `pwa-ipad`).
Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/fix-N42`.

## Intended corrections (from patch.diff)

1. `docs/api/backend-api.md`: register 403 both bodies, register 409 JSON body + 429 row;
   login 401 body + 429 body, cookie `Path=/`; workspace intro (cookie required,
   slot validated after auth, empty/slash slot = router 404); PUT both 409 variants,
   both 413 limits, three 422 shapes, 500; latest 200 example de-duplicated +
   404/422 bodies; history `limit` clamp wording + non-int 422 example; new DELETE
   section; error-format section rewritten (three shapes, `Retry-After`, no 400) and
   status table corrected (400 removed, 405/429 added, others annotated).
2. New `server/tests/test_contract.py` (161 lines, 6 tests): routing/auth status codes,
   register/login codes, malformed JSON = 422 not 400, 429 + `Retry-After`,
   workspace 409/413/422 shapes, history clamp + idempotent DELETE.

## Comparison with HEAD

`git log --oneline -- docs/api/backend-api.md server/tests/test_contract.py`:

```
3150b9d refactor(tests): shared server conftest with canonical client builder
1ac0627 docs(api): correct backend API reference to measured wire behavior
51c29b6 docs+copy+e2e+viz: F20 docs truth (30 items, recount 159 e2e/80 server), F21 mechanical Czech diacritics, F22 isolated-browser e2e fixture + import migration, F23 L 98-59 S2 TESS science panel (offline exporter + artifact)
77f18b1 docs: correct PWA cache strategy, Vercel config and URL, icon library, CORS env name, mypy availability
0aa3707 chore: final state commit
```

`1ac0627` landed the patch (`docs/api/backend-api.md 128 +`, `server/tests/test_contract.py 161 +`),
`3150b9d` then refactored the test to use `server.tests.conftest.make_client`.

Method: extracted HEAD to scratch, restored `docs/api/backend-api.md` from its pre-patch
base `51c29b6` (verified old context: line 56 `**Response (403 Forbidden):** Registration is disabled.`),
removed `server/tests/test_contract.py`, applied `patch.diff`, then diffed against HEAD.

Commands + real output (scratch):

```
$ git apply --check .../N42-FIX/patch.diff
PATCH CHECK OK on base 51c29b6 content
$ git apply .../N42-FIX/patch.diff
PATCH APPLIED
$ diff -u docs/api/backend-api.md <HEAD version>
DOCS IDENTICAL TO HEAD
$ diff -u server/tests/test_contract.py <HEAD version>
@@ -1,21 +1,9 @@
 from fastapi.testclient import TestClient

 from server import auth
-from server.app import create_app
-from server.settings import Settings
+from server.tests.conftest import make_client


-def make_client(env: dict[str, str] | None = None) -> TestClient:
-    settings = Settings.from_env(
-        {
-            "DATABASE_URL": "sqlite:///:memory:",
-            **(env or {}),
-            "COOKIE_SECURE": "false",
-        }
-    )
-    return TestClient(create_app(settings))
-
-
 def register(client: TestClient, email: str = "contract@example.com") -> None:
```

The only delta is the 3150b9d refactor (helper moved to conftest); test bodies are identical.
No hunk needed manual adaptation: the intent is fully present at HEAD.

## Verification at HEAD content (scratch)

```
$ nice -n19 <venv>/bin/python -m pytest server/tests/test_contract.py -q
......                                                                   [100%]
```

6 passed (only Starlette/httpx deprecation warnings).

Docs consistency (manual, no doc build gate):
- 58 fence markers (`grep -c '^```'`) = even, blocks balanced.
- Claims re-checked against `server/app.py` / `server/workspace.py`:
  `_MAX_BODY_BYTES = 1024 * 1024` + `"Request body too large"` (app.py:26,109,120),
  `_MAX_PAYLOAD_BYTES = 512 * 1024` + `"Payload too large"` (workspace.py:23,127),
  `_DEFAULT_HISTORY_LIMIT = 20` / `_MAX_HISTORY_LIMIT = 100` + clamp
  `.limit(min(max(limit, 1), _MAX_HISTORY_LIMIT))` (workspace.py:24-25,213),
  both 409 variants (workspace.py:133 `"Slot does not exist"`/`current_version: None`,
  :154,178 `"Version conflict"`), DELETE 204 (workspace.py:228). All match the doc text.

## Changes vs old patch

None in content. The old patch is fully superseded by HEAD; a rebased diff against HEAD
would be empty, so per the node contract no `patch.rebased.diff` is written.

## Q flags

- No new Q. Open N42 Q-API-* (422 unification, 409 shape, PUT schema, pagination,
  slot validation, OpenAPI serving, extra fields, 413 message) remain user decisions and
  are untouched by this node.
- Follow-ups noted in the original report still open: sibling tables
  `docs/api/index.md:65-75`, `docs/api/server.md`, stale 400 in
  `docs/api/examples/server.md:213`.
