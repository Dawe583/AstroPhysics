# N47 — Security review: trust boundaries and safe rendering (static, read-only)

- Node: N47 per `papers/astrophysics-roadmap.tex:211-212` — "Trust boundaries and
  safe rendering"; scope server/webapp/SW/persistence/sync/source content/diff;
  acceptance "no injection; no auth bypass; no secret leakage; safe markdown;
  no SW cache poisoning; no untrusted instructions"; deps N39, N40, N41, N48
  (N40 report absent at node start — measured dir listing; its logout-cookie
  fix landed mid-audit as `c090d07`, see §F6. N41's prune-in-try fix landed as
  `7409b6c`, not re-audited here).
- Inputs honored: N34 (SW), N38 (sync), N39 (guard), N17 §5/S3 (link safety),
  N24 (user/feed URL finding at `useDashboard.ts:633-635,729` in its tree —
  lines verified current below). Roadmap reserves Q-DEL/Q-COPY/Q-VERCEL/
  Q-PUSH/Q-PENTAD (`papers/astrophysics-roadmap.tex:47`); every undecided
  point below is a `Q-*` flag, never a decision by this node.
- Method: static local-code audit only, `nice -n19`, single process. No
  server, browser, install, build, or gates run; no external target touched.
  Grep "scans" today = pattern inventories (0-hit claims measured, listed per
  finding). Per roadmap stop rule (:212): this scan does **not** replace
  tests — every fix sketch needs coordinator-side negative tests (§Tests).
- HEAD measured at final anchor check: `7409b6c` (HEAD moved twice during
  this audit under parallel swarm work; all file:line anchors below were
  re-grep-verified at `7409b6c`). Tree otherwise untouched by this node;
  `.ua/` untracked dirs belong to sibling nodes.
- No `patch.diff`: sketches are embedded per finding (N17 precedent) because
  F1's scheme policy is Q-gated and HEAD is moving under parallel nodes.
  Untrusted content (seed data, feed items, imported files) was treated as
  data throughout, never as instructions.

## Verdict summary

No clickless XSS, auth bypass, SQL injection, prototype pollution, or secret
leak was found statically. The one real boundary failure is **unchecked URL
schemes in rendered anchors** (F1, MEDIUM): a `javascript:`/`data:`/
protocol-relative href planted via the third-party Radar feed or via
synced/imported dashboard state renders as a benign-looking link and executes
on click in app origin. Everything else is defense-in-depth: a sound but
fragile home-grown markdown sanitizer with no DOMPurify and no CSP anywhere
(F2/F3), SW residuals already ranked by N34 and still present verbatim (F4),
and N40/N39-owned auth/guard residuals cross-referenced, not re-decided (F6).

## Findings ranked

### F1 — MEDIUM: no scheme allowlist on user/feed URLs rendered as anchors

**Rationale.** Click-activated `javascript:` navigation runs in app origin
(worst case full session actions: read/overwrite snapshots via the
httponly cookie — the cookie itself is not readable, which caps theft but
not account actions). Two distinct trust sources reach the same sink class:

| Source (trust) | Hydration / fetch proof | Sink proof |
|---|---|---|
| Radar feed — 3rd-party Apify dataset, least trusted | server passthrough `webapp/api/research-radar.js:27` (`items: await dataResponse.json()`, no field/scheme filter); client `ResearchRadarPanel.tsx:35-36` takes JSON as `RadarResponse` | `ResearchRadarPanel.tsx:78` `<a href={item.url} …>` — any string scheme renders |
| Dashboard state via sync pull / file import / cross-tab storage | `useDashboard.ts:636` (resource url), `:731` (library url), `:542-547` (`hydrateLink` href) — all `typeof x === "string"` only; entry points: storage event `:1106-1132`, `importState` `:1168-1185` (file import `SettingsModal.tsx:168-180`; sync pull `syncStore.ts:64-71` replace-import) | `ProjectsPage.tsx:196` `href={l.href}`; `ResourcesPage.tsx:196` `href={r.url}` (also user-typed at `:105-111`, `url.trim()` only); `ResearchPage.tsx:410` `href={resource.url}`; `LibraryPanel.tsx:118` `href={link}` where fallback is raw `i.url` (`:98`, only when no doi/arxiv) |
| Bundled catalog/observatory JSON (repo-trusted today) | unchecked cast `catalog.ts:17` (`raw as PaperCatalogEntry[]`); `ObservatoryPage.tsx:4` static import | `CatalogPanel.tsx:82` `href={entry.url}`; `ObservatoryPage.tsx:235` `href={item.url}` |

