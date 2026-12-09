# N02 — Provenance schema proposal (gw-events, paper-catalog, seed stamping)

- Node: N02 (schema child), roadmap `papers/astrophysics-roadmap.tex:76-77`:
  "One versioned provenance contract … field list; types; migration rules;
  validation matrix; examples; unknown policy … quoted/derived/cross-check/
  numeric/contested/unknown; units and source fields; no conflicting schemas".
- Contract: `papers/astrophysics-provenance.tex` — claim classes L30-42,
  field contract L44-53, validation rules L55-66, rendering L131-132.
- Inputs honored: N08 report (GW gaps 1-8, patch sketch, Q-GW-*),
  N03 report (V3 stamped-not-carried, V4 no stable id, V1/V2 key guards).
- Scope honored: read-only audit + this report only (sketch embedded, no
  separate patch applied). No commit/push/install/server/full gates.
  All measurement commands `nice -n19`, single process. Nothing started,
  nothing left running.
- Accepted facts preserved (not re-decided): BU5 mass-radius variant A
  unchanged (out of scope below); Science slice 2 = L 98-59 b/c/d only
  (used only as in-repo precedent, §8); **GW250114 SNR stays 78.6**;
  Labbé JWST candidates NOT contested; `contested:true` only for truly
  contested items. Every undecided point is a `Q-*` flag (§9), never a
  decision by this node.

## Verdict

One flat, additive schema (`prov_schema: 1`) fits both row types and the
existing seed/DB projection without breaking current casts: the JSON files
stay bare arrays, TS interfaces gain optional fields, DB gains nullable
columns. Three orthogonal axes must stay separate (the current code
collapses all three, which is exactly N03-V3 / N08-gap-2):

1. **claim class per number/field** — `quoted | numeric | derived |
   cross-check | unknown` (provenance.tex L34-39). `unknown` is an
   explicit present value meaning "not yet verified against a snapshot",
   never a default.
2. **contested status** — boolean-or-null, separate axis (L38, L62).
3. **missingness** — intervals-or-explicit-`unknown`/`not-published`
   status per quantity (L49, L58-59), plus `far_kind` for FAR.

The single most important migration rule: **stop stamping `quoted`**.
Today `scripts/seed_content.py:304` (papers) and `:343` (gw_events) emit
the literal `"quoted"` for every row while papers carry `source_ref=NULL`
(`:305`) and no retrieval date anywhere. Until N16 verbatim-checks a
snapshot, the honest migrated value is `"unknown"`, counted and reported
by the validator — not `"quoted"`, and not fabricated URLs/dates/hashes.

## 1. Common fields (both row types)

Naming follows each file's existing convention (GW: snake_case
`src_ref`, `ci_level`; papers: `arxiv`, `url`). No renames of existing
fields; `url` on papers **is** `src_url` (§3).

| Field | Type | Req? | Null meaning | Consumer today |
|---|---|---|---|---|
| `prov_schema` | int =1 | required key | — (absent = pre-schema legacy, validator reports) | none; new |
| `src_url` | string\|null | required key | source not yet resolved/verified; **never guessed from `src_ref`/id** | GW: none (§5). Papers: existing `url` |
| `retrieval_date` | string\|null, `YYYY-MM-DD` | required key | not retrieved/verified yet | none anywhere; distinct from DB `retrieved_at` (§4) |
| `snapshot_sha256` | string\|null, 64 hex | required key | no source snapshot taken yet | none; distinct from seed manifest file hash (§4) |
| `prov_numbers` | object map, see §2/§3 | required key | per-number `"unknown"` entries | seed `prov` column today (flattened) |
| `contested` | boolean\|null | required key | null = not assessed; true only if truly contested (N04/coordinator ruling); false = assessed not-contested | papers badge `CatalogPanel.tsx:74`; seed collapse `seed_content.py:302`; DB `papers.contested … default false` `supabase/migrations/…sql:20` |
| `contested_note` | string\|null | required iff contested=true | — | none; provenance.tex L38 requires competing view + settler evidence |

Optional (both): `src_section` (table/figure/section locator,
provenance.tex L34,48); `verbatim_check: "matched"|"mismatch"|"unknown"`
(N16-owned; absent = unknown). Both stay optional in v1 so their absence
cannot block migration; validator reports their coverage counts.

## 2. gw-events rows (17)

