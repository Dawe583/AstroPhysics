# N40 — Server authentication and session audit (read-only)

Roadmap: `papers/astrophysics-roadmap.tex:190-191` — "Session security and least
exposure"; acceptance: cookie secure flags; session regeneration; constant-time
dummy hash; no enumeration; attempt limiting; logout revocation. Stop rule:
"stop if account deletion Q-DEL or product policy needed" — this audit changes
no policy and decides no Q-*.

Scope read in full: `server/auth.py`, `server/routes.py`, `server/deps.py`,
`server/settings.py`, `server/app.py` (guard/CORS interplay, N39 F3/F4),
`server/models.py`, `server/db.py`, `server/main.py`,
`server/tests/test_auth.py` (`make_client` style), `test_settings.py`,
N39 report (`.ua/swarm-2026-12-07/agents/N39/report.md`, esp. F2/F3/F4 and
missing-test items 9–12). No password-change, password-reset, or
account-deletion route exists anywhere in `server/` (grep: only
register/login/logout/me at `server/routes.py:80,123,163,177`; `delete` hits
are session/snapshot row deletes) — revocation on those events is therefore
"feature absent", not "revocation broken" (Q-DEL, below).

Verified run (only test file run, per constraints):

```
$ nice -n19 /Users/dawe/Developer/AstroPhysics/.venv/bin/python -m pytest server/tests/test_auth.py -q
....................                                                     [100%]
20 passed
(only Starlette/anyio deprecation warnings from the venv site-packages)
```

