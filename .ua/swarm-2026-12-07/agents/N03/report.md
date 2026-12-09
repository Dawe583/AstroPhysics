# N03 — Catalog identity and duplicate audit

- Node: N03 (catalog verifier). Worktree: `.worktrees/pwa-ipad`, branch `pwa-ipad`.
- Baseline observed: `HEAD 139dce9` (clean tree at audit time), `webapp/src/data/paper-catalog.json` = 281 entries, 217712 bytes, sha256[:12] `1c15f293c743`.
- Contract: `papers/astrophysics-roadmap.tex:79-80` (N03: IDs unique; arXiv/DOI/fallback keys checked; conflicting titles flagged; no source dropped) + `papers/astrophysics-provenance.tex:46-52` (identity/attribution field contract) and `:57` (validation rule 1: unique IDs, never drop a second source).
- Scope honored: read-only audit; only this report (+ `patch.diff` sketch) written. No commit/push/install/server/full gates. All measurement commands run with `nice -n19`. No external/web verification performed; completeness of external identifiers beyond the file is marked unknown, never invented.

## Verdict

No active duplicate exists on any identity key. The violations found are latent/guard and provenance-schema gaps: the seed generator asserts only arXiv uniqueness while its SQL silently overwrites on key conflict, the UI and seed define different fallback keys, and provenance is stamped rather than carried in the artifact.

## Evidence

### 1. Schema inventory (field presence over 281 entries)

```
entries=281
field annotation: present=281 nonnull_nonempty=281 types={'str': 281}
field arxiv: present=281 nonnull_nonempty=272 types={'str': 272}
field authors: present=281 nonnull_nonempty=281 types={'list': 281}
field contested: present=15 nonnull_nonempty=15 types={'bool': 15}
field doi: present=281 nonnull_nonempty=202 types={'str': 202}
field primaryCategory: present=281 nonnull_nonempty=272 types={'str': 272}
field title: present=281 nonnull_nonempty=281 types={'str': 281}
field topics: present=281 nonnull_nonempty=281 types={'list': 281}
field url: present=281 nonnull_nonempty=281 types={'str': 281}
field year: present=281 nonnull_nonempty=281 types={'int': 281}
has_id: 0
```

Keys union is exactly `{annotation, arxiv, authors, contested, doi, primaryCategory, title, topics, annotation, url, year}`. There is **no `id`, `source`, `prov`/provenance, retrieval-date, license, claim-class, slug, version, or merge-pointer field** in any entry. Identity is implicit (see §5).

### 2. Duplicate audit — every key checked, zero collisions

Normalization: arXiv lowercased, `arXiv:` prefix and `vN` suffix stripped; DOI lowercased, `https://doi.org/` and `doi:` prefixes stripped; title lowercased, whitespace collapsed, punctuation removed.

```
entries=281
== arxiv_exact: unique_keys=272 dup_groups=0 rows_in_dups=0
== arxiv_norm(lower,strip,arxiv:,vN): unique_keys=272 dup_groups=0 rows_in_dups=0
== doi_exact: unique_keys=202 dup_groups=0 rows_in_dups=0
== doi_norm(lower,strip_doi.org/doi:): unique_keys=202 dup_groups=0 rows_in_dups=0
== title_exact: unique_keys=281 dup_groups=0 rows_in_dups=0
== title_norm(lower,ws,punct): unique_keys=281 dup_groups=0 rows_in_dups=0
== url_exact: unique_keys=281 dup_groups=0 rows_in_dups=0
== TS catalogEntryKey arxiv??doi??title: unique_keys=281 dup_groups=0 rows_in_dups=0
== seed paper_key arxiv|doi|md5(title)[:12]: unique_keys=281 dup_groups=0 rows_in_dups=0
== cross: same norm_title but distinct (arxiv,doi) pairs ==
(none)
```

Cross-checks that also returned no hidden same-work preprint/published twin:

