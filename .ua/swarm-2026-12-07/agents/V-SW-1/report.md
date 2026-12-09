# V-SW-1 — Service worker /api bypass normalization + notificationclick URL validation

- Node: V-SW-1, implementation variant of N34 H5/H8 (re-verified by N47 F4). Only `webapp/public/sw.js` is changed.
- Worktree: `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `0ad98c4be1a4b860893f7808c4e029fd0bd6b354` (measured `git rev-parse HEAD`). Worktree clean before this node (`git status --short` showed only `?? .ua/`).
- Method: read-only static work; URL semantics measured with `node -e` (`new URL`, `decodeURIComponent`); patch validated with `git apply --check` and by applying to a temp copy outside the repo + `node --check`. No browser, no server, no build, no full gates. `nice -n19` used for every command.
- Optional patch: `patch.diff` in this dir, validated but **not applied** to the worktree (`git apply --numstat` → `15 3 webapp/public/sw.js`, i.e. +15/−3, one file).
- Terminal state: **patch ready for coordinator; runtime acceptance not claimed** (no browser/server allowed in this node).

## What changed (2 hunks, sw.js only)

1. **`/api` bypass (fetch, was `sw.js:44`)** — normalize `url.pathname` before comparing: percent-decode repeatedly (max 3 passes, malformed `%` aborts and keeps the last value), lowercase, then compare `=== '/api'` or `startsWith('/api/')`. Same-origin condition is kept unchanged.
2. **`notificationclick` (was `sw.js:102`)** — replace `startsWith('/')` with URL parsing against `self.location.origin`; accept only when the parsed URL is same-origin and `http:`/`https:`; pass canonical `pathname + search + hash` to `client.navigate`/`clients.openWindow`, else fall back to `/`.

The patch does **not** touch the push handler, the generator, the navigate-put query behavior, or any test.

## Measured: what `new URL` already normalizes (no decode needed)

`node -e` with base `https://app.example` (exact outputs):

```
"/assets/../api/auth/me"  -> pathname="/api/auth/me"   origin=https://app.example
"/api/./auth/me"         -> pathname="/api/auth/me"   origin=https://app.example
"/%2e/api/auth/me"       -> pathname="/api/auth/me"   origin=https://app.example
"/api?x=1"               -> pathname="/api"          origin=https://app.example
"/\\api/auth/me"         -> pathname="/auth/me"       origin=https://api
"/api%2fauth%2fme"       -> pathname="/api%2fauth%2fme"  origin=https://app.example
"/%61pi/auth/me"         -> pathname="/%61pi/auth/me"    origin=https://app.example
"/API/auth/me"           -> pathname="/API/auth/me"      origin=https://app.example
"/%5capi/auth/me"        -> pathname="/%5capi/auth/me"   origin=https://app.example
```

Facts: the parser removes dot segments, including `%2e` forms, and strips query/hash from `pathname`; it does **not** decode `%2f`/`%61`/`%41` or fold case, and encoded backslash (`%5c`) stays encoded. Literal `\` after `/` is treated as a path separator for http(s), which can flip the host (`/\api/...` → host `api`) — the parser handles that; `decodeURIComponent` never sees it.

## Bypass table: before vs after (measured simulation of both predicates)

`before` = HEAD code (`origin === base && (pathname === '/api' || pathname.startsWith('/api/'))`); `after` = patched predicate (decode loop ≤3 + lowercase + same comparison). Base `https://app.example`.

| input | parsed pathname | normalized | origin | before | after |
|---|---|---|---|---|---|
| `/api/auth/me` | `/api/auth/me` | `/api/auth/me` | app.example | BYPASS | BYPASS |
| `/api` | `/api` | `/api` | app.example | BYPASS | BYPASS |
| `/api/` | `/api/` | `/api/` | app.example | BYPASS | BYPASS |
| `/api?x=1` | `/api` | `/api` | app.example | BYPASS | BYPASS |
| `/apix` | `/apix` | `/apix` | app.example | cache | cache |
| `/api-auth` | `/api-auth` | `/api-auth` | app.example | cache | cache |
| `/api%2fauth%2fme` | `/api%2fauth%2fme` | `/api/auth/me` | app.example | cache | **BYPASS** |
| `/%61pi/auth/me` | `/%61pi/auth/me` | `/api/auth/me` | app.example | cache | **BYPASS** |
| `/API/auth/me` | `/API/auth/me` | `/api/auth/me` | app.example | cache | **BYPASS** |
| `/Api/Auth` | `/Api/Auth` | `/api/auth` | app.example | cache | **BYPASS** |
| `/%41%50%49/auth/me` | `/%41%50%49/auth/me` | `/api/auth/me` | app.example | cache | **BYPASS** |
| `/%61pi` | `/%61pi` | `/api` | app.example | cache | **BYPASS** |
| `/api%2f` | `/api%2f` | `/api/` | app.example | cache | **BYPASS** |
| `/api%252fauth` | `/api%252fauth` | `/api/auth` | app.example | cache | **BYPASS** |
| `/assets/../api/auth/me` | `/api/auth/me` | `/api/auth/me` | app.example | BYPASS | BYPASS |
| `/%2e/api/auth/me` | `/api/auth/me` | `/api/auth/me` | app.example | BYPASS | BYPASS |
| `//api/auth/me` | `/auth/me` | `/auth/me` | api | cache | cache |
| `/\api/auth/me` | `/auth/me` | `/auth/me` | api | cache | cache |
| `https://evil.example/api/auth/me` | `/api/auth/me` | `/api/auth/me` | evil.example | cache | cache |
| `/%252fapi/auth` | `/%252fapi/auth` | `//api/auth` | app.example | cache | cache |
| `/%5capi/auth/me` | `/%5capi/auth/me` | `/\api/auth/me` | app.example | cache | cache |
| `/api%zz` | `/api%zz` | `/api%zz` | app.example | cache | cache |
| `/api%2` | `/api%2` | `/api%2` | app.example | cache | cache |
| `/%` | `/%` | `/%` | app.example | cache | cache |

