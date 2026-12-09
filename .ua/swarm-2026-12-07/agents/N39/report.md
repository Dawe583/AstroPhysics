# N39 — Server request guard audit (read-only)

Roadmap: `papers/astrophysics-roadmap.tex:187-188` — "Body Origin rate and size limits";
acceptance: Origin checks; body limits; rate limit; correct 413/422/429; no bypass; no secrets in logs.
Scope audited: `server/app.py` (`RequestGuardMiddleware`), `server/settings.py` (CORS origins),
`server/routes.py` + `server/auth.py` (429 paths), `server/workspace.py` (payload 413),
`server/main.py` (uvicorn entry), `server/tests/test_request_guard.py`, `test_app.py`, `test_auth.py`, `test_sync.py`.

Verified run (only test file run, per constraints):

```
$ nice -n19 /Users/dawe/Developer/AstroPhysics/.venv/bin/python -m pytest server/tests/test_request_guard.py -q
.......                                                                  [100%]
(7 passed; only Starlette/anyio deprecation warnings from the venv site-packages)
```

All 7 existing guard tests pass. No server was started, nothing installed, no other gates run.
File:line references below are to the worktree HEAD as read.

## How the guard actually works

- Scope gate: only `http` scope + methods `{POST, PUT, PATCH, DELETE}` (`server/app.py:27, 90-92`).
  Everything else (GET/HEAD/OPTIONS, non-http scopes) passes through untouched.
- Headers are collapsed into a dict, last value wins (`server/app.py:93-96`).
- Origin check (`server/app.py:144-161`), then declared `Content-Length` fast path
  (`server/app.py:100-110`), then a streaming read that is the authoritative size limit
  (`server/app.py:111-123`, `_MAX_BODY_BYTES = 1 MiB` at `:25`), then a JSON depth scan
  (`server/app.py:124-128`, limit 32 at `:26`), then the body is replayed to the app
  (`server/app.py:129-142`).
- Rejection bodies are fixed strings only — no header/body echo (`server/app.py:65-77, 98, 108, 119, 126`).
- Wiring: CORS added first, guard second (`server/app.py:183-192`); the `no_store` middleware
  (`:208-214`) wraps the guard — proven by tests asserting `cache-control: no-store` on guard
  403/413 responses (`server/tests/test_request_guard.py:32, 70`). Guard rejections never reach
  CORS or the routes, so they carry no `Access-Control-Allow-*` headers (inferred from wiring
  order `:183-192`; not asserted by any test — see missing tests).

## Status codes

| Case | Code | Detail body | Source |
|---|---|---|---|
| Cross-origin unsafe request | 403 | `{"detail": "Forbidden origin"}` (string) | `server/app.py:98` |
| Declared CL > 1 MiB | 413 `HTTP_413_CONTENT_TOO_LARGE` | `{"detail": "Request body too large"}` | `server/app.py:107-110` |
| Streamed body > 1 MiB (chunked/no CL) | 413 | same | `server/app.py:117-121` |
| JSON depth > 32 | 422 `HTTP_422_UNPROCESSABLE_CONTENT` | `{"detail": "Payload too deep"}` (string) | `server/app.py:124-128` |
| Workspace payload > 512 KiB after re-serialization | 413 | `{"detail": "Payload too large"}` (string, different message) | `server/workspace.py:23, 124-125` |
| Pydantic validation | 422 | `{"detail": [{type, loc, msg}, …]}` (**list**, `input`/`ctx` stripped) | `server/app.py:194-206` |
| Auth rate limit / Argon2 capacity | 429 `HTTP_429_TOO_MANY_REQUESTS` + `Retry-After` | `{"detail": "Too many attempts"}` | `server/routes.py:72-77` |
| Guard itself | — | **never emits 429**; no general rate limit exists in the guard | `server/app.py:80-161` |

