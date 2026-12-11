# Q-VERCEL repository part - unify to one live Vercel config

Date: 2026-12-11. Worktree: `.worktrees/pwa-ipad` at `fdc490c` (read-only). Scratch: `$TMPDIR/opencode/q-vercel`.

## Decision

Keep exactly ONE config: `webapp/vercel.json`. Delete the root `vercel.json` duplicate.

`webapp/vercel.json` is the researched recommendation (N50 q-decision-sheet, Q-VERCEL row: "Sjednotit na jednu živou konfiguraci (webapp varianta obsahuje potřebné SW hlavičky i API funkci)"). It is also the only config that can be live given the project layout.

## Evidence

- `webapp/.vercel/project.json` (local, gitignored link of the `webapp/` directory to Vercel project `webapp`, `projectId prj_K2quVitO1x8z0EJ4Wj9wBNtPMsow`): the deployment directory is `webapp/`, and Vercel only reads `vercel.json` from the project root.
- `webapp/api/research-radar.js` exists; the client fetches `/api/research-radar` (`webapp/src/components/research/ResearchRadarPanel.tsx:40`). The `api/` directory is resolved relative to the project root, so it is only addressable when the root is `webapp/`.
- `webapp/vercel.json` carries the required runtime behaviour: `/sw.js`, `/index.html` and `/manifest.webmanifest` `no-cache` headers (SW update discovery, N34), rewrite excluding `/api/` and `/assets/`, and `functions: {"api/*.js": {"maxDuration": 30}}`.
- Root `vercel.json` (added once in `0ea1d48`, 2026-09-15, "add root vercel.json for correct build root") has no headers, no functions and `rewrites: /(.*) -> /index.html`, which would swallow `/api/research-radar`. It was never updated again; `webapp/vercel.json` was last updated 2026-12-05 (`75344db`, SW cache headers).
- `webapp/vercel.json` is unchanged by this work; the root config is removed instead of being folded, because folding it into the root would require moving `webapp/api/research-radar.js` (outside this item's file ownership) for the function to be served at `/api/research-radar`.

## Changes (patch.diff)

- `vercel.json` (root): deleted.
- `docs/deployment/vercel.md`: section "Kořenový vercel.json" replaced by "Co musí potvrdit vlastník v dashboardu"; states there is exactly one config; production URL stays disputed ("sporná").
- `docs/architecture/overview.md:99`: points at `webapp/vercel.json` instead of the ambiguous `vercel.json`.

## Owner must still confirm in the Vercel dashboard

- Project Root Directory = `webapp` (if it is the repo root, `webapp/vercel.json` and `/api/research-radar` are not applied - the decision would then have to be revisited, not guessed).
- Production domain - stays disputed (`webapp-six-mocha-98.vercel.app` vs `astro-physics.vercel.app`); not declared in the repo.
- That no second Vercel project deploys the repo root with the old build.

## Commands and outputs

Scratch setup:

```
$ mkdir -p "$SCRATCH" && git -C .worktrees/pwa-ipad archive HEAD | tar -x -C "$SCRATCH" && cd "$SCRATCH" && git init -q && git add -A && git commit -qm base
SCRATCH_OK
db89ca1 base
```

Final JSON parse + single-config check:

```
$ nice -n19 node -e "const fs=require('fs');const j=JSON.parse(fs.readFileSync('webapp/vercel.json','utf8'));console.log('JSON OK', Object.keys(j).join(','))"
JSON OK framework,buildCommand,outputDirectory,functions,rewrites,headers
$ find . -name vercel.json -not -path './node_modules/*'
./webapp/vercel.json
```

check-docs gate:

```
$ nice -n19 node webapp/scripts/check-docs.mjs 230
ok stale '106 testů' chybi ve vsech dokumentech
ok stale '1515 stránek' chybi ve vsech dokumentech
ok stale 'bez retenčního limitu' chybi ve vsech dokumentech
ok stale 'se neprořezává' chybi ve vsech dokumentech
ok kazdy count doc uvadi pocet e2e testu
ok docs se shoduji na poctu e2e testu (230)
ok argv[2] je cele cislo (230)
ok guides/developer/setup.md obsahuje ocekavany pocet e2e testu (230)
ok guides/developer/ci-cd.md obsahuje ocekavany pocet e2e testu (230)
ok guides/developer/webapp.md obsahuje ocekavany pocet e2e testu (230)
ok workspace-sync-feature.md obsahuje ocekavany pocet e2e testu (230)
ok sync.md tvrdi retenci nejvyse 100 verzi
ok api/index.md tvrdi retenci 100 verzi
ok pwa.md background_color odpovida manifestu (#05080f)
ok pwa.md theme_color odpovida manifestu (#05080f)
ok stale '#151719' chybi v pwa.md
ok stale '#0f1420' chybi v pwa.md
ok vercel.md oznacuje produkcni URL za spornou
ok deployment docs netvrdi 'Ověřená adresa'
ok dashboard.md uvadi /systems
ok dashboard.md uvadi /prehled
EXIT=0
```

Patch generation and application check:

```
$ git add -N . && git diff HEAD --stat
 docs/architecture/overview.md |  2 +-
 docs/deployment/vercel.md     | 14 +++++++++-----
 vercel.json                   | 11 -----------
 3 files changed, 10 insertions(+), 17 deletions(-)
$ git -C .worktrees/pwa-ipad apply --check .ua/q-work/vercel/patch.diff && echo 'PATCH APPLIES CLEANLY'
PATCH APPLIES CLEANLY
```

## Limits

- Dashboard state (project root, domain, env vars) was not accessible from this sandbox; the repo-side decision rests on the evidence above.
- No deployment was run; Vercel CLI/network auth was not available.
- `webapp/.vercel/` is gitignored local state, cited as evidence only.

## 5-line summary

1. Kept `webapp/vercel.json` (SW no-cache headers, `/api/` + `/assets/` rewrite exclusion, research-radar function) and deleted the root `vercel.json` duplicate.
2. Evidence: Vercel project is linked to `webapp/` (`webapp/.vercel/project.json`), and `webapp/api/research-radar.js` only resolves with that project root.
3. Docs updated (`docs/deployment/vercel.md`, `docs/architecture/overview.md:99`); production URL stays disputed.
4. Verified: final JSON parses, exactly one `vercel.json` remains, check-docs 230 green (21 ok, exit 0), patch applies cleanly to `fdc490c`.
5. Owner must confirm in the dashboard: Root Directory = `webapp`, production domain, and no second root-level Vercel project.
