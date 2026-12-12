# Provenance schema, phase 1

Status: design proposal for phase 1 of `Q-OPEN-N02` / `Q-PROV-*`. This record
changes no code and no data; it fixes the phase-1 schema, the canonical key and
the validation points so a later patch can be reviewed against it.

- Contract: `papers/astrophysics-provenance.tex` (claim classes L30-40, field
  contract L46-54, validation rules L57-68, rendering L133-134).
- Owner delegation 2026-12-11: design phase 1 now; canonical key now; stored
  `id` later. Source-domain and snapshot-scope decisions are **not** delegated
  (`Q-PROV-DOMAIN`, `Q-SNAPSHOT-SCOPE` stay open).
- Evidence base: N02, N03, N08, N16, N49 reports;
  `supabase/migrations/20261209000000_content_schema.sql`; current artifacts
  re-measured at HEAD `44ab6ba` (this record's worktree).

## 1. The provenance contract today

### 1.1 Claim classes

`provenance.tex` L30-40 defines six classes. Only three fit the database domain.

| Class | Meaning (contract) | In `prov_kind` domain? |
|---|---|---|
| `quoted` | verbatim from a named source; needs URL, title, authors, date, section, retrieval date, exact quotation, verbatim check, source-printed confidence | yes |
| `derived` | computed here; needs formula, inputs with units and provenance, assumptions, tolerance, independent check, version, command | yes |
| `cross-check` | derived value checked by an independently named route; needs both routes, tolerance, disagreements | no |
| `numeric` | numerical evaluation; needs method, grid, convergence, version, interval, rounding, seed | yes |
| `contested` | credible dispute; needs safe statement, competing view, both sources, settling evidence, exact UI wording | no |
| `unknown` | source or measurement does not exist; needs what is missing and what must not be claimed | no |

`contested` is also a separate catalog flag whose exact criterion is fixed in
`provenance.tex` L42 (two-sided named dispute with an in-repo opposing pole).
The `contested` class and the `contested` flag are different axes and are never
folded into one value.

### 1.2 Where provenance lives today

| Surface | Provenance carried | Provenance asserted elsewhere |
|---|---|---|
| `webapp/src/data/paper-catalog.json` (281 rows) | none: no `id`, `prov`, retrieval or source field; only `url` | `scripts/seed_content.py:308` stamps `quoted`, `:309` `source_ref=NULL`, `:310` `now()` |
| `webapp/src/data/gw-events.json` (17 rows) | `src_catalog`, `src_ref`, `mass_frame`, `ci_level`, `class_src` | `seed_content.py:347` stamps `quoted`, `:348` duplicates `src_ref` into `source_ref`, `:349` `now()` |
| `webapp/src/data/target-systems.json` (6 rows) | `source` = `file:line` references (e.g. `exoplanets_pscomp.ecsv:392; target_citation_ephemeris.ecsv:50`) | `seed_content.py:380` stamps `quoted`, `:381` `now()` |
| `webapp/src/data/recent-results.json` (12 rows) | `source`, `url`, `status`, `uncertainty` | `seed_content.py:398` stamps `quoted`, `:399` `now()` |
| `webapp/src/lib/learn/{glossary,timeline,quizbank}.ts` | prose `source` on some entries | `seed_content.py:415,435,456` stamp `derived` with the generator path |
| `webapp/src/data/l98-59-s2.json` | **the one artifact that carries provenance**: per-block `prov` (`product quoted`, `stats numeric`, `series derived`, `ephemeris quoted`, fold `biny derived`, `hloubka numeric`) and input file `sha256`s | `seed_content.py:487-489` maps the three block classes to `product_prov/stats_prov/series_prov` |
| DB projection (`supabase/migrations/20261209000000_content_schema.sql`) | `prov_kind` domain = `quoted,numeric,derived` (`:7-8`); row-level `prov` + `source_ref` + `retrieved_at` on 8 tables (`:22-24,45,61,70,77-79,88-90,102,117-120`) | `retrieved_at` is seed-apply time, not retrieval time (README `:53-54`; N49 measured `now()` on 720/720 rows) |
| UI | `TessLightCurvePanel.tsx:49-50` renders the artifact's block classes; `ObservatoryPage.tsx` renders `ObsBadge` | `GwEventsPage.tsx:110,115,120,125`, `SystemsPage.tsx:83-86`, `ObservatoryPage.tsx:192-197` hardcode badge strings next to values |

### 1.3 Enforcement points today

- **Exporter (verify-before-compute).** `webapp/scripts/export-tess-slice.py`
  hashes the FITS product and verifies it plus header facts against the
  sidecar before computing (`:344-366`), records input ECSV `sha256`s
  (`:135-143`), and supports a deterministic `--check` via `diff_paths`
  (`:501,555`). That is the reference pattern; no other exporter exists for
  papers, GW or systems.
- **Seed generator.** `scripts/seed_content.py` asserts before emitting SQL
  (`:189-217`): glossary ids and non-empty fields, timeline ids/track/decade,
  papers arXiv uniqueness, exact DOI and title uniqueness, TESS `n_bins`.
  It has `--check` (byte comparison) and an atomic write (`:701-704`,
  `tmp` + `os.replace`). It does **not** assert canonical-key uniqueness,
  normalized DOI/title uniqueness, both-null papers, or any provenance shape.
- **Database.** CHECK constraints only: `prov_kind` domain, `year`,
  `radius_status`, `kind`, the TESS `n_bins` check. RLS is read-only for
  `anon`/`authenticated` on all 8 tables.
- **Webapp.** No runtime validation of the JSON casts
  (`catalog.ts:17`, `GwEventsPage.tsx` raw import); TypeScript types are the
  only shape check, and they do not model provenance.
- **Docs/science gates.** `webapp/scripts/check-docs.mjs` checks a fixed
  allowlist of 10 docs files (`:8-19`) and has no provenance assertions;
  `check-science.mjs` tests physics modules, not provenance.

### 1.4 What is missing

Per-number claim classes, `contested` as a nullable tri-state, `contested_note`,
source URL for GW, retrieval date versus apply time, source snapshot hash,
`far_kind`/`pastro_kind` (censored values are flattened), interval-or-status
for `z`/`snr`/`mf`, a stable stored identity for papers, the three missing
claim classes in the DB domain, and any validator that would fail when a claim
is weakened instead of silently stamping a class.

## 2. Phase 1

### 2.1 Definition

Phase 1 is the additive schema, the canonical key, the validator and the
rendering rules that can land **without a source snapshot**. Explicit `null` and
`"unknown"` are first-class values. Phase 1 fails closed on **shape**, and
reports (does not fail) on values that only N16 snapshots or an owner Q can
resolve. No value is invented: the only new values are ones the repo already
proves.

Non-goals of this record: source domains (`Q-PROV-DOMAIN`), snapshot bytes and
scope (`Q-SNAPSHOT-SCOPE`), GW numeric resolutions (`Q-GW-*`), contested
adjudication (`Q-CONTESTED-SET`, N04), stored paper `id` (phase 2 of
`Q-OPEN-N02`), the exo mass-radius exporter contract (`Q-PROV-COLUMNS`,
`Q-PROV-EXCLUDED`), and all copy (`Q-COPY` family).

### 2.2 Canonical key

One normative definition, used by seed/DB and by the webapp library:

```
key(row) = arxiv_identity(row.arxiv)
        ?? doi_identity(row.doi)
        ?? "noarxiv:" + md5_hex(utf8(title))[:12]

arxiv_identity(s) = strip(s) with a leading "arXiv:" removed and a trailing /v\d+$/ removed
doi_identity(s)   = strip(s) with "https://doi.org/", "http://dx.doi.org/" or "doi:" removed
```

Rules:

- **Case is preserved.** 41 of 202 DOIs contain uppercase (`PhysRev` style).
  Lowercasing the DOI would change 2 keys (`10.1103/PhysRev.56.455`,
  `10.1103/PhysRevLett.61.1446`) and churn the DB primary key and library ids.
  Lowercasing is allowed only in the validator's equality test.
- **Byte-identical today.** With case-preserving normalization the key equals
  the current seed/DB formula on all 281 rows (measured 0 differences; 0 rows
  have an `arXiv:` prefix, a `vN` suffix, uppercase arXiv, or a DOI resolver
  prefix). The change is therefore normative, not a migration.
- **No namespace prefix on the stored key.** The DB `paper_key` stays bare
  (`10.…` / `2207.…` / `noarxiv:…`). `catalog:` remains a webapp *view*
  namespace (`catalog.ts:46-48`), not part of the canonical value.
- **TS fallback unified.** `catalogEntryKey` changes its fallback branch from
  raw title to `noarxiv:` + md5(title)[:12]. It is unreachable while the
  validator forbids both-null rows (measured 0 today). A synchronous md5 in TS
  is `Q-KEY-HASH` (open).
- **Stored `id` is phase 2.** No `id`/`paper_key` field is added to the JSON in
  phase 1; `Q-OPEN-N02` covers the stored field and merge pointers later.
- **Other record types** already have a canonical key and keep it: GW `id`
  (event name), systems `id` (host + " " + planet letter), TESS `mast_product`
  (+ unique `sha256`), learn rows their existing `id`. Each is asserted unique.
- **Doc fix:** the migration comment (`sql:11`) writes the fallback without
  `[:12]`; the generator truncates. The comment must match the generator.

### 2.3 Common record envelope

For papers, GW events and (subject to `Q-SCOPE-SEED`) systems. All keys are
required-present after migration; a missing key is an error, a `null` value is
not.

| Field | Type | Null / absent meaning |
|---|---|---|
| `prov_schema` | int, exactly `1` | not allowed |
| `src_url` | string `| null` | source not resolved or not verified; never guessed from `src_ref`/id |
| `retrieval_date` | `YYYY-MM-DD` `| null` | source not retrieved/verified yet; distinct from DB `retrieved_at` |
| `snapshot_sha256` | 64 lowercase hex `| null` | no source snapshot taken yet; distinct from the seed manifest file hash |
| `prov_numbers` | object: present numeric field name → class | per-number class; `contested` is never a value here |
| `contested` | `true | false | null` | `null` = not assessed; `false` = assessed not contested; `true` only under N04's criterion |
| `contested_note` | string `| null` | required non-empty iff `contested=true` |
| `src_section` | string `| null` (optional) | section/table/figure locator unknown |
| `verbatim_check` | `matched | mismatch | unknown` (optional) | absent = unknown; N16-owned |

Class enum for `prov_numbers`: `quoted | numeric | derived | cross-check | unknown`.

### 2.4 Per record type

**Papers (`paper-catalog.json`, 281 rows).** Existing keys unchanged; append:

- envelope of §2.3, with `src_url` = the existing `url` (alias, no new claim;
  281/281 non-null, 272 arXiv hosts and 9 DOI hosts, 0 URL/id mismatches);
- `annotation_prov` = `derived` on all rows: the annotation is authored Czech
  prose, not a quotation (DB comment `sql:19`; same class the seed already
  uses for authored glossary/timeline/quiz text);
- `annotation_numbers_prov` = `unknown` on all rows until per-number
  verification;
- `prov_numbers` = `{"year": "unknown"}` (extend only for numbers actually
  parsed out of the annotation later);
- `contested`: 14 rows keep `true` (current measured count at HEAD `44ab6ba`);
  267 become `null`. Never bulk `false`. Labbé `2207.12446` becomes `null`
  unless the owner prefers explicit `false` (`Q-LABBE-ENCODE`).

**GW events (`gw-events.json`, 17 rows).** Existing keys unchanged; append:

- envelope of §2.3;
- `far_kind`, `pastro_kind` ∈ `value | upper-limit | not-published | null`.
  Phase 1 assigns `value` only to non-censored non-null values. The 6 rows at
  exactly `1e-05` and 5 at `0.99` stay `null` (`Q-GW-FAR-CAP`); the 7 far-null
  / pastro-null rows also stay `null` (see rule below);
- `z_interval`, `snr_interval`, `mf_interval` ∈ `published | not-published |
  unknown`: exactly one of (interval pair present) XOR (status present) per
  quantity. No interval pairs exist today; every present scalar gets
  `unknown` until a snapshot;
- `zlo/zhi`, `snrlo/snrhi`, `mflo/mfhi`: signed offset pairs in the existing
  `m1lo/m1hi` style, only from a verified snapshot;
- `prov_numbers`: one key for every present numeric field among
  `{m1,m2,mc,dl,z,snr,mf,far,pastro}`; `unknown` for all catalog numbers until
  a verbatim check. `z` is cosmology-derived upstream, so its class cannot be
  asserted from repo data either. Derived-by-code quantities (`totalMass`,
  `massRatio`, `symmetricMassRatio`, `chirpCalculated`, `chirpDeviationPct`,
  `gwClass`, `remnantMass`, `radiatedMass`) never get stored keys; their
  classes live in one exported `DERIVED_GW_PROV` constant next to `deriveGw`
  (`gwCatalog.ts:57-73`), with `chirpDeviationPct` as `cross-check`.
- `contested` = `null` on all 17 until N04 rules (`Q-GW-CONTESTED`);
  `class_src:"ambiguous"` on GW190814 stays a separate axis.

Rule for `far_kind`/`pastro_kind` on null rows: N02 §2 proposed
`not-published` deterministically. This record keeps them `null` in phase 1
because no repo evidence distinguishes "not published upstream" from "not
retrieved/extracted", and `null` already means unresolved. The validator
reports the two blocked groups separately (`cap-unresolved` 6, `absence-
unresolved` 7); a snapshot can reclassify them cheaply. This is a design
tightening, not a Q decision.

**Systems (`target-systems.json`, 6 rows).** Existing keys unchanged; append
the envelope with `src_url:null`, `retrieval_date:null`,
`snapshot_sha256:null`, `contested:null`, and `prov_numbers` = `unknown` for
each present numeric field (`P,T0,Rp,Mp,dep,dur,d,Teff`; `Pe`/`T0e` are
uncertainties and get no class of their own). The existing `source` string is
the source reference and is preserved. Whether systems (and recent results)
are migrated in phase 1 at all is `Q-SCOPE-SEED` (open); the schema is
specified here so the answer is a switch, not a redesign. `Rp/Mp`
uncertainties and `dur` display stay under `Q-PENTAD`/`Q-SYS-ERR`.

**TESS products (`l98-59-s2.json`).** Already phase-1-shaped and the
precedent, not changed by this record. Its remaining contract gaps
(`retrieval_date`, `src_url` for the FITS product, `contested`, per-number
classes for ephemeris table values) are phase 2 and belong to the same Q
register.

### 2.5 Migration values (no invention)

| Field | Papers | GW | Systems | Why |
|---|---|---|---|---|
| `prov_schema` | 1 | 1 | 1 | version pin |
| `src_url` | existing `url` | `null` | `null` | repo has no GW/system URL (`Q-GW-SRCURL`) |
| `retrieval_date` | `null` | `null` | `null` | no retrieval log (`Q-SNAPSHOT-SCOPE`) |
| `snapshot_sha256` | `null` | `null` | `null` | no snapshot exists (`Q-SNAPSHOT-SCOPE`) |
| `prov_numbers` | `year: unknown` | every present number `unknown` | every present number `unknown` | no verbatim check yet (N16) |
| `contested` | keep 14 `true`, else `null` | `null` | `null` | absent ≠ false; N04 rules GW |
| `contested_note` | `null` | `null` | `null` | required only when `contested=true` |

`retrieved_at` in the DB stays the seed-apply timestamp (`now()`) until
`Q-RETRIEVED-AT` decides otherwise; `retrieval_date` is the source date.

### 2.6 Validation points

| Point | Location | Phase-1 rule | Phase-2 |
|---|---|---|---|
| Exporter (verify-before-compute) | `webapp/scripts/export-*.py` | Verify the input snapshot hash + header facts against a sidecar before computing; emit per-block `prov` and input hashes; deterministic `--check`; atomic write. Never emit a class the exporter cannot support. | Populate `retrieval_date`/`snapshot_sha256` from the verified snapshot (`Q-SNAPSHOT-SCOPE`) |
| Seed validator (fail before SQL) | `scripts/seed_content.py:189-217` + standalone check | Required keys present (missing ≠ null); row-key allowlist; `prov_schema==1`; enum/type/regex checks; canonical + normalized key uniqueness; papers arXiv/DOI uniqueness and at least one id; `url` contains its id and equals `src_url`; interval pair XOR status; `far_kind` consistency for non-null kinds; `prov_numbers` completeness and no derived keys; `contested=true ⇒ note`; legacy `prov` never an unsupported literal. Shape failures abort; unresolved values are counted and reported. | Turn reported counts into hard failures once N16/N04/Q-GW resolve them |
| Server / DB | new migration + FastAPI | Additive nullable columns; `papers.contested` and legacy `prov` become nullable; no write path from the app; RLS read-only. The FastAPI server carries no content provenance today; if content is ever served it must pass provenance through, never re-stamp it. | Domain extension or typed columns (`Q-PROV-DOMAIN`); Supabase go-live (`Q-SUPABASE-PROJECT`) |
| Webapp | `webapp/src/lib/...` | TS types gain the fields as optional; badges render from data (`prov_numbers`, `far_kind`, `contested`), never hardcoded next to a value; `unknown`/`not-published`/contested render as words, not color alone; validator stays build-time only (not in the bundle). | Visual/rendered verification and copy (`Q-COPY`) |
| Gates | repo | `seed_content.py --check` twice (byte-identical), Vitest invalid-case battery, `check-docs.mjs` (unaffected), `check-science.mjs` (not provenance), build/lint. | E2E and rendered checks |

Minimal invalid-case battery: duplicate canonical key; duplicate lowercase DOI;
missing required key; unknown row key; `prov_schema:2`; bad class enum; bad
sha256; bad date; half interval; `far=null` with `far_kind:"value"`;
`contested=true` without note; a stored key for `totalMass`; both-null paper;
GW250114 `snr != 78.6` (regression guard: the held value must not change
silently; resolution is `Q-GW-SNR250114`).

### 2.7 What stays phase 2

- Stored paper `id`/`paper_key` field, merge pointers, both-null fallback
  policy (`Q-OPEN-N02`; owner delegation says stored id later).
- Snapshot bytes format, location and scope; population of `retrieval_date`
  and `snapshot_sha256`; verbatim checks (`Q-SNAPSHOT-SCOPE`, N16).
- `prov_kind` domain extension versus keeping a jsonb map (`Q-PROV-DOMAIN`).
- Hard failures on unresolved `contested`, `far_kind`, classes.
- GW number resolutions and spin (`Q-GW-FAR-CAP`, `Q-GW-SNR250114`,
  `Q-GW-CONTESTED`, `Q-GW-SRCURL`, `Q-GW-SPIN`, `Q-GW-UNC`).
- Exo mass-radius exporter columns/units and exclusion reasons
  (`Q-PROV-COLUMNS`, `Q-PROV-EXCLUDED`).
- `retrieved_at` rename (`Q-RETRIEVED-AT`), `mf_hz` column name
  (`Q-MF-HZ-NAME`), `pastro_kind` adoption (`Q-PASTRO-KIND`), Labbé encoding
  (`Q-LABBE-ENCODE`), synchronous md5 (`Q-KEY-HASH`), systems/recent scope
  (`Q-SCOPE-SEED`).
- Copy for all new states (`Q-COPY` family) and rendered verification.

## 3. Schema table (compact)

| Record | Field | Type | Phase-1 | Values / limit | Enforced at |
|---|---|---|---|---|---|
| all | `prov_schema` | int | required | `1` | seed validator |
| all | `src_url` | string\|null | required | https URL or null | validator (https, id match for papers) |
| all | `retrieval_date` | string\|null | required | `YYYY-MM-DD` or null | validator |
| all | `snapshot_sha256` | string\|null | required | 64 hex or null | validator |
| all | `prov_numbers` | object | required | field → 5-class enum | validator completeness |
| all | `contested` | bool\|null | required | true/false/null | validator + N04 criterion |
| all | `contested_note` | string\|null | required iff true | non-empty when true | validator |
| all | `src_section`, `verbatim_check` | string\|null, enum | optional | absent = unknown | N16 |
| papers | `annotation_prov` | enum | required | `derived` | validator |
| papers | `annotation_numbers_prov` | enum | required | `unknown` until N16 | validator |
| papers | canonical key | derived string | normative | §2.2 formula | seed + tests |
| GW | `far_kind`, `pastro_kind` | enum\|null | required | `value`/`upper-limit`/`not-published`/null | validator consistency |
| GW | `{z,snr,mf}_interval` | enum | required | `published`/`not-published`/`unknown` | validator XOR with pair |
| GW | `{z,snr,mf}lo/hi` | number | optional | signed offsets | validator (finite, ordered) |
| GW | `DERIVED_GW_PROV` | TS const | code | 7 derived + 1 cross-check | unit test |
| systems | envelope | as above | proposed | `Q-SCOPE-SEED` | validator if in scope |
| TESS | `product/stats/series prov` | enum | existing | `quoted`/`numeric`/`derived` | exporter + DB |

## 4. Examples (existing format; only new keys shown)

Papers are pretty-printed objects with a fixed key order; GW is a single-line
minified array (regenerate with a script, never hand-diff); systems are a
pretty-printed list.

Paper, Labbé (`paper-catalog.json` index 239):

```json
{
  "arxiv": "2207.12446",
  "doi": "10.1038/s41586-023-05786-2",
  "…": "existing fields unchanged (title, authors, year, primaryCategory, topics, annotation, url)",
  "prov_schema": 1,
  "src_url": "https://arxiv.org/abs/2207.12446",
  "retrieval_date": null,
  "snapshot_sha256": null,
  "contested": null,
  "contested_note": null,
  "annotation_prov": "derived",
  "annotation_numbers_prov": "unknown",
  "prov_numbers": { "year": "unknown" }
}
```

GW, GW150914 (far/pastro null) and GW250114_082203 (censored values):

```json
{"id": "GW150914", "…": "existing fields unchanged",
 "prov_schema": 1, "src_url": null, "retrieval_date": null, "snapshot_sha256": null,
 "contested": null, "contested_note": null,
 "far_kind": null, "pastro_kind": null, "mf_interval": "unknown",
 "prov_numbers": {"m1": "unknown", "m2": "unknown", "mc": "unknown", "dl": "unknown",
                  "z": "unknown", "snr": "unknown", "mf": "unknown"}}

{"id": "GW250114_082203", "…": "existing fields unchanged; snr stays 78.6",
 "prov_schema": 1, "src_url": null, "retrieval_date": null, "snapshot_sha256": null,
 "contested": null, "contested_note": null,
 "far_kind": null, "pastro_kind": null,
 "prov_numbers": {"m1": "unknown", "m2": "unknown", "mc": "unknown", "dl": "unknown",
                  "z": "unknown", "snr": "unknown", "mf": "unknown", "far": "unknown",
                  "pastro": "unknown"}}
```

System, TRAPPIST-1 b (`target-systems.json` row 0):

```json
{
  "id": "TRAPPIST-1 b",
  "…": "existing fields unchanged (host, P, Pe, T0, T0e, Rp, Mp, dep, dur, d, Teff, radiusStatus, source)",
  "prov_schema": 1,
  "src_url": null,
  "retrieval_date": null,
  "snapshot_sha256": null,
  "contested": null,
  "prov_numbers": { "P": "unknown", "T0": "unknown", "Rp": "unknown", "Mp": "unknown",
                    "dep": "unknown", "dur": "unknown", "d": "unknown", "Teff": "unknown" }
}
```

## 5. Q register

Every open question this record touches, with its id. This record decides none
of them except where the owner delegated the choice.

| Q id | Topic | Status after this record |
|---|---|---|
| `Q-MIGRATION-PHASE` | phase 1 vs immediate fail-closed | **delegated 2026-12-11**: phase 1 (report unresolved values, fail on shape) |
| `Q-OPEN-N02` | stored paper `id`, canonical key, both-null policy | **delegated**: canonical key now; stored `id` remains open for phase 2; both-null policy still open |
| `Q-PROV-DOMAIN` | extend `prov_kind` vs jsonb map | **open** — not decided; phase 1 keeps the 3-value domain and the jsonb map |
| `Q-SNAPSHOT-SCOPE` | snapshot bytes/format/scope | **open** — not decided; fields migrate `null` |
| `Q-PROV-COLUMNS` | exo mass-radius TAP columns/units/exporter | **open** (N12 owner) |
| `Q-PROV-EXCLUDED` | 74 excluded exo rows: reasons | **open** (N12 owner) |
| `Q-GW-SRCURL` | GW source URL/retrieval policy | **open** |
| `Q-GW-FAR-CAP` | is `1e-05` / `0.99` a cap | **open** |
| `Q-GW-SNR250114` | 76.9 vs held 78.6 | **open**; 78.6 held and guarded |
| `Q-GW-CONTESTED` | which GW rows are contested | **open** (N04) |
| `Q-GW-SPIN` | spin fields in scope | **open** |
| `Q-GW-UNC` | GW uncertainty display | **open** |
| `Q-PASTRO-KIND` | adopt `pastro_kind` | **open** |
| `Q-RETRIEVED-AT` | keep/rename apply-time stamp | **open** |
| `Q-MF-HZ-NAME` | rename `mf_hz` (holds M☉) | **open** |
| `Q-LABBE-ENCODE` | Labbé contested null vs false | **open** |
| `Q-KEY-HASH` | synchronous md5 in TS | **open** |
| `Q-SCOPE-SEED` | systems/recent in the same migration | **open** |
| `Q-CONTESTED-SET`, `Q-N04-CRIT`, `Q-N04-RV` | contested criterion and set | **open** (N04) |
| `Q-SYS-ERR` | systems Rp/Mp/dur error display | **open** (N25) |
| `Q-UNC`, `Q-STAT-SCOPE` | TESS uncertainty/statistics scope | **open** |
| `Q-TIMELINE-PROV`, `Q-GLOSSARY-FORMULA` | learn-data provenance gaps | **open** |
| `Q-SHA` | upstream snapshot of the Dec-8 TAP response | **open** |
| `Q-SUPABASE-PROJECT` | go-live project/credentials | **open**, deferred last |
| `Q-PENTAD` | systems scope/display | scope decided 2026-12-09 (six systems); display format **open** |
| `Q-COPY` family | wording of new states | **open** (policy adopted 2026-12-11; concrete strings still open) |

## 6. Verification evidence

- `nice -n19 node webapp/scripts/check-docs.mjs 230` in a scratch tree at HEAD
  `44ab6ba` with this file present: exit 0 (recorded in the hand-off report).
  The script reads a fixed allowlist of 10 docs files (`:8-19`) and does not
  glob `docs/decisions/`, so the new file cannot influence it; the run proves
  exit 0 anyway.
- Re-measured at HEAD `44ab6ba` for this record: papers 281 (url 281, arxiv
  272, doi 202, both-null 0, DOI-only 9, contested true 14 / absent 267); GW
  17 (far null 7, far `1e-05` 6, pastro `0.99` 5, mf null 3); systems 6.
  Older reports cite different counts at older HEADs (N03: 15 contested at
  `139dce9`; N08's `src_ref` mix) and are not repeated as current.
- Canonical-key check: current key formula with case-preserving DOI
  normalization differs on 0/281 rows; lowercasing the DOI would differ on 2.
- Read in full: N02, N03, N08, N16, N49 reports; `provenance.tex`; the
  migration; `check-docs.mjs`; `export-tess-slice.py` (prov and verify paths);
  `seed_content.py` (asserts, row builders, column lists, `--check`/atomic
  write); `catalog.ts`, `gwCatalog.ts`, `GwEventsPage.tsx`, `observatory.css`,
  `target-systems.json`, `l98-59-s2.json` provenance blocks.
- Not run (no code changed, no gate needed): seed regeneration, Vitest,
  build, lint, Playwright. No Supabase/Postgres apply (no project exists).
