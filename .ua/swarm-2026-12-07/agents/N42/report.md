# N42 — API contract completeness audit (read-only)

Roadmap: `papers/astrophysics-roadmap.tex:196-197` — "Stable explicit contracts";
acceptance: no union response mismatch; no invented fields; HTTPException detail
understood; validation 422 vs 413 correct. Stop rule: stop if a change would
break an existing consumer. Inputs: N39 report (`agents/N39/report.md:37-54`
status-code table, 422 string-vs-list hand-off).

Scope read in full: `server/routes.py`, `server/workspace.py`, `server/app.py`,
`server/deps.py`, `server/auth.py`, `server/settings.py`, `server/models.py`,
tests `test_auth.py` / `test_workspace.py` / `test_sync.py` / `test_app.py` /
`test_request_guard.py`, consumer `webapp/src/lib/sync/client.ts`, docs
`docs/api/{index,server,backend-api}.md`.

Method (no server, no install, no gates): `app.openapi()` + TestClient probes
in-process, `nice -n19`. Condensed output pasted in §4–§5; every wire claim
below is either a probe line or a `file:line`.

Headline: the wire contract is *consistent enough that the one real consumer
works*, but it is **not** the contract OpenAPI or the docs describe. There are
9 operations; OpenAPI (generated in-process; disabled at runtime, §4) documents
only success + a default 422-list for every route, hides the PUT 201/409 shapes
entirely, and the markdown docs contradict the wire on 400/409/422/429/DELETE.
No route crashes on the union-response gotcha — PUT correctly uses
`response_model=None` — but that workaround deletes its own success schema.

## 1. Route inventory (request/response model vs actual return)

| # | Route | Decorator / return annotation | Request model | Success wire | Errors actually emitted (source) |
|---|---|---|---|---|---|
| 1 | `GET /health` | `routes.py:24-26`, `-> dict[str,str]`, no named model | — | `200 {"status":"ok"}` (exact-asserted `test_app.py:11`, `test_auth.py:33`) | routing 404/405 only (§3) |
| 2 | `POST /api/auth/register` | `routes.py:80` (201), `-> UserResponse` `:86` | `RegisterRequest` `:42-46`: email validator `:35-39` (strip/lower, regex `:29-32`, ≤255), `password Field(8..128)` `:44` | `201 {"email":…}` + session cookie (`:60-69,119`) | 403 disabled `:89`; 409 dup `:96`, `:106-108`; 429 `:72-77` via `:93,100` |
| 3 | `POST /api/auth/login` | `routes.py:123`, `-> UserResponse` `:129` | `LoginRequest` `:49-53`: same email validator, `password Field(1..128)` `:51` | `200 {"email":…}` + cookie `:159` | 401 `:147`; 429 via `:135,138,144` |
| 4 | `POST /api/auth/logout` | `routes.py:163` (204), `-> None` `:169` | — (cookie dep) | `204` empty; deletes cookie `:174` | 401 from `deps.py` (below) |
| 5 | `GET /api/auth/me` | `routes.py:177`, `-> UserResponse` `:178` | — (cookie dep) | `200 {"email":…}` | 401 from `deps.py:29/40/43` |
| 6 | `GET /api/workspace/{slot}/latest` | `workspace.py:86`, `-> SnapshotLatestResponse` `:91` (model `:34-38`) | path `slot: str` `:88` (bare, manual check) | `200 {slot,version,payload,created_at}` `:96-101` | 404 `:95`; 422 string invalid slot `:62-64` (after auth, §5) |
| 7 | `PUT /api/workspace/{slot}` | `workspace.py:104-114` (201, `response_model=None` `:107`), `-> SnapshotSaveResponse \| JSONResponse` `:114` | `SnapshotSaveRequest` `:29-31`: `base_version: int\|None = None`, `payload: Any` (required) | `201 {slot,version,payload,created_at}` `:169-174` | 409 sibling-field JSONResponse `:129-132,136-142,158-164`; 413 `:125`; 422 string slot `:62-64` + UTF-8 `:121-123`; 500 `:168` |
| 8 | `GET /api/workspace/{slot}/history` | `workspace.py:177`, `-> SnapshotHistoryResponse` `:183` (models `:48-56`) | path `slot` `:179`; query `limit: int = 20` `:180` (plain default, no `Query`) | `200 {slot,snapshots:[{version,size,created_at}]}` `:194-204`, desc by version | 422 string invalid slot; 422 list only for non-int `limit` (probe §5) |
| 9 | `DELETE /api/workspace/{slot}` | `workspace.py:207` (204), `-> None` `:212` | path `slot` `:209` | `204` empty, idempotent (no 404) `:214-219` | 422 string invalid slot `:213` |

