# Provenance schema phase 1 — design hand-off

- Work item: `Q-OPEN-N02` / `Q-PROV-*` phase-1 design. Owner delegation
  2026-12-11: phase 1 now, canonical key now, stored `id` later.
- Deliverable: `docs/decisions/provenance-phase1.md` (new file, 408 lines) in
  `patch.diff`; nothing else changed.
- Baseline: worktree `.worktrees/pwa-ipad` at HEAD `44ab6ba` (read-only);
  patch generated in a fresh scratch archive of the same HEAD.

## Summary

The design fixes one canonical key, one additive record envelope and one
four-layer validation model, all without inventing values.

- **Canonical key** (normative, single definition):
  `arxiv ?? doi ?? "noarxiv:"+md5(title)[:12]`, with prefix/version stripping
  for arXiv and resolver-prefix stripping for DOI, **case preserved**.
  Measured: byte-identical to today's seed/DB key on 281/281 rows;
  lowercasing the DOI would change 2 keys (`PhysRev` style), so lowercase is
  validator-only. The TS fallback (`catalog.ts:46-48`) is unified; a stored
  `id` field stays phase 2 (`Q-OPEN-N02`). The migration comment at `sql:11`
  omits the `[:12]` truncation and should be corrected to match the generator.
- **Envelope** (papers, GW, systems): `prov_schema`, `src_url`,
  `retrieval_date`, `snapshot_sha256`, `prov_numbers`, `contested`,
  `contested_note`, optional `src_section`/`verbatim_check`.
  Papers add `annotation_prov`/`annotation_numbers_prov`; GW adds
  `far_kind`/`pastro_kind`, interval-or-status and `DERIVED_GW_PROV`.
- **Migration values**: `src_url` = existing paper `url`; everything snapshot-
  dependent is `null`; every present catalog number is `unknown`; 14 contested
  rows keep `true`, 267 become `null` (never bulk `false`); Labbé stays `null`
  unless `Q-LABBE-ENCODE` decides explicit `false`.
- **Validation points**: exporter (verify-before-compute: hash + header facts
  before compute, deterministic `--check`, atomic write); seed validator
  (shape fail-closed, unresolved values counted); server/DB (additive nullable
  columns, read-only RLS, no re-stamping); webapp (optional types, data-driven
  badges, no runtime validator in the bundle); gates.
- **Phase 2**: stored id and merge pointers, snapshot scope and verbatim checks,
  domain extension, GW number resolutions, exo exporter columns, copy.

## Evidence

- `nice -n19 node webapp/scripts/check-docs.mjs 230` in the scratch tree with
  the new file present: **exit 0**, all 22 checks `ok` (230 e2e count).
  `check-docs.mjs:8-19` reads a fixed allowlist of 10 docs files and does not
  glob `docs/decisions/`, so the file cannot influence it.
- Re-measured at HEAD `44ab6ba`: papers 281 (url 281, arxiv 272, doi 202,
  both-null 0, DOI-only 9, contested true 14 / absent 267); GW 17 (far null 7,
  far `1e-05` 6, pastro `0.99` 5, mf null 3); systems 6.
- Key check: case-preserving normalization 0 diffs; DOI lowercase 2 diffs.
- Read: N02, N03, N08, N16, N49 reports; `provenance.tex`; the migration;
  `check-docs.mjs`; `export-tess-slice.py` provenance/verify paths;
  `seed_content.py`; `catalog.ts`, `gwCatalog.ts`, `GwEventsPage.tsx`,
  `observatory.css`, `target-systems.json`, `l98-59-s2.json`.

## Deviations from N02 (deliberate, evidence-based)

1. `far_kind`/`pastro_kind` on the 7 null rows stay `null` in phase 1. N02
   proposed deterministic `not-published`, but nothing in the repo
   distinguishes "not published" from "not retrieved"; `null` already means
   unresolved. The validator reports `cap-unresolved` (6) and
   `absence-unresolved` (7) separately. Not a Q decision.
2. Legacy `prov` columns become nullable and are not the enforcer; the jsonb
   map is. This avoids needing `Q-PROV-DOMAIN` in phase 1 and stops the
   literal `quoted` stamp without deciding the domain question.
3. N02's atomic-write and seed `--check` proposals are already implemented
   (`seed_content.py:701-704` and its `--check` branch), so they are recorded
   as existing, not as new work.

## Open Qs (none decided here)

`Q-PROV-DOMAIN`, `Q-SNAPSHOT-SCOPE`, `Q-PROV-COLUMNS`, `Q-PROV-EXCLUDED`,
`Q-GW-SRCURL`, `Q-GW-FAR-CAP`, `Q-GW-SNR250114` (78.6 held), `Q-GW-CONTESTED`,
`Q-GW-SPIN`, `Q-GW-UNC`, `Q-PASTRO-KIND`, `Q-RETRIEVED-AT`, `Q-MF-HZ-NAME`,
`Q-LABBE-ENCODE`, `Q-KEY-HASH`, `Q-SCOPE-SEED`, `Q-CONTESTED-SET`,
`Q-N04-CRIT`, `Q-N04-RV`, `Q-SYS-ERR`, `Q-UNC`, `Q-STAT-SCOPE`,
`Q-TIMELINE-PROV`, `Q-GLOSSARY-FORMULA`, `Q-SHA`, `Q-SUPABASE-PROJECT`,
`Q-PENTAD` (display), `Q-COPY` family.

Delegated and recorded, not open here: `Q-MIGRATION-PHASE` (phase 1) and the
canonical-key half of `Q-OPEN-N02`; the stored-id half stays open.

## Terminal state

`complete` (design). The doc is a proposal with a Q register; it contains no
owner-level decision on source domains or snapshot scope. Not run: seed
regeneration, Vitest, build, lint, Playwright, Postgres apply (no code changed,
no project exists).