Correct constant usage confirmed: `HTTP_413_CONTENT_TOO_LARGE` (not the deprecated
`HTTP_413_REQUEST_ENTITY_TOO_LARGE`) at `server/app.py:108, 119` and `server/workspace.py:125`;
`HTTP_422_UNPROCESSABLE_CONTENT` at `server/app.py:126, 205`, `server/workspace.py:63`.
Shape inconsistency to hand to N42: 422 detail is a string for guard/depth and invalid-slot
(`server/workspace.py:62-64`) but a list for Pydantic validation; two different 413 messages.

## Findings

### F1 — No general rate limit; workspace + unauthenticated unsafe traffic unthrottled (medium)

`RequestGuardMiddleware.__init__` takes only `cors_origins` (`server/app.py:81`) — no limiter,
no 429 path. Rate limiting exists only inside auth handlers:

- register: per-IP 30/60 s, recorded before duplicate/hash work (`server/routes.py:90-94`,
  limits `server/auth.py:59-60`);
- login: per-IP 30/60 s recorded on every attempt (`server/routes.py:131-136`), per-email
  5/900 s recorded only on failure, cleared on success (`server/routes.py:137-148`,
  `server/auth.py:61-62`);
- Argon2 semaphore (2 permits, `server/auth.py:20-21`) sheds load as 429 `Retry-After: 1`
  (`server/routes.py:99-100, 143-144`).

Gaps: workspace PUT/DELETE (`server/workspace.py:104-219`) have no throttle at all — an
authenticated client can churn DB writes unboundedly (retention cap 100/slot at
`server/workspace.py:26, 145-151` bounds storage, not write rate). Unauthenticated unsafe
requests are buffered up to 1 MiB by the guard before auth rejects them (guard runs before
the routes), so 1 MiB of memory+bandwidth per concurrent request is spendable pre-auth;
there is also no read timeout in the guard loop (`server/app.py:112-113` awaits `receive()`
indefinitely — disconnect is handled at `:114-115`). Validation failures (e.g. invalid email
shape) return 422 before the handler, so they never consume the IP limiter — cheap to spam,
though they cost no Argon2 work.

### F2 — Limiter is per-process memory with a check/record race and FIFO eviction (medium-low; overlaps N40)

`AttemptLimiter` (`server/auth.py:65-114`) is an in-process dict; instances live on
`app.state` (`server/app.py:176-181`). Consequences: N workers/replicas multiply every limit
by N; restart resets counters. Routes do `allowed()` then `record()` as two separate locked
calls (`server/routes.py:92-94, 134-136`), so concurrent requests can both pass the check
before either records (burst overshoot). At 10 000 keys the oldest-inserted key is evicted
(`server/auth.py:98-99`); the login email limiter keys on attacker-controlled email and is
recorded on failure, so flooding ~10k distinct failing emails can evict a victim's failure
history and reset their 5/900 s counter. IP keys are client IPs (`server/routes.py:91, 133`):
behind a proxy without forwarded-header handling all clients share one bucket (30/60 s
globally); with spoofable forwarded headers the bucket is attacker-chosen — deployment
topology decides which, see Q-G2. `server/main.py:10-12` passes no `proxy_headers` /
`forwarded_allow_ips` arguments; uvicorn defaults were not verified here (no server run
permitted).

### F3 — Same-origin check trusts the Host header (low-medium, hardening)

`_origin_allowed` accepts an origin equal to `{scope.scheme}://{Host header}`
(`server/app.py:158-161`). A non-browser client that sets `Host: evil.example` together with
`Origin: https://evil.example` is allowed by construction (demonstrable in-process via
TestClient `Host` header; no such test exists). Browser impact is limited: a cross-site page
cannot forge `Host`, and the session cookie is host-only (`server/routes.py:60-69`, no
`Domain`), so the classic cross-site form/fetch still presents the real `Host` with the
evil `Origin` and is blocked. Residual risk is DNS-rebinding-style confusion where the
attacker's origin *is* the Host the browser resolves. The same code is fragile in the other
direction: behind a TLS-terminating proxy the scope scheme may be `http` while `Origin` is
`https://same-host`, producing false 403s unless the origin is also in `CORS_ORIGINS`.

### F4 — Missing Origin *and* Referer is allowed (low; policy decision, see Q-G1)

