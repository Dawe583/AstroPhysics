# Q-API-* documentation pass

- Owner delegation: 2026-12-11, Q-API-* family ("document the wire shape first, without behavior changes").
- Worktree: `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad` @ HEAD `7d2445c` (read-only).
- Scratch copy: `.../T/opencode/q-apidocs` (git-init copy of HEAD; all edits made there).
- Scope of edits: `docs/api/**` only. No server code, no test code, no client code.
- Method: read `server/routes.py`, `server/workspace.py`, `server/app.py`, `server/deps.py`,
  `server/auth.py`, `server/settings.py`, `server/models.py`, `server/tests/*`,
  `docs/api/*`, N42/N24 reports and the Q decision sheet; probed the app in-process
  (`app.openapi()` + `TestClient`) with the worktree venv Python; ran the docs gate.

## Verification

```
$ nice -n19 node webapp/scripts/check-docs.mjs 230
ok stale '106 testů' chybi ve vsech dokumentech
...
ok api/index.md tvrdi retenci 100 verzi
...
exit=0        (21/21 ok)
```

OpenAPI probe at HEAD (`app.openapi()`; runtime `/openapi.json` → 404):

```
GET    /health                           ['200']
POST   /api/auth/register                 ['201', '422']
POST   /api/auth/login                    ['200', '422']
POST   /api/auth/logout                   ['204', '422']
GET    /api/auth/me                      ['200', '422']
DELETE /api/auth/account                 ['204', '422']
GET    /api/workspace/{slot}/latest       ['200', '422']
PUT    /api/workspace/{slot}              ['201', '422']
DELETE /api/workspace/{slot}              ['204', '422']
GET    /api/workspace/{slot}/history      ['200', '422']
PUT 201: {"$ref": "#/components/schemas/SnapshotSaveResponse"}
history limit: {"type": "integer", "default": 20}   (no min/max)
POST /api/csp-report: absent (include_in_schema=False)
```

Wire probes (SQLite in-memory, COOKIE_SECURE=false, REGISTRATION_ENABLED=true):

```
register 201 {'email': 'a@example.com'}  cookie: astrolab_session=...; HttpOnly; Max-Age=86400; Path=/; SameSite=lax
register dup 409 {'detail': 'Email already registered'}
delete account no pw 422 {'detail': [{'type': 'missing', 'loc': ['body', 'password'], 'msg': 'Field required'}]}
delete account wrong pw 401 {'detail': 'Invalid credentials'}
put create 201 {..., 'created_at': '2026-12-12T00:05:03'}
put conflict 409 {'detail': 'Version conflict', 'current_version': 1}
put ghost 409 {'detail': 'Slot does not exist', 'current_version': None}
put bad slot 422 {'detail': 'Invalid workspace slot'}
put missing payload 422 {'detail': [{'type': 'missing', 'loc': ['body', 'payload'], ...}]}
history limit=abc 422 {'detail': [{'type': 'int_parsing', 'loc': ['query', 'limit'], ...}]}
logout 204 astrolab_session=""; expires=...; HttpOnly; Max-Age=0; Path=/; SameSite=lax
logout again 401 {'detail': 'Not authenticated'}
unsafe request with session cookie and no Origin/Referer 403 {'detail': 'Forbidden origin'}
```

## 1. Doc-vs-code discrepancies found

Line refs are the pre-change files at HEAD `7d2445c`; code refs are in the same tree.