Existing fields kept as-is (`webapp/src/lib/astro/gwCatalog.ts:1-28`):
`id, date, cat, m1/m1lo/m1hi, m2/m2lo/m2hi, mc/mclo/mchi, dl/dllo/dlhi,
z, snr, mf|null, far|null, pastro|null, note, src_catalog?, src_ref?,
mass_frame?, ci_level?, class_src?`. Machine audit this session
(`nice -n19 python3`, gw-events.json 8509 B, 1 line):
17/17 have intervals for m1/m2/mc/dl and `ci_level=90`,
`mass_frame="source"`; `far=null` on 7 (GW150914, GW151012, GW151226,
GW170104, GW170608, GW170814, GW170823), `far=1e-05` exactly on 6
(GW190412, GW190814, GW200115_042309, GW230814_230901, GW231123_135430,
GW250114_082203); `pastro=0.99` exactly on 5; `mf=null` on GW170817,
GW190425, GW230529_181500; `src_ref` = 11× "GWOSC GWTC-2.1 catalog
table", 3× GWTC-4.1, 1× GWTC-5.0, 2× arXiv ids. No `zlo/zhi`,
`snrlo/snrhi`, `mflo/mfhi`, spin, `contested`, `src_url` key on any row —
matches N08 evidence table.

New required-key fields:

| Field | Values | Migration value (no invention) |
|---|---|---|
| `src_url` | string\|null | null on all 17 until a GWOSC/paper snapshot resolves it (Q-GW-SRCURL). 15/17 `src_ref` are generic table strings — a URL must not be synthesized from them |
| `retrieval_date`, `snapshot_sha256` | as §1 | null on all 17 (no snapshot exists in repo; N08 blocker) |
| `contested` | boolean\|null | null on all 17 until N04 rules (Q-GW-CONTESTED). Candidates named by N08 gap 6 (GW190521 in-repo evidence `paper-catalog.json:4453`, GW190425, GW230529, GW151012) are **not** set here. GW190814 keeps `class_src:"ambiguous"` — separate axis, not contested-by-default |
| `contested_note` | string\|null | null; required non-empty iff `contested=true` |
| `far_kind` | `"value"\|"upper-limit"\|"not-published"\|null` | deterministically `"not-published"` on the 7 far-null rows; `"value"` on the 4 non-cap values (1e-07, 0.034, 0.0013, 0.00022); **null (blocked, reported) on the 6 rows at exactly 1e-05** until Q-GW-FAR-CAP is resolved from a primary source. Null here = migration-unresolved only; Phase-2 validator (§6) forbids it |
| `pastro_kind` | same enum\|null, optional in v1 | same treatment recommended (0.99×5 cap pattern, N08 gap 4); optional because task names only `far_kind` — Q-PASTRO-KIND |
| `zlo`,`zhi` / `snrlo`,`snrhi` / `mflo`,`mfhi` | number\|null pairs, signed offsets like existing `m1lo/m1hi` (`gwCatalog.ts:6-7`) | absent-until-snapshot; see status rule below |
| `z_interval`,`snr_interval`,`mf_interval` | `"published"\|"not-published"\|"unknown"` | exactly one of (interval pair present) XOR (status present) per quantity. `mf_interval:"not-published"` is justified today only where repo already says so (GW170817 note, N08 table); GW190425/GW230529 mf-null reason is unexplained in-repo → `"unknown"`, not guessed |
| `prov_numbers` | object; keys ⊆ {m1,m2,mc,dl,z,snr,mf,far,pastro}, each value ∈ quoted\|numeric\|derived\|cross-check\|unknown | key required for every **present** numeric field. Migrated value `"unknown"` for all catalog numbers until snapshot verbatim check (N16). `z` explicitly `"unknown"` (cosmology-derived in upstream catalogs — N08 gap 2 — class cannot be asserted from repo data). Absent numbers (mf/far null) get no prov key; `far_kind`/`mf_interval` carry their status |
| `prov_schema` | 1 | on all 17 rows |

Derived numbers are **not stored** and must not gain stored prov keys:
`totalMass, massRatio, symmetricMassRatio, chirpCalculated,
chirpDeviationPct, gwClass, remnantMass, radiatedMass` are computed in
`deriveGw` (`gwCatalog.ts:57-73`). Their class belongs in code, not data:
propose one exported const next to `deriveGw`, e.g.
`DERIVED_GW_PROV = { totalMass:"derived", massRatio:"derived",
symmetricMassRatio:"derived", chirpCalculated:"derived",
chirpDeviationPct:"cross-check", gwClass:"derived",
radiatedMass:"derived" }` (`chirpDeviationPct` compares two routes —
catalog mc vs recomputed — which is the `cross-check` class of
provenance.tex L36 and already has a badge style,
`observatory.css:31`, used at `ObservatoryPage.tsx:174`). UI stops
hardcoding badge strings (§5). Whether `chirpCalculated` stays
`derived` vs `cross-check` is cosmetic; naming it at all is the fix.

Spin: **no fields proposed** — none exist in data or UI (N08 gap 5);
adding chi fields is Q-GW-SPIN, owned elsewhere.

## 3. paper-catalog rows (281)