`server/app.py:146-149`: no `Origin` and no `Referer` → allowed. This is what lets curl /
non-browser clients (and the test suite) POST without headers. It is not a browser CSRF
hole by itself (browsers send `Origin` on POST), but it means the guard is a browser-CSRF
control, not an authentication control — any finding claiming "no bypass" must state this
carve-out. Related: `Origin: null` (sandboxed contexts) and empty `Origin: ""` are
fail-closed 403 (`server/app.py:153-155`, `_normalize_origin` returns `None`), and a
present-but-malformed `Origin` is 403 even if a valid `Referer` exists (Origin takes
precedence, `:145-155`).

### F5 — Header collapsing: duplicates last-wins; malformed Content-Length falls through to streaming (low)

Headers are folded into a dict (`server/app.py:93-96`), so with duplicate `Origin` or
`Content-Length` headers the last occurrence silently wins at ASGI level. Whether the
transport (uvicorn/h11) rejects conflicting duplicates before the middleware was **not**
verified (no server run). Malformed `Content-Length` (`abc`, `1.5`, `-5`) sets
`too_large = False` (`server/app.py:102-105`) — safe today only because the streaming loop
(`:111-123`) counts real bytes, but the declared-length fast path must not be trusted by
future edits. Duplicate-header behavior is currently unpinned by any test.

### F6 — Depth scanner edge cases (low; mitigated downstream)

`_json_depth_exceeded` (`server/app.py:42-62`) is a byte scanner: string/escape aware
(backslash tracking `:47-53` correct for `\"` and `\\`), closers clamp at zero (`:60-61`).
Valid JSON is counted correctly, and the existing test proves a 40-deep nested payload is
rejected before the handler (`server/tests/test_request_guard.py:45-60`, asserts no snapshot
created). Evasions require invalid JSON (mismatched closers driving depth back to 0, or an
unterminated string swallowing brackets), which the downstream JSON/Pydantic parse then
rejects with 422 — so worst case is a different 422 path, not parser recursion. The scan is
content-type-agnostic (`:124`): a non-JSON body with >32 brackets outside strings gets
`422 Payload too deep` even though the route would reject it anyway. No content-encoding
handling exists anywhere, so a gzip body is depth-scanned as compressed bytes and fails
JSON parsing downstream — no decompression-bomb surface today, but adding decompression
*inside* the guard would invalidate both size and depth checks.

### F7 — Method/scope bypass surface is intentional but must be re-audited per new route (info)

GET/HEAD/OPTIONS and non-http scopes skip the guard entirely (`server/app.py:90-92`).
OPTIONS must pass for CORS preflight (`server/tests/test_request_guard.py:98-115`); GET
routes today are read-only (`/health`, `/me`, latest/history) and don't consume a body, so
an oversized GET body is ignored rather than buffered. Unknown methods (e.g. `TRACE`,
`PROPFIND`) also pass the guard and fall to routing (405). The guard buffers the full body
even for bodyless routes (logout POST, DELETE) before downstream auth (`:111-142`) — bounded
by 1 MiB, ~2–3 transient copies (`bytearray` `:111`, `bytes(body)` for scan `:124` and for
replay `:137`).

### F8 — Origin normalization is browser-lax but fail-closed where it matters (info)

`_normalize_origin` (`server/app.py:30-39`) requires http/https, a netloc, and no userinfo;
it lowercases scheme+netloc and drops path/query (needed for the Referer fallback
`:147-152`, harmless for `Origin`). Configured origins are validated strictly in `Settings`
(`server/settings.py:40-57`: no wildcard, path, query, fragment, whitespace, port range) and
silently dropped if invalid when the middleware is built directly (`server/app.py:83-87`) —
fail-closed either way, but the two layers disagree on error reporting (Settings raises,
middleware drops). Trailing-dot hosts and non-ASCII netlocs simply won't match (403).

### F9 — No secrets in guard logs or error bodies (positive)

