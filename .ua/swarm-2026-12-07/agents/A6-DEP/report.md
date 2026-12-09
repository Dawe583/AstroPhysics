# A6-DEP — Remove unused `@tanstack/react-query` (Q-DEP-TANSTACK approved)

- Worktree: `.worktrees/pwa-ipad`, HEAD `7f6bb79` at run time (HEAD moves under the swarm).
- Input: V-CLEAN-1 §4 Q-DEP-TANSTACK + N47 F7. User approved removal.
- Constraints: `nice -n19`, no install with network, no build/full gates/server/commit. Wrote only
  this report and `patch.diff` in the worktree; the offline npm attempt ran on scratch copies under
  the approved temp dir, so the worktree was never modified.

## 1. Reference-count evidence (re-measured at HEAD 7f6bb79)

```
$ rg -n "react-query|@tanstack|QueryClient|useQuery|useMutation" webapp/src webapp/e2e webapp/scripts webapp/api webapp/public
(no matches, exit 1)

$ rg -n "@tanstack" webapp/package.json webapp/vite.config.ts
webapp/vite.config.ts:14:  if (id.includes('@tanstack')  || id.includes('zustand') || id.includes('clsx')) return 'vendor-data';
webapp/package.json:24:    "@tanstack/react-query": "^5.102.8",

$ rg -c "@tanstack/react-query" webapp/package-lock.json
3

$ grep -rn "@tanstack" --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.ua --exclude-dir=dist .
webapp/package-lock.json: 6 matches (lock entries + query-core)
webapp/package.json:24
webapp/vite.config.ts:14
```

Repo-wide, the only references are the declaration, the lockfile and the manualChunks string. No
source/test/e2e/script/api/public consumer. `npm ls @tanstack/react-query --offline` still shows
`@tanstack/react-query@5.102.8` installed in the existing `node_modules` (stale after removal; it
disappears on the next clean install).

## 2. Patch contents (`patch.diff`)

- `webapp/package.json`: removed `"@tanstack/react-query": "^5.102.8",` (line 24).
- `webapp/vite.config.ts`: line 14 `if (id.includes('@tanstack')  || id.includes('zustand') || id.includes('clsx')) return 'vendor-data';`
  → `if (id.includes('zustand') || id.includes('clsx')) return 'vendor-data';` (other chunks untouched).
- `webapp/package-lock.json`: **EXCLUDED** (offline regeneration failed, see §3).

Verification of the patch itself:

```
$ git apply --check --verbose .ua/swarm-2026-12-07/agents/A6-DEP/patch.diff
Checking patch webapp/package.json...
Checking patch webapp/vite.config.ts...
APPLY_CHECK_EXIT=0
```

Post-patch grep on patched copies: `@tanstack` → no matches in `package.json` / `vite.config.ts`.

## 3. Offline lockfile attempt (failed → lockfile excluded)

Ran once on scratch copies (`package.json` with the dep line removed + current `package-lock.json`):

```
$ npm install --package-lock-only --offline --ignore-scripts
npm error code ENOTCACHED
npm error request to https://registry.npmjs.org/@tailwindcss/oxide-wasm32-wasi/-/oxide-wasm32-wasi-4.3.3.tgz failed: cache mode is 'only-if-cached' but no cached response is available.
EXIT=1
```

Blocked by an unrelated optional Tailwind dep missing from the npm cache, not by the removal.
Nothing to revert: the attempt did not touch the worktree lockfile.

**Follow-up the coordinator must run with working DNS after applying the patch:**

```
cd webapp && npm install --package-lock-only
```

Then confirm the lockfile is clean (`rg "@tanstack" webapp/package-lock.json` → no matches) and run
`npm ci` + the usual gates. Note: `npm ci` will fail until the lockfile is regenerated, because
`package.json` and `package-lock.json` are out of sync after this patch.

## 4. Verification status

- `git apply --check` → OK (read-only).
- 0-reference greps → 0 consumers (pasted above).
- Not run (constraints / no network): `npm ci`, build, lint, vitest, playwright.