Existing fields kept (`webapp/src/lib/research/catalog.ts:4-15`):
`arxiv|null, doi|null, title, authors, year, primaryCategory|null,
topics, annotation, url|null, contested?`. Measured (N03 §1, re-confirmed
this session): 281 rows; url 281/281 non-null (272 arxiv.org, 9 doi.org);
arxiv 272, doi 202, neither-null 0; `contested:true` 15, explicit
`false` 0, absent 266. No id/source/provenance/retrieval field (N03 §1).

| Field | Values | Migration value |
|---|---|---|
| `src_url` | = existing `url` (no new key; alias documented here) | already 281/281; DB column stays `url … not null` (migration sql:21). TS type `url: string\|null` (`catalog.ts:13`) is stricter in data than in type — tighten to `string` in the same patch |
| `id`/`paper_key` | **no new stored field in v1** | canonical key defined normatively once: `arxiv ?? doi ?? "noarxiv:"+md5(title)[:12]` — the seed/DB definition (`seed_content.py:284-288`, migration sql:11 PK), because the DB PK already is that. TS `catalogEntryKey` (`catalog.ts:46-48`, raw-title fallback) changes its fallback branch only; for every current row (arxiv or doi present) keys are byte-identical, so library ids (`toLibraryItem`, `catalog.ts:50-63`) don't churn. Explicit stored `id` remains Q-OPEN-N02 (N03 V4) |
| `retrieval_date`, `snapshot_sha256` | string\|null | null on all 281 until N16 retrieval log exists (Q-SNAPSHOT-SCOPE: per-row snapshot bytes format undecided) |
| `contested` | boolean\|null (key becomes required-present) | true: keep the 15 measured. absent→null (=not assessed) on 266 — **never bulk-false** (that would fabricate 266 assessments; N03 V3). Exception by accepted fact only: Labbé `2207.12446` (`paper-catalog.json:4616-4630`, no `contested` key today) must not become true; encoding explicit `false` for this row rests solely on the coordinator-supplied accepted fact — Q-LABBE-ENCODE flags whether coordinator prefers null instead. N02 sets neither |
| `annotation_prov` | quoted\|numeric\|derived\|cross-check\|unknown | `"derived"` on all 281: annotation is an authored Czech summary, not a quote (DB comment, migration sql:19 "authored CS summary (exception to prov)"; authored text is stamped `derived` for glossary/timeline/quiz today, `seed_content.py:411,431,452`). This is a classification of repo-authored text, not a source claim |
| `annotation_numbers_prov` | enum as above | `"unknown"` on all 281: numbers inside annotation prose (e.g. Labbé row `paper-catalog.json:4629`) are unstructured and unverified per-number until N16. Explicit-unknown per provenance.tex L39, not silently `quoted` |
| `prov_numbers` | object | `{"year":"quoted"}` candidate — but migrated as `{"year":"unknown"}` until N16 verbatim check, same rule as GW. Bibliographic fields (title/authors/arxiv/doi/url/topics) are covered by row-level source identity, not per-number classes; schema documents that scope explicitly instead of the current whole-row `prov='quoted'` (`seed_content.py:304`) |
| `prov_schema` | 1 | on all 281 rows |

Author truncation (`["X et al."]` ×17, N03 V5) is content, not schema:
field stays `authors: string[]`; completing lists is N16, never invented.

## 4. seed_content.py stamping (papers + gw_events)

Current behavior (must change):

- Papers: tuple stamps literal `"quoted"` + `NULL` source_ref
  (`seed_content.py:304-305`), collapses absent contested to `"false"`
  (`:302`), `retrieved_at = now()` (`:306`).
- GW: literal `"quoted"` (`:343`), `source_ref` column duplicates the
  `src_ref` field (`:344` — same value in two columns, `src_ref` at
  `:321` and `source_ref` at `:344`), `now()` (`:345`).
- Column lists that must grow in lockstep:
  `papers` (`:503-518`), `gw_events` (`:524-553`), emitted via
  `insert_sql` ON CONFLICT upsert (`:145-156`).
- `retrieved_at` is SQL-side `now()` = seed-apply time, honestly
  documented as **not** a retrieval date (`supabase/README.md:53-54`;
  migration sql:24,45). It must not be renamed/repurposed silently.

Proposed stamping rules:

1. **Never emit a literal class.** Papers: `prov` column := validated
   row class for bibliographic identity; GW: `prov` column :=
   `prov_numbers` summary only if a single class covers all present
   numbers, else store the map (rule 3). Any literal `"quoted"` left in
   the papers/GW blocks fails review (grep-able).
2. **`source_ref`**: papers := the row's `url` (src_url, already
   present 281/281 — deterministic derivation from existing data, adds
   no new claim). GW: keep `src_ref` string (single source; drop the
   duplicate emission or keep column for DB compat but assert equality).
   Assert: `prov='quoted'` ⇒ `source_ref` non-null (fail-closed).
