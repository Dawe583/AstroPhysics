# N01 — Baseline inventory (read-only evidence)

- Node: N01 "Freeze verified baseline and inventory open state" (`papers/astrophysics-roadmap.tex` line 74)
- Worktree: `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`, branch `pwa-ipad`
- Mode: read-only. Only write: this file. No commit/push/install/server/full gates run.
  All shell commands prefixed `nice -n19`; no process started by N01 remains running.
- Inputs read in full: `papers/astrophysics-roadmap.tex` (253 lines), `papers/astrophysics-provenance.tex` (187 lines).
- Terminal state: **complete (inventory)** with blockers B1–B4 below. No Q-* decision made.

## Scope checked

Git state (status/HEAD/worktrees/ownership), tracked-file counts, static test counts
(files + `def test_` / `it(` / `test(` occurrences — nothing executed), data-artifact
counts/sizes/hashes, existing check scripts, and the five coordinator-accepted facts
(verified against artifacts, not decided here):

1. BU5 variant A mass-radius JSON unchanged.
2. Science slice 2 = L 98-59 b/c/d only (no TRAPPIST-1).
3. GW250114 SNR stays 78.6 with transparent discrepancy note.
4. Labbé JWST candidates NOT contested.
5. `contested:true` only for truly contested pairs/claims (inventory only; review = N04).

## Evidence (exact commands + outputs)

### Git state

```
$ nice -n19 git status --porcelain=v1 -b
## pwa-ipad
$ nice -n19 git rev-parse HEAD
139dce94d0d65850652b7de91845201175c484bb
$ nice -n19 git log -1 --oneline --decorate
139dce9 (HEAD -> pwa-ipad) docs(papers): add LaTeX roadmap, design-system, and provenance specs
$ nice -n19 git branch --show-current
pwa-ipad
$ nice -n19 git worktree list --porcelain
worktree /Users/dawe/Developer/AstroPhysics
HEAD 62ce4b67862765814b3b584833ded3d9898aeb66
branch refs/heads/main

worktree /Users/dawe/Developer/.worktrees/AstroPhysics-math-install-redesign
HEAD f81bdc5bc13f7a1e8e97b764ab8b1cb825d39de8
branch refs/heads/feature/math-install-redesign

worktree /Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad
HEAD 139dce94d0d65850652b7de91845201175c484bb
branch refs/heads/pwa-ipad

worktree /Users/dawe/Developer/AstroPhysics/.worktrees/scaledown-setup
HEAD 62ce4b67862765814b3b584833ded3d9898aeb66
branch refs/heads/scaledown-setup
```

```
$ nice -n19 git rev-parse origin/main
e4453e63ed36250fdd152bcaff151a3b63f847b0
$ nice -n19 git rev-parse origin/pwa-ipad
9c96596b19cef96367f9a9d8873af8d8df6d1597
$ nice -n19 git rev-list --left-right --count origin/main...HEAD
0	2
$ nice -n19 git rev-list --left-right --count origin/pwa-ipad...HEAD
0	44
$ nice -n19 git diff --stat        # (empty)
$ nice -n19 git diff --cached --stat   # (empty)
$ nice -n19 git ls-files --others --exclude-standard | head -50   # (empty)
```

Remote: `origin https://github.com/Dawe583/AstroPhysics`, `gitlab https://gitlab.com/Dejvyq/astrophysics.git`.

Top of local log:

```
139dce9 docs(papers): add LaTeX roadmap, design-system, and provenance specs
c25ba0a fix(learn): dedupe gaia-bh3 timeline entry and refresh seed
e4453e6 data(exo+dm+gaia): exo-mass-radius regenerated from TAP pscomppars (6476/6402), ...
```

