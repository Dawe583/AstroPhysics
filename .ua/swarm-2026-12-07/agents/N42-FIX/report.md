# N42-FIX — backend API contract corrections (docs + contract test)

Node: implementation. Worktree: `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad` (HEAD `6b32c68`, clean).
Input: `.ua/swarm-2026-12-07/agents/N42/report.md`. Scope: documentation only; no server behavior changed.

Patch target: the real path is `docs/api/backend-api.md` (N42 §6), not `docs/deployment/` or `docs/guides/`.
Deliverables (this node is read-only for the repo):

- `.ua/swarm-2026-12-07/agents/N42-FIX/patch.diff` — doc corrections for `docs/api/backend-api.md` plus a new `server/tests/test_contract.py`.
- This report.

Not touched (already fixed by the coordinator, or out of this node's scope): OpenAPI PUT 201 (`server/workspace.py:108` already has `responses={201: {"model": SnapshotSaveResponse}}` in this worktree) and client 422-list rendering. Still-wrong sibling tables `docs/api/index.md:65-75`, `docs/api/server.md`, and the stale `400` in `docs/api/examples/server.md:213` are flagged as follow-ups, not patched here.

## Verification (this session, no server)

- `git apply --check .ua/.../N42-FIX/patch.diff` → `PATCH CHECK OK`.
- The 161-line `server/tests/test_contract.py` was extracted from `patch.diff` and executed in-process against the venv interpreter: 6/6 `PASS` (`test_routing_and_auth_status_codes`, `test_register_and_login_status_codes`, `test_malformed_json_is_422_not_400`, `test_attempt_limit_returns_429_with_retry_after`, `test_workspace_status_codes`, `test_history_clamp_and_delete`). The file is proposed in the patch, not written to the repo.
- Probe interpreter: `/Users/dawe/Developer/AstroPhysics/.venv/bin/python`, `TestClient(create_app(Settings.from_env({"DATABASE_URL": "sqlite:///:memory:", "COOKIE_SECURE": "false"})))`, `nice -n19`.

Probe output backing every change below (exact status/body):

```
POST register malformed JSON       -> 422 {"detail": [{"type": "json_invalid", "loc": ["body", 10], "msg": "JSON decode error"}]}
POST register short password       -> 422 {"detail": [{"type": "string_too_short", "loc": ["body", "password"], ...}]}
POST register duplicate            -> 409 {"detail": "Email already registered"}
POST login wrong password          -> 401 {"detail": "Invalid credentials"}
GET me no cookie                   -> 401 {"detail": "Not authenticated"}
GET me bogus cookie                -> 401 {"detail": "Invalid or expired session"}
DELETE workspace unauth            -> 401 {"detail": "Not authenticated"}
GET /openapi.json                  -> 404 {"detail": "Not Found"}
GET unknown path                   -> 404 {"detail": "Not Found"}
POST /health                       -> 405 {"detail": "Method Not Allowed"}
GET workspace //latest             -> 404 {"detail": "Not Found"}
GET workspace a/b/latest           -> 404 {"detail": "Not Found"}
POST register body 1 MiB + 1       -> 413 {"detail": "Request body too large"}
POST login depth 33                -> 422 {"detail": "Payload too deep"}
GET workspace bad!slot/latest       -> 422 {"detail": "Invalid workspace slot"}
PUT first save                     -> 201 {"slot": "main", "version": 1, "payload": {"n": 1}, "created_at": "..."}
PUT conflict                       -> 409 {"detail": "Version conflict", "current_version": 2}
PUT base_version on missing slot   -> 409 {"detail": "Slot does not exist", "current_version": null}
PUT missing payload                -> 422 {"detail": [{"type": "missing", "loc": ["body", "payload"], ...}]}
PUT payload > 512 KiB              -> 413 {"detail": "Payload too large"}
PUT surrogate payload              -> 422 {"detail": "Payload is not valid UTF-8 text"}
GET history?limit=-5               -> 200, 1 item      GET history?limit=0    -> 200, 1 item
GET history?limit=1                -> 200, 1 item      GET history?limit=2    -> 200, 2 items
GET history?limit=1000             -> 200, all items   GET history?limit=abc  -> 422 {"detail": [{"type": "int_parsing", ...}]}
DELETE workspace hist (twice)      -> 204, '' / 204, ''
DELETE workspace bad!slot          -> 422 {"detail": "Invalid workspace slot"}
login attempts 1-5                 -> 401; attempt 6 -> 429 retry-after='900' {"detail": "Too many attempts"}
register limiter(1, 60): 1st 201, 2nd -> 429 retry-after='60'
register disabled                  -> 403 {"detail": "Registration is disabled"}
cross-origin register              -> 403 {"detail": "Forbidden origin"}
```

## Doc changes, old → new, with evidence

Line numbers refer to the pre-patch file.

### 1. `backend-api.md:56` — register 403

- Old: `**Response (403 Forbidden):** Registration is disabled.`
- New: `... Registration is disabled (`{"detail": "Registration is disabled"}`), or the request origin is not allowed (`{"detail": "Forbidden origin"}`).`
- Evidence: `server/routes.py:88-89`; guard 403 `server/app.py:97-98`; probes above (both bodies).

### 2. `backend-api.md:58` — register 409 body + 429

- Old: `**Response (409 Conflict):** Email already registered.`
- New: same line + JSON body `{"detail": "Email already registered"}` + `**Response (429 Too Many Requests):** ... Retry-After ...`.
- Evidence: 409 at `server/routes.py:95-96` and `:105-108`; 429 at `server/routes.py:72-77` used from `:92-93` (IP) and `:99-100` (Argon2Busy); probes (`register limiter(1, 60)` → 429 `retry-after: 60`).

### 3. `backend-api.md:79` and login section — cookie path, login 401, login 429

- Old: `Sets cookie: `astrolab_session` (HttpOnly, Secure, SameSite=Lax).`
- New: `... SameSite=Lax, Path=/).` + `**Response (401 Unauthorized):** Wrong credentials.` with `{"detail": "Invalid credentials"}` + `**Response (429 Too Many Requests):** ... Retry-After ...` with `{"detail": "Too many attempts"}`.
- Evidence: cookie `path="/"` `server/routes.py:60-69`; 401 `server/routes.py:145-147`; 429 `server/routes.py:72-77`, `:134-138`, `:143-144`; probes (6th failed login → 429, `retry-after: 900` = email window, `server/auth.py:61-62`).

### 4. `backend-api.md:106-108` — Workspace API intro

- Old: `## Workspace API` → `### Save Snapshot` (nothing between).
- New: note that all workspace endpoints need the cookie (`401`), slot validation runs after auth, empty/slash slot segments are router 404s.
- Evidence: `server/deps.py:23-29`; slot is a bare `str` validated inside the handler `server/workspace.py:59-65` (called at `:92, :116, :185, :214`); probes `//latest` → 404, `a/b/latest` → 404; N42 §5 probe `%20/latest` unauthenticated → 401 reproduced earlier by N42, and `DELETE workspace unauth` → 401 here.

### 5. `backend-api.md:130-141` — PUT responses

- Old: one 409 example; `payload: JSON serializable, max 512 KB`.
- New: both 409 variants (`Version conflict` / `Slot does not exist` with `current_version: null`, sibling field), 413 with both limits, 422 with all three shapes, 500, and `payload ... max 512 KiB after compact UTF-8 serialization`.
- Evidence:
  - 409 sibling JSON: `server/workspace.py:128-133` (`Slot does not exist`, `current_version: None`), `:136-143` (`Version conflict`), `:145-165` (IntegrityError race). Probes for both bodies.
  - 413 raw 1 MiB: `server/app.py:25` `_MAX_BODY_BYTES = 1024 * 1024`, enforced `:100-110` (declared) and `:117-121` (streamed). Probe 1 MiB + 1 → 413 `Request body too large`.
  - 413 payload 512 KiB: `server/workspace.py:23` `_MAX_PAYLOAD_BYTES = 512 * 1024`, measured after `json.dumps(..., separators=(",", ":"))` `:118-120`, rejected `:125-126`. Probe → 413 `Payload too large`.
  - 422 list: validation handler `server/app.py:194-206`; missing payload probe.
  - 422 string slot: `server/workspace.py:59-65`; UTF-8: `:121-124`. Probes.
  - 500: `server/workspace.py:168-169`.

### 6. `backend-api.md:149-158` — latest 200 example

- Old: `payload` key duplicated in the example; only a 404 line.
- New: single `payload`; 404 body `{"detail": "No snapshot found"}`; 422 invalid slot.
- Evidence: response model has one payload field `server/workspace.py:34-38` and returns it once `:96-101`; 404 `:94-95`; 422 `:59-65`. Probe `GET /api/workspace/main/latest` after save returns one payload key; invalid slot probe → 422.

### 7. `backend-api.md:183` — history limit

- Old: ``- `limit`: 1-100 (default 20)``
- New: default 20, silently clamped to 1-100, non-integer → 422 list shape (with example).
- Evidence: `server/workspace.py:24-25` (`_DEFAULT_HISTORY_LIMIT = 20`, `_MAX_HISTORY_LIMIT = 100`), `:181` plain `limit: int = 20`, `:193` `.limit(min(max(limit, 1), _MAX_HISTORY_LIMIT))`. Probes: -5/0 → 1 item, 2 → 2, 1000 → all, abc → 422 list. No `ge`/`le` validation exists, so the doc no longer implies rejection.

### 8. New DELETE section after `backend-api.md:183`

- Old: no DELETE section at all (only `docs/api/index.md:62` mentions it).
- New: `### Delete Slot Snapshots` with 204 (idempotent), 401, 422.
- Evidence: `server/workspace.py:207-221` (204, delete-all, no 404 path); probes 204, 204 again, 422 invalid slot, 401 unauthenticated.

### 9. `backend-api.md:204-226` — error format and status table

- Old: `All error responses follow: {"detail": "Error description"}`; table contains `400 Bad Request`, `422 Unprocessable Entity`, and a single 409/413 meaning.
- New: three documented shapes (`detail` string; `detail` list of `{type,loc,msg}`; `detail` + sibling `current_version`), `Retry-After` note for 429, explicit "No endpoint returns 400: malformed JSON is a 422", and a table without 400, with 405/429 added and 401/403/404/409/413/422 annotated.
- Evidence:
  - string shape: `HTTPException` sites (`server/deps.py:29,40,43`; `server/routes.py:89,96,147`; `server/workspace.py:63,95,123,126,169`) and guard `_send_json` `server/app.py:65-77`.
  - list shape: `server/app.py:194-206`; malformed-JSON probe (`json_invalid`).
  - 409 sibling: `server/workspace.py:130-133,137-143,159-165` vs register string `server/routes.py:96,105-108`.
  - 400 phantom: grep for `400|BAD_REQUEST` over `server/**/*.py` finds only the byte-count literal `400_011` in `server/tests/test_workspace.py:223`; malformed JSON probe returns 422.
  - 405: Starlette routing probe `POST /health` → 405.
  - 429: `server/routes.py:72-77`; probe `retry-after`.

## Notes / limits

- Retained behavior was not changed: history clamp is still the wire behavior (pinned by existing tests); the doc now says "clamped", not "validated".
- The 422 triple shape (list / guard string / manual string) is documented as-is; unification is a gated wire decision (N42 Q-API-422), not part of this node.
- `created_at` timezone drift (N42 §1/G6) was not documented here because the wire value is DB-dependent and no server line pins an offset; the examples were already offset-less in this file.
- Search/consumer checks: no code was touched, so no consumer can break from this patch.