3. **New DB columns** (new migration file; the 20261209000000 migration
   is applied-history, never edited): papers — `retrieval_date date`,
   `snapshot_sha256 text`, `annotation_prov prov_kind`,
   `annotation_numbers_prov text`, `prov_numbers jsonb`,
   `prov_schema int`; `contested` → drop `NOT NULL`/default false so
   seed can emit NULL. gw_events — `src_url text`, `retrieval_date`,
   `snapshot_sha256`, `contested boolean` (nullable),
   `contested_note text`, `far_kind text` (+ optional `pastro_kind`),
   `z_lo/z_hi/snr_lo/snr_hi/mf_lo/mf_hi double precision`,
   `z_interval/snr_interval/mf_interval text`, `prov_numbers jsonb`,
   `prov_schema int`.
   - `prov_kind` domain (migration sql:7-8) admits only
     quoted/numeric/derived. `prov_numbers` as **jsonb** avoids extending
     the domain for `cross-check`/`unknown` values; the seed validator
     becomes the enforcer (fail-before-emit, §6). Extending the domain
     instead is Q-PROV-DOMAIN. (TESS precedent: per-block prov columns
     `product_prov/stats_prov/series_prov`, sql:117-119, fed from
     per-block `prov` strings in `l98-59-s2.json` and
     `seed_content.py:483-485` — same pattern, three flat columns there,
     one jsonb map here because GW has 9 numbers, not 3 blocks.)
   - Column-name honesty: existing GW DB column `mf_hz` (sql:42,
     emitted `seed_content.py:546`) holds solar masses, not Hz.
     Renaming is a breaking DB change — flag in migration notes,
     do not alias silently. (Q-MF-HZ-NAME, cosmetic.)
4. **`retrieved_at` stays `now()`** as load timestamp (README wording
   stands); new `retrieval_date` comes from JSON (usually NULL) via
   `sql_str(e.get("retrieval_date"))`. Renaming retrieved_at is
   Q-RETRIEVED-AT — not proposed here.
5. **Manifest ≠ snapshot.** Seed header hashes whole artifact files
   (`seed_content.py:169-171,271-279`; `supabase/seed.sql:4-10` e.g.
   `paper-catalog.json: 281 rows sha256=1c15f293c743`,
   `gw-events.json: 17 rows sha256=a1461e189cce`). That proves artifact
   identity, never source fidelity. Per-row `snapshot_sha256` is the
   source-snapshot hash (§1); keep both, never conflate.
6. **Determinism preserved**: all new emitted values derive from JSON
   (nulls included); `now()` stays SQL-side literal text, so re-running
   the generator twice yields byte-identical seed.sql (provenance.tex
   L61). Atomic write: current `OUT.write_text(sql)` (`:680`) is
   non-atomic; propose tmp+`os.replace` in the same patch (small,
   provenance.tex L61 requires atomic writes).
7. Other tables (systems `:376`, recent `:394` quoted literals;
   glossary/timeline/quiz derived `:411,431,452`) are **out of scope**
   for this proposal except the pattern note — same flattening flaw,
   follow-up Q-SCOPE-SEED. BU5 mass-radius variant A and L 98-59
   b/c/d rows are untouched by definition.

## 5. Consumer map (field → every current consumer)

### gw-events

| New/existing field | gwCatalog.ts | GwEventsPage.tsx | Tests | Seed/DB |
|---|---|---|---|---|
| `src_url` (new) | absent from `GwEvent` (`:23-27` has only src_ref/src_catalog) | no source link anywhere; footer credits "astro-studio gw-events.js" (`:147-150`) instead of row source | none | `src_ref` text sql:34; duplicated sql:44 via seed:321,344 |
| `retrieval_date`, `snapshot_sha256` (new) | none | none | none | none; `retrieved_at` now() seed:345/sql:45 is load time |
| `prov_numbers` (new) | none; derived classes exist only as code (`deriveGw :57-73`) | hardcoded badges: mc catalog `quoted` :110, chirp computed `derived` :115, q `derived` :120, remnant `quoted` :125 — incl. badge shown beside "nevydáno" when mf null (:124-125), asserting quoted for an absent value | none pin classes | literal quoted seed:343; domain sql:7-8,45 |
| `contested` (new) | none (`class_src` string :27 is the only dispute signal) | ambiguous caveat :129-134 + "(nejistá)" :97 — the model pattern | `gwCatalog.test.ts:91-99` pins class_src/mass_frame/ci_level/src_ref survive derivation | no column |
| `far_kind` (new) | `far: number\|null` :20 | FAR printed as plain exponential or "nevydáno" :142 — a capped value would print as exact | none | `far_per_year` sql:43, seed:340 |
| z/snr/mf intervals-or-status (new) | scalars only `z,snr` :17-19, `mf\|null` :19 | table medians only :88-94; KPI panel no intervals :107-127; mf null → "nevydáno" :124 | mf-null behavior pinned `gwCatalog.test.ts:51-83` | `z,snr,mf_hz` sql:42, seed:337-339 |
| m1/m2/mc/dl intervals (existing) | lo/hi offsets :5-16 | **in data but never rendered** (medians only) | chirp values `gwCatalog.test.ts:14-27` | sql:38-41, seed:325-336 |
| `src_ref/src_catalog/mass_frame/ci_level/class_src` (existing) | :23-27 optional | detail header shows id/date/cat only :105; src_ref/ci_level/mass_frame never rendered (N08 gap 7) | pinned :91-99 | sql:33-37, seed:320-324 |