`git show --stat HEAD`: 3 papers/*.tex files, 603 insertions.
`git show --stat HEAD~1` (c25ba0a): `supabase/seed.sql`, `webapp/src/lib/__tests__/utils.test.ts`, `webapp/src/lib/learn/timeline.ts`.

Worktrunk (`nice -n19 wt list`, head -60):

```
@ pwa-ipad   HEAD 139dce9   ./.worktrees/pwa-ipad
^ main       !?            62ce4b6   .   (dirty — foreign, untouched)
+ scaledown-setup          62ce4b6   ./.worktrees/scaledown-setup
+ feature/math-install-redesign  f81bdc5  ../.worktrees/AstroPhysics-math-install-redesign
```

Process check (`ps aux | grep -E 'chrome|vite|playwright|server\.main' | grep -v grep`):
matched only pre-existing MCP harness processes NOT started by N01 (left running, foreign):
`playwright-mcp`, `chrome-devtools-mcp`, Chrome PID 61432 (`--user-data-dir=/Users/dawe/Library/Caches/ms-playwright-mcp/mcp-chrome-f7425c7`).
No vite/:5173, preview/:4173, `server.main`:8000 or Playwright-test process was started by N01.

### File counts

```
$ nice -n19 git ls-files | wc -l
     539
$ nice -n19 git ls-files | cut -d/ -f1 | sort | uniq -c | sort -rn
 295 webapp
  78 astro-studio-local-swift
  44 docs
  31 swift
  18 server
   8 tests
   8 src
   7 macos
   3 supabase
   3 papers
   ...
```

### Test inventory (static counts only — no test executed)

Python test files (14): `server/tests/test_{app,auth,db,request_guard,settings,sync,workspace}.py`,
`tests/test_{lab_constants,lab_cosmology,lab_crosscheck,lab_orbital,lab_photometry,lab_units,week01}.py`.

```
$ grep -rn "def test_" tests server/tests --include="*.py" | wc -l
109
$ grep -rn -E "^\s*(it|test)\(" webapp/src --include="*.test.ts" --include="*.test.tsx" | wc -l
80
$ grep -rn -E "test\(" webapp/e2e --include="*.spec.ts" | wc -l
100
```

Vitest files (11): `pwaUpdate`, `utils`, `astro/compact`, `astro/gwCatalog`, `learn/quizbank`,
`learn/srs`, `push/push`, `research/markdown`, `sync/client`, `sync/syncStore`, `viz/lightcurve`.
E2E specs (17): `webapp/e2e/01-routes.spec.ts` … `17-a11y-names.spec.ts` + `fixtures.ts`, `helpers.ts`, screenshot PNGs.

E2E parametrization evidence (why static 100 ≠ executed count):

```
webapp/e2e/01-routes.spec.ts:13:for (const route of ROUTES_13) {
webapp/e2e/05-screenshots.spec.ts:53:for (const theme of THEMES) {
webapp/e2e/05-screenshots.spec.ts:54:  for (const viewport of MATRIX) {
webapp/e2e/05-screenshots.spec.ts:55:    for (const { route, name } of ROUTES) {
webapp/e2e/06-math-layout-install.spec.ts:350:  for (const route of CURRENT_ROUTES) {
webapp/e2e/06-math-layout-install.spec.ts:353:      for (const width of VIEWPORT_WIDTHS) {
```

### Data artifacts

```
$ ls -lh webapp/src/data/
exo-mass-radius.json 258K   gw-events.json 8.3K      l98-59-s2.json 86K
paper-catalog.json 213K     particles.json 6.2K      recent-results.json 6.7K
target-systems.json 2.1K    trappist1-b-fold.json 33K
$ wc -c l98-59-s2.json exo-mass-radius.json paper-catalog.json gw-events.json
   88528 webapp/src/data/l98-59-s2.json
  263809 webapp/src/data/exo-mass-radius.json
  217712 webapp/src/data/paper-catalog.json
    8509 webapp/src/data/gw-events.json
$ gzip -c webapp/src/data/l98-59-s2.json | wc -c
   20450
$ shasum -a 256 (key artifacts)
bfdc214367edc1208294f763cdd20d2756828f674d47b9071e8f50bf6544852f  l98-59-s2.json
07b9cd33eba7c306d8048bf0320c482d198a5c20a68ead5d845e23506e8ac9e9  exo-mass-radius.json
1c15f293c7431657db347f31da7121eb96c1c3799b5c8432114de5297e45d7c8  paper-catalog.json
a1461e189cce2bab2c2fe0b0ebe2410ddd68b1dcb50e3190a5d2acfeb92e41e8  gw-events.json
da6b7fa52a931d7ed00623ac4679550a9f25b770696d61f144a3b150a13e0877  supabase/seed.sql
71d9e9aea8676f9b27f5decacfa5a1c91da660809ac4650ebcce6124f765a4c7  papers/astrophysics-roadmap.tex
04b98d9386d57c65621fc1aca4dcd0d6e2c2afc571dfb76cef2fb552463a0f3d  papers/astrophysics-provenance.tex
```

JSON structure/counts (`nice -n19 python3 -c "json.load(...)"`, read-only):

```
paper-catalog type list len 281
exo-mass-radius: source='NASA Exoplanet Archive TAP pscomppars (sync query 2026-12-08)',
  sha256='32641131a368b8e0ea4dfeb8c607296efc4fcc962f94a03c7bb040d7e276d0e6',
  n_total=6476, n_plotted=6402, planets len=6402 (rows are 4-element lists, e.g. ['PSR B1257+12 b', 0.02, 0.338, 'Pulsar Timing'])
gw-events len 17
l98: schema=2, target='L 98-59', folds pl_name=['L 98-59 b', 'L 98-59 c', 'L 98-59 d']
l98 vylouceni: L 98-59 e/f with duvod='no_transit_rv'
recent-results.json list len 12
target-systems.json list len 6
trappist grep in l98-59-s2.json: 0 matches
```

Paper catalog identity fields (union over 281 rows): `arxiv, doi, title, authors, year,
primaryCategory, topics, annotation, url` on all 281; `contested` on only 15. No `id` field.
Duplicate check that completed: `arxiv dupes: []`, `doi dupes: []`, `no arxiv and no doi: 0`.
URL/title duplicate check did **not** complete (see failures below).

GW250114 full entry contains `"snr": 78.6`, `"id": "GW250114_082203"`, `"far": 1e-05`,
`"src_ref": "GWOSC GWTC-5.0 catalog table"`, `"class_src": "derived-cut"`.
Its `note` is: "The loudest signal recorded to date, and the one used to test Hawking's
black-hole area theorem." — no SNR discrepancy note field present.

Labbé entry: `arxiv 2207.12446`, `doi 10.1038/s41586-023-05786-2`, `year 2023`,
`contested` key **absent** (`.get('contested')` → None). Annotation cites RUBIES
spectroscopic follow-up (2 confirmed high-z). Not contested — matches accepted fact 4.

`contested: true` entries (15, inventory only — correctness review is N04):
2308.02654 (UHZ1), 2603.24893 (UHZ1 DCBH revisit), 2009.01075 + 2009.05472 (GW190521 pair),
2509.04151, 2510.18867 (pair-instability gap), 2210.05595 + 2404.01967 (radius valley),
1310.3495, 2001.05967, 2402.16635, 2512.16991 (SN Ia rates/progenitor),
1605.03111, 1706.05872 (CR ankle), 2305.15458 (Bogdan UHZ1).
Present-but-not-True contested keys: 0.

TRAPPIST-1 nuance: `l98-59-s2.json` has 0 trappist matches and exactly b/c/d folds
(accepted fact 2 holds for slice 2). Separately, `webapp/src/data/trappist1-b-fold.json`
(33K) exists and is imported at `webapp/src/pages/ObservatoryPage.tsx:3`
(`import fold from "@/data/trappist1-b-fold.json"`). Not part of slice 2; flagged, not decided.

### Learn-content counts (static reconstruction)

```
glossary:  grep -c '{ id: "' webapp/src/lib/learn/glossary.ts  -> 117
timeline:  '"id": "' -> 51 ; '{ id: "' -> 27 ; total -> 78
quizbank:  FORMULA_SEEDS 47 + CONCEPT_SEEDS 44 (+117 glossary-derived def.* cards
           built in buildDeck(), webapp/src/lib/learn/quizbank.ts:140-166) = 208 static
gaia-bh3-2024 appears once: webapp/src/lib/learn/timeline.ts:324
```

`supabase/seed.sql` (419K, sha above): INSERT statements per table —
papers 3, quiz_cards 3, glossary_terms 2, gw_events 1, recent_results 1, systems 1,
tess_products 1, timeline_events 1. Row-level counts not extracted (generator
`scripts/seed_content.py` not run — running it would rewrite seed.sql).
One migration: `supabase/migrations/20261209000000_content_schema.sql`.

### Existing check scripts (inventory, none executed)

| Script | Header/purpose (first lines) |
|---|---|
| `webapp/scripts/check-docs.mjs` | Deterministic inter-doc consistency gate; `check()` calls; stale strings `106 testů`, `1515 stránek`, `#151719`, `#0f1420`; verifies 4 docs agree on one e2e count — does **not** compare against actual specs |
| `webapp/scripts/check-contrast.mjs` | WCAG AA (4.5) on light tone tokens |
| `webapp/scripts/check-science.mjs` | node:assert; imports `astroNight, moonInfo` (`src/lib/surge/moon.ts`), `calcSnr, exposureForSnr` (`src/lib/surge/snr.ts`) |
| `webapp/scripts/check-weekly-review.mjs` | node:assert-based review check |
| `webapp/scripts/qa-gate.mjs` | Runs playwright, PASS/FAIL summary (`npm run qa`) |
| `webapp/scripts/design-v2-verify.mjs` | Contrast AA + light/dark screenshots (playwright chromium) |
| `webapp/scripts/generate-sw-precache.mjs` | Fills `dist/sw.js` precache list at build time |
| `webapp/scripts/export-tess-slice.py` | Offline TESS FITS → committed JSON (science slices 1–2) |
| `webapp/scripts/layout-matrix.mjs`, `overlap-check.mjs` | Layout/screenshot helpers (listed, heads not read) |
| `scripts/seed_content.py` | Generates `supabase/seed.sql` from committed repo data |

`webapp/package.json` scripts: `build` = `tsc -b && vite build && node scripts/generate-sw-precache.mjs`,
`lint` = `oxlint`, `test` = `vitest run`, `e2e` = `playwright test`.

### Failed attempts during inventory (evidence, not hidden)

1. Python catalog probe crashed: `TypeError: can only concatenate str (not "list") to str`
   (`authors` is a list). Consequence: URL-duplicate check in the same script never printed.
2. Python probe crashed: `AttributeError: 'list' object has no attribute 'keys'`
   (exo `planets` rows are lists, not dicts). Reran with corrected access.
Both rerun fixed; only the URL/title duplicate check remains undone (→ N03).

## Evidence table vs roadmap claims

| Claim (roadmap §Current verified baseline / provenance) | N01 evidence | Verdict |
|---|---|---|
| Worktree `.worktrees/pwa-ipad`, branch `pwa-ipad` | git status/branch/worktree list above | ✓ |
| `e4453e6` already on `origin/main` | `origin/main = e4453e63…` | ✓ |
| HEAD = that baseline | Local HEAD `139dce9`, +2 vs origin/main, +44 vs `origin/pwa-ipad` (`9c96596`) | ✗ stale — freeze SHA is `139dce94…` |
| 281 paper rows / 117 glossary / 78 timeline / 208 quiz / 17 GW / 6 systems / 12 recent | Static counts above | ✓ (quiz = static reconstruction 117+47+44; runtime dedupe unverified) |
| L98 schema 2, 3 folds, 88528 B raw / 20450 B gzip | Re-measured this node | ✓ |
| Exo 6476 total / 6402 plotted | `n_total/n_plotted/len(planets)` | ✓ |
| Vitest 80/80 in 11 files; e2e count 166; build/lint/pytest/check-docs passed; 100 precached files | Static counts 80 it/test in 11 files ✓ as count only; e2e static `test(` = 100 ≠ 166; gates **not run** (strict node rules) | ⚠ unverified here — prior-session claims |
| BU5 variant A mass-radius JSON unchanged (accepted fact) | Last commit touching file = `e4453e6`; untouched by `c25ba0a`, `139dce9`; file sha256 `07b9cd33…`; internal source sha `32641131…` present. No literal "BU5" string in docs/papers (grep empty) | ✓ unchanged; label is coordinator-side only |
| Slice 2 = L 98-59 b/c/d only (accepted fact) | folds = b/c/d; e/f `no_transit_rv`; 0 trappist in artifact. Separate `trappist1-b-fold.json` still imported by ObservatoryPage | ✓ for slice 2; ⚠ separate file flagged |
| GW250114 SNR 78.6 + transparent discrepancy note (accepted fact) | `snr: 78.6` present; **no discrepancy note anywhere in entry** | ⚠ SNR ✓, note ✗ missing → N08 |
| Labbé NOT contested (accepted fact) | `contested` key absent on 2207.12446 | ✓ |
| `contested:true` only truly contested (accepted fact) | 15 entries inventoried; correctness not assessed | ⚠ inventory ✓, review = N04 |
| No LaTeX compiler / no PDF claimed | Not tested (no install allowed); papers/*.tex tracked (3 files) | ⚠ unverified here |

## Gaps vs roadmap N01 acceptance

N01 acceptance (roadmap line 74): "commands and outputs captured; no foreign change touched;
discrepancies explained" with verifier "git diff; check-docs; Vitest; build; pytest; artifact hash".

1. **Artifact hashes ✓ done** (this report). **git diff ✓ done** (empty). **check-docs / Vitest / build / pytest ✗ not run** — forbidden for this child node ("no full gates"); must be run by coordinator in the gate phase. The roadmap's pass claims therefore remain unverified at `139dce9`.
2. E2E count 166 unreconciled: static `test(` = 100 in 17 spec files; parametrization loops exist but exact executed count needs `playwright test --list` (gate phase). `check-docs.mjs` only proves 4 docs agree with each other.
3. URL/title duplicate check crashed before printing — open for N03.
4. GW250114 discrepancy note absent from artifact — open for N08 (accepted fact requires it; N01 does not author it).
5. `trappist1-b-fold.json` still shipped/imported outside slice 2 — coordinator/N13 awareness; no decision here.
6. Roadmap baseline text is stale re HEAD (+2 commits) — docs-truth item for N44/coordinator.

## Proposed patch sketch (coordinator only; no patch.diff — nothing trivial/safe to propose)

1. Coordinator updates roadmap §Current verified baseline: freeze SHA `139dce94d0d65850652b7de91845201175c484bb`, "+2 vs origin/main `e4453e6`, +44 vs origin/pwa-ipad `9c96596`, clean tree". (N44 owns docs truth.)
2. Coordinator gate phase (single-process, `nice -n19`, workers=1): `node scripts/check-docs.mjs`, `npx vitest run --maxWorkers=1`, `npm run build`, `npm run lint`, `python -m pytest tests server/tests -q`, exporter `--check`, plus `playwright test --list` to reconcile 166. Record outputs as N01 acceptance evidence.
3. N08: add GW250114 SNR discrepancy note (field or note text) keeping `78.6`.
4. N03: complete URL/title duplicate audit on paper-catalog (281 rows, no `id` field — identity is arxiv/DOI/url).
5. No source patch proposed by N01.

## Q-* decisions flagged (never decided here)

Per roadmap line 47 / provenance line 172: **Q-DEL** (account deletion), **Q-COPY** and
**Q-COPY1–Q-COPY6** (copy/licensing/wording), **Q-VERCEL** (production URL/deployment),
**Q-PUSH** (server-push endpoint), **Q-PENTAD** (scope of systems). All remain open user decisions.

## Blockers

- **B1 (by design):** Full-gate verifier set not run — coordinator must run it; N01 completion claim covers inventory + hashes + static counts only.
- **B2:** E2E executed count (166 claimed vs 100 static) unreconciled without `--list`/run.
- **B3:** Paper-catalog URL/title duplicates unchecked (probe crash, evidence above).
- **B4:** Foreign dirty worktree `main` (wt status `!?`, HEAD `62ce4b6`) and pre-existing Chrome/MCP processes exist — untouched; coordinator awareness only.
- No blocker prevents coordinator applying the sketch above. Stop rule ("stop when baseline cannot be reconciled") not triggered: all discrepancies above are explained with evidence.
