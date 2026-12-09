# N50 — Release verification synthesis and handoff (FINAL node)

- Node: N50 per `papers/astrophysics-roadmap.tex:220-221` (release verifier; deps N01–N49;
  verifier in roadmap: build/lint/Vitest/check-docs/check-contrast/Python tests/exporter
  checks/LaTeX/git diff; stop rule `:221`: "stop with verified completion or precisely
  blocked/failed terminal state; do not claim subagents if they failed").
- Worktree: `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `76310b2`
  (`76310b236539ebac1d496a922ca2259276b060db`, 2026-12-09 01:24:24 +0100). Tree clean at
  node start (`git status --short` empty, measured). Worktrunk inventory only (`wt list`):
  this checkout is the assigned task worktree; the `main` checkout is dirty/unrelated and
  was not touched.
- Scope honored: this report is the **only** write. No commit/push/install/server/full
  gates. All runs `nice -n19`. Static counts (grep/find/`git log`) were re-measured by
  this node; gate **runs** were not (forbidden) — expected counts in §5 are cited from
  commit bodies/reports, never from a fresh run by N50.
- **Terminal state: BLOCKED (release not verified).** Synthesis is complete; release
  verification is not: (a) coordinator gates in §5 have not been run after the last edit
  by anyone whose fresh output is in evidence here; (b) shared-browser e2e has never
  passed in this session (§4); (c) HEAD is 81 commits ahead of the local `origin/main`
  ref (§6); (d) 17 nodes are primarily Q-gated and every node carries residual open
  Q items (§2–§3). No node is claimed complete by N50 (see disposition definitions, §2).

## 1. Mechanical inventory (measured `ls agents/*/report.md | wc -l`)

- **49 reports present: N01, N02, …, N49 — complete contiguous range. Missing: none.**
  (`ls .ua/swarm-2026-12-07/agents/*/report.md | wc -l` → `49`; per-number existence loop
  N01–N49 → zero MISSING lines. Total report lines re-measured: 15286.) The N50
  directory did not exist before this write.
- `verification.md` (coordinator spot-check notes) present for exactly 4 nodes:
  N02, N06, N10, N44. No other node has one; absence carries no negative inference.
- `patch.diff` **sketches** on disk for exactly 23 nodes: N03, N04, N05, N07, N09, N11,
  N12, N14, N18, N20, N22, N28, N30, N31, N32, N34, N35, N36, N38, N41, N43, N48, N49.
  A sketch on disk is **not** evidence of application (N36's sketch is explicitly
  corrupt per `506423f` body; its hunks were applied manually in `af44e7e`).

## 2. Per-node disposition (from `git log origin/main..HEAD` subjects+bodies)

Definitions (primary disposition; residuals always listed, so VF ≠ node complete):

- **VERIFIED-FIXED (partial)** — a non-`docs(swarm)` coordinator commit whose body/subject
  attributes a fix to this node. Evidence is that commit body (it carries the gate claim);
  N50 did not rerun it.
- **AUDIT-ONLY** — report landed (`docs(swarm)` commit), no attributed fix commit; the
  audit/measurement itself is the delivered evidence.
- **Q-BLOCKED** — no attributed fix for the main remedy, and the coordinator body and/or
  report stop rule states the main patch is withheld/deferred/gated on named Q items.
  N50 flags them; N50 decides none.

"Docs" column = `docs(swarm)` report commit (`+v` = second verification-notes commit).
Counts: 53 `docs(swarm)` commits = 49 nodes + 4 verification-note commits (N02, N06, N10, N44).

| Node | Docs | Fix commit(s) attributed | Primary | Residual open (per commit body / report Qs) |
|---|---|---|---|---|
| N01 | `51fae1a` | — | AUDIT-ONLY | Baseline inventory; coordinator verified counts (281 papers, 17 GW, 15 contested at audit time). Standing Qs untouched. |
| N02 | `9606a29`+v`9bcf98d` | — | Q-BLOCKED | Prov-schema proposal only; implementation gated `Q-MIGRATION-PHASE`, `Q-GW-*`, `Q-PROV-*`, `Q-SNAPSHOT-SCOPE`. `verification.md` present. |
| N03 | `4328484` | — | AUDIT-ONLY | 281 entries, 0 duplicate arXiv/DOI/title; sketch not applied; schema decision `Q-OPEN-N02`. |
| N04 | `ffc784c` | `92b7779` | VERIFIED-FIXED (partial) | Orphan contested flag removed (counts 15→14). GW190521 ADD deferred to schema phase; GW190425/GW230529/PBH/Bullet UNDECIDABLE-Q (`Q-N04-*`, `Q-COPY`). |
| N05 | `90b0192` | — | Q-BLOCKED | 117 glossary entries complete, source/contested/formula fields absent 0/117; field implementation gated `Q-N05-1`. |
| N06 | `2a004da`+v`e8fdbe4` | — | Q-BLOCKED | 78 entries; KaTeX 16/16 in verification notes. D1 year/source fixes gated by N16/N02; `Q-N06-01..05` open. (Pre-report dedupe `c25ba0a` carries no node attribution; not credited to N06.) |
| N07 | `e14ebf1` | — | Q-BLOCKED | 208-card premise confirmed; science rewordings `Q-N07-1..10` undecided; mechanical patch deferred. |
| N08 | `a738fe5` | — | AUDIT-ONLY | GW provenance ranked; GW250114 SNR 78.6 HOLD verified as disclosure. No numeric changes proposed. Live GWOSC check failed (404s, N08 §) — `Q-GW-*` residual. |
| N09 | `6ad5c05` | — | Q-BLOCKED | Patch withheld pending `Q-COPY` + `Q-ISCO-DOMAIN`; F1 retrograde domain, F2 PISN-edge traceability. |
| N10 | `e3b4911`+v`de633d6` | — | Q-BLOCKED | No observed-wormhole claim found; all copy fixes withheld pending `Q-COPY`; `Q-N10-1..6`. |
| N11 | `843ba7a` | — | AUDIT-ONLY | DM limits exist in app since `7864079`/`e4453e6` (pre-range); sketch not applied; `Q-N11-1..9` residual. |
| N12 | `2ddaab8` | `76668ec` | VERIFIED-FIXED (partial) | Offline exo-mass-radius guard implemented (default PASS 6402 planets, mutation FAILs). Upstream TAP snapshot NOT reproducible from repo; `Q-N12-ROUND/QUERY/INPUT`, `Q-SHA` open. |
| N13 | `94e1e45` | — | AUDIT-ONLY | Schema-2 artifact byte-identical (88528 B); allowlist/verify-before-compute gaps documented; `Q-N13-1..8`. |
| N14 | `b067b3d` | `d34f0cf` | VERIFIED-FIXED (partial) | Mass-sort before table sampling (rows identical on current snapshot). Heading wording `Q-COPY-HEADING`, method `Q-COPY-METHOD`. |
| N15 | `8d63da5` | `cd4e945` | VERIFIED-FIXED (partial) | Ladder battery pinned in vitest (B1). check-science baseline PASS 18 (coordinator rerun, body). Constants provenance `Q-N15-1` etc. open. |
| N16 | `ceb5bb2` | `1a339ee` | VERIFIED-FIXED (partial) | PandaX 90 % CL + dual source. GW250114 pipeline label `Q-N16-GW-SNR` open (78.6 hold stands); `Q-N16-BH3/DR4-MIN/PLANCK`; FAR/pastro flattening is schema-phase. |
| N17 | `f6203ce` | `07a95eb`, `18dd6af`, `d1dc4da` | VERIFIED-FIXED (partial) | Contested→library, source-link aria names, Simbad https. Annotation scope labels `Q-COPY-*`; contested-set note: 14 after N04. Hydration follow-through in `af44e7e` (credited §N36 row). |
| N18 | `d7d8708` | `9c2fcad` | VERIFIED-FIXED (partial) | Precomputed search index (arXiv/DOI/year); e2e expectation 220→281. CatalogPanel UI hunks deferred `Q-COPY`. |
| N19 | `db75197` | `e0589e4` | VERIFIED-FIXED (partial) | Invalid `?tab=` fallback (HIGH-1). Focus-after-reveal/grade, live-region gaps remain `Q-N19-*`/`Q-COPY`. |
| N20 | `549e1a8` | `68349b9` | VERIFIED-FIXED (partial) | Barrel re-export dropped (real lazy chunk; warning gone per body). Home/End, scroll-lock, diacritics `Q-N20-1..8`. |
| N21 | `f99f827` | `013580b`, `4390ccc` | VERIFIED-FIXED (partial) | `isOverdue` calendar-day compare; due-date local-noon parse. FocusTimer redesign gated `Q-N21-4` (N36). |
| N22 | `a3b876a` | `dc6dbd2`, `64bb245` | VERIFIED-FIXED (partial) | Weather unknown≠0 (H1); tour target `/research` (H6). Rest `Q-N22-1..9`. |
| N23 | `fea26ce` | — | Q-BLOCKED | Fake retrograde segment + transit scale documented; decisions `Q-ISCO-DOMAIN`, `Q-STUDIO-TRANSIT-SCALE`, `Q-STUDIO-DEADPARAMS`. No patch. |
| N24 | `b848748` | shared `b0a1dc3` (see N42) | Q-BLOCKED | Silent-substitution class catalogued; main fixes deferred behind `Q-FORM-1..10`. One shared fix landed (`b0a1dc3`, 422 message rendering); weather instance fixed under N22. |
| N25 | `371100c` | — | Q-BLOCKED | 9 native tables inventoried; keyboard scrolling `Q-TBL-SCROLL`, GW intervals `Q-GW-UNC` (schema phase), `Q-TBL-*`. |
| N26 | `870ca94` | — | AUDIT-ONLY | Static Recharts audit (unnamed SVG tab stops, missing data tables, color-only meaning). Rendered/SR checks unverified (§4). `Q-COPY`, `Q-LEGEND`. |
| N27 | `f66ef9d` | — | Q-BLOCKED | No overlay stack; duplicated trap logic. Structural unification stays `Q-N27-1..8`. |
| N28 | `e4c5866` | — | Q-BLOCKED | Off-scale presets/easing catalogued; visual changes deferred pending rendered check + `Q-MOTION-1..10`. |
| N29 | `d29f96e` | — | Q-BLOCKED | Tabs/disclosure/sort pass; no menu pattern. "No patch by design — main fixes gated on `Q-N29-1..3`". |
| N30 | `47cf921` | `5da507a` | VERIFIED-FIXED | Dark void tokens added to gate; focus-ring alpha 0.38→0.52 (2.52–2.61 FAIL → 3.77–3.83 PASS per body; gate proven able to fail pre-fix). `Q-N30-1..3` residual. Strongest single-node closure in range. |
| N31 | `1a64d0b` | — | Q-BLOCKED | Fontsource subset claim proven by cmap decode; rendered face selection UNVERIFIED without browser (`Q-N31-2`); patch deferred. |
| N32 | `2c949c6` | `c9834d0` | VERIFIED-FIXED (partial) | Literal px → `--sp-*` tokens 1:1 (body: build PASS). Off-scale steps/safe-area holes `Q-N32-1..8`; `--page-max/--space-*` 0 usages. |
| N33 | `15c95a8` | — | AUDIT-ONLY | 44px/coarse-pointer mitigations confirmed statically; Library/Radar anchors <44px. iPad matrix absent; rotation UNVERIFIED. `Q-N33-1..8`. |
| N34 | `6452258` | — | AUDIT-ONLY | `/api` bypass + fail-closed precache verified in source. Sketch not applied; **runtime proof blocked on coordinator gate** (not a Q decision — §4/§5). Report flags `Q-PUSH`, `Q-VERCEL`. |
| N35 | `0b17464` | `af44e7e` (shared, H2) | VERIFIED-FIXED (partial) | Explicit flush before SW reload + readyState handling. H1 iOS separate-storage warning, H3 false-standalone state remain `Q-COPY`/UX (§4 partition item UNVERIFIED on device). |
| N36 | `506423f` | `af44e7e` (shared) | VERIFIED-FIXED (partial) | Both hunks applied manually (sketch corrupt): contested hydration, future-schema refusal. Fail-closed vs seed-fallback policy `Q-N36-1..9`. |
| N37 | `a5ce956` | — | Q-BLOCKED | `resetAll` deletes backups / no verified-backup gate; backups write-only, no restore UI. Semantics undecided (`Q-DEL-1` family, `Q-N41-*` cross-ref). No change made. |
| N38 | `b9e23ba` | — | Q-BLOCKED | No retry/backoff in sync client; lost-response ambiguity documented (CAS+confirm ⇒ no data loss). Reconcile patch deferred pending `Q-PUSH`/`Q-SYNC-RETRY`. |
| N39 | `9494064` | — | AUDIT-ONLY | Guard verified (streaming 1 MiB authoritative, no secrets logged). F1–F5 gaps `Q-G1..Q-G6`; no source changes. |
| N40 | `f1c0062` | `c090d07` | VERIFIED-FIXED (partial) | Logout deletion-cookie flags mirror session cookie. Limiter atomicity/enumeration `Q-A1..Q-A6`, `Q-N40-ENUMERATION`. Body cites auth tests 20 passed (agent run). |
| N41 | `06130cc` | `7409b6c` | VERIFIED-FIXED (partial) | Prune inside PUT try; explicit DELETE commit. Account deletion absence stays `Q-DEL` family. |
| N42 | `287b0d1` | `b41eaf8`, `b0a1dc3` | VERIFIED-FIXED (partial) | PUT 201 documented in OpenAPI; 422 list detail rendered (client tests 3/3 per body, shared with N24). Wire-shape unification `Q-API-409/422/PUT/PAGE/SLOT` etc. |
| N43 | `77b5bed` | `20c66ee`; shared `76310b2` | VERIFIED-FIXED (partial) | `seed --check` + SW `--check` with atomic writes implemented (body: check 0, injected drift 1, regen identical). README counts shared with N49. Three always-exit-0 verify scripts noted in body — coordinator confirms their current state at gate time; `Q-N43-*` open. |
| N44 | `36c5e16`+v`08d9d20` | `fe554ab` | VERIFIED-FIXED (partial) | Stale lib/astro test claim + typo fixed. Verification notes CORRECT one N44 count (timeline 78 = 27 TS + 51 JSON; roadmap figure stands). Remaining doc-truth items in report stay open; `verification.md` present. |
| N45 | `a0481f0` | — | AUDIT-ONLY | 166/17 independently confirmed (`playwright --list`, body). Gap map P1–P15 vs N19/N25/N26/N27/N29; no assertions weakened. Expansion specs NOT written by the fix commits in range. `Q-N45-*`, `Q-E2E-*`. |
| N46 | `33eec8f` | — | AUDIT-ONLY | Byte-count baseline at `d29f96e`: 48 JS chunks 720787 B gzip, precache 100 entries ≈3.0 MB, entry preload 150426 B gzip; no timing claims. Budgets `Q-N46-BUDGET` (all §5 numbers must be re-measured at HEAD). |
| N47 | `8955151` | — | Q-BLOCKED | No clickless XSS/auth bypass/SQLi/tracked secret found. F1 scheme-allowlist fixes gated `Q-URL-SCHEME`/`Q-MD-SANITIZER`/`Q-CSP`. |
| N48 | `580da45` | `35ae797` | VERIFIED-FIXED (partial) | F1 in-memory test DB isolation. Conftest unification deferred `Q-CONFTEST-IMPORT`. |
| N49 | `de4d050` | shared `76310b2` (docs counts only) | Q-BLOCKED (go-live) | Repo-side ready per body (seed deterministic sha `c039cc8a…`, RLS deny-by-default 8/8, 720 rows). Live phase blocked: project/credentials + scratch-Postgres smoke test absent; `Q-SUPABASE-PROJECT`, `Q-OPEN-N02`. No live calls made. |

Primary-disposition tally (N50 classification, evidence per row above):
**VERIFIED-FIXED (partial) 21** (N04, N12, N14–N22, N30, N32, N35, N36, N40–N44, N48) ·
**AUDIT-ONLY 11** (N01, N03, N08, N11, N13, N26, N33, N34, N39, N45, N46) ·
**Q-BLOCKED 17** (N02, N05–N07, N09, N10, N23–N25, N27–N29, N31, N37, N38, N47, N49).
Sum = 49. Shared-commits (`af44e7e` N35+N36, `b0a1dc3` N42+N24, `76310b2` N43+N49) are
counted once per node row each time they are attributed, and flagged "shared" — they do
not create two closures.

## 3. Open Q-* registry (unique IDs, mechanically extracted)

Method exactly as tasked: `grep -oh 'Q-[A-Z0-9-]*' agents/*/report.md | sort -u` →
**307 raw tokens**. Cleaning trailing-hyphen artifacts and the bare `Q-`/`Q` token
(duplicates `Q-A5-`, `Q-API-`, `Q-COPY-`, `Q-DEL-`, `Q-GW-`, `Q-N15-`, `Q-N19-03-`,
`Q-PROV-`, `Q-RET-`, `Q-TBL-CARDS-`, `Q-VERCEL-`) → **300 real unique IDs**. Buckets:
standing umbrella 20 + node-numbered 181 + other topical 99 = 300 (re-measured).

### 3a. Standing user decisions (`papers/astrophysics-roadmap.tex:47`; never decided here)

Definitions verbatim from roadmap `:47`: **Q-DEL** account-deletion policy ·
**Q-COPY / Q-COPY1–Q-COPY6** copy/licensing/wording policy · **Q-VERCEL** production
URL/deployment configuration · **Q-PUSH** server-push endpoint · **Q-PENTAD** scope of
systems. All remain open user decisions (also `papers/astrophysics-provenance.tex:172`).

Tokens actually occurring in reports (20): `Q-COPY, Q-COPY-ANNOTATION,
Q-COPY-CONTESTED-COUNT, Q-COPY-GATED, Q-COPY-HEADING, Q-COPY-METHOD, Q-COPY-NEWWINDOW,
Q-COPY-TOPIC-THRESHOLD, Q-COPY1, Q-COPY6, Q-DEL, Q-DEL-1, Q-DEL-2, Q-DEL-3,
Q-DEL-N41-1, Q-DEL-N41-2, Q-DEL-N41-3, Q-PENTAD, Q-PUSH, Q-VERCEL`.
Note: the prose range `Q-COPY1–Q-COPY6` yields only tokens `Q-COPY1` and `Q-COPY6`;
`Q-COPY2`–`Q-COPY5` never occur as tokens in any report (grep-verified). The six-way
sub-mapping itself is unstated in sources read (N10 §Q). Do not invent the missing four.

Where standing Qs bite hardest in this range: Q-DEL→N37/N40/N41 (deletion/reset
semantics); Q-COPY→N09/N10/N17/N18/N19/N25/N35 wording (fixes withheld, sketches only);
Q-VERCEL→N34/N35 (`/sw.js` headers, dual `vercel.json`); Q-PUSH→N34/N35/N38 (receiver
audited, no endpoint decided); Q-PENTAD→N25 systems scope/errors.

### 3b. Node-numbered Qs (181; complete token list, grouped by owning node)

Per-node unique counts: N04:2, N05:6, N06:5, N07:10, N10:6, N11:9, N12:3, N13:8, N15:13,
N16:4, N17:7, N18:3, N19:7, N20:8, N21:7, N22:9, N24:1, N27:8, N29:9, N30:3, N31:8, N32:8,
N33:8, N36:9, N40:1, N41:3, N43:8, N45:3, N46:5. (Nodes N01, N03, N08, N09, N14, N23, N25,
N26, N34, N35, N37, N38, N39, N42, N44, N47, N48, N49 introduce no `Q-Nxx` tokens;
their questions ride on §3a/§3c IDs.)

Full list (sort -u order): `Q-N04-CRIT Q-N04-RV Q-N05-1..6 Q-N06-01..05 Q-N07-1..10
Q-N10-1..6 Q-N11-1..9 Q-N12-INPUT Q-N12-QUERY Q-N12-ROUND Q-N13-1..8 Q-N15 Q-N15-1..12
Q-N16-BH3 Q-N16-DR4-MIN Q-N16-GW-SNR Q-N16-PLANCK Q-N17-DOI-URL Q-N17-HTTPS-ONLY
Q-N17-LIB-CONTESTED Q-N17-PRIMARYCAT Q-N17-SIMBAD-HTTPS Q-N17-TOPIC-COUNTS
Q-N17-TOPICS-DISPLAY Q-N18-SORT Q-N18-TOPICS Q-N18-URL Q-N19-01..07 Q-N20-1..8
Q-N21-1..7 Q-N22-1..9 Q-N24 Q-N27-1..8 Q-N29-1..9 Q-N30-1..3 Q-N31-1..8 Q-N32-1..8
Q-N33-1..8 Q-N36-1..9 Q-N40-ENUMERATION Q-N41-1..3 Q-N43-CI Q-N43-DMGVER Q-N43-GEN
Q-N43-O Q-N43-ORPHAN Q-N43-README Q-N43-SEEDCHECK Q-N43-SWCHECK Q-N45-1..3
Q-N46-BUDGET Q-N46-DATA Q-N46-FONTS Q-N46-KATEX-STATIC Q-N46-PRECACHE`.

### 3c. Other topical Qs (99; complete)

API/sync/workspace/retention: `Q-API Q-API-409 Q-API-413MSG Q-API-422 Q-API-EXTRA
Q-API-OPENAPI Q-API-PAGE Q-API-PUT Q-API-SLOT Q-IDEMPOTENCY-KEY Q-IMPORT-SIZE
Q-MIGRATION-PHASE Q-REMOTE-VERSION-PERSIST Q-RET Q-RET-1 Q-RET-2 Q-RET-3
Q-SNAPSHOT-SCOPE Q-SYNC-RETRY Q-SYNC-SETTINGS`.
Auth/security/guards: `Q-A1..Q-A6 Q-APP-DB Q-CLOCK Q-CSP Q-G1..Q-G6 Q-KEY-HASH
Q-MD-SANITIZER Q-RADAR-AUTH Q-URL-SCHEME`.
Provenance/science: `Q-AGN-ETA Q-CONTESTED-SET Q-GLOSSARY-FORMULA Q-GW Q-GW-CONTESTED
Q-GW-FAR-CAP Q-GW-NSCUT Q-GW-SNR250114 Q-GW-SPIN Q-GW-SRCURL Q-GW-UNC Q-ISCO-DOMAIN
Q-LABBE-ENCODE Q-MF-HZ-NAME Q-OPEN-N02 Q-PASTRO-KIND Q-PROV Q-PROV-COLUMNS Q-PROV-DOMAIN
Q-PROV-EXCLUDED Q-RETRIEVED-AT Q-SHA Q-SYS-ERR Q-TIMELINE-PROV Q-UNC`.
UI a11y/forms/motion/tables/studio: `Q-FORM-1..10 Q-LEGEND Q-MOTION-1..10
Q-STUDIO-DEADPARAMS Q-STUDIO-TRANSIT-SCALE Q-TBL-CARDS Q-TBL-DELTA Q-TBL-SCROLL
Q-TBL-STICKY`.
Pipeline/e2e/perf/deploy: `Q-CONFTEST-IMPORT Q-CONT Q-E2E-STALE Q-E2E-WORKERS
Q-SCOPE-SEED Q-STAT-SCOPE Q-SUPABASE-PROJECT Q-VITEST-ISO`.

Every ID above is **open** as far as report/commit evidence in range shows: no commit
body in `origin/main..HEAD` records a user decision closing any Q-*. (Several nodes
record *implementing around* a Q — e.g. N30 token fix, N15 battery pin — without
closing the underlying policy/provenance question; rows in §2 say which.)

## 4. Unverified / rendered items (never run in this session — do not claim)

Root cause (cited, not re-diagnosed): stock shared-browser Playwright launch fails in
this agent session (`papers/astrophysics-roadmap.tex:47`; Mach/bootstrap 141 per
`N45/report.md:15-16`, `N34/report.md:114`, `N17/report.md:25`, `N26/report.md:364`,
`N33/report.md:5`). Per-file single-process runs are the fallback pattern; **no full
shared-browser e2e pass is claimed by any report in range**, and N50 ran no browser.

Reports containing explicit `UNVERIFIED` markers (grep count per report): N08:4, N12:1,
N14:2, N16:1, N17:11, N23:3, N25:10, N26:6, N27:6, N28:11, N29:4, N32:6, N33:9, N45:2,
N47:1. The unverified classes, with owning nodes:

- **Any rendered/pixel/computed-style claim** (N14, N17, N23, N28, N32, N33) — all audits
  are static source reads; heading legibility, chart appearance, cascade winners,
  safe-area/home-indicator geometry, rotation/orientation edges are UNVERIFIED.
- **Screen-reader announcements & focus behaviour** (N17, N25, N26, N27, N29): SR
  link-list equivalence, `aria-sort` announcement, Recharts tooltip assertive live
  region, SVG tab-stop focus outline, focus-after-reveal/grade, Skeleton `role=status`
  noise — none exercised in a real SR/browser.
- **Touch targets at rendered size** (N33): 44px floor is CSS-static; rendered box ≥44px
  and iPad Safari behaviour UNVERIFIED; no iPad device matrix exists in evidence.
- **Font face actually selected** (N31): cmap decode proves subsetting; rendered face
  selection UNVERIFIED (`Q-N31-2`).
- **Motion/reduced-motion cascade** (N28): which CSS/JS animation wins per property is
  code-inference only.
- **SW runtime 401-replay scenario** (N34): static `/api` bypass proven in source;
  live Cache-Storage inspection + offline e2e (`09-offline-pwa.spec.ts`) never run.
- **iOS Safari-tab vs Home-Screen storage partition** (N35): coordinator must confirm on
  target iPadOS version; install-guide data-loss risk is static inference.
- **Upstream exo TAP snapshot** (N12): committed artifact internally consistent +
  guard passes; the 6476-row upstream query/raw response is not in repo, sha256 field
  derivation UNVERIFIED (`Q-SHA`). Guard does not verify upstream (own docstring).
- **GWOSC live values** (N08): eventapi checks returned 404/JS-shell; 76.9 attribution
  rests on the entry's own `UNVERIFIED-WEB` label; GW250114 78.6 HOLD stands.
- **Supabase live behaviour** (N49): no live calls, no scratch-Postgres smoke test;
  schema/RLS/seed evidence is repo-static only.
- **LaTeX PDF rendering** (`139dce9` body; roadmap `:244`): no TeX toolchain installed
  in this environment; `.tex` structural checks only. PDF compile remains unrun.
- **Final numbers in §5**: vitest/pytest/build/lint counts at HEAD are *expected* from
  cited commit bodies + N50 static recounts — none re-run after `76310b2` by N50.

## 5. Exact final gate commands for the coordinator (run after last edit, `nice -n19`)

Run from worktree root `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad` unless
`cd` shown. Python interpreter: project test venv (memory block:
`/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/astrophysics-check/bin/python`;
N40/N48 agent runs used `/Users/dawe/Developer/AstroPhysics/.venv/bin/python` — use the
one that resolves `argon2` etc., and record which). Order matters: build **before** SW check.

| # | Command | Expected (cited source; re-measure, don't trust) |
|---|---|---|
| 1 | `cd webapp && nice -n19 npm run build` | exit 0 (`tsc -b && vite build && node scripts/generate-sw-precache.mjs`, `package.json` scripts). No `INEFFECTIVE_DYNAMIC_IMPORT` (`68349b9` body). Re-measure chunk/precache bytes vs N46 baseline at `d29f96e` (48 JS chunks, 720787 B gzip; precache 100 entries / 2998605 B; N46 budget probe ≤100 entries, ≤3050000 B pending `Q-N46-PRECACHE`). |
| 2 | `cd webapp && nice -n19 npm run lint` | exit 0, oxlint clean (no full-suite count in evidence; `cd4e945` body: oxlint clean, single file). |
| 3 | `cd webapp && nice -n19 npx vitest run --maxWorkers=1` | **82 tests / 12 files, all PASS** — N50 static anchored recount: `grep -rE '^\s*(it\|test)\(' webapp/src --include='*.test.*'` = 82 over 12 `*.test.*` files; matches last cited runs (`af44e7e`, `1a339ee` bodies: Vitest 82/82). Record actual. |
| 4 | `nice -n19 node webapp/scripts/check-docs.mjs 166` | **21 ok, exit 0** (N44 measured: bare = 16 ok internal-consistency only; `166` argv adds 5 checks; mutation 999/abc correctly FAILs). Bare run must NOT be reported as the 166 gate. |
| 5 | `nice -n19 node webapp/scripts/check-contrast.mjs` | exit 0, all pairs ok. Per `5da507a` body: dark 21 text + 4 soft pairs ≥4.5 (lowest 6.95), focus ring ≥3.0 (3.77–3.83 at alpha 0.52), light pairs per N30. |
| 6 | `nice -n19 node webapp/scripts/check-science.mjs` | exit 0, stdout exactly `Science regressions passed (18 assertions).` (script `:28`; coordinator PASS cited in `8d63da5` body). |
| 7 | `nice -n19 <py> -m pytest tests server/tests -q` | exit 0. Static expectation only: 109 `def test_` (41 in `tests/`, 68 in `server/tests/`, N50 grep recount); parametrize expansion unknown — record actual collected/passed. Cited partial: auth 20 passed (`f1c0062` body, agent run, subset only). |
| 8 | `nice -n19 <py> scripts/seed_content.py --check` | exit 0, `seed check ok: … matches regenerated SQL (… B)` (script `:690`). Byte-identical expectation: sha256 `c039cc8ad9790fa7…` full `c039cc8ad9790fa7327e8fdf4f66f488947aba23b12de1ec2b55aaaf0dd21978`, 429538 B (N49 measured twice; `20c66ee` body cites same prefix after atomic-write change). |
| 9 | `cd webapp && nice -n19 node scripts/generate-sw-precache.mjs --check` | exit 0, `sw precache check ok: <N> souborů, cache astrolab-<10hex>` (after gate 1; compares `dist/sw.js` vs template-regenerated, script `--check` branch). Baseline N46: 100 entries at `d29f96e` — re-measure at HEAD. |
| 10 | `nice -n19 <py> webapp/scripts/check-exo-mass-radius.py` | exit 0 PASS, 6402 planets (`76668ec` body; mutation correctly FAILs exit 1). Offline guard only — not an upstream-TAP verification (§4). |
| 11 | `cd webapp && nice -n19 npx playwright test --list` | `Total: 166 tests in 17 files` (N44 + N45 + `a0481f0` body; 17 spec files recounted on disk by N50). Listing only — launches no browser. Full e2e: per-file single-process only; shared-launch pass must not be claimed (§4). |
| 12 | `nice -n19 git status --short && nice -n19 git diff --stat` | After gates: expect only this N50 report (and any coordinator gate by-products, explained line-by-line). Any `seed.sql`/`dist` drift at gates 8–9 = FAIL, regenerate via owners, never hand-edit. |

Optional/not-run-here: LaTeX compile (`roadmap.tex:247-249` `latexmk -xelatex …`) —
unavailable in this environment (`139dce9` body), coordinator-only if a TeX toolchain
exists. Project-standard server lint/types (`ruff check server`, `mypy server`) are
outside the tasked gate list; if run, record verbatim output separately.

**Pass rule for release:** gates 1–11 exit 0 with counts matching (or deviations
explained by a cited commit), gate 12 clean-explained, and §4 items either exercised
per-file/single-process or explicitly carried as residual risk. Anything else =
release stays BLOCKED with the failing gate named.

## 6. Commit / push status (measured local refs; N50 pushed nothing)

- HEAD `76310b236539ebac1d496a922ca2259276b060db` on `pwa-ipad` (2026-12-09 01:24:24 +0100).
- Local `origin/main` = `e4453e6` (= merge-base). **`git rev-list origin/main..HEAD` = 81
  ahead, 0 behind.** Composition of the 81: 53 `docs(swarm)` + 3 other docs
  (`139dce9` papers, `76310b2` supabase README, `fe554ab` docs-truth) + 25
  fix/feat/test/style commits (fix 22, style 1 `c9834d0`, feat 1 `76668ec`, test 1 `cd4e945`).
- Local `origin/pwa-ipad` ref = `9c96596`, 123 ahead (stale ref; N50 ran no fetch —
  fetch would mutate refs and is outside read-only scope).
- **Push claim NOT verified:** the spawn premise "session commits pushed to origin main
  via IP-URL method" is **not reflected in local refs** — local `origin/main` does not
  contain HEAD or any of the 81. Either the remote ref moved without a local fetch, or
  the commits are unpushed. Coordinator must fetch (or `git ls-remote`) and record
  whether `76310b2` exists on the remote before any "pushed" statement. N50 makes none.
- This report itself is uncommitted (sole dirty path after write). Coordinator commits
  owned paths only; no generated PDF/build output unless repo convention says otherwise
  (roadmap ordered-release rule 3).

## Handoff (single source for what remains)

1. Coordinator: run §5 gates 1–12 in order at HEAD `76310b2` (+ this report), record
   verbatim outputs; resolve fetch/push question in §6; per-file e2e only (§4).
2. User decisions standing (§3a): Q-DEL, Q-COPY(+1–6 tokens as they exist), Q-VERCEL,
   Q-PUSH, Q-PENTAD — plus go-live Q-SUPABASE-PROJECT. Nothing in N01–N49 or the 81
   commits closes any of them; N50 decides none.
3. Implementation backlog is §2 residuals + §3b/§3c Qs, gated node-by-node (schema
   consumers wait on N02 phases; copy fixes wait on Q-COPY sketches' approval;
   sync/push remedies wait on Q-PUSH/Q-SYNC-RETRY). 23 sketch `patch.diff` files exist;
   treat as unapplied unless §2 cites the applying commit.
4. Rendered/SR/device verification (§4) remains the largest unverified surface:
   shared-browser launch is broken in this session — budget coordinator time for
   per-file runs + a real SR/device pass, or carry the risk explicitly at release.
