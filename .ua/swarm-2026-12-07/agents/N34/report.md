# N34 — Service worker cache safety (static audit)

- Node: N34 per `papers/astrophysics-roadmap.tex:172-173` (SW child, deps N41+N43; acceptance: `/api` not cache-first, no stale 401 replay, SW update, offline data, no secrets in cache, no cache corruption; verifier: SW checks; e2e; generated precache check; inspection).
- Worktree: `.worktrees/pwa-ipad`, HEAD `139dce94d0d65850652b7de91845201175c484bb` (measured `git rev-parse HEAD`), clean except this node dir (`?? .ua/`).
- Method: read-only static audit (`nice -n19`), no browser, no server, no build, no gates run. Files read in full: `webapp/public/sw.js` (123 lines), `webapp/scripts/generate-sw-precache.mjs` (37), `webapp/src/lib/pwaUpdate.ts`, `webapp/src/lib/sync/client.ts`, both `vercel.json`, `package.json`, `vite.config.ts`, `e2e/09-offline-pwa.spec.ts`, existing local `webapp/dist/sw.js` measured by script. URL-semantics simulation run with `node -e` (`new URL(...)`).
- Optional patch: `patch.diff` in this dir, validated read-only: `git apply --check` → clean (3 files, +16/−7). Not applied.
- Terminal state: **static audit complete; runtime acceptance BLOCKED** (see Blockers). No claim of runtime proof.

## Verdict summary

Core requirement holds statically: same-origin `/api/**` never reaches any cache read/write path. Precache is generated, not hand-maintained, in all four build configs found. Remaining issues are defense-in-depth and deploy-process hazards, ranked below. One test-coverage gap: the e2e named "no API cache" never asserts it.

## Verified (static evidence)

### P1 — `/api/**` bypasses Cache Storage entirely (known 401-replay bug class closed)

- `webapp/public/sw.js:41` — non-GET returns before `respondWith` (browser network default): POST `/api/auth/login` (`webapp/src/lib/sync/client.ts:118-123`), POST register/logout `:106-137`, PUT snapshot `:153-156` can never be cached or replayed.
- `webapp/public/sw.js:44` — same-origin `/api` or `/api/...` returns **before** fonts (`:46`), navigate (`:58`), and cache-first (`:72`) branches. No `respondWith` ⇒ no `caches.match` read and no `put` write for API traffic. This is the correct mechanism; `fetch(..., {cache:"no-store"})` at `client.ts:48` alone would NOT bypass the SW, and the code does not rely on it alone.
- All `putBounded` call sites are unreachable for `/api`: fonts-only origins (`sw.js:46-55`), navigate (`:58-60`, bypass precedes it), cache-first guarded by same-origin + `CACHEABLE.has(request.destination)` (`:76-77`) — `fetch()` destination is `""`, never in the set (`sw.js:8`).
- The exact replay scenario is covered: unauthenticated `GET /api/auth/me` 401 (`client.ts:139-146`) is a GET, so it hits line 44 and goes straight to network; after login the same request cannot be served a cached 401. `GET /api/research-radar` (`ResearchRadarPanel.tsx:35`, no cache option set) is covered by the same bypass.
- Belt-and-suspenders: server sets `Cache-Control: no-store` on all responses (`server/app.py:208-214`), covering the HTTP cache layer (Cache API storage is not governed by this header, which is why the SW bypass is the primary control).
- Node `new URL` simulation (measured): `/api/auth/me` → bypass; `/api` → bypass; `/api/auth/me?x=1` → bypass; `/assets/../api/auth/me` → normalized `/api/auth/me` → bypass; `/api/../assets/x.js` → `/assets/x.js` → no bypass (correct: target is an asset).

### P2 — Precache is generated, fail-closed, deterministic

