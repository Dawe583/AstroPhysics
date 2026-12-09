# B2-HEADERS — API response security headers (implementation node)

- Source finding: N47 report F3 (`.ua/swarm-2026-12-07/agents/N47/report.md:145-166`)
  — no CSP/security headers anywhere; server set only `Cache-Control: no-store`.
- Worktree: `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD at start **`8cee8e1`**
  (N47 measured at `7409b6c`; anchors re-verified at `8cee8e1`).
- Method: `nice -n19`, single process. Applied the patch in the worktree, ran
  only `server/tests/test_app.py` with
  `/Users/dawe/Developer/AstroPhysics/.venv/bin/python -m pytest server/tests/test_app.py -q`,
  then reverted the source files (`git checkout -- server/app.py server/tests/test_app.py`;
  `git status --porcelain` afterwards: clean). No commit, push, install, server,
  build, or full gate. Only `report.md` + `patch.diff` remain written.

## Change

`server/app.py:208-220` (was `:208-214`): the `no_store` HTTP middleware is
renamed `security_headers` and now sets five headers on every response it wraps.

| Header | Value | Rationale | Breakage analysis |
|---|---|---|---|
| `Cache-Control` | `no-store` | pre-existing behavior, kept | none — unchanged |
| `X-Content-Type-Options` | `nosniff` | stops MIME sniffing if a response is ever interpreted as HTML/script | none — every route returns `application/json` or empty bodies; the app serves no HTML/static files |
| `Referrer-Policy` | `no-referrer` | API URLs never need to leak as referrers to third parties | none — tokens are cookies, not URL segments; no redirects exist in the server |
| `Cross-Origin-Opener-Policy` | `same-origin` | isolates any top-level browsing context opened on an API URL | none for API JSON: COOP is a document-response policy, ignored by `fetch`/XHR; only matters if an API URL is opened as a document. The SPA document is not served by FastAPI, so no SPA navigation gets this header |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | minimal deny-list for powerful features the app never uses | none — measured no `getUserMedia`/`mediaDevices`/`geolocation` use in `webapp/src`. Notifications/push (used: `FocusTimer.tsx:93`, `push.ts:93`) are not Permissions-Policy features and are not named here |

The middleware is added last in `create_app`, i.e. it is the outermost user
middleware, so it also covers RequestGuard rejections (403), validation
handlers (422), 404s and CORS preflight. Proven by the new test below.

## HSTS: deliberately NOT added

`Strict-Transport-Security` is only meaningful over HTTPS and RFC 6797 §7.2
says a host MUST NOT send it over non-secure transport (browsers ignore it
there). This app can legitimately run on plain HTTP (`uvicorn` without TLS,
LAN/iPad use, `COOKIE_SECURE=false` in dev/test), and the ASGI app cannot
reliably know its external scheme (it would have to trust the `Host` header or
proxy headers). Adding HSTS unconditionally would either be a no-op or pin a
host to HTTPS wrongly. If the coordinator wants it, it belongs at the
deployment/proxy layer with a known HTTPS hostname → `Q-HSTS` (host-gated,
same family as `Q-VERCEL`).

## CSP: no page policy added → stays `Q-CSP`

Measured: `server/app.py` has **no static mount** (`grep -n "StaticFiles|static|mount|FileResponse|HTMLResponse" server/` → 0 hits), so FastAPI serves JSON only and a CSP on API responses would be inert noise. The SPA is served host-side (`webapp/vercel.json`, root `vercel.json`), where a blind `default-src 'self'` **would** break current app behavior:

- `webapp/index.html:9-23` runs an inline theme-bootstrap script before paint
  (needs a hash/nonce or `'unsafe-inline'`).
- 19 files under `webapp/src` use inline `style={{…}}` props (motion
  components, `MarkdownPreview.tsx:8` inline `<style>`) → `style-src` needs
  hashes/`'unsafe-inline'` or a nonce rollout.
- KaTeX CSS (`katex/dist/katex.min.css`, imported by `MathFormula.tsx:3`,
  `markdown.ts:3`) carries `@font-face`; `@fontsource/*` fonts are self-hosted
  (`main.tsx:6-15`) → `font-src 'self'` is fine, but `data:` may still be
  needed by some KaTeX builds.
- The service worker (`webapp/public/sw.js`) caches same-origin assets; an
  off-by-one CSP directive would surface as offline-only breakage, hardest to
  observe.

Recommendation carried forward: deliver CSP host-side (`vercel.json` headers),
**report-only first**, then enforce after triage → `Q-CSP` (N47 already filed
it; this node confirms it cannot be resolved inside `server/app.py`).

## Tests

Added `test_security_headers_on_success_and_error_responses` in
`server/tests/test_app.py:23-39` plus the `_SECURITY_HEADERS` table
(`:7-13`). It asserts the five headers on a 200 (`/health`), 404 (`/missing`),
403 (RequestGuard: `POST /health` with `Origin: https://evil.example`) and 422
(`POST /api/auth/login` with `{}`), and asserts `strict-transport-security`
is absent (locks in the HSTS decision above). Existing tests untouched.

Command and output (with the patch applied):

```
$ nice -n19 /Users/dawe/Developer/AstroPhysics/.venv/bin/python -m pytest server/tests/test_app.py -q
.....                                                                    [100%]
=============================== warnings summary ===============================
../../.venv/lib/python3.14/site-packages/fastapi/testclient.py:1
  /Users/dawe/Developer/AstroPhysics/.venv/lib/python3.14/site-packages/fastapi/testclient.py:1: StarletteDeprecationWarning: Using `httpx` with `starlette.testclient` is deprecated; install `httpx2` instead.
    from starlette.testclient import TestClient as TestClient  # noqa

../../.venv/lib/python3.14/site-packages/starlette/testclient.py:53
  /Users/dawe/Developer/AstroPhysics/.venv/lib/python3.14/site-packages/starlette/testclient.py:53: DeprecationWarning: The anyio.abc.BlockingPortal alias is deprecated, use anyio.from_thread.BlockingPortal instead.
    _PortalFactoryType = Callable[[], AbstractContextManager[anyio.abc.BlockingPortal]]

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
```

5 passed (4 pre-existing + 1 new). Warnings are pre-existing dependency
deprecations, unrelated to this change.

## Known limits

1. Unhandled 500 responses are generated by Starlette's outermost
   `ServerErrorMiddleware`, outside any user middleware, so they cannot carry
   these headers without wrapping the whole app; they are plain-text, bodyless
   by default, so the residual is minimal. Documented, not fixed.
2. Only `server/tests/test_app.py` was run (task budget); no full server
   suite, no browser/render check of host-side CSP (none was added there).
3. Real-browser behavior of COOP on API URLs was not exercised; the analysis
   rests on COOP being a document-level policy that JSON consumers ignore.

## Q flags (unchanged ownership)

- `Q-CSP` — host-side CSP strictness/rollout (report-only first, inline
  script/style hashes). Not decidable in `server/app.py`.
- `Q-HSTS` (new note, host-gated) — only if a guaranteed-HTTPS deployment
  wants HSTS at the proxy/host layer.
- `Q-VERCEL` — which `vercel.json` is live determines where CSP would land.

Terminal state: implementation **complete** for the API-side headers; patch
applied, tested, reverted from the worktree; CSP/HSTS remain coordinator
decisions.