Baseline: worktree `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `d29f96e`,
clean before this report. No server started, nothing installed, no other
gates run, no code changed. Line refs are to that HEAD.

## Cookie flags per environment

Issuance is one helper for both register and login
(`server/routes.py:60-69`, called at `:119` and `:159`):

| Attribute | Value | Source |
|---|---|---|
| `HttpOnly` | always `True` (hardcoded) | `server/routes.py:66` |
| `Secure` | `settings.cookie_secure` (env) | `server/routes.py:65` |
| `SameSite` | `lax` (hardcoded, no env knob) | `server/routes.py:67` |
| `Path` | `/` | `server/routes.py:68` |
| `Domain` | absent → host-only cookie | `server/routes.py:61-69` (no `domain=`) |
| `Max-Age` | `session_hours * 3600` | `server/routes.py:64` |
| name | `astrolab_session` | `server/deps.py:15` |

- Default is fail-closed: `cookie_secure=True` in the dataclass
  (`server/settings.py:27`) and env parse is `!= "false"` lowercased
  (`server/settings.py:67`), so unset, `""`, `0`, `no`, `yes` all yield
  `Secure`; only the literal `false` (any case) disables it. Surprising but
  fail-closed — the inverse surprise (prod accidentally `COOKIE_SECURE=false`
  over HTTP) is silently accepted: no coupling/validation between
  `cookie_secure`, `CORS_ORIGINS`, scheme, or host (`server/settings.py:31-57`
  validates origins and session hours but never the Secure flag). Gated by
  deployment Q-VERCEL/Q-G2 (N39), flagged not decided.
- Test harness hardcodes the downgrade: `make_client` puts
  `"COOKIE_SECURE": "false"` *after* the caller env
  (`server/tests/test_auth.py:18`), so no existing test can exercise
  `Secure` issuance through `make_client` (same pattern in
  `test_workspace.py:17`, `test_request_guard.py:15`). The one cookie test
  asserts `HttpOnly`, `Path=/`, `SameSite=lax`, and `Secure` **absent**
  (`server/tests/test_auth.py:137-147`). The production-default
  (`Secure` present) and `Max-Age` value are asserted nowhere.
- Logout clears the cookie with mismatched flags (`server/routes.py:174`):
  `response.delete_cookie(SESSION_COOKIE, path="/")` only. Starlette
  `delete_cookie` defaults (venv `starlette/responses.py:134-152`) are
  `secure=False, httponly=False, samesite="lax"` — so `SameSite`/`Path`
  match issuance, but a `Secure`-issued cookie is deleted by a non-`Secure`,
  non-`HttpOnly` deletion header. Cookie identity is name/domain/path, so
  browsers normally still delete it (and the roundtrip test passes,
  `test_auth.py:58-61`), but attributes should mirror issuance; the secure
  case is also exactly the untested one.
- No `__Host-` prefix, no `Partitioned`. Host-only + `Path=/` +
  conditional `Secure` does not meet `__Host-` invariants; that is a
  policy/compatibility call (localhost-http dev), not a unilateral fix.
- Docs claim "CSRF: ochrana přes SameSite cookie; žádný další token" only
  (`docs/api/index.md:55`) — incomplete since the Origin guard also applies
  (next section). Docs truth is N44 territory; noted, not edited here.

## Session lifecycle: expiry, regeneration, revocation

- Token: `secrets.token_urlsafe(32)` (256-bit), only `sha256` stored
  (`server/auth.py:117-124`), row `token_hash` PK + `user_id` FK CASCADE +
  `expires_at` (`server/models.py:44-56`). Fast unsalted SHA-256 is fine
  here (high-entropy token, DB leak does not enable offline guessing).
  `tokens_match` (`server/auth.py:131-132`, `hmac.compare_digest`) has **no
  callers** — auth is a DB equality lookup on the hash (`server/deps.py:31-38`);
  dead helper, not a vulnerability. New token is minted fresh on every
  register/login (`server/routes.py:109,151`), so there is no pre-auth
  fixation value to upgrade.
- Expiry: absolute only, `now + session_hours`
  (`server/auth.py:127-128`; issued at `routes.py:114-116,156-157`);
  `session_hours` default 24, validated 1–168 (`settings.py:28,36-37,68`).
  `get_current_user` enforces `expires_at > now` in the query itself
  (`server/deps.py:33-38`) — boundary `== now` is rejected; no sliding/idle
  renewal anywhere (deps only stamps request state at `:44-46`). Changing
  `SESSION_HOURS` on restart does not shorten/lengthen existing rows: DB
  expiry governs, cookie `Max-Age` only reflects issuance-time setting.
- Revocation on logout: works server-side. Logout requires a valid session
  (`server/routes.py:167`), deletes exactly that row by hash
  (`:170-173`, hash stashed by `deps.py:44`), then clears the cookie
  (`:174`). Existing proof is jar-dependent (client cookie cleared →
  `/me` 401, `test_auth.py:58-61`); a raw-token replay after logout is not
  tested (see missing tests). An *expired* session cannot log out
  (401 from `get_current_user` before the handler) — row and browser cookie
  linger until expiry/opportunistic purge.
- Revocation on login (regeneration): **partial/none**. Login mints a new
  token but does not invalidate any existing token for that user
  (`server/routes.py:149-159` only *adds* a row). Sessions accumulate:
  no per-user session cap (contrast workspace retention 100,
  `server/workspace.py:26`), no "other sessions" list/revoke. A stolen old
  token therefore survives the victim logging in again. Whether
  single-session vs multi-device is a product choice — Q-A2 below.
- Revocation on password change / account deletion: **no such endpoints
  exist** (see scope). There is nothing to hook revocation into today;
  cascade delete-orphan exists at ORM/FK level (`models.py:36-41,49`) but no
  route exercises it. Any future change-password endpoint must delete all
  session rows for the user (keeping/rotating only the current one) — spec
  only, blocked on product policy + Q-DEL.
- Opportunistic GC: a *successful* login deletes **all** users' expired rows
  (`server/routes.py:150`, unfiltered `expires_at <= now`). Register does not
  purge; expired rows otherwise persist (rejected at lookup anyway).
  Existing test pins the post-login count (`test_auth.py:270-293`).
- Error strings leak token-state classes (low): no cookie →
  `401 Not authenticated` (`deps.py:29`); unknown/expired hash →
  `401 Invalid or expired session` (`:40`); session row present but user row
  gone → `401 Invalid session` (`:43`, near-unreachable with FK ON —
  SQLite pragma `server/db.py:20`, FK `ondelete=CASCADE` `models.py:49`).
  An attacker replaying candidate tokens can distinguish states; unify if
  Q-A6 says so.

## CSRF: Origin guard × SameSite × CORS (N39 F3/F4 interplay)

Auth POSTs are unsafe methods, so the guard runs before every auth handler
(`server/app.py:90-99`, wiring `:183-192`):

- Cross-origin browser POST (evil `Origin`): guard 403 before route —
  no cookie issued, no limiter consumed (register shape proven in
  `test_request_guard.py:63-71`; login/logout shapes untested). Layered
  with `SameSite=Lax`, which also withholds the cookie on cross-site POST.
  Either layer alone stops classic cross-site form/fetch CSRF against
  login/logout/workspace writes.
- **No Origin and no Referer → allowed** (`server/app.py:146-149`, N39 F4):
  curl/non-browser clients pass, then cookie auth applies if presented.
  Browsers send `Origin` on POST, so this is not a browser-CSRF hole, but
  it means the guard is a browser-CSRF control, not an authentication
  control; there is no CSRF token anywhere (docs `index.md:55` agree).
  Tightening is Q-G1 (N39), inherited here, not decided.
- Origin absent + Referer present: Referer origin is checked the same way
  (`:150-152,156-161`); malformed Referer → 403. A present-but-malformed
  `Origin` is 403 even with a valid Referer (Origin precedence, `:145-155`).
- Same-origin branch trusts the `Host` header (`:158-161`, N39 F3): a
  non-browser client setting `Host`+`Origin` consistently passes by
  construction; browser impact is limited (victim browser cannot forge
  `Host`, cookie is host-only). Behind a TLS terminator the scheme may
  mismatch and false-403 (or, with forwarded headers trusted by uvicorn,
  `server/main.py:10-12` passes no `proxy_headers` — unverified, no server
  run permitted). Deployment topology = Q-G2 (N39) / Q-VERCEL.
- Configured CORS origins are also guard-allowed (`app.py:156-157`) and
  CORS is credentialed (`allow_credentials=True`, `:187`), so any origin in
  `CORS_ORIGINS` is fully trusted to make credentialed POSTs. That matches
  a split-origin deployment (e.g. dev `:5173`), but note `SameSite=Lax`
  will withhold the session cookie on cross-*site* (different registrable
  domain) credentialed POST fetch — split-domain prod would need
  `SameSite=None; Secure` or same-site subdomains. Policy consequence of
  Q-VERCEL; do not "fix" the SameSite value without it.
- GET routes (`/me`, workspace reads) skip the guard entirely
  (`app.py:90`) and `Lax` sends the cookie on top-level GET navigation.
  No state-changing GET exists today; re-audit per new route (N39 F7).

## AttemptLimiter race and FIFO eviction (N39 F2, expanded)

`AttemptLimiter` (`server/auth.py:65-114`): per-process dict of
`deque[float]` timestamps, one `threading.Lock` per instance, instances on
`app.state` (`server/app.py:176-181`) — 30/60 s per IP shared by register
and login (`auth.py:59-60`; both routes use `auth_ip_limiter`,
`routes.py:90,131`), 5/900 s per email login-only (`auth.py:61-62`).
`_prune` drops events `<= now - window` and deletes emptied keys
(`auth.py:75-85`); `allowed` = prune + `len < max` under lock (`:87-91`);
`record` = prune + append under a *separate* lock acquisition (`:93-102`);
`retry_after` re-locks and ceils the oldest event (`:108-114`).

### F4 (here) — check/record race: `allowed()` then `record()` is not atomic

- Register: `allowed` (`routes.py:92`) … `record` (`:94`) — two lock
  sections with handler code between; concurrent sync-endpoint threads
  (threadpool) can both pass before either records → modest overshoot of
  the 30/60 s IP cap.
- Login IP: same shape (`routes.py:134-136`), records on *every* attempt
  including successes (shared-NAT collateral; pin semantics, test missing).
- Login email: much wider window — `allowed` at `:137`, `record` only
  *after* DB lookup + Argon2 verify at `:146`. All parallel wrong-password
  guesses launched inside the verify latency see the pre-record state and
  can exceed 5/900 s. Real-world bound is softened by the 2-permit Argon2
  semaphore (extra concurrent verifies get 429-busy, unrecorded — see
  below), but the counter itself guarantees nothing under concurrency.
  Sequential TestClient tests cannot see this (`test_auth.py:180-211`
  swaps in tiny limiters and asserts 429 only).
- Each limiter lock only makes the individual prune/check/append atomic;
  nothing composes check+record. `retry_after` after a failed `allowed`
  re-enters the lock, so the 429 `Retry-After` can theoretically describe a
  just-pruned bucket (returns `max(1, …)` floor at `auth.py:114` only when
  events remain; `:112-113` returns 0 if the key vanished — a
  `Retry-After: 0` on a 429 is possible in a race, untested).

### F5 (here) — FIFO eviction at 10 000 keys silently resets counters

`record` evicts `del self._events[next(iter(self._events))]` — the
oldest-*inserted* key, regardless of whether its events are still inside
the window (`server/auth.py:98-99`; `max_keys=10_000` default `:67`).
Insertion order is not refreshed when an existing key appends (no
move-to-end), and `_prune` deletes emptied keys, so a victim key inserted
early keeps its head position while actively accumulating failures.
Consequence (N39 F2): flooding ~10k distinct keys evicts the victim's
failure history and resets the 5/900 s counter. For the email limiter the
flood keys are attacker-chosen emails recorded on failure (`routes.py:146`)
— but every login also records the IP key first (`:136`, cap 30/60 s), so
a single-IP flood is throttled; distributed IPs (or spoofable
forwarded-for behind a trusting proxy, Q-G2) remove that bound. IP-limiter
keys are client IPs (`routes.py:91,133`): behind a proxy they collapse to
one shared bucket without header handling, or become attacker-chosen with
it. Eviction is fail-open for the flooded-out victim and fail-open for new
keys; a fail-closed alternative (deny *new* keys at cap) trades victim
lockout-reset for new-key login DoS — product choice Q-A1, not decided.

Other limiter semantics worth pinning: window edge is inclusive-prune
(event at exactly `t0+window` no longer counts, `auth.py:80`); email
bucket locks the *victim* out for 900 s after 5 failures by anyone who
knows the email (availability tradeoff; unknown emails get their own
bucket symmetric — `record` at `routes.py:146` runs for `user is None`
too); success clears only the email bucket (`routes.py:148`), and
Argon2-busy 429s record nothing on either limiter beyond the pre-recorded
IP attempt (login-busy path `:143-144` skips `:146`).

## Argon2 dummy hash, timing, enumeration

What is right:

- Login always performs exactly one `verify_password` against either the
  stored hash or the dummy (`server/routes.py:139-142`); unknown email and
  wrong password return the identical `401 "Invalid credentials"`
  (`:145-147`). Dummy is a cached real Argon2id hash
  (`server/auth.py:50-56`, `lru_cache`, asserted `$argon2id$` + stable +
  rejects a sample password at `test_auth.py:214-218`), and the
  unknown-email path is proven to call verify once with the dummy
  (`test_auth.py:221-235`). Even logging in *with* the dummy's literal
  password (`"dummy-password-for-login-timing"`, `auth.py:52`) cannot
  succeed for a ghost account: `user is None or not password_ok`
  (`routes.py:145`) still 401s. Known-vs-unknown response *body* equality
  is not asserted by any test (status only, `test_auth.py:92,234`).
- Both paths use the same process hasher (`PasswordHasher()` no-args,
  `auth.py:18`; hash `:34`, dummy `:52`), so dummy and fresh hashes share
  current-default parameters; verify cost is parameter-driven from the
  stored string. Caveat: parameters are **not pinned in repo** — they are
  argon2-cffi library defaults. After a library upgrade changes defaults,
  old stored hashes verify at old embedded params while the dummy is
  minted at new params, reopening a timing gap; there is no
  `needs_rehash` call anywhere. Pinning params is Q-A3 (needs measurement
  on target hardware, not in this audit's budget).
- Semaphore: 2 permits shared by hash+verify, non-blocking acquire
  (`auth.py:20-21,31,40`); busy sheds as `429` + `Retry-After: 1`
  (`routes.py:99-100,143-144`), proven by unit + route tests
  (`test_auth.py:238-267`). Dummy *creation* bypasses the semaphore
  (direct `_hasher.hash` at `auth.py:52`, lazy one-time) — negligible
  steady-state, but cold-start concurrent first-logins are not permit-
  bounded for that one hash.

Residual enumeration/timing surface:

- **Register enumerates accounts by design**: existing email → 
  `409 "Email already registered"` (`routes.py:95-96`, race path `:105-108`
  same body), recorded against the IP limiter first (`:94`, 30/60 s).
  Timing also differs: duplicate short-circuits *before* Argon2 hashing
  (`:95` before `:98`), new email pays full hash cost — a timing oracle
  on top of the explicit 409 even if the message were unified. Acceptable
  only if account-existence secrecy is not a requirement; generic-201 +
  verification-mail flow needs a mailer that does not exist. Q-A4.
- Login timing residuals: DB-hit vs DB-miss lookup (`:139`) is dwarfed by
  Argon2; email-limiter 429 (`:137-138`) short-circuits before verify for
  both known and unknown emails (bucket created by failures either way —
  symmetric), and itself reveals that the submitted email's bucket is
  locked. Validation 422s (bad email shape / password >128, `:44,51`)
  return before any limiter/Argon2 work — format only, not existence.
  Busy-429 reveals load state, not existence (both branches print it).
- Password policy surface (info): min 8 / max 128 chars only
  (`routes.py:44`, mirrored `auth.py:29-30` unreachable via route);
  login accepts 1–128 (`routes.py:51`). No complexity/breach-list checks
  exist; adding policy is Q-A5-adjacent product territory, not flagged as
  a defect here.
- Validation errors never echo submitted secrets: handler strips
  `input`/`ctx` (`server/app.py:198-206`), asserted for register
  (`test_auth.py:171-177`); login with empty password (422) covered by the
  same handler but untested. No logging of passwords/tokens exists in
  `server/` auth paths (guard `no logging` finding N39 F9 stands).

## Status/error map (auth-relevant)

| Case | Code | Body / notes | Source |
|---|---|---|---|
| register disabled | 403 | `"Registration is disabled"`, before limiter | `routes.py:88-89` |
| register duplicate | 409 | `"Email already registered"` (+ timing, above) | `routes.py:96,107` |
| register/login IP limit | 429 | `"Too many attempts"` + `Retry-After: <limiter>` | `routes.py:72-77,93,135` |
| login email limit | 429 | same, `Retry-After` from email bucket | `routes.py:137-138` |
| Argon2 busy (hash/verify) | 429 | same, `Retry-After: 1` | `routes.py:100,144` |
| login unknown/wrong | 401 | `"Invalid credentials"` (identical) | `routes.py:147` |
| no/expired/orphan session | 401 | three distinct strings (above) | `deps.py:29,40,43` |
| validation | 422 | list detail, `input`/`ctx` stripped | `app.py:194-206` |

## Missing negative tests (pin before/while patching)

1. `Secure` issuance: build `Settings(cookie_secure=True)` directly
   (bypassing `make_client`'s forced `"false"`), register + login assert
   `Secure`, `HttpOnly`, `SameSite=lax`, `Path=/`, `Max-Age=86400`
   (default) and **no** `Domain=`; unit-parse `COOKIE_SECURE` values
   `0/no/""` → True, `FALSE` → False (`settings.py:67`).
2. Logout `Set-Cookie` mirrors issuance flags (`Secure` when enabled,
   `HttpOnly`, `SameSite`, `Path=/`, `Max-Age=0`/expires) — today only
   `path` is passed (`routes.py:174`).
3. Raw-token replay after logout via explicit `Cookie:` header (bypass
   TestClient jar clearing): old token → 401 (server-side revocation
   proof, vs current jar-only proof `test_auth.py:58-61`).
4. Multi-session pin (until Q-A2): login twice → both tokens valid;
   logout with token A → token B still `/me` 200; logout with expired
   token → 401 and row remains.
5. Session boundaries: `SESSION_HOURS` 0/169/invalid-int → `ValueError`
   (`settings.py:36,68`; only port/origin/host rejections are tested in
   `test_settings.py:32-60`); custom 1 h → `Max-Age=3600` and DB
   `expires_at` ≈ now+1h; token with `expires_at == now` rejected
   (`deps.py:36`, needs clock control or ±1 s rows — mark flake risk).
6. Distinct 401 strings (`deps.py:29` vs `:40` vs `:43`) pinned or unified
   per Q-A6; deleted-user-with-live-session row (force FP cascade off in
   fixture) → current `:43` branch.
7. Limiter race (F4): unit test with two threads barrier-interleaved
   between `allowed()` and `record()` documenting overshoot today; after
   an atomic method lands, assert parallel burst never exceeds max.
   Login-email variant: delay `verify_password` via monkeypatch, launch
   10 concurrent wrong-password logins, count non-401 outcomes.
8. Limiter eviction (F5): `AttemptLimiter(…, max_keys=3)` — record victim
   failures, flood 3+ distinct keys, assert victim counter reset today /
   post-Q-A1 semantics (victim preserved or new keys denied) after.
9. Limiter semantics pins: window-edge prune at exactly `t0+window`;
   `retry_after` ceil/min-1 and the vanished-key `0` case (`auth.py:112`);
   successful login counts toward IP limiter (shared register+login);
   422 validation failures and disabled-registration 403 consume neither
   limiter (handler never reached / early return `routes.py:88-94`).
10. Email limiter symmetry: 5 failures for an *unknown* email → 429 on the
    6th (today known-email only, `test_auth.py:180-197`); success clears
    the bucket (fail ×4, succeed, fail ×4 more → no 429); busy-429 does
    not record an email failure (acquire both permits as in
    `test_auth.py:252-267`, then normal failures still allowed).
11. Enumeration equality: unknown-email vs wrong-password login assert
    identical status **and** JSON body **and** no `Set-Cookie`; spy counts
    exactly one verify for the known-user path too (today unknown only,
    `test_auth.py:221-235`); login with literal
    `"dummy-password-for-login-timing"` for a ghost account → 401.
12. Register enumeration pin: duplicate → 409 exact body, no cookie, no
    second user row, no session row (`routes.py:95-96`); note timing
    asymmetry in a comment — do not assert wall-clock.
13. CSRF auth shapes (join N39 missing #1/#10): cross-origin POST
    `/api/auth/login` and `/api/auth/logout` → 403 + no cookie + limiter
    untouched; no-Origin POST login allowed (pins Q-G1 carve-out);
    Origin-absent + cross-origin Referer → 403; `Host`+`Origin` spoofed
    pair currently passes guard (documents F3); configured-CORS-origin
    POST passes guard; cross-origin GET `/me` still 200 with cookie
    (guard bypass pin, read-only route).
14. Argon2 params: parse dummy vs a fresh `hash_password` output and
    assert equal cost parameters today (guards the upgrade-divergence
    caveat); after Q-A3 pinning, assert pinned values.
15. Password-change / account-deletion revocation tests: **cannot be
    written yet** — endpoints do not exist. Blocked on product spec +
    Q-DEL; list here so N42/N47 do not claim coverage.

## Patch sketch (not applied; policy-gated hunks marked)

```diff
--- a/server/auth.py
+++ b/server/auth.py
@@ AttemptLimiter: one atomic check+record under a single lock hold @@
+    def try_record(self, key: str, now: float | None = None) -> bool:
+        moment = time.monotonic() if now is None else now
+        with self._lock:
+            events = self._prune(key, moment)
+            if events is not None and len(events) >= self._max_attempts:
+                return False
+            if events is None:
+                if len(self._events) >= self._max_keys:
+                    self._prune_all(moment)      # NEW: drop expired keys first
+                if len(self._events) >= self._max_keys:
+                    return False                 # Q-A1: fail-closed new keys
+                    # (today: evict oldest-inserted, auth.py:98-99 — undecided)
+                events = deque()
+                self._events[key] = events
+            events.append(moment)
+            return True
+
+    def undo_last(self, key: str) -> None:       # rollback for busy-429 path
+        with self._lock:
+            events = self._events.get(key)
+            if events:
+                events.pop()
--- a/server/routes.py
+++ b/server/routes.py
@@ register + login IP limiter: allowed()+record() -> one call @@
-    if not ip_limiter.allowed(ip_key):
+    if not ip_limiter.try_record(ip_key):
         raise _too_many_attempts(ip_limiter.retry_after(ip_key))