- Templates carry placeholders: `sw.js:2` `'astrolab-__BUILD__'`, `sw.js:4` `self.__ASTROLAB_SHELL__ || [4 fallbacks]`.
- Generator replaces both by exact-needle match and exits 1 if either needle is missing: `generate-sw-precache.mjs:21-23` (shell), `:33-35` (cache name). A template formatting drift breaks the build instead of silently shipping placeholders.
- Every build path runs it: `webapp/package.json:8` (`tsc -b && vite build && node scripts/generate-sw-precache.mjs`), `webapp/vercel.json:3`, root `vercel.json:3`, `.github/workflows/pages.yml:28-31`.
- Measured on existing local build: `webapp/dist/sw.js` has no `__BUILD__`/`__ASTROLAB_SHELL__` placeholders, `CACHE = "astrolab-37745d0668"`, SHELL = 100 entries, no `/api` entries, no `/sw.js` self-entry, no `.map` entries; 100 matches roadmap baseline (`papers/astrophysics-roadmap.tex:41`). `webapp/dist` is gitignored (`webapp/.gitignore:11`, measured `git check-ignore`), so dist hand-edits cannot be committed.
- Determinism: file list sorted (`generate-sw-precache.mjs:15`), cache hash over sorted shell names + contents + final SW text (`:24-32`).
- Registration is production-only (`webapp/src/main.tsx:29` `if (import.meta.env.PROD)`), so the raw template SW in `public/` is never registered in dev.

### P3 — Versioning / invalidation / update lifecycle

- Cache name is a content hash (`generate-sw-precache.mjs:24-35`, 10 hex chars); SW text itself is hashed (`:30`), so logic-only changes also bump the version.
- `activate` deletes every `astrolab-*` cache ≠ current, then (chain order) claims clients: `sw.js:27-33`.
- No auto-`skipWaiting`: only a window-sourced `SKIP_WAITING` message activates (`sw.js:35-37`). Update offer is consent-gated toast (`pwaUpdate.ts:6-22`); reload happens only after user consent (`pwaUpdate.ts:47-54`) — no forced reload losing work.
- Update discovery: `registration.update()` on visibility-visible (`pwaUpdate.ts:64-66`); `/sw.js` + `/index.html` served `no-cache` in `webapp/vercel.json:10-11` (host caveats in H3).

### P4 — No secrets / private responses cached

- Runtime puts require `r.ok && r.status !== 206` at all sites (`sw.js:50`, `:60`, `:76`) and same-origin + allow-listed destination (`:76`); cross-origin puts only for the two Google Fonts origins (`:46`).
- HTML served where data was expected is masked to 503 and never cached (`sw.js:73-75`) — prevents SPA-fallback poisoning of data fetches.
- `public/` contains only icons/manifest/`offline.html`/`sw.js` (10 entries, measured listing) — no env/secret material present to precache. Generator excludes `.map` (`generate-sw-precache.mjs:11`); `vite.config.ts:24` `sourcemap:false` anyway.
- No cross-origin API client exists today: all API calls are relative same-origin paths (`client.ts:46-52,105-168`; grep of `webapp/src` for `supabase.co|createClient` → 0 hits), dev proxy same-origin (`vite.config.ts:34`).

### P5 — Offline fallback

- Install precaches SHELL, tolerates per-file failures with `console.warn`, hard-fails only if `/index.html` fails (`sw.js:18-25`).
- Navigate: network-first → exact cache → `/index.html` → `/offline.html` → empty 503 (`sw.js:58-69`). `offline.html` is a standalone page (`webapp/public/offline.html:1`) and is in the generated SHELL priority (`generate-sw-precache.mjs:17`, measured present).
- Non-navigate miss+offline → 503 (`sw.js:80`); fonts miss+offline → 504 empty (`sw.js:52`). API requests never reach these (P1) and reject at network layer → `NetworkError` (`client.ts:53-55`), not a fabricated SW response.
- Runtime cache capped at 60 non-shell entries, oldest-first eviction (`sw.js:7,10-16`); precache (~100 files) is outside the cap — measured largest precached file ≈417 KB (`vendor-recharts`), total precache is a few MB.

### P6 — Push receiver sanitization (receiver only; see Q-PUSH)

- `push` handler type-guards title/body/tag and requires `url` to start with `/` and not `//` (`sw.js:88-96`); stored notification data carries the sanitized URL. `pushsubscriptionchange` failure is swallowed, resync deferred (`sw.js:113-123`).

## Hazards ranked

### H1 — MEDIUM (process): deploy path that skips the generator ships a never-invalidating SW