CSS badges available: `.obs-badge--quoted/--derived/--cross-check/
--numeric` (`observatory.css:29-32`); **no `--contested` or `--unknown`
class exists** — UI patch must add both (color-only risk: badge text
must carry the word, not color alone; Czech wording is Q-COPY).

Proposed UI consumption (coordinator applies, §7 sketch): detail panel
renders `src_ref` (+`src_url` link iff non-null, else plain text
"zdroj bez URL" — candidate wording, Q-COPY), "90 % CI · source-frame"
from `ci_level`/`mass_frame`, m1/m2/dl intervals (already in data),
mf/z/snr interval-or-status line, contested badge iff `contested=true`,
per-number badge from `prov_numbers`/`DERIVED_GW_PROV` (mf badge
suppressed when mf null), FAR with `≤` iff `far_kind="upper-limit"`.
Footer cites selected row's `src_ref`, not astro-studio (`:148`).

### paper-catalog

| Field | catalog.ts | CatalogPanel.tsx | Seed/DB | Other |
|---|---|---|---|---|
| `url` (=src_url) | type :13; `toLibraryItem` :59 | "Zdroj" link :79-88 | seed:303; `url text not null` sql:21 | BibTeX `citations.ts:18` via LibraryItem (`types.ts:22`) |
| `contested` | type :14 optional | orange "sporné" badge :74 (only when true) | seed:302 collapse→false; sql:20 not-null default false | — |
| `annotation` | search haystack :41 | rendered :72 | seed:301; sql:19 comment | — |
| key (`catalogEntryKey`) | `catalog:<arxiv??doi??title>` :46-48; library id :52 | React key + library membership :63-64 | seed `paper_key` :284-288; PK sql:11 | **divergent fallback** (N03 V2) |
| `retrieval_date/snapshot_sha256/prov_*` (new) | none | none proposed in list view; at most source-line tooltip in detail (Q-COPY if rendered) | §4 | validator-only in v1 |

LibraryItem (`types.ts:14-26`) carries url/doi/arxiv only — provenance
fields do **not** propagate into user library items in v1 (would change
persisted dashboard shape; N36 owns persistence, roadmap:179).

## 6. Validation rules (fail-closed, in seed_content.py asserts + tests)

Validator lives where the existing assert block lives
(`seed_content.py:189-217`, "fail before any SQL is emitted") plus a
standalone check the coordinator can run without regenerating seed.
Shape failures abort before any SQL; unknown **values** (nulls,
`"unknown"` classes) are counted and reported per file — Phase 1.
Phase 2 (after N16 snapshots + Q-GW-FAR-CAP/N04 land) turns the marked
rules into hard failures. Which phase boundary is acceptable is
Q-MIGRATION-PHASE; the schema itself supports both.

1. IDs unique: gw `id`; papers canonical `paper_key`, normalized arxiv,
   normalized doi, normalized title (N03 §2 definitions). Any duplicate
   → abort before SQL. (Kills V1 silent ON-CONFLICT overwrite,
   seed:148,154.)
2. Every row carries the required keys of §1-3 (present, may be null).
   Missing key ≠ null value → abort. Unknown extra row keys → abort
   (allowlist per file; schema bump required to add fields).
3. `prov_schema == 1` on every row.
4. Types/enums: `far_kind/pastro_kind ∈ {value, upper-limit,
   not-published}` (null only Phase-1-blocked, reported by name);
   prov values ∈ {quoted,numeric,derived,cross-check,unknown};
   `snapshot_sha256` null or `^[0-9a-f]{64}$`; `retrieval_date` null or
   valid `YYYY-MM-DD`; `src_url`/`url` null or `https://…`.
   Papers: url must contain its arxiv id or doi (measured invariant,
   N03 §4: 0 mismatches) → abort on mismatch.
5. GW intervals: for m1/m2/mc/dl lo≤0≤hi offsets, median+lo ≤ median+hi,
   all finite. For z/snr/mf: pair-present XOR status-present; pair
   complete (both lo and hi) or abort.