- First-author-surname + year groups (collaborations excluded): only `('agazie', 2023)` with two distinct NANOGrav papers `2306.16213` / `2306.16219` — legitimate companions.
- Identical full author lists occur only for series papers (EHT I/II, GWTC-1/3, LIGO/Virgo sets, Bing Zhang FRB reviews arXiv `2212.03972`/`2011.03500`/`2410.02216`, El-Badry pair 275/276, van Dishoeck 95/96, Izidoro 241/242) — all with distinct arXiv IDs and distinct titles.
- Title-token Jaccard ≥ 0.75: **0 pairs**. At ≥ 0.50 exactly 10 pairs, all legitimately distinct works, highest-similarity first:

```
jac=0.62 seq=0.84 [270] 2212.03972 yr=2022 'The Physics of Fast Radio Bursts'
             [271] 2011.03500 yr=2020 'The Physical Mechanisms of Fast Radio Bursts'
jac=0.50 seq=0.94 [51] 1502.01589 yr=2015 'Planck 2015 results. XIII. Cosmological parameters'
             [53] 1807.06209 yr=2018 'Planck 2018 results. VI. Cosmological parameters'
jac=0.50 [231] 2509.04151 'Evidence of the pair instability gap from black hole masses'
         [232] 2510.18867 'Reexamining Evidence of a Pair-Instability Mass Gap ...'
jac=0.50 [167] 1009.1622 (MESA)  [168] 1301.0319 (MESA): Giant Planets ...
jac=0.50 [45] DESI 2024 VI ... [238] DESI DR2 Results II ...
jac=0.50 [16] First Year WMAP ... [48] Nine-Year WMAP ...
(+4 lower-similarity topic neighbours; full list in run output)
```

- Gaia BH3 merge (roadmap baseline: duplicate `gaia-bh3-2024` merged, 281 rows): verified single entry `[277] arxiv=2404.10486 doi=10.1051/0004-6361/202449763 yr=2024 'Discovery of a dormant 33 solar-mass black hole in pre-release Gaia astrometry'`. arXiv-uniqueness above proves it occurs once. No second source was dropped by this audit (nothing was merged or removed).

### 3. Missing / malformed identifiers

```
both arxiv&doi null: 0
arxiv null only: 9   doi null only: 79   both present: 193
arxiv present: 272   doi present: 202
arxiv nonstandard format: 0   (236 new-style YYMM.NNNN(N) + 36 old-style astro-ph/gr-qc/hep-th)
arxiv with version suffix: 0
doi not starting 10.: 0
arxiv/doi with surrounding whitespace: 0
arxiv with uppercase: 0
arxiv XOR primaryCategory present: 0
new-style arxiv entries where |YY - year%100|>1: 0
year min=1929 max=2026; year>2026: []
```

The 9 arXiv-null (DOI-only) entries are historic pre-arXiv papers, all with matching DOI URLs: indices 0–7 (Penzias & Wilson 1965 through Chandrasekhar 1931) and 246 (Morris, Thorne & Yurtsever 1988, `10.1103/PhysRevLett.61.1446`).

Unknown, not claimed: whether the 79 arXiv-present/DOI-absent entries have DOIs elsewhere. No external lookup was performed in this node; that completeness question belongs to N16, and no DOI is invented here.

### 4. URL consistency

```
url schemes: Counter({'https': 281})   non-https urls: 0
url hosts: arxiv.org=272, doi.org=9
both arxiv+doi: 193 — url->arxiv.org=193, url->doi.org=0, other=0
URL-vs-ID mismatches (arxiv string absent from url / doi absent from url): 0
annotation unique=281 minlen=145 maxlen=692; empty topics: []
primaryCategory: astro-ph.EP=46, astro-ph.HE=41, astro-ph=30 (bare), astro-ph.CO=29,
  astro-ph.SR=29, astro-ph.GA=27, gr-qc=26, astro-ph.IM=24, hep-th=12, None=9,
  physics.space-ph=2, nucl-th=1
```

Every entry URL contains its own arXiv ID (or DOI for the 9 DOI-only entries). For the 193 dual-ID entries the DOI is reachable only via the `doi` field, never the URL — a rendering choice for N17, not an identity defect.

