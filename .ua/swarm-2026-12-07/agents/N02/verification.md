# N02 — coordinator verification (single writer)

Spot-checked before committing the schema proposal:

- `scripts/seed_content.py` stamps literal `"quoted"` at lines 304 and 343 (papers + gw blocks targeted by the proposal; same pattern also at 376/394/483). Confirmed by grep.
- Baseline counts re-verified independently in earlier waves: gw-events 17 rows, `far` null ×7, `far=1e-05` ×6, no `contested`/`src_url`/spin keys on any row; paper-catalog 281 entries, `contested:true` ×15, Labbé entries without flag. Proposal's starting inventory matches.
- Report structure verified: common fields, per-domain fields, seed stamping, consumer map with file:line, 14 fail-closed validation rules, migration impact. GW250114 SNR 78.6 guard rule present; no numeric value changes proposed.

Disposition: schema is a proposal only. Implementation phases are gated by Q-MIGRATION-PHASE, Q-GW-FAR-CAP, Q-GW-CONTESTED, Q-GW-SRCURL, Q-SNAPSHOT-SCOPE, Q-PROV-DOMAIN and related flags in the report — none decided by coordinator. No source or data changes in this wave.