6. `far_kind` consistency: `far=null ⇔ far_kind="not-published"`;
   `upper-limit` ⇒ far non-null. Same for pastro if adopted.
   (Phase 2: far_kind null → abort.)
7. `prov_numbers` completeness: key for every present numeric field
   (GW) / year (papers); no keys for absent numbers; no stored keys
   for derived-by-code quantities (totalMass etc. → abort if present
   in JSON).
8. `contested=true` ⇒ `contested_note` non-empty. `contested` values
   other than true/false/null → abort. (Phase 2: null → abort once
   N04/coordinator assessment complete.)
9. Papers: at least one of arxiv/doi present (measured 0 both-null;
   until Q-OPEN-N02 decides a both-null policy this stays an assert,
   per N03 patch sketch). `annotation_prov`/`annotation_numbers_prov`
   valid enums.
10. `prov='quoted'` emission ⇒ `source_ref`/`src_url` non-null in the
    same row (seed-level assert). Phase 1: migrated rows are
    `"unknown"` so this binds only after N16 upgrades classes.
11. Seed self-check: emitted column count == value tuple count per
    table; manifest sha256[:12] recomputed over current JSON files
    matches seed.sql header (N03 §7 method).
12. Determinism: generator run twice → byte-identical `seed.sql`
    (coordinator gate, not in-validator).
13. **Regression guard (accepted fact):** GW250114 `snr == 78.6`
    asserted in validator/tests so no schema migration can silently
    change the held value (resolution stays Q-GW-SNR250114; disclosure
    in `recent-results.json` untouched).
14. Explicitly **not** machine-checked here (semantic, owned elsewhere):
    verbatim quote match (N16), whether 1e-05 is a cap (Q-GW-FAR-CAP),
    which rows are truly contested (N04), Czech wording (Q-COPY).
    Validator reports these as named blocked counts, never guesses.

Invalid-case tests to add with the patch (coordinator-run):
duplicate paper_key, missing `src_url` key, far=null with
`far_kind="value"`, half interval (zlo without zhi), unknown prov enum,
contested=true without note, both-null arxiv+doi, GW250114 snr≠78.6 —
each must abort seed generation with the row id named. TS-side:
`gwCatalog.test.ts` gains derivation-survival asserts for new fields
(mirroring existing :91-99 pattern); runtime validation stays out of
the browser bundle (validator is build-time only).

## 7. Migration impact + patch sketch (coordinator applies)

Phased, additive, backward/forward compatible:

- **JSON**: GW file is single-line minified (8509 B) — regenerate via
  script, never hand-diff (N08 sketch note). Papers pretty-printed
  (217712 B, 5327 lines): adding ~6 null/enum keys ×281 rows ≈ +5-10 KB;
  seed manifest hashes change → seed.sql regenerated (expected, both
  hashes reported in patch). Old app code reads new JSON fine (unknown
  keys ignored by casts at `GwEventsPage.tsx:7`, `catalog.ts:17`); new
  code reads old JSON fine (new fields undefined → rendered as
  unknown/null paths in §5 must handle undefined, not just null).
- **TS types**: `GwEvent` (`gwCatalog.ts:1-28`) + `PaperCatalogEntry`
  (`catalog.ts:4-15`) gain the §1-3 fields as optional; `catalogEntryKey`
  fallback unified (§3); `DERIVED_GW_PROV` const added. No persisted
  shape changes (LibraryItem untouched).
- **DB**: one new migration (additive nullable columns, papers.contested
  drop-not-null, indexes unnecessary). seed.sql regenerated twice for
  determinism proof. No live DB exists (supabase README:51-54), so no
  data backfill risk; `ON CONFLICT` upsert semantics unchanged.
- **Rollback**: revert JSON+seed+types together; DB columns are
  nullable-additive so a rollback leaves harmless columns. No numeric
  value changes anywhere in this schema migration — values move only
  when N16/Q-GW-FAR-CAP supply verified replacements.