### 5. Identity consumers disagree on the fallback key (latent)

- UI/library key — `webapp/src/lib/research/catalog.ts:46-48`: `` `catalog:${entry.arxiv ?? entry.doi ?? entry.title}` ``
- Seed/DB key — `scripts/seed_content.py:284-288`: `arxiv or doi or "noarxiv:"+md5(title)[:12]`, mirrored in `supabase/migrations/20261209000000_content_schema.sql:11` (`paper_key text primary key`).

An entry with neither arXiv nor DOI would receive **different IDs in the UI library vs. the database**. Currently inactive: measured `both_null = 0`, and both derived keys are collision-free over 281 entries (§2).

### 6. Contested flags

Present on exactly 15 entries, all `true`; explicit `false` count 0; field absent on 266 (seed collapses absent → `"false"`, `seed_content.py:302`).

```
[226] 2308.02654 2023 UHZ1 over-massive black hole (direct collapse claim)
[227] 2603.24893 2026 Revisiting the Claim for a Direct-Collapse Black Hole in UHZ1
[274] 2305.15458 2023 Heavily obscured black hole in extreme starburst (Bogdan et al., UHZ1)
[229] 2009.01075 2020 GW190521 ...
[230] 2009.05472 2020 Minding the gap: GW190521 ...
[231] 2509.04151 2025 Evidence of the pair instability gap ...
[232] 2510.18867 2025 Reexamining Evidence of a Pair-Instability Mass Gap ...
[254] 1310.3495  2013 Type-Ia Supernova Rates to Redshift 2.4 from CLASH
[255] 2001.05967 2020 Delay Time Distributions of Type Ia Supernovae ...
[256] 2402.16635 2024 Cosmic Type Ia SN rate and constraints on SN Ia progenitors
[257] 2512.16991 2025 The supernova Ia progenitor problem in the 2040s
[242] 2210.05595 2022 The radius valley from migration and resonant-chain breaking (Izidoro et al.)
[258] 2404.01967 2024 A fading radius valley towards M-dwarfs ...
[268] 1605.03111 2016 Cosmic-ray energy spectrum ... 'ankle' ...
[269] 1706.05872 2017 Universal cosmic rays energy spectrum ... 'ankle' ...
```

Accepted-fact check: Labbé JWST candidate `[239] arxiv=2207.12446 doi=10.1038/s41586-023-05786-2 'A population of red candidate massive galaxies ~600 Myr after the Big Bang'`, authors `['Ivo Labbé', 'et al.']`, `contested` **absent** — compliant with "Labbé JWST candidates NOT contested". No violation.

Referral, not adjudication (N04 owns contested correctness): the radius-valley cluster is split — `[242]`, `[258]` contested vs `[259]` (Gupta et al. 2205.14020) and `[260]` (Parashivamurthy et al. 2507.07181) not flagged. N03 makes no claim which side is right.

### 7. Provenance / source fields vs. provenance contract

`papers/astrophysics-provenance.tex:34` requires `quoted` items to carry URL, title, authors, year, retrieval date, exact quotation and verbatim-match check. The catalog carries URL/title/authors/year but **no retrieval date, quotation, section, verbatim check, license, or per-number provenance**; `annotation` is a Czech prose summary (all 281 unique, 145–692 chars), not a verbatim quote. Despite this, `scripts/seed_content.py:304-305` stamps every paper row `prov="quoted"`, `source_ref=NULL`. That is provenance asserted by the generator, not carried by the artifact — a provenance.tex violation (its own abstract: "does not claim that every existing item has already been migrated"; N02 owns the unified schema).

Author attribution is also truncated: 17 entries have authors solely `["X et al."]` (indices 228, 241–244, 251, 256–262, 264, 266, 273, 280 — including Labbé [239] is `['Ivo Labbé','et al.']`, counted in the 126 entries containing an `et al.` author string). Identity impact is nil (keys use arXiv/DOI), provenance impact is real against provenance.tex:47.

Seed freshness (partial evidence only, seed was **not** regenerated here per strict scope):