Cross-cutting facts:

- **No route declares `response_model=` except PUT's `None`.** All others rely
  on return-annotation inference (`UserResponse`, snapshot models, `None`,
  `dict[str,str]`). That works today (probe §4 shows every success schema
  except PUT), but the style is implicit and PUT is the odd one out *because*
  the union annotation `:114` would otherwise crash schema generation — the
  documented gotcha, handled correctly but at the cost in §4/F1.
- **401 source for every cookie route** is `deps.py:23-47`: three messages for
  the same status — `"Not authenticated"` `:29` (no cookie),
  `"Invalid or expired session"` `:40` (unknown/expired token),
  `"Invalid session"` `:43` (token's user gone). Cookie param is
  `Cookie(default=None)` `:25`, so OpenAPI marks it optional (§4/F3).
- **Duplicate response models:** `SnapshotLatestResponse` (`workspace.py:34-38`)
  and `SnapshotSaveResponse` (`:41-45`) are field-identical copies; the TS
  consumer duplicates them again (`client.ts:79-91`). Drift risk only.
- **`created_at` is `str`, not `datetime`, in all three snapshot models**
  (`workspace.py:38,45,51`) via `_iso()` `:68-69`. Wire value is DB-dependent:
  SQLite probe returned naive `"2026-12-09T00:21:28"` (no offset) while
  `docs/api/server.md:126,145` examples show `+00:00`. `models.py:72-74` is
  `DateTime(timezone=True)` + `func.now()`. OpenAPI: plain `string`, no
  `format: date-time` — accurate to the type, silent on tz (§6/G6).
- **No `WWW-Authenticate`** on any 401 (`deps.py:29,40,43`, `routes.py:147`
  pass no headers). Consumer keys on status only (`client.ts:143`).
- **Cookies are part of the contract but not of OpenAPI:** set with
  HttpOnly/Secure(per settings)/SameSite=Lax/Path=/ (`routes.py:60-69`);
  logout deletes with `delete_cookie(..., path="/")` only (`:174`) — no test
  pins the deletion header's attributes (see §7).

## 2. Error shapes per status code (the N39 hand-off, completed)

All `HTTPException` sites produce `{"detail": <str>}` (Starlette nesting —
detail is the string, no extra wrapper). The guard synthesizes the identical
shape by hand (`app.py:65-77`, `_send_json`). The PUT 409s deliberately bypass
`HTTPException` with `JSONResponse` so `current_version` stays a **sibling**
of `detail`, not nested under it (`workspace.py:129-142`); the consumer reads
exactly that (`client.ts:170-178`). Whoever "simplifies" 409 to
`HTTPException(409, {...})` breaks `conflictVersion()` — the nesting is
understood correctly today.

| Code | Wire body | Producers (file:line) | Consistent? |
|---|---|---|---|
| 401 | `{"detail": str}` — 4 distinct messages | `deps.py:29,40,43`; login `routes.py:147` ("Invalid credentials") | Shape yes; messages differ (consumer uses status only, `client.ts:143`) |
| 403 | `{"detail": str}` | guard "Forbidden origin" `app.py:98`; register-disabled `routes.py:89` | Shape yes; two unrelated meanings share one code (documented §6) |
| 404 | `{"detail": str}` — 2 provenances | "No snapshot found" `workspace.py:95`; router default "Not Found" (probe: unknown path, `/openapi.json`, **empty slot**, **slash in slot**) | Shape yes; consumer conflates both into `null` (`client.ts:159-168`) — see F5 |
| 405 | `{"detail":"Method Not Allowed"}` | Starlette routing (probe `POST /health`) | Undocumented everywhere; harmless |
| 409 | **Two shapes:** register `{"detail": str}` (`routes.py:96,106-108`) vs workspace `{"detail": str, "current_version": int\|null}` (`workspace.py:131,139-141,161-163`) | — | **No.** Docs claim one (§6). `current_version:null` ("Slot does not exist", `:131`) is indistinguishable from non-409 via `conflictVersion()` (`client.ts:173-174` requires `number`) |
| 413 | `{"detail": str}` — 2 messages, 2 different limits | guard "Request body too large" = raw body >1 MiB (`app.py:25,108,119`); workspace "Payload too large" = reserialized payload >512 KiB (`workspace.py:23,124-125`) | Shape yes; message/limit differ (N39 §status table). Tests pin only the workspace text (`test_sync.py:140`) |
| 422 | **Three shapes:** (a) `{"detail":[{type,loc,msg}]}` list — Pydantic + malformed JSON (`app.py:194-206`, probe); (b) `{"detail":"Payload too deep"}` guard (`app.py:126`); (c) `{"detail":str}` manual — invalid slot (`workspace.py:62-64`), non-UTF8 payload (`:121-123`) | — | **No — headline finding.** Same code, `detail` is `list` or `str` depending on which layer rejected. `messageOf()` (`client.ts:93-99`) handles only `str` and degrades list-422s to `"Chyba 422"` |
| 429 | `{"detail":"Too many attempts"}` + `Retry-After` header | `routes.py:72-77` (register/login IP+email limiters, Argon2Busy) | Shape yes; **absent from both doc status tables** (§6); tests assert status only |
| 500 | `{"detail":"Snapshot missing"}` (`workspace.py:168`, invariant guard after commit+expire, effectively unreachable in tests) | unhandled exceptions: no handler registered in `app.py` (only `RequestValidationError` `:194`) → Starlette default, unprobed/unpinned | Shape assumed, not contracted |

Correct 422-vs-413 split (roadmap acceptance): size → 413 at both layers
(raw 1 MiB guard, reserialized 512 KiB workspace); shape/depth/slot → 422.
Malformed JSON is 422-list (`json_invalid`, probe), **not** 400 — the docs'
400 row is phantom (§6). Depth-422 (guard, string) fires before Pydantic
422-list for the same payload class — a client cannot distinguish
"too deep" from "invalid slot" by shape, only by message text.

## 3. Deprecated status constants — clean

Zero occurrences in `server/` (source + tests) of
`HTTP_413_REQUEST_ENTITY_TOO_LARGE` or `HTTP_422_UNPROCESSABLE_ENTITY`
(grep, no matches); zero raw-numeric `status_code=`/`HTTPException(<digit>)`
in §1 sources. All 413s use `HTTP_413_CONTENT_TOO_LARGE` (`app.py:108,119`,
`workspace.py:125`); all 422s `HTTP_422_UNPROCESSABLE_CONTENT` (`app.py:126,205`,
`workspace.py:63,122`). The only "Unprocessable Entity" text left is prose in
`docs/api/backend-api.md:225`. (N39 confirmed the same; re-verified here.)

## 4. OpenAPI accuracy (generated in-process; runtime-disabled)

`create_app` hardcodes `docs_url/redoc_url/openapi_url = None`
(`app.py:166-172`) — probes: `GET /openapi.json → 404 {"detail":"Not Found"}`,
`GET /docs → 404`. So the generated spec below is **not servable**; the
de-facto contract docs are the markdown in §6. Generating via
`app.openapi()` works and is what a contract test must use. Spec: OpenAPI
3.1.0, title from settings, no global `security`. Condensed probe output:

```
OP GET    /health                          200: {additionalProperties:{type:string},type:object}
OP POST   /api/auth/register               201: UserResponse | 422: HTTPValidationError
OP POST   /api/auth/login                  200: UserResponse | 422: HTTPValidationError
OP POST   /api/auth/logout                 cookie astrolab_session (required=false) | 204 | 422
OP GET    /api/auth/me                     cookie (required=false) | 200: UserResponse | 422
OP GET    /api/workspace/{slot}/latest     slot:string, cookie(false) | 200: SnapshotLatestResponse | 422
OP PUT    /api/workspace/{slot}            slot, cookie(false) | 201: {}  | 422: HTTPValidationError
OP DELETE /api/workspace/{slot}            slot, cookie(false) | 204 | 422
OP GET    /api/workspace/{slot}/history    slot, limit:integer default=20 (no min/max), cookie(false) | 200 | 422
SCHEMAS: HTTPValidationError, LoginRequest, RegisterRequest, SnapshotHistory{Item,Response},
         Snapshot{Latest,Save}Request/Response(present as models), UserResponse, ValidationError
         — SnapshotSaveResponse ABSENT (see F1); payload: {} (unconstrained "Any")
```

Findings:

- **F1 (high) — PUT success + all PUT-domain errors invisible.** Because of
  `response_model=None` (`workspace.py:107`), OpenAPI `PUT 201` schema is `{}`
  and `SnapshotSaveResponse` does not exist in components — despite the same
  shape being fully described for `GET latest`. 409 (both variants), 413,
  manual-string 422 and 500 are documented nowhere in the spec. A client
  generated from this spec cannot type `saveSnapshot` (`client.ts:148-157`
  is hand-written instead). This is the union-gotcha tradeoff, not a crash:
  the route works (probes below), the *contract* doesn't.
- **F2 (high) — No error responses documented on any route.** Every operation
  lists only success + the FastAPI-default `422: HTTPValidationError`. Real
  401/403/404/409/413/429/500 (§2) appear nowhere. On GET routes the listed
  422 is even misleading: the reachable 422 is the manual *string* (slot) or
  list (bad `limit` type) — neither matches `HTTPValidationError` alone.
- **F3 (medium) — Auth misrepresented as optional.** Cookie param shows
  `required: false` on logout/me/all workspace ops (from
  `Cookie(default=None)`, `deps.py:25`); there is no `security` scheme. Spec
  readers conclude these endpoints are anonymously callable; wire returns 401.
- **F4 (medium) — ValidationError schema describes fields the wire strips.**
  Generated `ValidationError` includes optional `input`/`ctx`; the handler
  (`app.py:200-203`) emits only `{type,loc,msg}`. Not false-required, but the
  spec promises more than the handler sends (the strip is a security pin,
  `test_auth.py:171-177`). Conversely the handler's `detail`-as-list is the
  *only* 422 the spec knows (§2).
- **F5 (medium) — `limit` schema contradicts behavior & docs.** Spec:
  `integer, default 20`, no bounds. Wire: silently clamped 1..100
  (`workspace.py:192`, probe §5). Docs: "1–100" as if validated (§6). Three
  stories, one param. See §5.
- **F6 (low) — Request schemas underspecify validators.** `email` is plain
  `string` (no `format`, no `maxLength:255`, no pattern) although
  `routes.py:29-39` enforces regex+255+lowercase; `slot` is plain `string`
  (no pattern/`maxLength:64`) although `workspace.py:59-65` enforces both;
  `base_version` has no minimum although −5 is accepted then 409s (probe);
  `payload` is `{}` (=Any, accurate). Password lengths *are* in the spec
  (`Field` `:44,51`). Extra request fields: spec silent; wire **ignores**
  them (probe: register with `extra_field` → 201; Pydantic default) —
  `additionalProperties` not set anywhere.
- **Health** is an anonymous additionalProperties-string object (from
  `dict[str,str]`, `routes.py:25`), untitled model. Wire matches.

## 5. Pagination / limit & path-param validation (probes)

History is the only list endpoint. No offset/cursor/total in
`SnapshotHistoryResponse` (`workspace.py:54-56`); retention cap 100/slot
(`:26`) bounds the domain anyway.

```
PUT payload=null            -> 201 {"slot":"nullslot","version":1,"payload":null,"created_at":"2026-12-09T00:21:28"}
PUT base_version=-5 (missing slot) -> 409 {"detail":"Slot does not exist","current_version":null}
PUT base_version="1" (string)      -> 201 version=2        # Pydantic lax coercion
GET history?limit=-5        -> 200 [1 item]                # clamped to 1
GET history?limit=1000      -> 200 [all]                   # clamped to 100
GET history?limit=abc       -> 422 {"detail":[{"type":"int_parsing","loc":["query","limit"],…}]}
GET /api/workspace/%20/latest (no auth) -> 401 {"detail":"Not authenticated"}   # auth dep wins over slot check
GET /api/workspace//latest            -> 404 {"detail":"Not Found"}             # empty segment = route miss
GET /api/workspace/a/b/latest         -> 404 {"detail":"Not Found"}             # slash splits segment
PUT /api/workspace/bad!slot (authed)  -> 422 {"detail":"Invalid workspace slot"} # string shape
PUT missing payload (authed)          -> 422 {"detail":[{"type":"missing","loc":["body","payload"],…}]}
POST register malformed JSON          -> 422 {"detail":[{"type":"json_invalid",…}]}  # not 400
POST login password="x" (<8)          -> 401 {"detail":"Invalid credentials"}          # not 422 (login min=1)
```

- **Clamp-not-validate is pinned by tests** (`test_workspace.py:169-184`:
  `limit=0→1 item`, `-5→1`, `1000→capped`), so switching to
  `Annotated[int, Query(ge=1, le=100)] = 20` (the py3.13-safe form; plain
  `limit: int = 20` at `workspace.py:180` currently sidesteps the
  Query-in-Annotated `AssertionError`) would break a pinned consumer
  behavior → roadmap stop rule → **Q-API-PAGE**, do not just patch.
- **Auth-before-slot-validation:** `slot` is a bare `str` everywhere
  (`workspace.py:88,110,179,209`); `_validate_slot` runs inside the handler
  after `get_current_user`, so unauthenticated+invalid → 401 (probe), never
  the slot 422. A `Path(pattern=…)` rewrite would flip both precedence and
  shape (list-422) → **Q-API-SLOT**.
- **Empty/slash slot → router 404**, indistinguishable on the wire from
  "No snapshot found" except message text; `latestSnapshot()` maps any 404
  to `null` (`client.ts:165`), so a malformed slot silently reads as "empty".
- Lax coercions accepted on the wire but absent from spec/docs: string
  `"1"` for `base_version`, negative `base_version`, `payload: null`,
  scalar/array payloads (used by `test_sync.py:132` string payload),
  extra JSON fields everywhere (probe 201).

## 6. Markdown docs vs wire (`docs/api/`)

- `index.md:65-75` table: 403 lists only registration (misses guard
  "Forbidden origin", `app.py:98`); 409 row claims `{detail,current_version}`
  generally — false for register-409; 413 row lists only "Payload too large"
  (misses guard 1 MiB "Request body too large"); 422 row claims
  `{detail:"..."}` string — false for all Pydantic validation; **429 absent**.
- `server.md`: no `DELETE /api/workspace/{slot}` section at all (§110-166
  covers PUT/latest/history only; DELETE documented only at `index.md:62`);
  409 example shows only "Version conflict" (misses "Slot does not exist"
  `workspace.py:131`); `limit` "1–100" (`:156`) implies validation vs clamp;
  password rule stated as "≥8" (`:58`) — register-only truth, login is 1..128
  (`routes.py:51`), max-128 and email ≤255/strip/lower undocumented; 401 row
  (`:100`) omits login's `"Invalid credentials"`; 429 mentioned (`:192`) with
  no shape/`Retry-After`; slot validation stated (`:108`) without the
  auth-precedence or empty-segment-404 behavior.
- `backend-api.md:202-226`: "All error responses follow `{detail: str}`" —
  false for validation-list and workspace-409; status table invents **400**
  (nothing emits it; malformed JSON → 422 probe) and omits 429; "422
  Unprocessable Entity" is the pre-rename name; latest-response example
  duplicates the `payload` key (`:149-158`); no DELETE section either.
- Consumer-side: webapp has **no history/delete client methods at all**
  (`client.ts:105-179` exposes register/login/logout/me/save/latest only);
  history `limit` semantics therefore reach users only via docs/tests.
  `docs/api/examples/server.md:213` also claims `400 Malformed JSON` (stale).

## 7. Contract-test gaps (existing coverage → missing pins)

Existing exact-shape pins: health/user bodies (`test_auth.py:33,51,56`),
latest-404 exact (`test_workspace.py:117`), guard depth-422 exact
(`test_request_guard.py:59`), validation no-echo (`test_auth.py:171-177`),
workspace-409 `current_version` (`test_workspace.py:94-95,102-103,109-110`,
`test_sync.py:113-114`), payload-413 substring (`test_sync.py:140`),
clamp semantics (`test_workspace.py:169-184`).

Missing (status-only assertions where noted):

1. **OpenAPI contract test (none exists):** `app.openapi()` assertions —
   PUT 201 must `$ref SnapshotSaveResponse` (currently `{}`/absent, F1);
   every op's error responses present (F2); cookie required/security (F3);
   `limit` schema matches chosen policy (F5/Q-API-PAGE). Also pin runtime
   `/openapi.json`+`/docs` → 404 if disabled-by-design is reaffirmed (probe).
2. **Exact bodies for:** register 403 (`test_auth.py:42` status-only) and
   409 (`:81`); login 401 message (`:92`); all `deps.py` 401 variants
   (no-cookie/expired/garbage — `:61,97,102,130` status-only; expired-token
   body currently unasserted); guard 403/413 bodies (`test_request_guard.py:31-42,69-71`
   assert status/cache/cookie only); invalid-slot 422 string
   (`test_workspace.py:123-125`, `test_sync.py:160` status-only); surrogate
   422 string (`test_workspace.py:239` status-only); PUT 409
   `"Slot does not exist"` detail text (`:106-110` asserts only
   `current_version is None`).
3. **429 shape:** `Retry-After` header + `{"detail":"Too many attempts"}` on
   IP-limit, email-limit, and Argon2Busy paths (`test_auth.py:196,211,267`
   status-only; N39 missing-test #9 overlaps).
4. **Precedence/route-miss pins:** unauth+invalid slot → 401 (probe);
   empty slot `//latest` and slash slot → 404 "Not Found"; unknown path
   404 and wrong-method 405 bodies; unauthenticated DELETE → 401 (no test);
   DELETE invalid slot → 422 string (no test; delete tests cover valid only,
   `test_workspace.py:263-270`).
5. **Request-coercion pins:** extra fields ignored (register/login/PUT);
   `payload: null`/scalar/array accepted; `base_version` `"1"` coerced,
   `-5` → 409-null, `1.5`/`true` → ? (unprobed — pin before any strictness);
   login password length 1..7 → 401-not-422 vs register → 422
   (`test_auth.py:105-113` covers register only); password >128 → 422-list
   both models; email >255, whitespace/case normalization on *login*;
   missing-field 422-list per endpoint (only register missing-pw shape
   implied by `:171-177`).
6. **History boundaries:** `limit=1/100` exact, `101` clamp (0/−5/1000
   covered), `limit=abc` 422-list (probe), float `limit=2.5` → ?;
   `created_at` tz-presence (naive SQLite vs offset Postgres, §1).
7. **Unreachable/race paths:** PUT `IntegrityError` race → 409
   (`workspace.py:152-164`, needs fault injection); 500 "Snapshot missing"
   (`:168`); unhandled-exception 500 shape (no handler — pin via
   `raise_server_exceptions=False` fault or accept unpinned).
8. **Consumer contract:** `messageOf` on list-422 (currently generic
   fallback, `client.ts:93-99`); `conflictVersion` on `current_version:null`;
   logout `Set-Cookie` deletion attributes (`routes.py:174` vs `:60-69`);
   error `content-type: application/json` + `cache-control: no-store` on
   guard vs handler errors (partially pinned `test_request_guard.py:32,70`).

## 8. Patch sketch (NOT applied; wire-breaking parts gated on Q-flags)

Non-breaking documentation layer (recommended first step; no wire change):

```diff
--- a/server/workspace.py
+++ b/server/workspace.py
@@
-class SnapshotSaveRequest(BaseModel):
+class SnapshotSaveRequest(BaseModel):            # unchanged fields
@@ PUT decorator: keep response_model=None (union, :114) but document shape:
 @workspace_router.put("/{slot}", status_code=status.HTTP_201_CREATED,
-    response_model=None)
+    response_model=None,
+    responses={
+        409: {"model": ConflictResponse},        # {detail:str, current_version:int|None}
+        413: {"model": ErrorResponse},           # {detail:str}
+        500: {"model": ErrorResponse},
+    })
@@ history limit: document clamp WITHOUT ge/le (Q-API-PAGE decides validation):
-    limit: int = _DEFAULT_HISTORY_LIMIT,
+    limit: Annotated[int, Query(description="Clamped to 1..100; out-of-range values are clamped, not rejected")] = _DEFAULT_HISTORY_LIMIT,
```

Plus a shared `ErrorResponse{detail: str}` model and `responses={401:…,403:…,
404:…,429:…}` on auth/workspace decorators; a `docs/api` pass fixing §6
(400 removal, 429 row, both 409 variants, both 413s, DELETE section,
422 dual-shape note). Wire-identical alternative for F1: replace the three
`JSONResponse` 409 returns with a `_ConflictError(detail, current_version)`
exception + handler in `app.py` mirroring the validation handler
(`:194-206`), return type becomes plain `SnapshotSaveResponse`, drop
`response_model=None`, PUT gets a real 201 schema. Same bytes on the wire;
needs Q-API-PUT approval because it touches the sync hot path (N38).

Gated wire changes (each breaks a pinned test/consumer — decide, don't drift):
list-shaped manual/guard 422s (breaks `test_request_guard.py:59`,
degrades `client.ts:93-99` until updated); register-409 gaining
`current_version` sibling; `Query(ge=1,le=100)`; `Path(pattern=…)` slot;
`extra="forbid"` on request models; unified 413 message. Sketch for the
422 unification *if* approved, preserving the no-echo property: manual sites
raise/return `{"detail":[{"type":"invalid_slot","loc":["path","slot"],"msg":"Invalid workspace slot"}]}`.

New file `server/tests/test_openapi_contract.py` (sketch): build app via
`Settings.from_env` (test_auth.py:13-21 pattern), assert
`app.openapi()` PUT-201 `$ref`, per-route error keys, history `limit`
description/schema vs Q-API-PAGE, components contain `SnapshotSaveResponse`;
TestClient exact-body pins from §7 items 1–6. No server needed.

## 9. Questions (flagged, not decided)

- **Q-API-422:** keep dual 422 shapes and document them (non-breaking), or
  unify to the list shape (breaks `test_request_guard.py:59` + current
  `client.ts` string handling)? Unifying to string instead breaks
  `test_auth.py:171-177` iteration and FastAPI-conventional clients.
- **Q-API-409:** document register-string vs workspace-sibling variants, or
  add `current_version: null` to register-409 for one shape?
- **Q-API-PUT:** approve the custom-conflict-exception refactor (§8) to
  restore the PUT 201 schema, or accept `{}` + markdown as the PUT contract?
- **Q-API-PAGE:** clamp (current, test-pinned) vs `Query(ge=1, le=100)` 422?
- **Q-API-SLOT:** manual post-auth string-422 vs FastAPI `Path(pattern=…)`
  list-422 pre-handler (also changes unauth+invalid precedence 401→422)?
- **Q-API-OPENAPI:** keep spec runtime-disabled (contract test via
  `app.openapi()` only) or serve `/openapi.json` read-only? (Security call,
  overlaps N40/N44.)
- **Q-API-EXTRA:** keep ignore-unknown-fields (probed 201) or forbid (422)?
- **Q-API-413MSG:** keep both messages/limits documented, or unify text?
- **Q-PUSH:** applying any of §8 later needs the usual push decision — not
  taken here. **Q-DEL:** n/a to this node (no account-deletion surface;
  slot DELETE already idempotent-204).

## Verdict

Wire behavior is internally coherent where the real consumer depends on it
(sibling-`current_version` 409, string-detail elsewhere, 413 size split,
clamped history limit) and the union/`response_model=None` gotcha is handled
without a crash. But the *published* contract is incomplete-to-wrong:
OpenAPI cannot describe PUT success or any domain error, auth reads as
optional, 422 has three shapes under one code, and the markdown tables
invent 400, omit 429/DELETE, and misstate 409/422/413. Recommended sequence:
land §7 contract tests characterizing current wire first, then the
non-breaking §8 documentation layer, with Q-API-* answered before any
shape-changing patch. No code changed in this node.