```diff
# webapp/src/lib/astro/gwCatalog.ts (GwEvent, after class_src :27)
+  prov_schema?: number;
+  src_url?: string | null;
+  retrieval_date?: string | null;      // YYYY-MM-DD, source snapshot date
+  snapshot_sha256?: string | null;
+  contested?: boolean | null;
+  contested_note?: string | null;
+  far_kind?: "value" | "upper-limit" | "not-published" | null;
+  pastro_kind?: "value" | "upper-limit" | "not-published" | null;
+  zlo?: number; zhi?: number; snrlo?: number; snrhi?: number;
+  mflo?: number; mfhi?: number;
+  z_interval?: "published" | "not-published" | "unknown";
+  snr_interval?: "published" | "not-published" | "unknown";
+  mf_interval?: "published" | "not-published" | "unknown";
+  prov_numbers?: Partial<Record<string, "quoted"|"numeric"|"derived"|"cross-check"|"unknown">>;
+export const DERIVED_GW_PROV = { totalMass: "derived", massRatio: "derived",
+  symmetricMassRatio: "derived", chirpCalculated: "derived",
+  chirpDeviationPct: "cross-check", gwClass: "derived", radiatedMass: "derived" } as const;

# webapp/src/lib/research/catalog.ts (PaperCatalogEntry :4-15)
-  url: string | null;
+  url: string;
+  prov_schema?: number;
+  retrieval_date?: string | null;
+  snapshot_sha256?: string | null;
+  contested?: boolean | null;          // was boolean?:, null = not assessed
+  annotation_prov?: "quoted"|"numeric"|"derived"|"cross-check"|"unknown";
+  annotation_numbers_prov?: "quoted"|"numeric"|"derived"|"cross-check"|"unknown";
+  prov_numbers?: Partial<Record<string, "quoted"|"numeric"|"derived"|"cross-check"|"unknown">>;
  export function catalogEntryKey(entry) {
-   return `catalog:${entry.arxiv ?? entry.doi ?? entry.title}`;
+   return `catalog:${entry.arxiv ?? entry.doi ?? "noarxiv:" + md5hex(entry.title).slice(0,12)}`;
  }  // md5 in TS: use existing import if any, else SubtleCrypto is async — Q-KEY-HASH
     // (fallback branch is unreachable on current data: both-null = 0 measured)

# scripts/seed_content.py
# papers block (:289-310): "true"/"false" collapse (:302) -> true/false/NULL per §3;
#   sql_str("quoted") (:304) -> validated row class; NULL (:305) -> sql_str(p["url"]);
#   now() (:306) stays (load stamp); append retrieval_date/snapshot/annotation_prov/
#   annotation_numbers_prov/prov_numbers/prov_schema columns (:503-518 list too)
# gw block (:312-349): sql_str("quoted") (:343) -> prov_numbers jsonb via sql_jsonb (:131-132);
#   append src_url/retrieval_date/snapshot_sha256/contested/contested_note/far_kind/
#   pastro_kind/z_lo.../mf_hi/*_interval/prov_schema (:524-553 list too)
# asserts (:189-217 area): §6 rules 1-13, abort before emission; OUT.write_text (:680) -> tmp+replace

# supabase/migrations/<new>_provenance.sql: additive columns per §4.3;
#   papers.contested drop not null; gw mf_hz name flagged, not renamed (Q-MF-HZ-NAME)

# webapp/src/pages/GwEventsPage.tsx: badges from prov_numbers/DERIVED_GW_PROV (:110,115,120,125);
#   mf badge suppressed when mf null (:124-125); detail src line + intervals + contested
#   badge (:104-145); FAR ≤ iff upper-limit (:142); footer src_ref (:148)
# webapp/src/styles/observatory.css: + .obs-badge--contested, .obs-badge--unknown (:29-32 area)
```

Negative rule (unchanged from N08): no `src_url`, retrieval date,
snapshot hash, interval, or class value may be filled from memory.
Migration fills only what repo data already proves (far nullness →
`not-published`; annotation authorship → `derived`; url presence).

## 8. Worked examples (existing values only; new fields migrated null)

GW150914 (existing row starts `gw-events.json`:
m1 34.6 −2.6/+4.4, m2 30.0, mc 27.9, dl 470, `src_ref` GWTC-2.1 table;
far/pastro null measured):

```json
"…existing fields unchanged…",
"prov_schema": 1, "src_url": null, "retrieval_date": null,
"snapshot_sha256": null, "contested": null, "contested_note": null,
"far_kind": "not-published", "pastro_kind": "not-published",
"mf_interval": "unknown",
"prov_numbers": {"m1":"unknown","m2":"unknown","mc":"unknown",
                 "dl":"unknown","z":"unknown","snr":"unknown","mf":"unknown"}
```

GW250114_082203 (measured row: snr **78.6 held**, mf 62.9, far 1e-05,
pastro 0.99, src_ref "GWOSC GWTC-5.0 catalog table"): identical shape,
except `"far_kind": null` (blocked: Q-GW-FAR-CAP), `"pastro_kind": null`,
and snr stays 78.6 under validator rule 13. No other value changes.

Labbé paper (`paper-catalog.json:4616-4630`: arxiv 2207.12446,
doi 10.1038/s41586-023-05786-2, url https://arxiv.org/abs/2207.12446,
no contested key): add `"prov_schema":1, "retrieval_date":null,
"snapshot_sha256":null, "annotation_prov":"derived",
"annotation_numbers_prov":"unknown", "prov_numbers":{"year":"unknown"}`;
contested stays absent→null in Phase 1 (true is forbidden by accepted
fact; explicit false only via Q-LABBE-ENCODE).

