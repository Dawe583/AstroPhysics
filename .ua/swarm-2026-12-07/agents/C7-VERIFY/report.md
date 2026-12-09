# C7-VERIFY — docs and check-docs verification

## Terminal state

**`complete_with_mismatches`.** Required check-docs gates pass at the verified HEAD, but numeric documentation drift is present. No source was edited; no commit or push was made. The only write in this node is this report.

- Worktree: `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`
- Branch: `pwa-ipad`
- Verified HEAD: `80abab15844da9d5688e4561c76c054695e215a9` (a concurrent session added `80abab1` after earlier checks; required checks were re-run; content counts and LaTeX checks were re-run at `6c0d4c9`, with no relevant changes in `80abab1`)
- Required verifier: `nice -n19 node webapp/scripts/check-docs.mjs`, plus `nice -n19 node webapp/scripts/check-docs.mjs 166`
- CPU discipline: `nice -n19`; no swarm during gates
- Concurrent shared-checkout commits were observed during verification. Required checks were re-run after session pushes landed; checks were not run only on the initial `a83cac7` snapshot.
- `git diff` source status was clean at the last source check. Concurrent checkout state is not attributed to this node.

## Required check-docs outputs, pasted

### Mode 1: no argument

Command, repo-root cwd:

```sh
nice -n19 node webapp/scripts/check-docs.mjs
```

```text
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
```

Exit code: `0`.

### Mode 2: `166`

Command, repo-root cwd:

```sh
nice -n19 node webapp/scripts/check-docs.mjs 166
```

```text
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
```

Exit code: `0`.

**Green scope.** `webapp/scripts/check-docs.mjs` checks selected stale strings and internal E2E-count consistency in its hard-coded document list. With argument `166`, it checks that `166` occurs in the four required docs; it does **not** independently run Playwright or compare against `npx playwright test --list`. It does **not** check the Vitest count. The check-docs script itself was not changed by session pushes inspected at HEAD.

## Numeric claims previously corrected: measured vs claimed

### Content counts

Read-only measurement loaded the real sources (`paper-catalog.json`, `GLOSSARY_TERMS`, `TIMELINE`, `QUIZ_CARDS`, `gw-events.json`, `recent-results.json`, `target-systems.json`; `jiti` was used only to evaluate TS in memory; no temporary file was created).

```json
{
  "glossary": 117,
  "glossaryWithSource": 11,
  "timeline": 78,
  "timelineUnique": 78,
  "quiz": 208,
  "quizUnique": 208,
  "papers": 281,
  "paperContested": 14,
  "paperKeys": [
    "arxiv",
    "doi",
    "title",
    "authors",
    "year",
    "primaryCategory",
    "topics",
    "annotation",
    "url"
  ]
}
```

The `paperKeys` above are keys on the first raw row; `paperContested` was measured as `rows.filter((x) => x.contested === true).length`, not inferred from those keys.

```text
gw-events 17 array-root 
recent-results 12 array-root 
target-systems 6 array-root 
```

| Requested/corrected count | Current source claim | Measured at current checkout | Verdict |
|---|---|---:|---|
| 78 timeline events | `papers/astrophysics-roadmap.tex:39`, `78 timeline events` | `78`; `78` unique ids; `0` duplicates in earlier repo verification re-measured here as `timelineUnique=78` | match |
| 281 papers | `papers/astrophysics-roadmap.tex:39`, `281 paper-catalog rows` | `281` raw `paper-catalog.json` rows | match |
| 117 glossary terms | `papers/astrophysics-roadmap.tex:39`, `117 glossary terms`; B10 `117 existing terms` | `117`; `117` unique ids in earlier verification; measured `glossary=117` | match |
| 208 deck / quiz cards | `papers/astrophysics-roadmap.tex:39`, `208 quiz cards`; B10 six systems are separate | `208`; `208` unique ids | match |
| 14 contested | N17/N04 verification says `14 contested` after N04; currently added B10 says scope only | `14` entries with `contested === true`; `281 - 14 = 267` absent/false remainder in N49 historical scan | match |
| 17 gravitational-wave events | `papers/astrophysics-roadmap.tex:39` | `17` | match |
| six target systems | `papers/astrophysics-roadmap.tex:39`; B10 `six curated systems`; measured `target-systems.json` | `6` | match |
| twelve recent results | `papers/astrophysics-roadmap.tex:39` | `12` | match |

Additional numeric checks on currently added B/C docs:

- B3-MDXSS: `patch.diff` `82` lines; `7 + 11 = 18`; re-run `markdown.test.ts`: `18 passed`. XSS0–XSS10 are 11 added tests.
- B4-LIMITER: re-run `server/tests/test_auth.py`: `27 passed`; report says `24 pre-existing + 3 new`; its interim `3 failed, 24 passed` output is explicitly pre-patch history.
- B5-CONFTEST: B5 measured `94` at its checkpoint; currently full `server/tests` run measures `95`, consistent with later session additions. B5 report says it did not revert tests swept into HEAD.
- B6-TOPBAR: `patch.diff` `2` hunks; `npx playwright test e2e/17-a11y-names.spec.ts --list`: `10 tests in 1 file`; `AX20` listed in full list. B6 `10 + AX20` wording must not be read as `10 + 1`; re-check per file shows `10`.
- B7-GLOSSARY: `117` total; `11` with `source`; `106` skipped; `117` unique ids; `2 files, 12 tests` re-run: `2 passed`, `12 passed`. Patch `11` appended-source entries match current source `glossaryWithSource=11`. B7 itself records docs drift, verified independently below.
- B8-MATH: `B8-MATH/patch.diff`, `107` lines; no numeric claim in patch. At checkpoint `a83cac7`, HEAD added only `B8-MATH/patch.diff`; **`B8-MATH/report.md` is absent**, despite commit message `docs(swarm): add B8 lazy-math report`.
- B9-CHARTALT: `patch.diff` `76` lines; `TABLE_MAX=60`; default `12 + 170 = 182`; `slice(0,300)` not triggered; `slice 300` cap; `tableStep=max(1,ceil(n/60))`. Measured `Vše`: total `182`, step `4`, sampled `46`, groups `main=31`, `giant=8`, `dwarf=7`; `Hlavní posloupnost`: `124`, step `3`, `42`; `Červení obři`: `29`, step `1`, `29`; `Bílí trpaslíci`: `29`, `1`, `29`; synthetic off `12`, `1`, `12`. Synthetic split `120 + 25 + 25 = 170`. `12 named + 170 synthetic` match.
- B10-DECISIONS2: `Q-PENTAD` six curated systems; `Q-N05-1` `117`; `Q-N46-BUDGET` `currently 109`, `about 120`; `Q-COPY rule (c)`; added `itemize`, `8` items; no `Still open: Q-PENTAD`. `Q-N46` needs separate current-count check, not check-docs.
- C1-OVCHARTS (currently added concurrent report; patch already applied at verified HEAD): full Vitest `17`, `243` at C1 checkpoint `f9b1df5`; current verified `80abab1` re-run `17`, `245`. `25 %`; `33,3 %`; `300`; `12`; numeric claims in report were checked against current source; `nfPct.format(0.25)="25 %"`, `nfPct.format(1/3)="33,3 %"`. Concrete output spaces are Czech non-breaking spaces.
- C2-BLACKBODY (currently added concurrent report; patch applied at verified HEAD): `TABLE_MAX=60`; `N=120`; `tableStep=2`; `tableRows=60`; `minNm=50`, `maxNm=5000`; `sampleBlackbody(5772)` produces `120`; `B_λ [W·sr⁻¹·m⁻³]`; `formatExponential` returns `v.toExponential(3)` for finite values, else `—`. `2 files /12 tests`, B9 etc. are not inferred from this report.
- C3-RETENTION (currently added concurrent report): `_MAX_SNAPSHOTS_PER_SLOT=100`; `99/100/101`; at v99 `len=99`, `[1,99]`; v100 `len=100`, `[1,100]`; v101 `len=100`, `[2,101]`; v103 test keeps `[4,103]`. Re-run `test_prune_boundary_99_100_101_keeps_inclusive_window`: `1 passed`.
- C5-TRUNC (currently added concurrent report): full Vitest `17`, `243` at C5 checkpoint; current verified `80abab1` re-run `17`, `245`. No `line-clamp` in `webapp/src`; `ResearchPage` `line-clamp-4` and `ResourcesPage` `line-clamp-2` findings are stale because C5 patch is applied at verified HEAD; numeric source-line references inside the report refer to its `a83cac7` checkpoint. Other numeric truncation candidates are not independently rendered.

## Vitest reality check

Command, `webapp/` cwd:

```sh
nice -n19 npx vitest run --maxWorkers=1
```