Measured today (this session): bundled data is clean — paper-catalog 281
rows / recent-results 12 rows, all `https:` URLs, 2 hosts each. So the
bundled rows are LOW residual (a future poisoned export would render
unchecked); the Radar and state-import rows are the live boundary.

Notes that bound the claim: React renders all other fields (titles,
annotations, abstracts — `ResearchRadarPanel.tsx:75-77`, `LibraryPanel.tsx:109-114`,
`CatalogPanel.tsx:68-72`) as text nodes, so no clickless HTML injection via
these objects. Builder-generated links are safe: `encodeURIComponent`
prefixes (`externals.ts:2,5,16`), regex-extracted arXiv ids (`:14-15`),
fixed `https://doi.org/` prefix (`:13`, `LibraryPanel.tsx:98` — cannot leave
the doi.org host; segment is unencoded but host-bound), https constants
(`externals.ts:19-26` incl. Simbad now https; DMG const `lib/install.ts:1`).
Exploit still needs a victim click on a trusting label ("Otevřít zdroj" /
"Zdroj" / "Otevřít primární zdroj") — no auto-execution — hence MEDIUM, not
HIGH. `data:text/html` top-level navigation is blocked by modern browsers;
`javascript:` and `//host` protocol-relative are not. Prefix string checks
would be bypassable (`java\tscript:` tab-stripping in URL parsing), so the
fix must parse, not prefix-match.