`sw.js:1` comment says "manual, no build step" — stale and misleading. If `public/sw.js` is ever deployed without `generate-sw-precache.mjs` (plain `vite build`, manual copy), clients get `CACHE='astrolab-__BUILD__'` forever: `activate` (`sw.js:31`) never deletes it (name never changes), fallback SHELL is only 4 files (`sw.js:4`), cache-first assets (`:72-77`) go stale indefinitely while navigations (`:59`) keep fetching fresh HTML into the same old cache. All four repo configs currently run the generator (P2), so this is a latent/process hazard, not a live bug. Patch: fix the comment (in `patch.diff`).

### H2 — MEDIUM-LOW: tolerated precache failures + instant old-cache deletion

Install warns-and-continues on any missing SHELL file except `/index.html` (`sw.js:20-23`); `activate` then deletes the old cache and claims clients (`sw.js:27-32`). A partially failed precache therefore replaces a working old cache with a holed new one, silently (console only) — offline gaps appear only when needed. Runtime `cache.put` quota errors are likewise swallowed (`sw.js:16`).

### H3 — MEDIUM-LOW (Q-VERCEL — flagged, not decided): two competing `vercel.json`, host-dependent `/sw.js` headers

- `webapp/vercel.json:8-12`: rewrite excludes `api/|assets/`, sets `no-cache` on `/sw.js`, `/index.html`, manifest; `:6` defines the `/api/research-radar` function.
- Root `vercel.json:1-11` (whole file): build runs generator (`:3`) but rewrite is `/(.*) → /index.html` (`:5-10`) with **no** `/sw.js` cache header and no functions config.
- GitHub Pages path (`.github/workflows/pages.yml:34-40`) copies `dist/` verbatim; Pages offers no repo-controlled response headers.

Which config is live depends on the Vercel project root / production host — Q-VERCEL (`papers/astrophysics-roadmap.tex:47`), owned by N35/N50. If the root config is live, `/sw.js` revalidation relies on host defaults (unverified here) and the research-radar function mapping is in question. Not decided in this node.

### H4 — LOW-MEDIUM: dismissed update → mixed-version window

User-dismissed update (`pwaUpdate.ts:17-20`) leaves the old SW in control; its navigate branch stores **fresh** HTML into the **old** cache (`sw.js:59-60`), which may reference new hashed assets absent from that cache. Online this self-heals (cache-first miss → network, `sw.js:72-77`); offline it can render new HTML with missing JS/CSS. Mitigated: waiting worker is re-offered on next load (`pwaUpdate.ts:59-63`). UX policy belongs to N35.

### H5 — LOW: `/api` bypass exactness gaps (currently saved by other layers)

`sw.js:44` requires same-origin and literal lowercase decoded-by-URL-parser path. Measured non-bypasses (node simulation): `/api%2fauth%2fme`, `/%61pi/auth/me`, `/API/auth/me`, `//api/auth/me` (host=`api`). Today these cannot poison cache because fetch/XHR `destination === ""` blocks the put (`sw.js:76`), HTML masking blocks SPA-fallback storage (`:73-74`), and server routing is case-sensitive. Residual risk appears if a future caller loads API URLs via `<script>`/`<img>`/navigation tricks or moves the API cross-origin (the same-origin condition at `:44` would then not bypass at all; still not stored, but `caches.match(..., {ignoreVary:true})` at `:72` would be consulted first for an Authorization-bearing GET). Patch: decode path, drop same-origin condition for `/api`, bypass any `Authorization`-header request (`patch.diff`).

### H6 — LOW: generator does not exclude `/api/**` from precache

`generate-sw-precache.mjs:18` excludes only `/sw.js` (+ priority/map/font suffix rules `:10-11`). Measured current SHELL has no `/api` entry, but any future `dist/api/*` file (e.g. copied from `public/`) would be precached and cache-first served. Patch: exclude `/api` prefix in generator (`patch.diff`).

### H7 — LOW: navigation caching keys include query string

Navigate puts key on the full request URL (`sw.js:60`); a future token-bearing navigation (`?code=…`, reset links) would persist the token in Cache Storage, readable by any same-origin script. No such flow exists today (auth is JSON POST, `client.ts:108-123`). Patch (optional hunk): skip navigate-put when `url.search` present; offline fallback to `/index.html` (`sw.js:65`) makes this safe.

### H8 — LOW: `notificationclick` URL check weaker than `push`

