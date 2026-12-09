# N44 — Documentation truth audit

Node: N44 (papers/astrophysics-roadmap.tex:202-203). Owner: docs child (this agent, read-only).
Baseline: worktree `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `139dce9` (`git rev-parse --short HEAD`, measured).
Scope executed: ran `check-docs.mjs` (bare, with `166`, mutation `999`/`abc`), measured every count the
script and the checked docs cite against source (Playwright `--list`, AST test counts, JSON data files,
server constants). No source edits, no commit/push/install/server/full gates. `nice -n19` on all runs.
**Q-COPY / Q-VERCEL flagged below, never decided.**

## 1. check-docs output (pasted, measured)

### Bare run — 16 checks, exit 0

```
$ nice -n19 node webapp/scripts/check-docs.mjs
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
EXIT:0
```

### With expected count — 21 checks, exit 0 (the extra 5 lines)

```
$ nice -n19 node webapp/scripts/check-docs.mjs 166
ok argv[2] je cele cislo (166)
ok guides/developer/setup.md obsahuje ocekavany pocet e2e testu (166)
ok guides/developer/ci-cd.md obsahuje ocekavany pocet e2e testu (166)
ok guides/developer/webapp.md obsahuje ocekavany pocet e2e testu (166)
ok workspace-sync-feature.md obsahuje ocekavany pocet e2e testu (166)
EXIT:0   (21 ok lines total; first 16 identical to bare run)
```

### Mutation (check can fail — measured)

- `... 999` → 4× `FAIL ... obsahuje ocekavany pocet e2e testu (999)`, `EXIT:1`.
- `... abc` → `FAIL argv[2] je cele cislo (abc)`, `EXIT:1`, per-file checks skipped.

**Design fact (F1):** the "21 checks" exist only when an integer argv is passed
(`webapp/scripts/check-docs.mjs:51-63`). Bare invocation = 16 checks and verifies only that the four
count-docs agree with *each other* (`check-docs.mjs:48-49`), never against reality or a fixed value.
Every in-repo caller invokes it bare: `papers/astrophysics-provenance.tex:147` and
`papers/astrophysics-design-system.tex:143` both prescribe `node scripts/check-docs.mjs` (after `cd webapp`);
no GitHub workflow and no `package.json` script runs it at all (grep over `.github/`, `webapp/package.json`
scripts — zero hits). So the 166 claim is currently enforced by nobody.

## 2. Counts cited by check-docs / checked docs — verified against reality

| Claim (file:line) | Measured reality | Verdict |
|---|---|---|
| 166 e2e in 17 files — setup.md:55, ci-cd.md:16, webapp.md:152, workspace-sync-feature.md:146 | `nice -n19 npx playwright test --list` → `Total: 166 tests in 17 files` (17 `*.spec.ts` in `webapp/e2e/`) | TRUE |
| 16 account-flow e2e — workspace-sync-feature.md:150,336 | `--list \| grep -c 08-account-flow` = 16 | TRUE |
| Static `test(` count is 100, not 166 | grep count = 100 declarations; loops expand (`01-routes.spec.ts:13` over `ROUTES_13`, viewport/theme loops in 05/06) | explained; `--list` is authoritative |
| 80 server tests — workspace-sync-feature.md:138,336 | AST expansion of `server/tests`: 68 `def test_` + parametrize in `test_settings.py:32` (4 cases) and `:38-52` (10 cases) replacing 2 defs = **80** | TRUE (see blocker B1: not executed) |
| Vitest 80/80 in 11 files — roadmap.tex:41 (not cited by check-docs) | 11 `*.test.*` under `webapp/src`, 80 static `it/test(` occurrences | count TRUE, run not executed (forbidden gate) |
| Catalog 281 rows — roadmap.tex:39 (not checked by check-docs at all) | `paper-catalog.json` length 281; arXiv 272 unique, DOI 202 unique, titles 281 unique, 0 rows with neither arXiv nor DOI | TRUE |
| Glossary 117 — roadmap.tex:39 | 117 unique `id:` in `glossary.ts` `GLOSSARY_TERMS` | TRUE |
| Quiz 208 — roadmap.tex:39 | static arithmetic: 117 glossary + 47 formula seeds + 44 concept seeds = 208 (`quizbank.ts` `buildDeck()`); dedupe asserted by `quizbank.test.ts:59` but test not run | arithmetic TRUE |
| GW 17 / systems 6 / recent 12 — roadmap.tex:39 | `gw-events.json` 17, `target-systems.json` 6, `recent-results.json` 12 | TRUE |
| Exoplanet 6476 total / 6402 plotted — roadmap.tex:40 | `exo-mass-radius.json` `n_total=6476`, `n_plotted=6402`, `planets` length 6402 | TRUE |
| **Timeline 78 — roadmap.tex:39** | **`grep -o '"id":' timeline.ts \| wc -l` = 51**; python regex over the `TIMELINE` array segment = 51 objects. `scripts/seed_content.py:183` extracts this same array, so the seed cannot contain 78 either | **FALSE → F3** |
| Retention 100/slot — sync.md:71, api/index.md:61 | `server/workspace.py:26` `_MAX_SNAPSHOTS_PER_SLOT = 100`; prune on PUT `:145-151` deletes `version < version-100+1`; history `min(max(limit,1),100)` `:192`, default 20 `:180`. sync.md caveat ("slot not saved since deploy may temporarily hold >100") matches on-save-only prune | TRUE |
| Payload 512 KB — sync.md:32,72; api/index.md:61,73; api/server.md:123 | `_MAX_PAYLOAD_BYTES = 512*1024` workspace.py:23, enforced :124-125 → 413 | TRUE |
| PWA `#05080f` — pwa.md:18-19 vs manifest | `manifest.webmanifest` both colors `#05080f`; JSON equality of the whole pwa.md:9-53 snippet vs manifest file = `True` (python `json.loads` compare) | TRUE (script checks only the 2 color substrings, check-docs.mjs:70-73) |
| Dashboard 16 pages — dashboard.md:3 (script checks only `/systems`, `/prehled` substrings) | `App.tsx:49-65`: index + 15 named routes = 16 pages (+404); dashboard.md table lists the same 16 | TRUE |
| Screenshot matrix 5×light/dark×4 — webapp.md:153, ci-cd.md:24,40-43 | `05-screenshots.spec.ts` MATRIX widths 320/390/768/1280/1440, THEMES light/dark, ROUTES `/`,`/lab`,`/learn`,`/install`, `reducedMotion:"reduce"` context | TRUE |
| ROUTES_13 = 13 — ci-cd.md:20 | `webapp/e2e/helpers.ts:3` `ROUTES_13`; note: app has 16 routes, 13 is the smoke subset — doc wording is accurate | TRUE |
| Settings defaults — api/server.md:19-25; api/index.md:54,79 | `server/settings.py:21-29,63-69`: host 127.0.0.1, port 8000, version 0.1.0, sqlite default, cookie_secure True, session 24 (validated 1–168 :36), registration False | TRUE |
| OpenAPI off — api/index.md:80 | `server/app.py:169-171` docs/redoc/openapi = None | TRUE |
| Password ≥8 — sync.md:20, api/server.md:58 | `server/auth.py:29-30` len<8 rejected | TRUE |
| 429 AttemptLimiter — api/server.md:192 | `server/routes.py:74` 429; limiters wired `server/app.py:176-179` | TRUE |
| Slot default `"main"` — api/index.md:59 | client `SYNC_SLOT="main"` `syncStore.ts:6`; server takes slot from path | TRUE |
| STORAGE_KEY v3 + v2 migration — webapp.md:50,53 | `useDashboard.ts:74-75,860-861` | TRUE |
| Tech versions — webapp.md:5-16 | package.json: react ^19.2.8, TS ~6.0.2, vite ^8.2.2, framer-motion ^13.2.0, zustand ^5, router-dom ^7, katex ^0.18.7, recharts ^3 | TRUE |
| Node range — setup.md:6 | `node_modules/vite/package.json` engines `^20.19.0 \|\| >=22.12.0` | TRUE |
| `cd server; pytest` works — setup.md:44-46 | measured: collect-only in `server/` resolves `testpaths=["tests"]` to `server/tests` (nodeids `server/tests/test_db.py: 2`, `test_settings.py: 19`; 5 files error only on missing argon2 in this env) | TRUE (not a finding) |
| vercel.json snippets — vercel.md:7-22,33 | both files read and compared: `webapp/vercel.json` matches snippet exactly; root `vercel.json` rewrite `/(.*)`→`/index.html`, no `/api/` exception, no headers/functions; `webapp/api/research-radar.js` exists | TRUE |
| QA gate exists — ci-cd.md:5 | `webapp/scripts/qa-gate.mjs` present; `npm run qa`/`qa:screenshots` in package.json scripts | TRUE (merge claim is F5) |

## 3. Stale / false claims — exact corrections proposed (coordinator applies; none applied here)

### F1 — Gate silently weaker without argv (design; severity: high for enforcement)
`webapp/scripts/check-docs.mjs:51-63` + callers `papers/astrophysics-provenance.tex:147`,
`papers/astrophysics-design-system.tex:143`.
Correction (either): (a) make argv required — fail when `process.argv[2]` is undefined; or
(b) keep optional but change every prescribed invocation to `nice -n19 node scripts/check-docs.mjs 166`
(after `cd webapp`) and add the same line to a CI workflow. Option (a) is one-line and self-enforcing;
proposed diff in lieu of patch: replace `const expected = process.argv[2]; if (expected !== undefined) {`
with a `check("argv[2] zadano (ocekavany pocet e2e)", expected !== undefined)` guard before the branch.

### F2 — webapp.md:128 false "no unit tests in lib/astro"
Actual: `webapp/src/lib/astro/__tests__/compact.test.ts` (9 it/test) and `gwCatalog.test.ts` (12).
Exact replacement of the sentence at `docs/guides/developer/webapp.md:128`:
old: `Cross-check: tests/test_lab_crosscheck.py porovnává Python referenci s WEB_LAB_REFERENCE; v lib/astro/ žádné unit testy nejsou.`
new: `Cross-check: tests/test_lab_crosscheck.py porovnává Python referenci s WEB_LAB_REFERENCE; jednotkové testy astro jsou v lib/astro/__tests__/ (compact.test.ts, gwCatalog.test.ts).`

### F3 — roadmap.tex:39 timeline count 78 ≠ 51
Measured 51 (two methods, §2). Exact correction in `papers/astrophysics-roadmap.tex:39`:
`78 timeline events` → `51 timeline events`. (Same sentence's other counts all verified true in §2.)
Note: N01 report flagged 166 as unreconciled; this node resolves it via `--list` (above).

### F4 — vercel.md:3 stale location claim (Q-VERCEL — flag only, do not decide URL)
Measured: `astro-physics.vercel.app` occurs in `download/index.html:7,18` and as expectation in
`webapp/e2e/06-math-layout-install.spec.ts:229`; `docs/guides/user-guide.md` contains **no** vercel.app URL
(its lines 25, 237-238 already say production URL unconfirmed). `webapp-six-mocha-98.vercel.app` occurs
only in vercel.md:3 itself. Proposed correction to vercel.md:3 parenthetical:
old: ``(`webapp-six-mocha-98.vercel.app` v tomto souboru a `astro-physics.vercel.app` v download/index.html a user-guide.md)``
new: ``(`webapp-six-mocha-98.vercel.app` pouze v tomto souboru a `astro-physics.vercel.app` v download/index.html)``
Which address is production remains **Q-VERCEL, owner decision** — not decided here.

### F5 — "Merge blocked on FAIL" not enforced by repo CI (ci-cd.md:12, webapp.md:154)
Measured: `.github/workflows/backend.yml` (PR paths server/tests/pyproject/src only: pytest + ruff server)
and `pages.yml` (push-to-main build only) — neither runs qa-gate, Playwright, lint, vitest or check-docs.
`qa-gate.mjs` prints "merge blokovan" but nothing invokes it in CI. Branch protection settings are
external and unverifiable from the repo. Proposed corrections:
- ci-cd.md:12 old: `Merge je blokován při FAIL.` → new: `Lokální gate; v repo CI (backend.yml, pages.yml) se nespouští, takže merge automaticky neblokuje.`
- webapp.md:154 old: `QA gate: \`npm run qa\` (blokuje merge při failu).` → new: `QA gate: \`npm run qa\` (lokální; CI ji nespouští).`
- ci-cd.md:64-70 "TypeScript CI" heading implies lint runs in CI; only `tsc` runs (inside `npm run build` in pages.yml), lint does not. Rename heading to "TypeScript (lokálně)" or add workflow (coordinator choice).

### F6 — workspace-sync-feature.md operations presented as implemented (lines 213-222)
- :221 `Cleanup: Periodic cleanup of old snapshots` — no periodic job exists; pruning happens on PUT
  (`server/workspace.py:149`). Exact replacement: `Cleanup: při uložení se prořezává na 100 verzí/slot (server/workspace.py).`
- :213-216 Monitoring list (logs/metrics/centralized errors/response-time) — measured: zero hits for
  `logging|logger` in `server/*.py`. Proposed: prefix the list with `Plán (neimplementováno):` —
  final wording is **Q-COPY**, flagged not decided.

### F7 — workspace-sync-feature.md:337 "Production ready" unsupported
Contradicts Q-VERCEL open (vercel.md:3), no CI e2e (F5), no verified production deployment in repo evidence.
Proposed: replace `Production ready with comprehensive testing` with `Implemented and locally tested; production URL unresolved (Q-VERCEL).` Flagged Q-VERCEL/Q-COPY.

### F8 — State-format examples omit `schemaVersion` (minor, incomplete)
Actual export payload includes `schemaVersion: SCHEMA_VERSION` (=3) — `useDashboard.ts:797,1140`;
sync push sends `exportState()` (`syncStore.ts:85`). Both examples list 12 keys without it:
`docs/guides/user/sync.md:34-49` and `docs/workspace-sync-feature.md:66-81`.
Exact correction: add `"schemaVersion": 3` to both JSON examples.

### F9 — api/index.md:72 merged 409 shape (minor)
Email-exists 409 body is `{detail}` only (`server/routes.py:96,107`); `current_version` exists only on
workspace conflicts (`server/workspace.py:131,140`). api/server.md:60 already separates them correctly.
Proposed: split row 72 into two rows (`409 | email existuje | {detail}` and `409 | verze konflikt | {detail, current_version}`).

### F10 — Motion durations enumeration incomplete (minor)
webapp.md:145 lists `150/200/280/300 ms (+ reduced 100 ms)` as `motion.ts` content. Measured:
`motion.ts` also defines 240 (:19), 320 (:39), 600 (:26); 280 ms is CSS-only (`index.css:194`,
mobile page-transition, not motion.ts); tokens.css:136-140 allows only 150/200/300.
Proposed correction: drop the enumeration or replace with `Délky viz tokens.css --dur-* a motion.ts; reduced-motion 100 ms.` (ownership of list = Q-COPY flag.)

### F11 — Copy candidates (Q-COPY — flag only, never decide)
- pwa.md:78 `perszistují` — misspelled; candidates `persistují` / `přetrvávají`.
- sync.md:51 heading `Konfliktní resolution` — mixed-language heading; candidate `Řešení konfliktů`.
- F6/F7/F10 wording choices above.

### F12 — check-docs coverage blind spots (script design; expansions proposed, not applied)
Script scans only 10 docs (`check-docs.mjs:8-19`) and only substring-agreement for most facts.
Measured by this node beyond script scope: stale needles (`106 testů`, `1515 stránek`,
`bez retenčního limitu`, `se neprořezává`, `Ověřená adresa`, `#151719`, `#0f1420`) have **zero hits in
all of `docs/**`** (grep exit 1) — so no latent offenders today, but the script would not catch new ones
outside its 10 files. Unchecked-by-script true facts worth pinning (proposed additions, coordinator/N43):
catalog row count (281) + arxiv uniqueness; server-test expanded count (80) via AST/`--collect-only` in venv;
dashboard "16 stránek" vs App.tsx route count; retention constant read from `server/workspace.py` instead of
substring in docs; full-manifest equality for pwa.md (currently 2 substrings — measured equal today);
`api/server.md:150-166` history section omits the retention statement that api/index.md:61 carries (incomplete, not false).

## 4. Blockers / limitations (evidence, not claims)

- **B1 Python execution blocked in this env:** remembered interpreter
  `/var/folders/.../T/opencode/astrophysics-check/bin/python` does not exist (`ls` — no such directory);
  system Python 3.13 pytest collection fails with `ModuleNotFoundError: argon2` / `astropy` (measured).
  The "80 server tests" verdict therefore rests on AST parametrize expansion (§2), not on a
  `pytest --collect-only` run. Coordinator gate phase (proper venv, `pip install -e .[server]` + astropy deps)
  should re-run `python3 -m pytest tests server/tests --collect-only -q` and confirm 80 + 41.
- **B2 Full gates not run (task-forbidden):** Vitest run, build, and Python test execution were not performed;
  their counts above are static counts only. Roadmap.tex:41 pass claims remain prior-session claims, neither
  confirmed nor refuted here. `playwright test --list` was run (listed/collected 166; no browser launch, no server).
- **B3 External state unverifiable:** GitHub branch protection (F5) and production Vercel URL (F4/Q-VERCEL)
  cannot be settled from repo files.

## 5. Terminal state

`complete` for the audit itself: every check-docs claim measured against reality; 1 false count in the
roadmap (F3), 1 false sentence in checked docs (F2), 1 stale location claim (F4), 2 enforcement/wording
overstatements (F5-F7), 3 minor incompletions (F8-F10), copy flags (F11), gate/coverage design gaps (F1, F12).
All corrections are proposals in §3 for the coordinator; this node touched no source. Next: coordinator
applies F2/F3/F8/F9 (mechanical), decides F1/F5 mechanism, and routes F4/F6/F7/F11 wording to Q-VERCEL/Q-COPY.