| # | Doc | Doc claim (line) | Actual code | Severity |
|---|---|---|---|---|
| 1 | `docs/api/server.md` | password rule "≥ 8 znaků" for all auth (`:58`) | register only (`server/routes.py:44`); login `1..128` (`:51`), account delete `1..128` (`:57`) | high (wrong rule) |
| 2 | `docs/api/server.md` | no 422/429 on register (`:58-60`) | 422 list + `Payload too deep`, 429 + `Retry-After` (`routes.py:93-103`, `app.py:190-194`) | high (missing) |
| 3 | `docs/api/server.md` | history `limit`: "1–100" (`:156`) | silently clamped 1..100 (`workspace.py:213`), non-int → 422 list; clamp pinned by `server/tests/test_contract.py:140-146` | high (implies validation) |
| 4 | `docs/api/server.md` | PUT lists only 409 Version conflict (`:122-131`) | also 403 Too many slots (`workspace.py:146-147`), 409 Slot does not exist (`:130-134`), 413 raw 1 MiB (`app.py:166-189`) and payload 512 KiB (`workspace.py:126-127`), 422 three shapes, 500 (`:184-185`) | high (missing) |
| 5 | `docs/api/server.md` | no DELETE `/{slot}` section (`:104-166`), documented only in `index.md:62` | `workspace.py:228-241`; 204 idempotent, 401, 422 | medium (missing) |
| 6 | `docs/api/server.md` | no account-delete endpoint | `DELETE /api/auth/account`, `routes.py:191-214`; pinned by `server/tests/test_account_delete.py` | high (missing) |
| 7 | `docs/api/server.md` | 429 mentioned without shape/header (`:192`) | `{"detail": "Too many attempts"}` + `Retry-After` (`routes.py:76-81`; pinned `test_contract.py:72-81`) | medium |
| 8 | `docs/api/server.md` | slot validation only (`:108`) | auth runs first (401 wins), empty segment/slash → route-miss 404 (`workspace.py:88,93`; probe) | medium |
| 9 | `docs/api/server.md` | `created_at` examples with `+00:00` (`:126,145`) | `datetime.isoformat()`; SQLite returns naive (probe `2026-12-12T00:05:03`), Postgres offset (`workspace.py:68-70`, `models.py:72-74`) | medium (DB-dependent) |
| 10 | `docs/api/index.md` | 403 table row = registration only (`:70`) | also "Forbidden origin" (`app.py:164`) and "Too many slots" (`workspace.py:147`) | medium |
| 11 | `docs/api/index.md` | 413 row = payload only (`:74`) | also raw body 1 MiB "Request body too large" (`app.py:166-189`) | medium |
| 12 | `docs/api/index.md` | 422 row = string only (`:75`) | string for slot/UTF-8/depth, list for Pydantic/malformed JSON (`app.py:268-280`, `workspace.py:60-66,121-125`) | high |
| 13 | `docs/api/index.md` | no 429 row (`:67-76`) | auth 429 with `Retry-After` (`routes.py:76-81`) | medium |
| 14 | `docs/api/index.md` | "CSRF: SameSite cookie; žádný další token" (`:55`) | plus Origin/Referer guard on unsafe methods → 403 (`app.py:146-235`) | high (security-relevant) |
| 15 | `docs/api/index.md` | quick ref/topology omits DELETE slot + account delete (`:9,35-40`) | `workspace.py:228`, `routes.py:191` | low |
| 16 | `docs/api/examples/server.md` | 400 "Malformed JSON" (`:213`) | nothing emits 400; malformed JSON → 422 list (`app.py:194-206`; pinned `test_contract.py:56-69`) | high (phantom status) |
| 17 | `docs/api/examples/server.md` | 404 "Snapshot not found" (`:168`) | `"No snapshot found"` (`workspace.py:96`) | medium (wrong text) |
| 18 | `docs/api/examples/server.md` | "All errors follow `{detail, current_version?}`" (`:202-209`) | three shapes; `current_version` only workspace 409 (`workspace.py:131,139-141,153-156,175-180`) | high |
| 19 | `docs/api/examples/server.md` | 409 only Version conflict (`:136`), 413 only payload (`:143`), 422 only slot (`:144`) | see rows 4/12 | high |
| 20 | `docs/api/examples/server.md` | register/login omit 429 and 422 shapes (`:41-42,62-63`) | as above | medium |
| 21 | `docs/api/examples/server.md` | curl/Python examples with `-b cookies.txt` and no Origin (`:76,131,238,310`) | guard returns 403 once a session cookie is present without Origin/Referer (`app.py:218-235`; probe) | high (examples fail as written) |
| 22 | `docs/api/backend-api.md` | 422 shapes omit "Payload too deep" (`:179-183`) | guard (`app.py:190-194`) | medium |
| 23 | `docs/api/backend-api.md` | 500 only "Snapshot missing" (`:185`) | plus generic handler `{"detail": "Internal server error"}` (`app.py:282-287`) | low |
| 24 | `docs/api/backend-api.md` | no account-delete / CSP-report sections | `routes.py:191-214`, `app.py:312-319` | high / low |
| 25 | `docs/api/backend-api.md` | `SESSION_HOURS` no range (`:32`) | 1..168 validated (`settings.py:36`) | low |
| 26 | `docs/api/backend-api.md` | 429 register: limiter only (`:66`) | also Argon2Busy (`routes.py:100-103`) | low |

Things the docs already had right (kept): backend-api 409 sibling variants (`:156-172`),
both 413s (`:174-177`), "no 400" (`:307`), 429 `Retry-After` (`:305`), auth-before-slot
(`:132`), history clamp (`:239`), DELETE idempotency (`:253`).

