# V-DOCS-1 — Verifiably false docs statements patched

Node: V-DOCS-1 (implementation). Baseline: worktree `.worktrees/pwa-ipad`, branch `pwa-ipad`,
HEAD `0ad98c4` (`git rev-parse --short HEAD`, measured now).
Scope: read-only audit; writes limited to this `report.md` and `patch.diff`. Only the five assigned
claims were corrected. Q-VERCEL and Q-COPY decisions untouched.
Not repeated (already fixed by coordinator): `webapp.md:128` lib/astro claim, `pwa.md` typo.

## check-docs (pasted, measured)

```
$ cd webapp && nice -n19 node scripts/check-docs.mjs
ok stale '106 testů' chybi ve vsech dokumentech
ok stale '1515 stránek' chybi ve vsech dokumentech
ok stale 'bez retenčního limitu' chybi ve vsech dokumentech
ok stale 'se neprořezává' chybi ve vsech dokumentech
ok kazdy count doc uvadi pocet e2e testu
ok docs se shoduji na poctu e2e testu (166)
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
EXIT 0
```

```
$ cd webapp && nice -n19 node scripts/check-docs.mjs 166
ok stale '106 testů' chybi ve vsech dokumentech
ok stale '1515 stránek' chybi ve vsech dokumentech
ok stale 'bez retenčního limitu' chybi ve vsech dokumentech
ok stale 'se neprořezává' chybi ve vsech dokumentech
ok kazdy count doc uvadi pocet e2e testu
ok docs se shoduji na poctu e2e testu (166)
ok argv[2] je cele cislo (166)
ok guides/developer/setup.md obsahuje ocekavany pocet e2e testu (166)
ok guides/developer/ci-cd.md obsahuje ocekavany pocet e2e testu (166)
ok guides/developer/webapp.md obsahuje ocekavany pocet e2e testu (166)
ok workspace-sync-feature.md obsahuje ocekavany pocet e2e testu (166)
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
EXIT 0
```

## patch.diff

Files: `docs/api/index.md`, `docs/guides/developer/ci-cd.md`, `docs/guides/developer/webapp.md`,
`docs/guides/user/sync.md`, `docs/workspace-sync-feature.md`.
Verified read-only with `git apply --check --verbose` → exit 0:

```
Checking patch docs/api/index.md...
Checking patch docs/guides/developer/ci-cd.md...
Checking patch docs/guides/developer/webapp.md...
Checking patch docs/guides/user/sync.md...
Checking patch docs/workspace-sync-feature.md...
Hunk #2 succeeded at 218 (offset -1 lines).
```

### 1. "Merge blokován při FAIL" — no repo CI runs the QA gate

- `docs/guides/developer/ci-cd.md:12`
  - current: `Merge je blokován při FAIL.`
  - corrected: `Lokální gate: při FAIL vrací nenulový kód. Repo CI (`.github/workflows/backend.yml`, `pages.yml`) ho nespouští, takže merge automaticky neblokuje.`
- `docs/guides/developer/webapp.md:154`
  - current: `- QA gate: `npm run qa` (blokuje merge při failu).`
  - corrected: `- QA gate: `npm run qa` (lokální; repo CI ho nespouští).`

Code evidence (verified now):
- `.github/workflows/backend.yml:3-20` triggers only on `server/**`, `tests/**`, `pyproject.toml`, `src/...`; `:35-40` run pytest + ruff only.
- `.github/workflows/pages.yml:3-6` runs only on push to `main` / dispatch; `:27-31` run `npm run build` (`tsc -b`, vite, sw precache).
- `grep -rn "qa-gate|playwright|npm run qa|check-docs" .github/workflows/` → zero hits.
- `webapp/scripts/qa-gate.mjs:9` only prints `merge blokovan`; `:10` exits 1 locally. Nothing in CI invokes it.
- No `.gitlab-ci.yml` in the worktree (`ls -a`, `find`).

Limit: GitHub branch protection is external and unverifiable from the repo; the corrected text therefore
states only repo-CI facts.

### 2. "Periodic cleanup" — pruning happens on PUT

- `docs/workspace-sync-feature.md:221`
  - current: `- **Cleanup**: Periodic cleanup of old snapshots`
  - corrected: `- **Cleanup**: Old snapshots are pruned to 100 per slot on save (server/workspace.py); no periodic job exists.`