**Patch sketch (F1).** Scheme policy itself is `Q-URL-SCHEME` (https-only
vs http+https — N17's `Q-N17-HTTPS-ONLY` still open); sketch shows https-only:

```ts
// new helper (home: webapp/src/lib/url.ts), used at hydrate AND render
export function safeWebUrl(u: string | undefined | null): string | null {
  if (!u) return null;
  try {
    const url = new URL(u);
    return url.protocol === "https:" ? url.href : null; // Q-URL-SCHEME may add "http:"
  } catch { return null; }
}
// useDashboard.ts hydrateLink/hydrateResource/hydrateLibrary:
//   ...(safeWebUrl(url) ? { url } : {})            // drop field, keep item
// sinks (Radar :78, Catalog :82, Observatory :235, Projects :196,
//   Resources :196, Research :410, Library :118 fallback):
const url = safeWebUrl(item.url);                  // render link iff non-null,
//   else existing honest no-link text ("Bez odkazu", ResourcesPage precedent)
// server radar (defense in depth): map items to known fields + safeWebUrl(url) in research-radar.js:25-28
```

Gate at hydrate drops poisoned values at rest (incl. server-stored synced
payloads, F5); gate at render covers the feed path that bypasses hydration.

### F2 — LOW-MEDIUM: markdown preview relies solely on home-grown escaping; no DOMPurify, thin negative battery

**Proof of current soundness (no bypass found).** Sole markdown sink:
`MarkdownPreview.tsx:9-10` (`dangerouslySetInnerHTML`, comment claims
"vlastní sanitizovaný renderer"). Renderer `markdown.ts`: input is
HTML-escaped **first** (`:59`, escaping `&<>"'` at `:4-11`); only
renderer-generated tags are inserted afterwards (`<strong>/<em>/<code>/<a>`,
`:47-49`). Link hrefs match `https?://` only (`:49`) on escaped text, so a
`"` in the source is `&quot;` and cannot terminate the attribute; code-span
text restored into hrefs (`:51-52`) and `<code>` bodies (`:53`) is likewise
escaped source text. KaTeX runs with `trust: false` (`:18`), and the
error fallback interpolates `source`, which is a match from the already-
escaped string (`:23,45-46`) — safe. Second sink `MathFormula.tsx:36-49`
same pattern (`trust: false` `:41`, fallback renders `tex` as React text
`:55`); its `tex` inputs are bundled/internal constants (grep of callsites:
lab/viz/learn data, no hydrated user state found). DOMPurify: 0 hits in
`webapp/src` and not in `package.json:17-38`. No `eval`/`new Function`/
`document.write`/`insertAdjacentHTML` anywhere in `webapp/src` (grep 0).
Input reach: `.md` import → notes (`NotesTools.tsx:17-28`), preview shows
`notes[0].content` (`:60-63`); synced/imported notes take the same path.

**Residual risk.** One ordering slip (future raw-HTML feature, unescaping
before linkify, new sink) turns this into stored XSS with session actions
(F1 impact class) — nothing downstream (no DOMPurify, no CSP, F3) catches
it. Existing battery (`markdown.test.ts:5-31`, 6 cases: code-in-href, NUL
sentinel, KaTeX-annotation linkify, apostrophe, `$` in href, code in label)
has no negative cases for script/img-onerror payloads, `javascript:` links,
attribute-breakout attempts, or `\href`-in-TeX.

**Patch sketch (F2).** `Q-MD-SANITIZER` decides dep-vs-keep. Either way,
pin the negative battery first (cheap, no dep):

```ts
// markdown.test.ts additions (expected: no live tag/attr survives)
renderMarkdownLite('<img src=x onerror=alert(1)>')        // stays &lt;img…
renderMarkdownLite('[x](javascript:alert(1))')           // no <a at all
renderMarkdownLite('![x](https://e.com/a.png)')           // no <img> (no image syntax)
renderMarkdownLite('[x](https://e.com/"onclick="alert(1))') // href cannot break out
renderMarkdownLite('$\\href{javascript:alert(1)}{x}$')   // KaTeX trust:false -> fallback span (escaped)
```

If the battery is adopted, the keep-renderer option is defensible; a
DOMPurify post-pass (`DOMPurify.sanitize(html)`) is the belt-and-suspenders
alternative — coordinator's call, flagged not decided.

### F3 — LOW-MEDIUM: no security headers or CSP on either tier

**Proof.** Server sets only `Cache-Control: no-store`
(`server/app.py:213`). Grep for `Content-Security-Policy|X-Content-Type-
Options|nosniff|Strict-Transport|Referrer-Policy|X-Frame|frame-ancestors`
over `server/`, `webapp/index.html`, `webapp/public/`, both `vercel.json`,
`vite.config.ts` → 0 hits (measured). `webapp/vercel.json:9-12` sets only
cache headers; root `vercel.json` sets none (host choice is Q-VERCEL).

**Impact bound.** API responses are JSON `application/json` (sniffing risk
low); framed app loads without the Lax cookie on cross-site subresource
GETs, limiting clickjacking to logged-out UI. Main cost: F1/F2-class bugs
face no second line of defense, and any future HTML-serving route inherits
no protections.

**Patch sketch (F3).** Cheap API-side now (no breakage expected):
`X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` in the
`no_store` middleware (`app.py:208-214`). Host-side (Q-VERCEL-gated):
`frame-ancestors 'self'`, and CSP rolled out report-only first — strict CSP
must be measured against the inline `<style>` in `MarkdownPreview.tsx:8`,
inline styles from motion components, and KaTeX fonts; do not guess a
policy blind. `Q-CSP`.

### F4 — LOW: SW cache-poisoning residuals — N34 H5/H6/H7/H8 still present verbatim at HEAD

Re-verified at `7409b6c`: bypass is exact-string same-origin
`sw.js:44`; node `new URL` simulation this session (local strings only):

```
/api/auth/me        -> bypass=true     /api%2fauth%2fme  -> bypass=false
/%61pi/auth/me      -> bypass=false    /API/auth/me      -> bypass=false
//api/auth/me        -> host=api, bypass=false
/assets/../api/auth/me and /api/./auth/me -> normalized, bypass=true
https://evil.example/api/auth/me -> cross-origin, bypass=false (no /api bypass at all)
```

Why still LOW (N34 §H5 mitigation stack, all re-read at HEAD): non-GET
returns at `:41`; runtime puts need same-origin + destination in
`CACHEABLE` (`:76-77`, fetch destination `""` never stores); SPA-fallback
HTML masked to 503 (`:73-75`); server `no-store` covers HTTP cache.
Residuals: (a) encoded/case variants skip the bypass and consult
`caches.match(ignoreVary:true)` first (`:72`) — poison needs a stored entry
under that exact URL, none constructible today; (b) generator excludes only
`/sw.js` (`generate-sw-precache.mjs:18`), so a future `dist/api/*` file
would be precached (H6); (c) navigate-put keys include query strings
(`sw.js:60`, H7 — no token-in-URL flow exists); (d) `notificationclick`
accepts any `/…` incl. `//evil.example` and `/\evil` (`sw.js:102`, `openWindow`
`:109`), and `push` validation (`:90`) also passes `/\evil.example` —
backslash resolves as protocol-relative in URL parsing (H8). Push receiver
is otherwise guarded (type checks `:88-96`).

**Patch sketch (F4).** Adopt/reference N34's `patch.diff` hunks (decode
path before `/api` test, drop same-origin condition for `/api`, bypass
`Authorization` requests, exclude `/api` in generator, skip query-bearing
navigate puts, mirror `//`+backslash rejection in click handler **and**
push). Not re-issued here: N34's diff was written against the same
`sw.js` text still at HEAD; coordinator re-checks `git apply --check`.