`sw.js:102` accepts any string starting with `/`, including `//evil.example/x` (measured: resolves cross-origin via `clients.openWindow`/`navigate` at `:103-110`), and `/\evil` backslash variants. The chain is currently broken upstream because `push` sanitizes before `showNotification` (`sw.js:90,96`), so `data.url` should never contain `//`. Patch: mirror the `push` check (+ backslash guard) in the click handler (`patch.diff`).

### H9 — LOW (test gap): e2e titled "no API cache" asserts nothing about `/api`

`webapp/e2e/09-offline-pwa.spec.ts:12` title claims no-API-cache; body (`:12-34`) never requests `/api` and never inspects Cache Storage. Test is also skipped unless `PWA_PREVIEW_URL` is set (`:7-10`). Patch adds a Cache Storage assertion (untested sketch — coordinator must run the gated preview e2e).

### H10 — INFO: misc correctness/perf notes

- Cache hash truncated to 40 bits (`generate-sw-precache.mjs:31`) — collision needs ~2^20 builds; acceptable, note only.
- `ignoreVary:true` on all matches (`sw.js:48,64,72`): Google Fonts CSS varies by UA subset; stale subset possible until SWR refresh (`:53` returns hit first).
- Range requests: cache hit returns full 200 ignoring `Range` (`sw.js:72`); media destinations aren't runtime-cached anyway (`sw.js:8`).
- Generator regex excludes `.woff`/`.ttf` but not `.woff2`/`.otf` (`generate-sw-precache.mjs:11`) — measured 39 `.woff2` files precached (KaTeX etc.); inconsistent but functional. Any directory named `download` at any depth is silently unprecached (`:10`).
- Generator is not idempotent on already-generated `dist/sw.js` (second run exits 1, `:22`) — fail-closed, annoying only.

## Q-PUSH — flagged, never decided

Roadmap (`papers/astrophysics-roadmap.tex:47`) reserves Q-PUSH (server-push endpoint) as an open user decision; N35 stop rule (`:176`) also gates on it. This node audited only the receiver already in `sw.js:83-123` (showNotification sanitization P6, click-handler gap H8, subscription-change resync `:113-123` which posts the subscription JSON to window clients at `:120` — required for resync, but any same-origin script can read it; inherent to the design). No endpoint, VAPID, or server-push decision is made or implied here.

## Blockers / limits

1. **Runtime proof blocked**: tasking forbids browser/server/gates; roadmap notes stock shared-browser Playwright launch fails in this session (`papers/astrophysics-roadmap.tex:47`) and the offline e2e needs a production preview (`09-offline-pwa.spec.ts:7-10`). The 401-replay scenario therefore has static evidence only. Coordinator verification: `npm run build` in `webapp/`, serve preview, run `e2e/09-offline-pwa.spec.ts` single-process, plus manual Cache Storage inspection (expect one `astrolab-<hash>` cache, zero `/api` keys; `GET /api/auth/me` 401 pre-login → 200 post-login without reload of SW).
2. **Q-PUSH** open (above). **Q-VERCEL** open (H3): production host/root config determines `/sw.js` headers and rewrite behavior.
3. Dependencies N41/N43 (roadmap `:173`): if either changes `client.ts` paths or the generator concurrently, re-verify needles (`sw.js:2,4` ↔ `generate-sw-precache.mjs:21,33`) and P1 coverage.
4. Dist measurement is of the pre-existing local build artifact in this worktree (gitignored); coordinator should rebuild and confirm `astrolab-<hash>`/SHELL count (100 at audit time) before accepting.

## Patch sketch summary (`patch.diff`, not applied)

1. `webapp/public/sw.js`: fix stale header comment (H1); `/api` bypass on percent-decoded path, any origin, plus `Authorization` header bypass (H5); skip navigate-put for URLs with query (H7, optional); mirror `//`+backslash rejection in `notificationclick` and add backslash guard in `push` (H8).
2. `webapp/scripts/generate-sw-precache.mjs`: exclude `/api` and `/api/**` from precache (H6).
3. `webapp/e2e/09-offline-pwa.spec.ts`: assert no `/api` keys in the `astrolab-*` cache (H9).

No source files were modified by this node. Acceptance of N34 requires coordinator-applied patch (or explicit rejection per hunk) plus the runtime checks in Blocker 1.
