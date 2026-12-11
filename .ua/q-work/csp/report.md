# Q-CSP — report-only Content-Security-Policy

Adopted by owner 2026-12-11 (report-only first, N47 F3). Worktree HEAD `fdc490c`.

## Policy shipped

Header `Content-Security-Policy-Report-Only` on every FastAPI response (set in the
existing `security_headers` middleware in `server/app.py`, so success, 4xx and
unhandled-500 paths all carry it; no enforcing `Content-Security-Policy` header is
sent):

```
default-src 'self'; script-src 'self' 'sha256-SZMTzv0ydx4279zJ9bnY9/FcYbpBgS71HeN6vMDigao='; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; report-uri /api/csp-report
```

## Directive justification from actual usage

| Directive | Value | Measured evidence |
|---|---|---|
| `default-src` | `'self'` | Fallback for `manifest-src` (`/manifest.webmanifest`), `worker-src` (`/sw.js` registered in prod by `registerServiceWorker`, main.tsx:33), `media-src` (no audio/video in src). All app assets are same-origin. |
| `script-src` | `'self'` + sha256 hash | Production build: external module scripts (`/assets/*.js`) plus exactly one inline classic script, the theme bootstrap in `webapp/index.html:9-26`. Its exact text content hashes to `sha256-SZMTzv0ydx4279zJ9bnY9/FcYbpBgS71HeN6vMDigao=`; verified identical in `webapp/dist/index.html` (same digest), so the Vite build preserves it verbatim. KaTeX is used only as `renderToString` (`katexLoader.ts`), no eval/wasm: `grep eval(|new Function` over src = 0 hits. |
| `style-src` | `'self' 'unsafe-inline'` | `'self'`: Vite-bundled CSS (index.css, tokens, neumorphism, observatory, KaTeX CSS). `'unsafe-inline'` is required by measured usage: 2 inline `<style>` elements (`MarkdownPreview.tsx:28`, `JournalExportPanel.tsx:40`), the inline `<style>` in `webapp/public/offline.html`, 57 `style={{...}}` attribute sites in `webapp/src/**/*.tsx` (style attributes fall back to `style-src`), and KaTeX's inline style attributes (vlist struts). Removing it needs a nonce/hash rollout or a style refactor. |
| `img-src` | `'self'` | No `data:image` URI anywhere in `webapp/src` or `webapp/public` (grep = 0), no remote `<img src="http...">`. Icons/manifest PNGs are same-origin. `data:` is intentionally omitted so any future data-URI shows up as a report. |
| `font-src` | `'self'` | Fonts come from `@fontsource` imports (Chakra Petch, Sora, JetBrains Mono) and `katex.min.css`, all bundled by Vite into same-origin assets. No `@font-face` is declared in `webapp/src`/`webapp/public`; no Google Fonts or remote font host. |
| `connect-src` | `'self'` | Only same-origin requests in app code: `fetch("/api/research-radar")` (`ResearchRadarPanel.tsx:40`), sync client paths (`src/lib/sync/client.ts:50`). No `WebSocket`/`EventSource` in src. Dev: Vite proxies `/api` to `127.0.0.1:8000` (vite.config.ts), so API calls stay same-origin; the HMR websocket is dev-only and not delivered by this API header. |
| `frame-ancestors` | `'none'` | No `<iframe>` in src or public HTML; nothing in the app embeds itself. Note: browsers ignore `frame-ancestors` in report-only policies, so this directive only takes effect at enforcement (see below). |
| `base-uri` | `'self'` | `index.html` has no `<base>`; restricts injected base elements. |
| `form-action` | `'self'` | All form submissions are same-origin (auth/planner) or JS-handled; external links use `window.open`/`href` navigation, which `form-action` does not govern. |
| `object-src` | `'none'` | No `<object>`/`<embed>` usage. |
| `report-uri` | `/api/csp-report` | Legacy but universally supported (Chrome, Firefox, Safari) without extra header plumbing. `report-to` would need a `Reporting-Endpoints` header; upgrade path is documented below. |

## Report endpoint

`POST /api/csp-report` (defined in `server/app.py`, `include_in_schema=False`):

- accepts `application/csp-report` (legacy `{"csp-report": {...}}`) and
  `application/reports+json` (array of `{"type": "csp-violation", "body": {...}}`);
- always answers `204 No Content`, never stores anything (no DB write);
- logs one `WARNING` per report through `logging.getLogger("server.app")` with only
  six fields: `document-uri`, `blocked-uri`, `effective-directive`, `source-file`,
  `line-number`, `disposition`. Values are stripped of query string and fragment,
  non-printable characters are removed and each value is truncated to 120 chars.
  `referrer`, `original-policy`, `user_agent`, `sample`/`script-sample` and status
  codes are never logged. Unparseable bodies log only the byte count.
- the request passes the existing `RequestGuardMiddleware` unauthenticated: CSP
  reports carry no cookies, and the guard allows cookie-less unsafe requests.

## Files changed

- `server/app.py` (+77): policy/aliases constants, sanitizers, report logger,
  header in `security_headers`, `/api/csp-report` route.
- `server/tests/test_app.py` (+133): 6 new tests.

## Verification

```
$ nice -n19 <venv>/bin/python -m pytest server/tests -q -o addopts="" -p no:warnings
........................................................................ [ 61%]
..............................................                           [100%]
118 passed in 11.41s

$ nice -n19 <venv>/bin/python -m pytest tests -q -o addopts="" -p no:warnings
.........................................                                [100%]
41 passed in 1.08s

$ nice -n19 <venv>/bin/python -m pytest server/tests/test_app.py -k csp -v
server/tests/test_app.py ......                                          [100%]
6 passed, 6 deselected in 0.05s

$ nice -n19 <venv>/bin/python -m ruff check server
All checks passed!

$ nice -n19 <venv>/bin/python -m ruff format --check server
21 files already formatted
```

New tests: policy parses with expected directives and no enforcing header;
report-only header present on 404/403/422; script hash matches the inline
bootstrap recomputed from `webapp/index.html`; legacy report logged sanitized
(no e-mail, token, sample or original policy); `report-to` shape accepted;
malformed body ignored with 204.

## What would block enforcement later

1. **Host-side delivery (Q-VERCEL).** The FastAPI header covers API responses
   (JSON) only. The SPA document is served by Vercel static hosting, so the policy
   protects the app only once it is also delivered on `index.html` (vercel.json
   headers). The repo has two competing `vercel.json` configs; which one is live
   determines whether `/api/*` is even reachable. No host-side file was touched
   here (Q-VERCEL remains owner-decided).
2. **`script-src` hash drift.** Any edit of the theme bootstrap in
   `webapp/index.html` invalidates the hash (a test recomputes it and fails).
   In dev, the Vite React-refresh preamble is an inline module script and would be
   reported; that is dev-only noise.
3. **`style-src 'unsafe-inline'`.** Still needs removal for a strict policy:
   nonces/hashes for the two `<style>` blocks + offline.html, a refactor of the 57
   style attributes, and KaTeX's inline styles.
4. **`frame-ancestors` is ignored in report-only.** Clickjacking protection only
   arrives at enforcement (or via `X-Frame-Options`, not set; COOP same-origin is).
5. **`report-uri` is deprecated** in favor of `report-to` + `Reporting-Endpoints`;
   migrate when the delivery header lands.
6. **Service worker skew.** `sw.js` precaches the shell; a cached old
   `index.html`/assets can pair with a new policy (or vice versa) until the SW
   updates, producing stale reports after a deploy.
7. **Report content.** Document paths are logged (query/fragment stripped); if a
   route path ever embeds user data, the field list must be narrowed again.