```text
 DEPRECATED  `test.poolOptions` was removed in Vitest 4. All previous `poolOptions` are now top-level options. Please, refer to the migration guide: https://v4.vitest.dev/guide/migration#pool-rework

 RUN  v5.1.2 /Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad/webapp


 Test Files  17 passed (17)
      Tests  245 passed (245)
   Start at  20:26:25
   Duration  13.42s (import 42%, environment 33%, tests 16%, setup 7%, transform 1%)

     Import 56 modules were evaluated 87 times · 5.20s total, 42% of tracked time
             ~1.85s faster with isolate: false — shared modules are evaluated once per worker instead of once per file
             learn more: https://vitest.dev/guide/improving-performance#test-isolation
```

Full output above is verbatim from the verified run at verified HEAD `80abab1`. Earlier verified checkpoints at `a83cac7`, `6c0d4c9`, and `ab1cf0c` measured `243`; current `80abab1` measures `245` after concurrent session commit `80abab1 test(studio): pin grazing-transit verdicts both ways`. Wall-clock/percentage lines are output for that run only.

- Claimed in `papers/astrophysics-roadmap.tex:41`: **`Vitest passed 80/80 tests in 11 files`**.
- Measured at current checkout: **`245 passed (245)`, `17 passed (17)`, Vitest `v5.1.2`**.
- User-referenced `242` claimed-vs-measured checkpoint: no `242` numeric claim was found in current docs; current checkout measures `245`; earlier verified checkpoints at `6c0d4c9` measured `243`, not `242`.
- Search scope: `docs/`, `papers/`, `README.md`, `CONTRIBUTING.md`, `.ua`, current source docs; regex searches for `242`, `Vitest`, `Vitest passed`, `Vitest.*\d`, `\d+/\d+`, `\d+ tests`, `\d+ passed`, `\d+ testů`, etc.
- **Only currently claimed numeric Vitest count in `docs/` + `papers/` + `README` contradicting reality is `papers/astrophysics-roadmap.tex:41`.**
- Raw scan also finds historical `.ua` checkpoint reports with old counts; they are not all current claims. Examples: `.ua/swarm-2026-12-07/agents/N01/report.md:260` `80/80 in 11`; `.ua/swarm-2026-12-07/agents/N44/report.md:68` `80/80 in 11`; `.ua/swarm-2026-12-07/agents/N50/report.md:234` `82 tests / 12 files`; `.ua/swarm-2026-12-07/agents/V-A11Y-1/report.md:75` `13 files, 198 tests`; `.ua/swarm-2026-12-07/agents/V-FORM-1/report.md:52` `13`, `198`; `.ua/swarm-2026-12-07/agents/C5-TRUNC/report.md:139` `Vitest 83/83 in a different checkpoint`. Currently verified actual count is `245 in 17`.
- C1/C2 recently added reports independently paste `243 in 17` output from their checkpoints; current `80abab1` re-measure is `245 in 17`.
- Nonfatal warning `test.poolOptions was removed` remains; nothing was changed or silenced.

## E2E counts are separate from Vitest

Check-docs `166` is **not** a Vitest count. Check-docs checks E2E count claims.

Actual read-only Playwright inventory, `webapp/` cwd:

```sh
nice -n19 npx playwright test --list | tail -n 1
```

```text
Total: 176 tests in 17 files
```

No Playwright browser/e2e suite was run; `--list` only inventories tests. A per-file list check `npx playwright test e2e/08-account-flow.spec.ts --list` prints `Total: 16 tests in 1 file`; `npx playwright test e2e/17-a11y-names.spec.ts --list` prints `Total: 10 tests in 1 file`. The `16/16 tests passing` in `docs/workspace-sync-feature.md` was not re-verified as a passing run; its numeric inventory says `16` in `08-account-flow.spec.ts`, not that no other tests exist in other files.

Negative control, check-docs called with actual measured count:

```sh
nice -n19 node webapp/scripts/check-docs.mjs 176
```

```text
ok stale '106 testů' chybi ve vsech dokumentech
ok stale '1515 stránek' chybi ve vsech dokumentech
ok stale 'bez retenčního limitu' chybi ve vsech dokumentech
ok stale 'se neprořezává' chybi ve vsech dokumentech
ok kazdy count doc uvadi pocet e2e testu
ok docs se shoduji na poctu e2e testu (166)
ok argv[2] je cele cislo (176)
FAIL guides/developer/setup.md obsahuje ocekavany pocet e2e testu (176)
FAIL guides/developer/ci-cd.md obsahuje ocekavany pocet e2e testu (176)
FAIL guides/developer/webapp.md obsahuje ocekavany pocet e2e testu (176)
FAIL workspace-sync-feature.md obsahuje ocekavany pocet e2e testu (176)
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
```