Every row was printed by the measured script; no row is asserted from reading the spec alone.

## Click table: before vs after (measured simulation of both validators)

`old` = `startsWith('/')`; `new` = patched parse against `https://app.example`. Accepted values are what would be passed to `navigate`/`openWindow`.

| raw `data.url` | old | new |
|---|---|---|
| `/` | ACCEPT `/` | ACCEPT `/` |
| `/tasks` | ACCEPT `/tasks` | ACCEPT `/tasks` |
| `/tasks?tab=x#h` | ACCEPT `/tasks?tab=x#h` | ACCEPT `/tasks?tab=x#h` |
| `//evil.example/x` | ACCEPT `//evil.example/x` | **REJECT → `/`** |
| `/\evil.example/x` | ACCEPT `/\evil.example/x` | **REJECT → `/`** |
| `/\t/evil.example` | ACCEPT | **REJECT → `/`** |
| `https://evil.example/x` | reject | REJECT → `/` |
| `https://app.example@evil.example/x` | reject | REJECT → `/` |
| `javascript:alert(1)` | reject | REJECT → `/` |
| `data:text/html,<x>` | reject | REJECT → `/` |
| `https://app.example/x?q=1#h` | reject | ACCEPT `/x?q=1#h` (same origin) |
| `http://app.example/x` (SW on https) | reject | REJECT → `/` (origin differs by scheme) |
| `/%5cevil.example/x` | ACCEPT | ACCEPT `/%5cevil.example/x` (see residual) |
| `?q=1` | reject | ACCEPT `/?q=1` |
| `''` | reject | ACCEPT `/` |

The two escapes fixed (`//evil.example`, `/\evil.example`) are exactly those N47 F4d measured as reaching `clients.openWindow`; `/\evil.example` also came from the push validator (`sw.js:90`), and the click boundary now rejects it regardless of what push stored. `%5c` remains an accepted same-origin path: `openWindow` resolves it as `https://app.example/%5c...`, the browser does not decode `%5c` before URL resolution, so it cannot leave the origin at this sink.

## Rationale

- **Why normalize rather than only exact-match:** the bypass is the only guard keeping API traffic out of the cache-first and navigate-put branches. The parser already folds the cheap tricks (dot segments, `%2e`, query stripping), but `%2f`, `%61`, mixed case and double-encoding survive in `pathname`, so a request the server (uvicorn decodes once) would route to `/api/...` could reach the navigate branch and be stored under the encoded URL, then be served from cache to later fetches of that exact URL. Decoding + lowercasing closes that chain. Over-bypassing (e.g. `/api%2f..%2fx`) is harmless: bypass only skips the SW, the network path is unchanged.
- **Why a bounded loop:** one decode matches the server's one decode; 3 passes cover a decoding proxy/CDN on top, and the cap bounds work. Malformed escapes abort the loop and keep the last value, so no exception can escape the fetch handler.
- **Why case-insensitive:** server routing is case-sensitive today, but case-insensitive filesystems/proxies exist; folding only widens the bypass, never breaks a request.
- **Why same-origin is kept:** cross-origin `/api` URLs (`https://evil.example/api/...`) cannot be stored in this cache (all `put` sites require same-origin or the two fonts origins), and `//api/...` parses to host `api` with pathname `/auth/me`, which path normalization cannot see. Dropping the origin condition and bypassing `Authorization` requests are part of N34's broader sketch, deliberately out of scope for this node.
- **Why click needs parsing, not prefix checks:** `startsWith('/')` is a syntactic test on an unparsed string; the URL parser is the same authority `openWindow` uses. Parsing once, requiring same-origin http(s), and forwarding only the canonical path makes the check and the sink agree. `target.origin === self.location.origin` already implies the scheme, the explicit protocol test documents the intent.
- **Why no test change:** existing tests are untouched; none was weakened or removed.

## Verification (exact evidence)

- `git apply --check .ua/swarm-2026-12-07/agents/V-SW-1/patch.diff` → exit 0 (`git apply --check: OK`).
- `git apply --numstat ...` → `15	3	webapp/public/sw.js`.
- Temp copy outside the repo: `git apply patch.diff` succeeded, `node --check` on the patched `sw.js` → `patched syntax OK`.
- `node --check webapp/public/sw.js` (unpatched) → `original syntax OK`.
- Worktree after this node: only `?? .ua/swarm-2026-12-07/agents/V-SW-1/` (no source modification).

## Residuals / notes for coordinator

- Triple-plus encoding beyond 3 decode passes still misses (measured `/api%252fauth` → bypass after 2, cap is 3); server decodes once, so this is already beyond server parity.
- `/%252fapi/...` normalizes to `//api/...` and does not bypass; it is not a `/api` route for the server either.
- Push handler still uses its own `startsWith('/')` filter; the click handler is now the canonical trust boundary before `openWindow`/`navigate`, so this is defense-in-depth complete at the sink. Optionally mirror the parser check in `push` later.
- H6 (generator `/api` exclusion), H7 (navigate-put query), H9 (e2e assertion) remain N34/N47 items, not in this patch.
- Runtime behavior of the SW itself was not exercised (no browser/server in this node); the predicates were measured in node, the file was syntax-checked after applying the patch.
