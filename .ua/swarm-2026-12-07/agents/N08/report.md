# N08 — Gravitational-wave provenance audit (read-only)

- Node: N08 (GW verifier), roadmap `papers/astrophysics-roadmap.tex:94-95`; contract in `papers/astrophysics-provenance.tex` (claim classes L30-42, field contract L44-53, validation L55-66).
- Worktree: `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `139dce9` at audit time.
- Scope honored: no source edited, no commit/push/install/server/full gates. Only this report written. HOLD obeyed: GW250114 SNR stays **78.6**; nothing proposed changes it.
- Method: machine audit of `webapp/src/data/gw-events.json` (17 events), `webapp/src/lib/astro/gwCatalog.ts`, `gwCatalog.test.ts`, `webapp/src/pages/GwEventsPage.tsx`, `webapp/src/data/recent-results.json`, `scripts/seed_content.py` GW block. Live GWOSC fetch attempted (see Blockers).

## Verdict

Provenance skeleton exists (`src_catalog`, `src_ref`, `mass_frame: "source"`, `ci_level: 90`, `class_src`) on all 17 events, and m1/m2/mc/dl carry asymmetric 90% intervals on all 17. But against `provenance.tex` the event rows are **not yet field-complete**: no URL, no retrieval date, no per-number claim class, no spin fields (any event), no `contested` field (any event), no z/SNR/mf uncertainties (any event). GW250114's SNR discrepancy **is disclosed transparently** in `recent-results.json` (verified below); its numeric resolution stays blocked on a primary GWOSC/GWTC-5.0 snapshot that could not be retrieved here.

## GW250114 HOLD — explanation exists and is accurate as a disclosure

`gw-events.json` GW250114_082203: `snr: 78.6`, `src_ref: "GWOSC GWTC-5.0 catalog table"`, note claims loudest signal + Hawking area-theorem test. The discrepancy explanation lives in `recent-results.json:57-64` (`gw250114-loudest`):

- `numbers` (L59): "síťové SNR 76,9 (GWTC-5.0 dle W7-X02) — gw-events.json uvádí 78,6; …" — both values stated; 78.6 machine-matches `gw-events.json`. Accurate.
- `uncertainty` (L60): "Rozpor SNR GWTC-5.0 vs gw-events.json (76,9 vs 78,6) — UNVERIFIED-WEB. arXiv:2605.27225 je v reportech W7-X02/W7-O6, v paper-catalog chybí. Hawkingův teorém plochy zmiňuje jen poznámka gw-events.json; reporty uvádějí jen přesnější GR testy bez nálezu odchylky." Status field says `Preprint (GWTC-5.0)`, source `arXiv:2605.27225`.
- Checked claims: (a) `grep -c "2605.27225" webapp/src/data/paper-catalog.json` → **0** — "v paper-catalog chybí" accurate. (b) Hawking area-theorem test for this event appears only in the gw note + this disclosure; other `paper-catalog.json` Hawking hits (lines 4039-4131) concern Hawking radiation/paradox, and GW250114 appears 0 times there — scoped claim accurate. (c) The "dle W7-X02" attribution for 76.9 **cannot be re-verified in this worktree** (`.ua/` swarm reports absent here; only hits for W7-X02/W7-O6 in repo data are these two lines). The entry itself labels this `UNVERIFIED-WEB`, so it does not overstate — accurate as disclosure, unresolved as physics. (d) Live primary check attempted 2026-12-09: `gwosc.org/eventapi/json/GWTC-5.0/confident/` → 404; GWTC-4.1 eventapi path → 404; `gwosc.org/eventapi/` portal returned JS-shell text with no event values. No SNR extracted, none invented.

Conclusion: keep 78.6 + keep the disclosure verbatim until a GWOSC/GWTC-5.0 primary snapshot lands (Q-GW-SNR250114).

## Evidence table (all 17 events, machine-audited)

Common to all 17: ids unique; `cat == src_catalog`; `mass_frame="source"`, `ci_level=90`; m1/m2/mc/dl intervals present (no missing lo/hi); `src_ref` present; **absent on all 17**: any `zlo/zhi`, `snrlo/snrhi`, `mflo/mfhi`, spin/chi component fields, `contested` field, `src_url`, retrieval date. `class_src="derived-cut"` on 16, `"ambiguous"` only on GW190814.

| Event | src_ref | far / pastro | mf | class_src | Event-specific gap |
|---|---|---|---|---|---|
| GW150914 | GWOSC GWTC-2.1 table | NULL / NULL | 61.5 | derived-cut | far+pastro unpublished-as-null |
| GW151012 | GWOSC GWTC-2.1 table | NULL / NULL | 37.1 | derived-cut | far+pastro null; note itself says promoted on reanalysis |
| GW151226 | GWOSC GWTC-2.1 table | NULL / NULL | 20.7 | derived-cut | far+pastro null |
| GW170104 | GWOSC GWTC-2.1 table | NULL / NULL | 47.5 | derived-cut | far+pastro null |
| GW170608 | GWOSC GWTC-2.1 table | NULL / NULL | 17.7 | derived-cut | far+pastro null |
| GW170814 | GWOSC GWTC-2.1 table | NULL / NULL | 53.2 | derived-cut | far+pastro null |
| GW170823 | GWOSC GWTC-2.1 table | NULL / NULL | 63.9 | derived-cut | far+pastro null |
| GW170817 | arXiv:1811.12907 | 1e-07 / 1.0 | NULL | derived-cut | mf null, but note explains (GWTC-1 mf=2.8 is not BH remnant) — good pattern |
| GW190412 | GWOSC GWTC-2.1 table | 1e-05 / 1.0 | 35.6 | derived-cut | far at repeated 1e-05 (see below) |
| GW190425 | GWOSC GWTC-2.1 table | 0.034 / 0.78349 | NULL | derived-cut | mf null unexplained in note; pastro <0.99, classification contested-candidate |
| GW190521 | GWOSC GWTC-2.1 table | 0.0013 / 0.99989 | 147.4 | derived-cut | contested-candidate (in-repo, see below); chirp deviation +2.43% |
| GW190814 | GWOSC GWTC-2.1 table | 1e-05 / 1.0 | 25.7 | **ambiguous** | class genuinely unsettled; flag exists and UI explains 3 M☉ cut — model case |
| GW200115_042309 | arXiv:2111.03606 | 1e-05 / 0.99 | 7.2 | derived-cut | far/pastro at repeated caps |
| GW230529_181500 | GWOSC GWTC-4.1 table | 0.00022 / 0.99 | NULL | derived-cut | mf null unexplained; 3–5 M☉ gap primary yet class rendered NSBH by cut |
| GW230814_230901 | GWOSC GWTC-4.1 table | 1e-05 / 0.99 | 59.0 | derived-cut | repeated caps |
| GW231123_135430 | GWOSC GWTC-4.1 table | 1e-05 / 0.99 | 222.0 | derived-cut | repeated caps; `recent-results` honestly flags mf interval unpublished + UNVERIFIED-WEB |
| GW250114_082203 | GWOSC GWTC-5.0 table | 1e-05 / 0.99 | 62.9 | derived-cut | SNR 78.6 vs 76.9 disclosed in recent-results (above); repeated caps |

Counts (machine output): `src_ref` = 11× GWTC-2.1 table, 3× GWTC-4.1 table, 1× GWTC-5.0 table, 1× arXiv:1811.12907, 1× arXiv:2111.03606. far=NULL and pastro=NULL on the same 7 early GWTC-2.1 events. mf=NULL on GW170817, GW190425, GW230529_181500.

## Gaps vs provenance.tex (ranked)

1. **No resolvable source on 15/17.** Generic "GWOSC GWTC-x catalog table" strings carry no URL, table/section, retrieval date, or pipeline (search vs parameter-estimation) distinction — N08 output contract requires the GWOSC/published-pipeline distinction. Only 2 events cite an arXiv ID. Provenance.tex L42: "A number needs source scope… extraction status and date."
2. **No per-number claim class in data.** `scripts/seed_content.py:343` stamps every GW row `quoted`; `z` (cosmology-derived from distance in catalogs — inference, needs source check) and catalog medians share one row-level stamp. UI badges `quoted`/`derived` exist only for mc/remnant in the detail panel (`GwEventsPage.tsx:110,115,125`).
3. **Uncertainty absent for z, SNR, mf on all 17** (no keys at all). mf medians render as exact ("Zbytek po srážce 62,9 M☉") though no interval exists in data; provenance.tex L49 requires uncertainty or explicit `unknown`, L94 forbids collapsing limits.
4. **Suspected censored caps flattened to points (inference, verify before touching):** `far = 1e-05` exactly on 6 events (190412, 190814, 200115, 230814, 231123, 250114) and `pastro = 0.99` exactly on 5 — pattern consistent with "<1e-5 yr⁻¹" / capped values losing their `≤` (roadmap: "FAR units correct", provenance L94 "upper limits retained"). UI prints `1,00e-5 yr⁻¹` as a plain value (L142, units yr⁻¹ correct).
5. **No spin anywhere.** Interface has no chi fields; UI makes no spin claim (safe), but N08 contract lists spin corrections — currently nothing to correct; decide scope (Q-GW-SPIN).
6. **No `contested` field anywhere.** In-repo evidence already marks GW190521 contested: `paper-catalog.json:4453` annotation cites discovery-paper values (~85 M☉ primary) vs GWTC-2.1 (98.4/57.2) and calls it "sporu O6-10 (contested)" — yet the gw row carries only `derived-cut` and a settled-sounding note. GW190814 shows the right pattern (`class_src:"ambiguous"` + UI caveat L129-134). Contested candidates for N04, **not decided here**: GW190521 (above), GW190425 (pastro 0.78, BNS/NSBH reading), GW230529 (gap primary forced into NSBH by the 3 M☉ cut in `classOf`), GW151012 (reanalysis promotion in its own note).
7. **Rendering drops provenance.** Table shows medians only (no ±, no CI level); detail panel omits `src_ref`/`src_catalog`/`ci_level`; footer credits "astro-studio gw-events.js" (L148) instead of the row's GWOSC source. `derived` class (`gwClass` from 3 M☉ cut, `gwCatalog.ts:51-55`) renders without a derived badge except for the ambiguous case.
8. **Chirp-deviation caveat missing.** Deviation vs catalog mc reaches +2.43% (GW190521), +1.58% (GW151012), +1.25% (GW170823), +1.16% (GW231123); footer defines the arithmetic (L148-149) but never says posterior medians need not compose (m1_med, m2_med → mc_med). Test pins +2.43% (`gwCatalog.test.ts:85-89`) without that caveat.

## Minimal patch sketch (coordinator applies; no numeric changes, GW250114 untouched)

JSON is single-line minified, so hand-diffing it is unreviewable — regenerate via the N02 schema/exporter path instead. Sketch = field additions only, values only where repo already documents them:

```diff
# webapp/src/lib/astro/gwCatalog.ts  (GwEvent, after class_src?)
+  src_url?: string;        // absent = unknown, never guessed; UI renders "zdroj bez URL"
+  contested?: boolean;     // set only per N04 list; GW190814 keeps class_src:"ambiguous"
+  far_kind?: "value" | "upper-limit" | "not-published";  // Q-GW-FAR-CAP decides 1e-05 rows
# webapp/src/data/gw-events.json (via exporter, NOT by hand)
  GW190521_…: + "contested": true        # per paper-catalog.json:4453 in-repo evidence
  GW250114_…: snr stays 78.6; no field changes in this patch
  mf/z/snr intervals: only from a verified GWOSC snapshot — absent keys stay absent (=unknown)