The guard contains no logging at all — no `logging`/`logger`/`print` anywhere in
`server/app.py` (read in full), `server/routes.py`, or `server/workspace.py`; the only
process logging entry is uvicorn at `server/main.py:10-12` with default settings (access-log
content under defaults was not verified — no server run permitted). All guard errors are
fixed strings (`server/app.py:98, 108, 119, 126`). The validation handler strips `input` and
`ctx` so submitted passwords cannot echo back (`server/app.py:198-206`, asserted at
`server/tests/test_auth.py:175-177`). Limiter keys (emails/IPs) exist only in memory
(`server/auth.py:72`). The buffered body (`server/app.py:111`) is never logged — keep it
that way if logging is ever added inside the guard.

## Existing test coverage (inventory)

`server/tests/test_request_guard.py` (7 tests, all passing — see run above):
oversized declared body → 413 + no-store (`:22-32`); oversized chunked body → 413 (`:35-42`);
40-deep payload → 422 before handler, nothing stored (`:45-60`); cross-origin POST → 403,
no cookie, no-store (`:63-71`); same-origin POST → 201 (`:74-80`); guard rejects don't
consume the auth IP limiter (`:83-95`); DELETE preflight allowed (`:98-115`).
Also relevant: CORS GET header behavior (`server/tests/test_app.py:14-37`, GET only),
register/login 429s (`server/tests/test_auth.py:180-211, 252-267`), workspace payload
413 message (`server/tests/test_sync.py:126-140`).

## Missing negative tests (pin these before/while patching)

1. No-Origin + no-Referer POST allowed (pins the Q-G1 carve-out), and no-Origin +
   same-origin Referer allowed; cross-origin Referer → 403; malformed Referer → 403.
2. `Origin: null`, `Origin: ""`, `Origin: not-a-url`, `Origin: //evil.example`,
   `Origin: ftp://…`, userinfo `Origin: https://user@app.example`, uppercase
   `HTTPS://APP.EXAMPLE` (allowed when configured), `Origin` with trailing path.
3. Cross-origin PUT/PATCH/DELETE → 403 (only POST is covered); cross-origin PATCH (no route)
   → 403 before 405.
4. GET with evil Origin still 200 (pins intentional bypass); OPTIONS preflight from
   unconfigured origin gets no ACAO.
5. Boundary: body exactly 1 MiB allowed, 1 MiB + 1 → 413 — via declared CL **and** via
   chunked streaming.
6. Malformed declared `Content-Length` (`abc`, `-1`, `1.5`, huge digit string) with a small
   real body → streaming result governs (not 413-from-header, not a crash).
7. Duplicate `Origin` / duplicate `Content-Length` headers — raw-ASGI unit test calling the
   middleware with a fabricated scope (TestClient/httpx may not even send duplicates).
8. Depth boundary: exactly 32 allowed, 33 → 422; brackets inside JSON strings not counted
   (payload string of 100×`[[`); escaped quote before brackets; unterminated string →
   422 (not 500); mismatched-closer evasion payload → 422 either way.
9. Guard rejection response shape when CORS *is* configured: assert no
   `Access-Control-Allow-Origin` on 403/413 (pins middleware ordering), `content-type:
   application/json`, exact `detail` strings; assert `Retry-After` present and sane on 429
   (current 429 tests assert status only, `server/tests/test_auth.py:196, 211, 267`).
10. Host-header spoof pin: `Origin: https://evil.example` + `Host: evil.example` currently
    passes the same-origin branch (documents F3); scheme-mismatch pin: `Origin:
    https://testserver` vs `Host: http://testserver` → 403 unless CORS-configured (F3 proxy
    fragility).
11. Raw-ASGI: `http.disconnect` mid-body → handler never called, no response sent;
    empty-body POST (logout shape) under guard; non-JSON content-type deep body → guard 422
    (pins F6 content-type agnosticism); gzip `Content-Encoding` body → downstream 422, not
    decompressed.
12. Rate-limit negatives: invalid-email login spam (422) does not consume IP limiter;
    register-while-disabled (403 at `server/routes.py:88-89`) does not consume limiter;
    workspace PUT beyond any future limit (only after Q-G3 decides a limit); AttemptLimiter
    unit: 10k-key eviction resets oldest key (documents F2 — may belong to N40).