Exit code: `1`. Note `docs se shoduji na poctu e2e testu (166)` remains `ok` because it checks what docs say; it does not discover `176`. Required check-docs `166` passes because `166` was supplied, not because it equals reality.

**Current docs claiming `166`, contradicted by actual `176`:**

- `docs/guides/developer/setup.md:55` — `166 testů v 17 souborech`
- `docs/guides/developer/ci-cd.md:16` — `166 testů v 17 souborech`
- `docs/guides/developer/webapp.md:152` — `166 testů v 17 souborech`
- `docs/workspace-sync-feature.md:147` — `166 testů v 17 souborech (playwright --list)`
- `docs/workspace-sync-feature.md:337` — `166 E2E testů`; also `80 server testů`, but actual `server/tests` collects `95`, not `80`
- `papers/astrophysics-roadmap.tex:41` — `Check-docs reports e2e test count 166`; check-docs reports what docs agree on, not actual Playwright inventory
- `docs/workspace-sync-feature.md` also has `docs/workspace-sync-feature.md:139` `80 server testů`, actual `95 collected`

Historical `docs/releases/v0.2.0-beta.1.md` numeric test outputs are release-time records, not re-measured current E2E claims; check-docs `166` does not scan that file.

## Other numeric / claim mismatches found

1. **`papers/astrophysics-roadmap.tex:41` — Vitest `80/80 tests in 11 files`.** Actual `245 passed (245)` in `17` files. Same line's `Check-docs reports e2e test count 166` does not mean actual Playwright total `176`; same line's `Build output has 100 precached files` conflicts with current generated `dist/sw.js` check reporting `110`. `check-docs` does not test any of these three numbers.
2. **`papers/astrophysics-roadmap.tex:57` — Q-N46-BUDGET `currently 109`.** Current `webapp/dist`, checked read-only with `node scripts/generate-sw-precache.mjs --check`, reports `110`. Command output verbatim: `sw precache check ok: 110 souboru, cache astrolab-0b7bfd4d58`. No rebuild was performed because this node is read-only; this verifies the currently generated `dist` output, not a clean rebuild at verified HEAD. Q-N46 also says budget `about 120`, which is not contradicted by `110`; `currently 109` is.
3. **`docs/workspace-sync-feature.md:147`, `:337`, `docs/guides/developer/setup.md:55`, `docs/guides/developer/ci-cd.md:16`, `docs/guides/developer/webapp.md:152`.** `166` vs actual `176`; check-docs can pass only because `166` is internally consistent / explicitly supplied.
4. **`docs/workspace-sync-feature.md:139`, `:337`.** `80 server testů` vs actual `95 tests collected` / `95 passed`; check-docs does not check server test counts.
5. **`docs/guides/user/learn.md:74-80`.** `GlossaryTerm` shown without optional `source`. Current `webapp/src/lib/learn/glossary.ts:3-10` has `source?: string`; `GLOSSARY_TERMS.length=117`; `11` terms currently carry `source`.
6. **`docs/guides/user/learn.md:85`, `:182`.** `82 pojmů` vs measured `117`; currently added B7-GLOSSARY `.ua/swarm-2026-12-07/agents/B7-GLOSSARY/report.md:147-149` independently records this pre-existing/new docs drift. Check-docs does not scan this file.
7. **`.ua/swarm-2026-12-07/agents/B9-CHARTALT/report.md:23`, `:42`.** Report says column / copy-pass item `Třída`. Current applied `webapp/src/components/viz/HrDiagram.tsx:68` caption says `Skupina`, `:71` header says `Skupina`, and `:79` cells use `CLS_LABEL`. B9 patch.diff itself contains `Třída`, but verified HEAD currently renders `Skupina`.
8. **`.ua/swarm-2026-12-07/agents/B8-MATH/patch.diff`, commit `a83cac7`.** No `B8-MATH/report.md`. Commit `a83cac7` message says `docs(swarm): add B8 lazy-math report`, but `git show` adds only `.ua/swarm-2026-12-07/agents/B8-MATH/patch.diff`. `git show a83cac7`; B8 directory currently contains only `patch.diff`. No numeric claim in B8 patch contradicts Vitest.
9. **Q-COPY `Třída` conflict** in B9 is copy, not a check-docs numeric mismatch; it remains Q-COPY, not resolved here.

## Q-PENTAD

Required exact search:

```sh
git grep -nF 'Still open: Q-PENTAD' || true
```