## 2. What was corrected

- `docs/api/backend-api.md` (English, full wire reference): added account-delete and
  CSP-report endpoints; documented the origin guard, body/depth guard, response
  headers, cookie attributes, DB-dependent `created_at`; added 403 Too many slots,
  both 409 variants, both 413s, four 422 shapes, 500 pair; added pagination,
  size-limit, idempotency and rate-limit sections; added an OPEN Q list
  (Q-API-422/409/PUT/PAGE/SLOT/OPENAPI/EXTRA/413MSG, Q-IDEMPOTENCY-KEY);
  corrected `SESSION_HOURS` range and `DATABASE_URL` schemes.
- `docs/api/server.md` (Czech): corrected register/login password rules, added 422/429,
  corrected history clamp, completed PUT errors, added DELETE slot and DELETE account
  sections, added CSP report, corrected slot-auth precedence and `created_at` note,
  added guard/CSRF/rate-limit notes, corrected KiB.
- `docs/api/index.md` (Czech): fixed the 401/403/404/409/413/422/429 table, documented
  the Origin guard under CSRF, added DELETE slot/account to quick refs and topology,
  kept the gate-required `retence 100` phrase, corrected 512 KB → 512 KiB and clamp.
- `docs/api/examples/server.md` (English): removed the phantom 400, fixed the 404 text,
  corrected the error-format and status table, added 429 + 422 shapes, both 409
  variants, both 413s, DELETE slot, DELETE account, CSP report, and added the
  Origin header to unsafe curl/httpx examples that carry a session cookie.

No behavior was changed and no new behavior was invented: every statement is backed by
a source line or a probe above.

## 3. Q flags (left OPEN, not decided)

All are documented as current behavior with an `OPEN <Q-id>` marker:

- **Q-API-422** - 422 `detail` is list (Pydantic/malformed JSON) or string (slot/UTF-8/depth).
- **Q-API-409** - register `{detail}` vs workspace `{detail, current_version}`.
- **Q-API-PUT** - PUT 409s bypass `HTTPException`; OpenAPI has the 201 schema via
  `responses=` (`workspace.py:109`) but no 409/413/422-string/500.
- **Q-API-PAGE** - history `limit` clamped (test-pinned) vs `Query(ge=1, le=100)` 422.
- **Q-API-SLOT** - manual post-auth string-422 vs `Path(pattern=...)` pre-auth list-422.
- **Q-API-OPENAPI** - spec runtime-disabled (`app.py:240-246`) vs served read-only.
- **Q-API-EXTRA** - unknown request fields ignored (probed 201/200) vs `extra="forbid"`.
- **Q-API-413MSG** - keep both 413 messages/limits vs unify.
- **Q-IDEMPOTENCY-KEY** - no server-side idempotency key for mutations (N38).

Not decided here and outside the wire-doc scope: `Q-REMOTE-VERSION-PERSIST`,
`Q-SYNC-SETTINGS` (sync mode), `Q-PUSH`, `Q-VERCEL`, `Q-COPY(1-6)`, `Q-PENTAD`.

## 4. Changes relative to N42's audit (HEAD moved)

N42 audited an older HEAD. At `7d2445c`: account deletion exists
(`routes.py:191-214`, N42 said "n/a, no account-deletion surface"), `/api/csp-report`
exists, the generic 500 handler exists (`app.py:282-287`), PUT's 201 schema is now in
OpenAPI (`workspace.py:109`; N42 F1 partially fixed - error responses still absent),
and `messageOf` in `webapp/src/lib/sync/client.ts:181-197` now parses the 422 list
(N42 said it degraded to "Chyba 422"). N42's other findings (F2-F6, doc mismatches)
still hold at this HEAD.

## 5. Client typed API layer

Located at `webapp/src/lib/sync/client.ts` (the only file in `webapp/src` referencing
`/api/auth` or `/api/workspace`). Its wire types (`:163-179`) match the server models
(`UserResponse`, snapshot response) and `quotaExceeded` handles the 403
"Too many slots" body (`:278-285`). No code change was made: it is accurate, and
changing it would be behavior work outside this documentation pass. Coverage gaps
(no history/delete-slot/delete-account methods) are pre-existing and listed by N42.

## 6. Limits

- Probes ran against SQLite in-memory; PostgreSQL-specific `created_at` offsets and
  `length(bytea)` were not measured (source-read only).
- No live server or browser was used; the OpenAPI comparison was in-process.
- The 500 paths (invariant "Snapshot missing", unhandled handler) were source-read, not
  triggered.
