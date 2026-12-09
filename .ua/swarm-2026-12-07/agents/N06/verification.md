# N06 — coordinator verification (single writer)

Spot-checked the audit's machine claims independently:

- Counts confirmed against coordinator baseline: 78 timeline entries (27 TS-form `id:` + 51 JSON-form `"id":`), 78 unique ids, 0 duplicates. `gaia-bh3-2024` exactly once.
- KaTeX: coordinator rerun with proper string unescaping (`JSON.parse` per captured literal, both `equation:` and `"equation":` forms) → 16 equations, 16 render OK with `throwOnError`. (A naive raw-regex extraction false-fails 2 equations on doubled escapes; correct method confirms the report.)
- D1 confirmed: `timeline.ts:267` entry `planck-2018` carries `"year": 2020, "decade": 2020` — sole id/year suffix mismatch.
- D3 confirmed: `grep -rn "\.link"` over learn components and LearnPage → 0 render usages; the `link` field is dead data except as seed metadata.
- D5 confirmed as textual conflict, not resolved: `gaia-bh3-2024` claims the most massive stellar-origin BH in the Galaxy (32.70 ± 0.82 M☉) while `gaia-dr4-2026` claims a 37 M☉ most-massive dormant BH. Primary verification belongs to N16; no superlative edited here.

Disposition: report committed; patch sketch not applied. D1 year fix and D4 source/contested fields are gated (N16 primary check / N02 schema phases M Q flags), D2 ordering is mitigated by UI sort. Q-N06-01..05 remain open.