Roadmap-scoped check prints `No matches found`. Current `papers/astrophysics-roadmap.tex` contains **no `Still open: Q-PENTAD`.**

The whole-repo scan finds only historical `.ua` artifacts, not current roadmap text:

```text
.ua/swarm-2026-12-07/agents/A7-DECISIONS/patch.diff:19:+Still open: Q-PENTAD (scope of systems); Supabase go-live (deferred to the very end); visual changes (deferred until a rendered check exists).
.ua/swarm-2026-12-07/agents/A7-DECISIONS/report.md:30:Still open: Q-PENTAD (scope of systems); Supabase go-live (deferred to the very end); visual changes (deferred until a rendered check exists).
.ua/swarm-2026-12-07/agents/B10-DECISIONS2/patch.diff:5: Still open: Q-PENTAD (scope of systems); Supabase go-live (deferred to the very end); visual changes (deferred until a rendered check exists).
.ua/swarm-2026-12-07/agents/B10-DECISIONS2/report.md:61:- The pre-existing line `:61` (`Still open: Q-PENTAD ...`) still lists Q-PENTAD; the new
```

But Q-PENTAD has not disappeared from all current docs:

- `papers/astrophysics-roadmap.tex:47`, Open user decisions, still lists `Q-PENTAD: scope of systems`.
- `papers/astrophysics-roadmap.tex:65`, Further delegated decisions, records `Q-PENTAD, scope kept: the six curated systems stay. Consequence: no expansion without verified data.`
- `papers/astrophysics-provenance.tex:172` still lists Q-PENTAD as remaining for the user.
- The exact checked phrase `Still open: Q-PENTAD` is gone; `Still open:` at `papers/astrophysics-roadmap.tex:61` lists Supabase go-live + visual changes, not Q-PENTAD.

Cross-doc mismatch: roadmap line 47 still lists Q-PENTAD as an open user decision, while line 65 records its `scope kept`; `papers/astrophysics-provenance.tex:172` contradicts that record.

## Which items remain Q-COPY

**Authoritative currently recorded open items**

- `papers/astrophysics-roadmap.tex:47`: **Q-COPY** + **Q-COPY1--Q-COPY6**, copy/licensing and wording policy.
- `papers/astrophysics-roadmap.tex:54`, Decision log: **Q-COPY, rule (c):** minimal change; verified facts win over wording; only false or unsafe copy is edited; no stylistic rewrite.
  - Base Q-COPY has `rule (c)` recorded in Decision log but is still listed at line 47. Nothing in current roadmap says Q-COPY1--Q-COPY6 are individually resolved.
  - Q-COPY1-Q-COPY6 individual mapping is not stated. N50 `.ua/swarm-2026-12-07/agents/N50/report.md:123-133` says `Q-COPY1--Q-COPY6` documented, concrete `Q-COPY1`, `Q-COPY6` tokens found, `Q-COPY1--Q-COPY6` range endpoints, `Q-COPY2`--`Q-COPY5` not found as independently occurring tokens; **six-way sub-mapping itself is unstated**.
- `papers/astrophysics-provenance.tex:172`: Q-COPY + Q-COPY1--Q-COPY6 remain.
- `papers/astrophysics-design-system.tex:134`: Q-COPY + Q-COPY1--Q-COPY6 remain user decisions; verified facts win; no unsupported claims.

**Concrete Q-COPY* tokens in agent reports / recently added docs (occurrence ≠ independently proven still-blocked)**

Standing N50 concrete tokens: `Q-COPY`, `Q-COPY-ANNOTATION`, `Q-COPY-CONTESTED-COUNT`, `Q-COPY-GATED`, `Q-COPY-HEADING`, `Q-COPY-METHOD`, `Q-COPY-NEWWINDOW`, `Q-COPY-TOPIC-THRESHOLD`, `Q-COPY1`, `Q-COPY6`. Separate hyphenated node IDs found in A5 include `Q-COPY-1`, `Q-COPY-2`, `Q-COPY-3`, `Q-COPY-HEADING`; A5 reports those local items closed by A5 while standing Q-COPY1--Q-COPY6 remain. No invented `Q-COPY2`--`Q-COPY5` base-number mapping is supplied.

Recently added docs flagged for Q-COPY:

- **B9-CHARTALT `.ua/swarm-2026-12-07/agents/B9-CHARTALT/report.md:42`:** `Tabulka hodnot (textová alternativa)`, `Teplota [K]`, `Svítivost [L☉] (log)`, caption wording, `Třída`. **Conflict:** verified HEAD uses `Skupina`, not `Třída`, at `webapp/src/components/viz/HrDiagram.tsx:68,71`.
- **C1-OVCHARTS `.ua/swarm-2026-12-07/agents/C1-OVCHARTS/report.md:115`, not labeled Q-COPY but copy pass:** `Týden`, `Počet dokončených týdnů`, `Dokončené týdny`, `Stav`, `Počet`, `Podíl`, `Žádné projekty k zobrazení.`, `Žádná data.`, summary/caption wording, empty-state wording.
- **C2-BLACKBODY `.ua/swarm-2026-12-07/agents/C2-BLACKBODY/report.md:42`:** `Tabulka hodnot (textová alternativa)`, `Planckova křivka`, `Vzorkováno`, `tabulka omezena`, caption, `Všech`, `Vzorkování`, `B_λ`; copy pass.
- N50 maps Q-COPY hardest items to N09/N10/N17/N18/N19/N25/N35, with fixes withheld or sketches pending Q-COPY; currently added C1/C2 findings are additional concrete copy-pass items, not proof that Q-COPY1-Q-COPY6 are decided.
- Q-COPY-related proposed-but-unapplied wording in other N/B/C patch reports remains Q-COPY; no wording was changed in this node.

## Decision log LaTeX structure

Source: `papers/astrophysics-roadmap.tex`, Decision log `\section{Decision log (2026-12-09)}` at line 49; scan region lines `49` to `75` (`\section{Execution model}` starts at 76). Scan handled escaped characters, comments, curly braces, `\begin{...}` / `\end{...}` matching; it did not invoke LaTeX.

```json
{
  "startLine": 49,
  "endLineExclusive": 76,
  "curlyDepthFinal": 0,
  "curlyBalanced": true,
  "unmatchedClosers": [],
  "envMismatches": [],
  "environmentsBalanced": true,
  "envStackLeftover": []
}
```

**Curly braces balance.** `\begin{itemize}` / `\end{itemize}` blocks in Further delegated Decisions balance; no environment mismatches or leftovers. Both Decision-log `itemize` blocks are balanced. No `Still open: Q-PENTAD` leftover.

LaTeX rendering was **not** checked. `command -v pdflatex xelatex lualatex tectonic latexmk pandoc` produced no output: no LaTeX toolchain is installed. Structural brace balance does not prove rendered correctness.

## Full tests additionally run

### Full Python `tests server/tests`

```sh
nice -n19 /Users/dawe/Developer/AstroPhysics/.venv/bin/python -m pytest tests server/tests -q -o addopts='' -p no:warnings
```

```text
........................................................................ [ 52%]
........................................................................ [100%]
136 passed in 4.56s
```

An earlier plain `nice -n19 ... -m pytest tests server/tests -q` run also exited `0`; counts printed above come from the identical `-o addopts='' -p no:warnings` run because repo pytest addopts otherwise suppress summary.

### Session-added retention check

```sh
nice -n19 /Users/dawe/Developer/AstroPhysics/.venv/bin/python -m pytest server/tests/test_workspace.py::test_prune_boundary_99_100_101_keeps_inclusive_window -q -o addopts='' -p no:warnings
```

```text
.                                                                        [100%]
1 passed in 0.35s
```

## Limits / not verified

- No source correction was made, no doc mismatch was silently fixed, no commit, push, install, server start, rebuild, or external research.
- No `npm run build`, `npm run lint`, `check-contrast`, science exporters, seed regeneration, Supabase live check, browser rendered check, or full Playwright e2e run. Build-related checks listed above are read-only checks on currently generated `dist`, not a rebuild.
- No LaTeX render/compile; only Decision-log section brace + environment scan.
- Shared Playwright browser was not tested; no per-file Playwright execution; `--list` only. B6 per-file `--list`, account-flow `--list`, a11y-names `--list` were run.
- No proof that every numeric statement in every historical `.ua`, release, or patch-only report still reproduces at verified HEAD; recently added B/C docs were scanned and targeted numeric claims were re-measured where possible. Historical claims are labeled historical.
- Required check-docs passes; it does not imply numeric contradictions above are false-negative-free outside check-docs scope.
- No Q-COPY item was decided; no Q-PENTAD scope change; no Q-PENTAD `Still open` leftover. Contradictory `Q-PENTAD` still-open references in other docs are reported, not resolved.
- No Q-COPY1-Q-COPY6 mapping was invented; repo itself says mapping unstated.