# webapp/src/pages/GwEventsPage.tsx
+ detail panel: render src_ref (+src_url link when present), "90% CI, source-frame",
+   m1/m2/dl intervals, contested badge; footer cites selected.src_ref not astro-studio
# scripts/seed_content.py:343
- sql_str("quoted")  →  sql_str(e.get("claim_class", "quoted"))  # stop flattening derived z/class
```

Negative rule: no `src_url`, retrieval date, spin, or interval value may be filled from memory — placeholders stay absent until N16/N02 snapshot verification.

## Blockers

- **GWOSC live verification blocked here:** eventapi JSON paths 404, portal is JS-shell; no per-event table values (incl. GW250114 76.9 vs 78.6, FAR caps, mf intervals) could be re-checked against primary source in this session. Needs a retrievable GWOSC snapshot (N16) — not invented around.
- **W7-X02/W7-O6 reports absent from this worktree** (`.ua/` not present); the 76.9 attribution rests on the entry's own UNVERIFIED-WEB label.
- **Dependency N02 (provenance schema) not landed in this worktree:** field names above are a sketch; schema child owns final names.
- **Dependency N04 (contested list) not in this worktree:** contested candidates listed, none decided.

## Q-* flags (no node decides these)

- `Q-GW-SNR250114`: resolve 76.9 (W7-X02-reported GWTC-5.0) vs **78.6 held** (gw-events.json) from primary GWOSC/GWTC-5.0 table; until then disclosure in recent-results stands.
- `Q-GW-FAR-CAP`: is `far=1e-05` an upper limit and `pastro=0.99` a cap? Source check before any `≤` rendering.
- `Q-GW-SPIN`: add spin fields with uncertainties, or explicitly scope spin out of the GW table?
- `Q-GW-CONTESTED`: N04 to rule on GW190521 (in-repo contested evidence), GW190425, GW230529, GW151012.
- `Q-GW-SRCURL`: URL + retrieval-date + snapshot-hash policy for the 15 generic GWOSC-table refs (with N02/N16).
- Untouched standing Q items (Q-COPY*, Q-DEL, Q-VERCEL, Q-PUSH, Q-PENTAD) — none decided or needed here.

## Verification evidence (this session)

- `nice -n19 python3` audit over gw-events.json: n=17, unique ids, cat==src_catalog all, key union has no z/sn r/mf interval keys and no spin/contested/src_url keys; src_ref/class_src/far/pastro/mf-null counts as tabulated above; chirp deviations >0.5% listed in gap 8.
- `grep -c 2605.27225 paper-catalog.json` → 0; `grep -c GW250114 paper-catalog.json` → 0.
- Reads: roadmap N08 (L94-95), provenance.tex (full), gwCatalog.ts/test, GwEventsPage.tsx, recent-results.json GW entries (L48-64), seed_content.py L312-349.
- Webfetch (gwosc.org only): 2× eventapi 404 + portal shell, no values obtained.
- Not run (forbidden here): Vitest/build/full gates — coordinator runs them after applying any patch.