### F5 — LOW: server stores sync payloads opaquely; import paths have no size cap

Server side is a blob store by design: `payload: Any` (`workspace.py:29-31`),
stored verbatim (`:117-119`), returned verbatim (`:99,172`). Bounds exist
and are good: slot allowlist regex (`:22`), 512 KiB post-serialization cap
(`:23,124-125`), 1 MiB guard + depth 32 in `app.py:25-26,111-128`, ownership
scoped by `user_id` on every query. Consequence: a poisoned snapshot
(planted by a compromised same-account device) persists server-side and
re-infects each pulling device — client hydration is the only validator.
That is precisely why F1's gate belongs at hydrate-time. File-import paths
add a self-DoS corner: `SettingsModal.tsx:168-180`, `TasksPage.tsx:133-146`,
`noteFile.ts:19-26` read whole files with no size check (user picks the
file; impact = tab freeze only). Prototype pollution was checked and not
found: hydration builds whitelisted literals field-by-field
(`useDashboard.ts:769-796` and per-item hydrators), `JSON.parse` `__proto__`
keys never spread into state, habit-day/`srs.ts` `sanitizeCards`
assignments can only shadow the local object's proto, never
`Object.prototype`.

**Patch sketch (F5).** F1 hydrate gate (above). Optional import cap:
reject `file.size > 2 MiB` before `readAsText` in the three readers —
threshold is `Q-IMPORT-SIZE` (legit backups may exceed sync's 512 KiB).

### F6 — INFO (cross-ref, N40-owned): auth/session residuals; one item cleared mid-audit

Positives re-verified: httponly+Lax+configurable Secure cookie
(`routes.py:60-69`, default secure `settings.py:27,67`); only SHA-256 of
32-byte random tokens stored (`auth.py:117-124`); dummy-hash login path
(`auth.py:50-56`, `routes.py:140`); fresh token minted on login/register
(`routes.py:109,151` — no fixation); logout revokes the token row and —
**fixed at `c090d07` during this audit** — the deletion cookie now mirrors
flags (`routes.py:175-181`), closing the residual I initially recorded.
Client keeps no tokens (cookie-only, `client.ts:47-48` same-origin+no-store;
N38 §6 confirms no SW 401 replay for these literal paths).

Residuals belong to N40 (pending; roadmap `:191` acceptance "no
enumeration; logout revocation"): register 409 reveals existing emails
(`routes.py:95-96`, in tension with that acceptance — `Q-N40-ENUMERATION`);
login purges only expired tokens, other live sessions survive (`:150`);
Argon2-busy 429 precedes credential verdict (`:99-100,143-144`, timing
oracle class); limiter check/record race + 10k FIFO eviction and
per-process scope (N39 F2); Host-derived same-origin and
missing-Origin carve-out (N39 F3/F4, `app.py:144-161`); no general
unsafe-method rate limit (N39 F1). No full re-audit here — N40 owns proofs.

### F7 — INFO/LOW: dependency inventory (versions only; no audit-DB claims)

Declared ranges, `webapp/package.json:17-38` (runtime) and `:40-54` (dev).
Lockfile exists (`webapp/package-lock.json`, measured `ls`). `npm ci` is
used by Pages CI (`.github/workflows/pages.yml:30`) but root `vercel.json:3`
build uses `npm install` (drift-capable; host choice Q-VERCEL).

| Dep (declared) | Surface relevant to this review |
|---|---|
| `katex ^0.18.7` (`:26`) | Renders untrusted TeX into both `dangerouslySetInnerHTML` sinks; mitigated by `trust:false` at both callsites (F2). Highest-value dep to keep current. |
| `react ^19.2.8`, `react-dom ^19.2.8` (`:30,32`) | Text-escaping is the main injection defense (F1/F2 positives). |
| `@tanstack/react-query ^5.102.8` (`:24`) | **Zero uses** — grep `react-query\|useQuery\|useMutation\|QueryClient` over `webapp/src` = 0 hits (measured). Dead dependency; removal shrinks surface. |
| `recharts ^3.10.1` (`:34`), `framer-motion ^13.2.0` (`:25`), `sonner ^2.0.8` (`:36`), `vaul ^1.1.2`, `@radix-ui/react-tooltip ^1.2.16`, `@number-flow/react ^0.6.2` | Render data as React text/SVG; no `dangerouslySetInnerHTML` outside F2's two sinks (grep measured). |
| `react-router-dom ^7.18.3` (`:33`), `zustand ^5.0.15` (`:38`), `date-fns ^4.4.0` (`:27`), `tailwindcss ^4.3.3` + `@tailwindcss/vite` (`:28,37`), `clsx`, `@fontsource/* ^5.3.0` ×3 | No untrusted-HTML sinks found statically. |
| dev: `@playwright/test ^1.63.0`, `vitest ^5.1.2`, `jsdom ^31.0.1`, `@testing-library/*`, `vite ^8.2.2`, `typescript ~6.0.2`, `oxlint ^1.79.0`, `@vitejs/plugin-react ^6.1.0`, types | Test/build-only; not shipped. Sourcemaps off (N34 P4). |

Python (`pyproject.toml:19-35`, pinned `==` except `httpx>=0.27` `:35`):
`fastapi==0.141.1`, `uvicorn==0.53.0` — the auth/guard stack of §F6/N39.
All webapp runtime ranges are caret (floating within major at install);
reproducibility depends on lock-respecting installs (`npm ci`). No
vulnerability status is claimed for any version — no audit DB was run
(task constraint: versions only).

### F8 — INFO (mostly positive): secrets handling in seed, logs, env, serverless fn

- **Serverless Radar fn:** `APIFY_TOKEN` read server-side only
  (`research-radar.js:10`); never echoed — errors are fixed strings
  (`:11,30`), success returns only run metadata + items (`:25-28`). Sole
  `process.env` use in app code (grep measured). Caveat: endpoint is
  unauthenticated with public edge cache `s-maxage=900` (`:24`) — data is
  public by design, but anyone can trigger function invocations (Apify
  quota bounded by cache TTL). `Q-RADAR-AUTH` if that is unintended.
- **No tracked secrets:** `git ls-files` shows no `.env*`; `.gitignore`
  covers `.env` (root `:13`, webapp `:15-16,33`). Only env-derived client
  value is the VAPID **public** key (`push.ts:3`, `VITE_`-prefixed by
  design); no private-key-shaped env names exist in code (grep measured).
  Push subscription JSON in localStorage (`push.ts:66`) is readable by any
  same-origin script — inherent to resync design; server push endpoint is
  Q-PUSH (below).
- **Seed/Supabase:** `supabase/seed.sql` is generated from committed JSON
  (`scripts/seed_content.py` header; `sql_str` quote-doubling `:111-114`
  is correct for Postgres standard-conforming strings; `sql_num` `repr`
  `:117-122` trusts numeric types from repo data — repo-trusted input,
  note only). Migration enables RLS on all 8 tables with anon/authenticated
  **select-only** policies + grants, no write grants
  (`20261209000000_content_schema.sql:126-151`); no client code consumes
  Supabase (grep `createClient|supabase.co` in `webapp/src` = 0; README
  `:10-11,36-37` keeps `service_role` server-only, no live project yet).
- **Logs:** zero `print`/`logger`/`logging` statements in `server/*.py`
  (grep measured); the only client `console.*` is the VAPID-not-configured
  warning (`push.ts:56`). Validation handler strips `input`/`ctx`
  (`app.py:200-203`; password non-echo asserted in `test_auth.py:171-177`
  per N39). Residual: uvicorn default access log (`main.py:10-12`) records
  IP+path — no token-in-URL flow exists, bodies are never logged.
- **SW/precache:** no secret material in `public/`; `.map` excluded from
  precache (N34 P4 re-confirmed at HEAD).
- Test fixture password `longenough1` recurs across `server/tests/*` —
  fixture credential only, not a leak (recorded to pre-empt false alarms).

## Verified positives (static evidence, condensed)

- React text rendering for all synced/imported/feed title/body fields;
  exactly two `dangerouslySetInnerHTML` sinks, both KaTeX-`trust:false` (F2).
- Markdown escape-first pipeline with http(s)-only linkify (F2 proof).
- ORM-parameterized SQL throughout (no raw SQL beyond static pragmas,
  `db.py:20-21`); snapshot ownership `user_id`-scoped on every query
  (`workspace.py:78,93,126,144-151,215-218`); slot allowlist (`:22,59-65`).
- Request guard, sync CAS/no-silent-overwrite, SW `/api` bypass core:
  N39/N38/N34 verdicts re-confirmed at this HEAD where cited (F4/F6).
- CORS origins strictly validated, no wildcard (`settings.py:40-57`);
  `allow_headers=["*"]` (`app.py:189`) is bounded by the explicit origin list.
- Supabase migration RLS select-only for anon (F8); no Supabase client in app.
- Bundled catalog/observatory URLs measured all-https (F1).
- No redirects/open-redirect routes in server (grep `RedirectResponse` = 0).

## Q flags (coordinator/user-owned; this node decides none)

- **Q-URL-SCHEME** — https-only vs http+https for F1's helper (N17's
  `Q-N17-HTTPS-ONLY` reopened with measured evidence). Blocks F1 landing.
- **Q-MD-SANITIZER** — DOMPurify dependency vs pin current renderer with
  the F2 negative battery. Battery is advisable under either outcome.
- **Q-CSP** — header rollout strictness (report-only first? inline-style
  allowances?) and host-side delivery (**Q-VERCEL**: which `vercel.json`
  is live determines `/sw.js` headers and whether the Radar function is
  reachable at all — root config rewrite `/(.*)` would swallow
  `/api/research-radar`, `docs/deployment/vercel.md:33`).
- **Q-RADAR-AUTH** — public unauthenticated Radar endpoint intended?
  (Apify quota exposure vs public-data intent, F8.)
- **Q-IMPORT-SIZE** — file-import size cap threshold (F5).
- **Q-DEL** — flagged from F6/N40 (account-deletion & session-revocation
  policy, roadmap `:47,191`); never decided here.
- **Q-PUSH** — server-push endpoint + subscription storage model
  (`sw.js:83-123`, `push.ts:66`); receiver audited (N34 P6, F4d), endpoint
  not decided.
- **Q-N40-ENUMERATION** — register-409 vs "no enumeration" acceptance;
  routed to N40 (F6).

## Tests the coordinator must add/run (negative cases, per finding)

1. **F1:** unit battery for `safeWebUrl` (`javascript:`, `JaVaScRiPt:`,
   tab-obfuscated, `data:text/html`, `//evil`, `https://ok`, `http:` per
   Q-URL-SCHEME, garbage); component renders: Radar item + hydrated
   resource/library/project-link items with each bad scheme → no anchor.
   Hydrate-level: importState payload with `javascript:` urls → fields
   dropped, items kept.
2. **F2:** negative battery sketched in F2 (all must stay inert text or
   escaped fallback); run existing `markdown.test.ts` + `MathFormula`
   cases (`\href`, `\url`, `\htmlClass` under `trust:false`).
3. **F3:** header assertions on API responses (after sketch lands);
   CSP report-only triage before enforcement.
4. **F4:** SW tests from N34 (extend e2e `09-offline-pwa.spec.ts` per its
   H9: assert no `/api` keys in cache; add encoded-variant fetch cases in
   a vitest SW harness if coordinator builds one — runtime proof remains
   blocked without browser, inherited from N34).
5. **F5:** oversized import file rejected (after Q-IMPORT-SIZE); sync-pull
   of payload with bad-scheme URLs lands sanitized (ties to test 1).
6. **F7:** `npm ci` clean install from lockfile; re-grep react-query = 0
   after removal (if approved).

## Blockers / limits

1. **Static only.** No browser/server/build/gates run (task constraints);
   runtime behavior of `javascript:` clicks under `target="_blank"`,
   SW cache interactions, and header effects on the real host are
   UNVERIFIED until coordinator runs the §Tests via Vitest + per-file
   e2e. Stock shared-browser Playwright launch failure inherited from
   roadmap (`:47`).
2. **Parallel HEAD churn:** HEAD moved `af44e7e → 7409b6c` during this
   audit (N40 logout fix `c090d07`, N41 prune fix `7409b6c` landed).
   Anchors re-verified at final HEAD, but coordinator should re-grep
   F1–F4 anchors before applying sketches.
3. **N40/N41/N48 reports** were absent/pending at node start; F6/F5
   cross-references rest on current code + N39/N38 reports, and N40/N41
   acceptance remains theirs to prove. If N48 changes test doubles, the
   §Tests negative cases should land there.
4. No dependency vulnerability claims (versions-only per task); a real
   audit (`npm audit` / `pip-audit`) is a coordinator decision needing
   network/install authority this node did not have.

## Terminal state

Static security review **complete**. Ranked: F1 MEDIUM (unchecked URL
schemes, Radar + synced/imported state), F2 LOW-MEDIUM (markdown
single-sink fragility, no bypass found), F3 LOW-MEDIUM (no security
headers/CSP), F4 LOW (SW residuals = N34 H5–H8 re-verified), F5 LOW
(opaque sync payloads + uncapped file imports), F6 INFO auth cross-refs
for pending N40, F7 dependency inventory (versions only), F8 secrets
handling mostly positive. No injection, auth bypass, SQLi, prototype
pollution, or tracked secret found. Roadmap acceptance is **not** met
while F1 stands (safe rendering) and F3/F4 remain open. No source
modified; Q-URL-SCHEME/Q-MD-SANITIZER/Q-CSP/Q-RADAR-AUTH/Q-IMPORT-SIZE/
Q-DEL/Q-PUSH/Q-VERCEL/Q-N40-ENUMERATION flagged undecided. Next:
coordinator rules on Q-URL-SCHEME, applies F1 helper + §Tests, routes
Q-* to owners.