```
seed.sql manifest paper-catalog: ('281', '1c15f293c743')
current file sha256[:12]: 1c15f293c743  match: True
```

## Violations

- **V1 (guard gap, latent silent loss).** `scripts/seed_content.py:212-214` asserts only arXiv uniqueness. A future duplicate DOI, normalized title, or derived `paper_key` would pass generation and `insert_sql`'s `ON CONFLICT (paper_key) DO UPDATE` (`seed_content.py:148,154`; emitted in `supabase/seed.sql:113`) would silently overwrite one source — exactly what provenance.tex:57 forbids. Measured today: 0 collisions on all keys, 281 unique derived keys, seed manifest hash matches the artifact, so **no active loss**.
- **V2 (divergent identity definition, latent).** TS fallback key (raw title) ≠ seed/DB fallback key (`noarxiv:md5(title)[:12]`), §5. Inactive while `both_null=0`; becomes a cross-system ID split the first time a DOI-less/arXiv-less entry is added.
- **V3 (provenance stamped, not carried).** Seed hardcodes `prov='quoted'` + `source_ref=NULL` for all 281 papers (§7) and collapses absent `contested` to `false` (266 entries), conflating "not assessed/unknown" with "settled, not contested" (provenance.tex:38-39,62). Schema fix is N02's; flagged here because N03 acceptance requires retained provenance.
- **V4 (no stable `id` field).** Catalog entries have no explicit stable unique `id`, slug, version, or merge pointer (provenance.tex:46). The coalesce key works today only because every entry has arXiv or DOI. Gaia BH3 merge history exists in prose (roadmap) but no machine-readable merge pointer in the entry.
- **V5 (attribution truncation).** 17 entries with sole `X et al.` authors; 126 with any `et al.` string (§7). Provenance.tex:47 wants authors/institution; truncated lists must be completed by the owning content node (N16 verification), not invented here.
- **V6 (minor, non-identity).** 30 entries use bare `astro-ph` as `primaryCategory` and 7 contested-era titles embed author parentheticals (e.g. `[242] '... (Izidoro et al.)'`, `[274] '... (Bogdan et al., UHZ1)'`). No key impact; noted for data hygiene only.

## Minimal patch sketch

`patch.diff` (generated by difflib against baseline `139dce9`, **not applied**) adds fail-closed guards to `scripts/seed_content.py` only: normalized-DOI uniqueness, normalized-title uniqueness, and `assert not both_null` (until N02 unifies the fallback key). All three invariants were measured true above, so with the patch the seed output is unchanged; the patch only converts silent future collisions (V1/V2) into loud failures. Coordinator must still run: seed regeneration twice (determinism), then the repo's wider gates — none were run by this node.

Not patched (deliberately): adding a stable `id` or provenance fields to the JSON/TS types (V3/V4) — that is N02's schema decision; mass-editing `contested:false` — would fabricate 266 determinations; any catalog row change — none is warranted by evidence (zero duplicates, nothing to merge or drop).

## Blockers and Q-* flags

- No blocker for the audit itself. **Not verified** (scope, not failure): external DOI completeness for the 79 DOI-absent entries; author-list completion; verbatim `quoted` status; contested adjudication. Seed regeneration and check-docs were not run (strict no-gates instruction) — manifest-hash match is partial evidence only.
- **Q-OPEN-N02:** stable `id` field + unified fallback key + provenance fields (retrieval date, claim class, source ref) — schema decision for N02; until then V2–V4 stand. If contested wording changes are needed, they fall under the existing Q-COPY family — no node may decide those here.
- **Referral N04:** radius-valley split flags §6; Labbé entry is compliant as-is.
- **Referral N16:** verbatim-source verification for the `quoted` stamp (V3); **N17:** DOI-vs-arXiv URL choice for 193 dual-ID entries.

## Terminal state

`complete` (audit). Acceptance evidence: §2 duplicate output (281 entries, 0 dup groups on 9 key definitions), §3–§4 format/URL checks, §6 contested inventory incl. Labbé compliance, seed manifest hash match. Limitation: file-internal audit only; external completeness unknown as stated.