## Patch sketch (not applied; minimal, policy-gated parts marked)

```diff
--- a/server/app.py
+++ b/server/app.py
@@
-class RequestGuardMiddleware:
-    def __init__(self, app: ASGIApp, cors_origins: tuple[str, ...]) -> None:
+class RequestGuardMiddleware:
+    def __init__(
+        self,
+        app: ASGIApp, cors_origins: tuple[str, ...],
+        max_body_bytes: int = _MAX_BODY_BYTES,          # from Settings (Q-G4)
+        unsafe_rate: ... = None,                        # only if Q-G3 approves
+    ) -> None:
@@ in __call__, before building the headers dict:
+        raw = scope.get("headers", [])
+        names = [n.decode("latin-1").lower() for n, _ in raw]
+        if names.count("origin") > 1 or names.count("content-length") > 1:
+            await _send_json(send, status.HTTP_400_BAD_REQUEST, "Duplicate header")
+            return
@@ declared-length fast path:
         if declared is not None:
             try:
-                too_large = int(declared) > _MAX_BODY_BYTES
-            except ValueError:
-                too_large = False
+                declared_len = int(declared)
+                if declared_len < 0:
+                    raise ValueError
+            except ValueError:
+                await _send_json(send, status.HTTP_400_BAD_REQUEST,
+                                 "Invalid Content-Length")
+                return
+            too_large = declared_len > self._max_body_bytes
```

Optional (Q-G3 only): a generous per-IP limiter for unsafe methods inside the guard, reusing
`AttemptLimiter` (`server/auth.py:65-114`), emitting the existing 429 shape
(`server/routes.py:72-77`). Do **not** set tight thresholds blind: sync clients burst-save
snapshots. Also consider exempting nothing — registration/login already have their own
limiters, and the guard runs first (existing test `test_request_guard.py:83-95` requires
guard rejections to stay limiter-free for auth counters; a guard-level counter is separate).

What the sketch deliberately does **not** change without answers: missing-Origin allow (F4),
Host-header same-origin (F3), depth scan scope (F6). Each is a policy call, not a bugfix.

## Blockers / questions

- Q-G1 (blocks the "no bypass" acceptance wording): is allow-when-no-Origin-and-no-Referer
  (`server/app.py:148-149`) intended product policy for non-browser API clients? If clients
  must always send Origin, tighten to 403 and update tests/`test_request_guard.py` fixtures.
- Q-G2: deployment topology — TLS terminator / proxy in front? Which of scheme, Host, and
  client-IP are trustworthy? Determines F3 same-origin derivation and F2 limiter keying;
  also what uvicorn `proxy_headers` should be (`server/main.py:10-12` currently silent).
- Q-G3: should there be a general unsafe-method or workspace-write rate limit, and at what
  thresholds per IP / per user? (Roadmap stop rule: "stop if product policy conflicts.")
- Q-G4: limits hardcoded (1 MiB guard `server/app.py:25`, 512 KiB workspace
  `server/workspace.py:23`, depth 32 `:26`) — acceptable, or promote to `Settings`
  (`server/settings.py:19-29` has no such fields today)?
- Q-G5: single-process deployment assumed? The in-memory limiters (`server/app.py:176-181`)
  multiply per worker/replica — needs N48/shared-store decision if not.
- Q-G6: strict 400 on duplicate/malformed headers (sketch above) vs current
  last-wins/streaming-fallback — pick one and pin with tests 6–7.

## Verdict

Guard is sound for its actual purpose (browser CSRF + bounded body + parser-depth
protection): streaming limit is authoritative over the declared length, rejections are
pre-handler, pre-limiter, and leak nothing. It is **not** a general rate limiter (F1) and
its "no bypass" claim holds only with the F3/F4 carve-outs stated. No code changed;
recommended next step is landing missing tests 1–9, then the duplicate/malformed-header
hardening, with Q-G1/Q-G2/Q-G3 answered by the product owner before any limiter or
Origin-policy change.