Precedent already in repo (schema is convergence, not invention):
L 98-59 s2 (`l98-59-s2.json`, schema=2) stamps per-block prov
(product `quoted` with sha256, stats `numeric`, series `derived`,
fold depths `numeric` with method — provenance.tex L111-126, accepted
slice 2 = b/c/d only, e/f explicit `no_transit_rv` exclusions) and the
seed maps those three blocks to three prov columns
(`seed_content.py:483-485`, sql:117-119). The proposal above is the
same pattern generalized to gw/papers rows.

## 9. Q-* flags (coordinator/user-owned; this node decides none)

- `Q-GW-SRCURL` (from N08): resolvable URL + retrieval-date +
  snapshot-hash policy for the 15 generic GWOSC-table refs (with N16).
- `Q-GW-FAR-CAP`: is far=1e-05 (6 rows) / pastro=0.99 (5 rows) an
  upper limit/cap? Blocks `far_kind` on those rows (§2).
- `Q-GW-SNR250114`: 76.9 vs held 78.6 — primary GWOSC snapshot needed;
  disclosure in recent-results stands; validator rule 13 guards 78.6.
- `Q-GW-CONTESTED` / N04: which GW rows (if any) get `contested:true` —
  N08 candidates listed, none set here.
- `Q-GW-SPIN`: spin fields in or out of scope — excluded here.
- `Q-OPEN-N02` (from N03): explicit stored paper `id` vs canonical
  derived `paper_key` (§3 recommends derived-until-decided); both-null
  arxiv+doi policy (assert-forbid until decided).
- `Q-SNAPSHOT-SCOPE`: what bytes a per-row snapshot hashes and where
  snapshots live (per-row field assumes a retrieval log exists; N16).
- `Q-PROV-DOMAIN`: jsonb prov_numbers (proposed) vs extending
  `prov_kind` domain sql:7-8 with cross-check/unknown.
- `Q-RETRIEVED-AT`: keep `retrieved_at=now()` as load stamp (proposed,
  README wording) vs rename/repurpose.
- `Q-COPY` (+family, provenance.tex L172): Czech wording for
  unknown/not-published/contested/upper-limit renderings (§5 candidates
  are placeholders, not copy decisions).
- `Q-MIGRATION-PHASE`: Phase-1 report-counts-unknowns vs immediate
  fail-closed on nulls/classes (§6) — affects whether migration can
  land before N16.
- `Q-PASTRO-KIND`, `Q-MF-HZ-NAME`, `Q-LABBE-ENCODE`, `Q-KEY-HASH`
  (TS md5 for fallback key — unreachable on current data),
  `Q-SCOPE-SEED` (extend same treatment to systems/recent rows).

## 10. Verification evidence (this session)

- Reads (full): provenance.tex; N08/report.md; N03/report.md; roadmap
  N02 line (`astrophysics-roadmap.tex:76-77` + dependents);
  `gwCatalog.ts`, `GwEventsPage.tsx`, `gwCatalog.test.ts`
  (`__tests__/` path), `catalog.ts`, `CatalogPanel.tsx`, `types.ts`,
  `observatory.css:1-60`, `seed_content.py` (full),
  migration sql (full), supabase README.
- `nice -n19 python3` audits: gw field union + null/value counts
  (far/pastro/src_ref/class_src/mf-null/far-null id lists §2);
  paper field counts + contested 15/0/266 + Labbé absent-key check;
  recent-results GW250114 entry (76.9 vs 78.6 disclosure);
  l98-59-s2 per-block prov + sha256 precedent; seed.sql manifest
  header lines 4-10 (281 papers sha `1c15f293c743`, 17 gw sha
  `a1461e189cce`).
- Greps: badge consumers (`obs-badge--*` 14 hits), `prov_kind`/
  `source_ref`/`retrieved_at` in supabase (87 hits), check-docs has no
  paper/gw schema checks (only pwa manifest, `check-docs.mjs:68-72`) —
  hence validator must be new (seed asserts + standalone check).
- Not run (forbidden here): seed regeneration, Vitest, build, lint,
  check-docs/science, any gate. Coordinator runs: seed twice
  (determinism), invalid-case battery (§6), `check-docs.mjs`,
  gwCatalog tests, build+lint, seed manifest hash re-verification.

## Terminal state

`complete` (design). Acceptance evidence: field lists §1-3 with
required/optional + null semantics; consumer map §5 with file:line per
field; seed stamping rules §4; validation matrix §6 (14 rules,
fail-closed points named); migration impact + sketch §7; examples §8
using only measured values. Limitations: no snapshot exists yet, so
`src_url/retrieval_date/snapshot_sha256` migrate as explicit nulls and
catalog classes as `"unknown"` — the schema is complete, the values
await N16/Q-GW-* (blocked counts named in §2/§6, not hidden).
