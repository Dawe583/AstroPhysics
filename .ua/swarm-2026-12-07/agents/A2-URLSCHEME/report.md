# A2-URLSCHEME - absolute URLs https-only

Node: implementation, Q-URL-SCHEME option (a) approved by user: external absolute URLs are
https-only; path-only URLs (`/...`) stay allowed.
Worktree: `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `7f6bb79` (clean before/after).
Artifacts: this report + `patch.diff` (3 files, applies cleanly to HEAD - verified with
`git apply --check`).

## Changes

| file:line | before | after |
|---|---|---|
| `webapp/src/lib/utils.ts:36` | `url.protocol === "https:" \|\| url.protocol === "http:" ? url.href : null` | `url.protocol === "https:" ? url.href : null` |
| `webapp/api/research-radar.js:10` | same duplicated check | same https-only check |
| `webapp/src/lib/__tests__/utils.test.ts:29-31` | test named `allows http(s)`, `http://example.com` -> `'http://example.com/'` | test named `allows https and paths, blocks http`, `http://example.com` -> `null` |

Path-only branch (`trimmed.startsWith("/")`) is untouched in both copies. Non-string input
handling in the API copy is untouched.

## Test expectations before/after (utils.test.ts)

| input | before | after |
|---|---|---|
| `https://example.com/x` | `https://example.com/x` | `https://example.com/x` (kept) |
| `http://example.com` | `http://example.com/` | `null` (replaced) |
| `/local/path` | `/local/path` | `/local/path` (kept) |
| `javascript:alert(1)`, `JaVaScRiPt:alert(1)`, padded, `data:`, `not a url`, `undefined`, `null`, `''` | `null` | `null` (unchanged) |

No test was removed or skipped; the http positive became a null expectation and the
https + path-only positives remain.

## Hydrate test

`webapp/src/store/__tests__/hydrate.test.ts` uses only https and path-only fixtures
(`https://example.com/paper`, `/research/paper`, `https://example.com`, `/research`) - no
http fixture exists, so no change was needed. `hydrateResource` (`useDashboard.ts:635`),
`hydrateLibrary` (`:725`) and `hydrateLink` (`:547`) all route through `safeWebUrl`, so
http values will be dropped/omitted after this patch.

## Verification (executed with patch applied, then reverted)

`nice -n19 npx vitest run --maxWorkers=1 src/lib/__tests__/utils.test.ts src/store/__tests__/hydrate.test.ts`
(from `webapp/`):

```
 RUN  v5.1.2 /Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad/webapp

 Test Files  2 passed (2)
      Tests  16 passed (16)
   Duration  3.82s
```

`nice -n19 npx oxlint src/lib/utils.ts src/lib/__tests__/utils.test.ts api/research-radar.js`:
exit 0, no output.

After the runs the three files were reverted (`git checkout --`), and
`git apply --check .ua/swarm-2026-12-07/agents/A2-URLSCHEME/patch.diff` printed
`PATCH_APPLIES_CLEAN`.

## Sweep for http:// that would now be dropped

BLOCKED list (runtime links that would be silently dropped): **none in the repo**.
Checked: `webapp/src` (all TS/TSX/JSON data), `webapp/src/data/*.json`,
`webapp/src/lib/research/externals.ts` (all https), `webapp/src/lib/data.ts` seed links
(all https), `webapp/api`, `supabase/seed.sql`, `webapp/public`.

Remaining `http://` occurrences, none of them webapp runtime link data:

| location | content | affected? |
|---|---|---|
| `docs/research/string-theory-roadmap.md:35` | `http://www.damtp.cam.ac.uk/user/tong/qft.htm` (doc hyperlink) | no - documentation, not passed through `safeWebUrl`; no https replacement verified, so left as is |
| `server/tests/test_request_guard.py:78` | `Origin: http://testserver` (test header) | no - not a link |
| `webapp/playwright.config.ts:11,17`, `webapp/vite.config.ts:34`, `webapp/scripts/{layout-matrix,overlap-check}.mjs:2`, `webapp/scripts/design-v2-verify.mjs:4`, `webapp/e2e/09-offline-pwa.spec.ts:9` | `http://localhost` / `http://127.0.0.1` dev URLs | no - local dev infrastructure, never passed through `safeWebUrl` |
| `webapp/e2e/06-math-layout-install.spec.ts:461`, `webapp/src/assets/*.svg`, `webapp/public/*.svg` | `http://www.w3.org/...` XML namespaces | no - namespaces, not links |

Residual risk: rows already stored in Supabase (library/resources/projects) or returned by
the Apify radar can carry http URLs; after this decision they will be dropped/omitted by
design. Live remote data was out of scope (Q-SUPABASE-PROJECT deferred) and was not
inspected.

## How to apply

From the repo root: `git apply .ua/swarm-2026-12-07/agents/A2-URLSCHEME/patch.diff`.
No other files changed; nothing to revert afterwards (the worktree is clean except the
untracked `.ua` artifact directories).