Code evidence (verified now):
- `server/workspace.py:145-154`: inside `save_snapshot` (PUT `/{slot}`) old rows are deleted (`version < version - _MAX_SNAPSHOTS_PER_SLOT + 1`, `:151`) and committed (`:154`).
- `server/workspace.py:26`: `_MAX_SNAPSHOTS_PER_SLOT = 100`.
- `grep -rniE "periodic|scheduler|crontab|cron" server/ src/ scripts/` → no hits (only `server/auth.py` rate-limiter `_prune`, unrelated to snapshots).

### 3. Missing `schemaVersion` in state examples

- `docs/guides/user/sync.md:35-48` (JSON block; line 47 changed)
  - current tail: `"observations": []` / `}`
  - corrected tail: `"observations": [],` / `"schemaVersion": 3` / `}`
- `docs/workspace-sync-feature.md:66-80` (JSON block; line 79 changed)
  - current tail: `"dark": false` / `}`
  - corrected tail: `"dark": false,` / `"schemaVersion": 3` / `}`

Code evidence (verified now):
- `webapp/src/store/useDashboard.ts:803`: `export const SCHEMA_VERSION = 3;`
- `webapp/src/store/useDashboard.ts:1147-1164`: `exportState()` builds `PersistedState` including `schemaVersion: SCHEMA_VERSION` (`:1161`).
- `webapp/src/lib/sync/syncStore.ts:85`: `pushSnapshot` sends `exportState()`.
- Same field is written to localStorage (`useDashboard.ts:1029`).

### 4. Merged 409 row in the API table

- `docs/api/index.md:72`
  - current: `| 409 | verze konfilkt / email existuje | `{detail: "...", current_version: N}` |`
  - corrected (two rows):
    `| 409 | konflikt verze | `{detail: "...", current_version: N}` |`
    `| 409 | email existuje | `{detail: "Email already registered"}` |`

Code evidence (verified now):
- `server/routes.py:95` and `:106`: email-exists 409 is `HTTPException(409, "Email already registered")` → body `{detail}` only.
- `server/workspace.py:132`, `:141`, `:163`: workspace 409 bodies include `current_version`.
- `docs/api/backend-api.md:303` and `:320` already document this exact split.

Remaining nuance (not patched, left for coordinator): `current_version` can be `null`
(`server/workspace.py:132` slot missing, `:163` integrity race); `backend-api.md:303` says `int|null`,
while the `index.md` summary row still shows `N`.

### 5. Incomplete motion durations list

- `docs/guides/developer/webapp.md:145`
  - current: `- Délky: 150/200/280/300 ms (+ reduced 100 ms).`
  - corrected: `- Délky: 150/200/240/300/320/600 ms v `motion.ts`; CSS tokeny 150/200/300 ms (`tokens.css`), mobilní override 280 ms (`index.css`), reduced-motion 100 ms (`neumorphism.css`).`

Code evidence (verified now):
- `webapp/src/lib/motion.ts:7,10,13,16,19,26,39`: durations 0.3/0.15/0.2/0.2/0.24/0.6/0.32 s → 150/200/240/300/320/600 ms; no 280.
- `webapp/src/styles/tokens.css:138-140`: only `--dur-150`, `--dur-200`, `--dur-300` (comment `:137`).
- `webapp/src/index.css:194`: `280ms !important` is the mobile page-transition override (not `motion.ts`).
- `webapp/src/styles/neumorphism.css:290`: reduced-motion sets `transition-duration: 100ms !important`.

## Not patched (outside the assigned list; evidence attached, no decision taken)

- `docs/guides/developer/ci-cd.md:64-70` heading "TypeScript CI": `pages.yml:27-31` runs `tsc -b`
  only inside `npm run build` on push to `main`; `npm run lint` (oxlint) runs in no workflow
  (`grep` zero hits in `.github/`). The heading overstates CI coverage; whether to rename it or add a
  workflow is a coordinator choice (N44 F5), not decided here.
- `docs/api/index.md:72` `current_version: N` vs nullable (see item 4).

## Notes

- `check-docs` still passes after these edits by construction: every needle it checks
  (`check-docs.mjs:27,34-49,65-66`) lives in untouched lines (e2e counts, retention sentences).
  The patch could not be applied in this node (read-only outside `V-DOCS-1/`), so this is a
  line-level argument, not a post-patch run; `git apply --check` is the measured verification.
- Nothing under Q-VERCEL or Q-COPY was changed or decided.