-    ip_limiter.record(ip_key)
@@ login email limiter: reserve before verify, clear on success (existing) @@
-    if not email_limiter.allowed(body.email):
+    if not email_limiter.try_record(body.email):
         raise _too_many_attempts(email_limiter.retry_after(body.email))
     ...
     except auth.Argon2Busy:
+        email_limiter.undo_last(body.email)     # busy != a guessed attempt
         raise _too_many_attempts(1) from None
     if user is None or not password_ok:
-        email_limiter.record(body.email)
         raise HTTPException(... "Invalid credentials")
     email_limiter.clear(body.email)             # existing line now also
                                                 # drops the reservation
@@ logout: deletion cookie mirrors issuance flags @@
-    response.delete_cookie(SESSION_COOKIE, path="/")
+    settings: Settings = request.app.state.settings
+    response.delete_cookie(
+        SESSION_COOKIE, path="/",
+        secure=settings.cookie_secure, httponly=True, samesite="lax",
+    )
```

Coordinator notes on the sketch: the email-reserve semantics change *when*
the attempt is counted (before verify instead of after failure);
`undo_last` under concurrency pops the newest timestamp, which may belong
to a sibling attempt — count-equivalent, not identity-exact; both need the
missing tests #7/#10 first. `try_record=False` for a brand-new key at the
key cap makes `retry_after(new_key)` return 0 (`auth.py:112-113`) —
`Retry-After: 0` semantics must be decided with Q-A1 (e.g. return the
window). Deliberately **not** sketched as applied changes: pruning
all-expired-keys cost is O(n) at cap only; SameSite value, `__Host-`
prefix, `Secure`-required-in-prod validation, session rotation on login,
Argon2 parameter pinning/`needs_rehash`, register enumeration masking —
each is a Q-* below.

## Blockers / questions (flagged, never decided here)

- **Q-DEL** (roadmap stop rule): account-deletion policy — no endpoint, no
  session-revocation-on-delete spec, no test possible. Blocks only the
  deletion slice of this node.
- **Q-A1**: limiter at the 10 000-key cap — keep fail-open FIFO eviction
  (`auth.py:98-99`, victim reset), or fail-closed new keys (flood DoS on
  new emails/IPs), or evict by oldest-event with expired-first pruning?
  Plus: is check+record atomicity (sketch) accepted, given the
  reserve-before-verify semantic shift for the email limiter?
- **Q-A2**: session model — multi-device concurrent sessions (current,
  unbounded) acceptable, or login/password-change should revoke other
  sessions? No password-change endpoint exists to attach policy to.
- **Q-A3**: Argon2 parameters — pin explicit `PasswordHasher(...)` params
  (requires timing measurement on target hardware) + `needs_rehash` on
  login, or keep library defaults and accept upgrade-window timing drift?
- **Q-A4**: register enumeration — is the explicit 409 (and its timing
  asymmetry) acceptable product policy, or must registration become
  existence-blind (needs mail infrastructure that does not exist)?
- **Q-A5**: `COOKIE_SECURE=false` in production — hard-reject/warn when
  `CORS_ORIGINS`/host imply HTTPS? Tied to Q-VERCEL + Q-G2 topology.
- **Q-A6**: unify the three session 401 strings (`deps.py:29,40,43`), or
  keep diagnostic distinction for support?
- Inherited, not re-decided: **Q-G1** (no-Origin allow, N39),
  **Q-G2** (proxy/host/IP trust, N39), **Q-G5** (single-process assumption
  for in-memory limiters, N39), **Q-VERCEL** (prod URL ⇒ SameSite=None
  question + Secure coupling).

## Verdict

Core controls are sound where they exist: hashed high-entropy tokens,
absolute DB-enforced expiry, server-side logout revocation of the current
session, unified login failure with a real dummy verify, and layered
SameSite-Lax + Origin-guard CSRF resistance for browser POSTs. The gaps
are (1) the non-atomic limiter check/record with a wide email-path race
and silent FIFO eviction reset at 10k keys, (2) register-side account
enumeration by message and timing, (3) cookie-flag asymmetry on logout
plus the untestable `Secure` path under `make_client`, and (4) absent
lifecycle endpoints (password change/delete) that make "revocation on
credential change" unimplementable today. No code changed; recommended
order: land missing tests #1–#3, #7–#11, then the atomic-limiter +
delete-cookie-flags sketch, with Q-A1/Q-A2/Q-A4 answered by the product
owner before any limiter/cookie/session policy moves.
