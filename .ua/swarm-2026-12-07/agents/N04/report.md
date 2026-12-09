# N04 — Contested flag review (adjudication, read-only)

- Node: N04 (science reviewer), contract `papers/astrophysics-roadmap.tex:82-83`:
  "Correctly mark disputed items … list of items to add/remove `contested`;
  safe wording; dispute summary … true contested items marked; no
  universal-superlative overstatement; evidence on both sides where available …
  stop on insufficient evidence rather than guessing."
- Worktree: `.worktrees/pwa-ipad`, branch `pwa-ipad`. HEAD at re-measurement:
  `fe554ab`. Catalog re-measured identical to the N03 baseline at `139dce9`
  (`webapp/src/data/paper-catalog.json` = 281 entries, 217712 bytes,
  sha256[:12] `1c15f293c743`; cf. N03 report §baseline, `.ua/.../N03/report.md:4`),
  so N03/N08/N11 inventories carry over unchanged. Pre-existing foreign dirty
  path `?? .ua/swarm-2026-12-07/agents/N30/` observed at start; untouched.
- Scope honored: read-only except this report + `patch.diff` sketch (unapplied;
  `git apply --check` passes). No commit/push/install/server/full gates. All
  measurement commands `nice -n19`. No external/web verification performed;
  every recommendation cites in-repo evidence only.
- Inputs read in full: roadmap N04, `.ua/swarm-2026-12-07/agents/N03/report.md`
  (§6 contested inventory), `N08/report.md` (gap 6, GW candidates), `N11/report.md`
  (PBH/Bullet flags), `papers/astrophysics-provenance.tex:30-66`, N01 accepted
  facts (`.ua/.../N01/report.md:20-21`).

## Criterion applied (not a policy decision — see Q-N04-CRIT)

- Provenance definition: "contested — A claim, result or interpretation with
  credible dispute or insufficient evidence. Required: safe statement,
  competing view, source on each side when available, what evidence would
  settle it and exact UI wording." (`papers/astrophysics-provenance.tex:38`);
  "contested items keep competing views and must not be flattened into settled
  claims" (`papers/astrophysics-provenance.tex:62`).
- Accepted facts (coordinator-given, not decided here): "Labbé JWST candidates
  NOT contested" and "`contested:true` only for truly contested pairs/claims"
  (`.ua/swarm-2026-12-07/agents/N01/report.md:20-21`).
- Operational rule used for verdicts, derived from the two bullets above:
  **KEEP/ADD** iff the entry's own annotation, or a named counterpart's
  annotation, identifies a specific competing pole/interpretation in-repo.
  Generic unresolvedness, conditional wording, review/anchor role, or a
  discriminating observation with no named counter-pole is **not** a flag
  (Labbé [239] is the accepted precedent: conditional annotation, key absent).
  Where the in-repo record proves uncertainty but names no competing pole, the
  verdict is **UNDECIDABLE-Q** (roadmap stop rule: insufficient evidence →
  flag, do not guess). Exact UI wording for any change is Q-COPY territory.

## Verdict summary

| Surface | Items | KEEP (flag as-is) | REMOVE | ADD | UNDECIDABLE-Q |
|---|---|---|---|---|---|
| A. Catalog `contested:true` (15) | 15 | 14 | 1 — [257] 2512.16991 | 0 | 0 |
| B. GW events (no field today) | 4 | 1 keep-absent — GW151012 | — | 1 — GW190521 | 2 — GW190425, GW230529 |
| C. Radius-valley neighbours | 2 | 1 keep-absent — [260] | — | 0 | 1 — [259] |
| D. PBH / Bullet / Labbé control | 3 | 1 keep-absent — Labbé [239] | — | 0 | 2 — PBH, Bullet |

Net effect if the coordinator accepts every recommendation: catalog
`contested:true` 15 → 14 (only [257] loses the flag); GW surface gains its
first contested mark (GW190521), which first needs the N02 field
(`webapp/src/lib/astro/gwCatalog.ts:1-28` has no `contested` today; GW seed
block `scripts/seed_content.py:312-349` has no contested column).

## Machine counts (this session, `nice -n19 python3`, pasted)

```
HEAD-catalog: entries=281 bytes=217712 sha256_12=1c15f293c743
contested_true=15 explicit_false=0 key_absent=266
DM-topic rows:
 dm_n=9 dm_contested_true=0
  (4, None, 'ABSENT')
  (5, None, 'ABSENT')
  (8, 'astro-ph/0608407', 'ABSENT')
  (39, '1605.04909', 'ABSENT')
  (57, '1601.00329', 'ABSENT')
  (199, '1501.06570', 'ABSENT')
  (234, '1903.03026', 'ABSENT')
  (235, '1510.07633', 'ABSENT')
  (236, '1707.04256', 'ABSENT')
PBH catalog hits (title+annotation contains 'primordial black' or 'pbh'): 0
Bullet: timeline_8sigma_count= 0 catalog_annotation_dokazuje_count= 1
gw n=17 contested_field_present=0 class_src={'derived-cut': 16, 'ambiguous': 1}
 GW190521 m1=98.4 [76.7,132.0] m2=57.2 mf=147.4 far=0.0013 pastro=0.99989 snr=14.3 class_src=derived-cut
 GW190425 m1=2.1 [1.7000000000000002,2.6] m2=1.3 mf=None far=0.034 pastro=0.78349 snr=12.4 class_src=derived-cut
 GW230529_181500 m1=3.66 [2.45,4.48] m2=1.42 mf=None far=0.00022 pastro=0.99 snr=11.8 class_src=derived-cut
 GW151012 m1=24.8 [18.5,39.3] m2=13.6 mf=37.1 far=None pastro=None snr=9.3 class_src=derived-cut
 GW190814 m1=23.3 [21.900000000000002,24.7] m2=2.6 mf=25.7 far=1e-05 pastro=1.0 snr=25.3 class_src=ambiguous
zero-marker flagged entries (no spor/contested/O6 in own annotation):
 [230] 2009.05472
 [257] 2512.16991
```

O6-code grouping (regex over annotations; a flag can exist without the code
string — [226], [230], [231], [257] carry no `O6-*` code in their own
annotation): O6-08 appears in 4 annotations (225, 227, 228, 274), 2 of them
flagged by that regex, 3 flagged in the full UHZ1 orbit (226, 227, 274);
O6-10 in 2 (229, 232), both flagged, 4 flagged in the full GW190521/gap orbit
(229–232); O6-12 in 2 (242, 258), both flagged; O6-19 in 3 (254–256), all
flagged, plus [257] flagged with no code; O6-23 in 2 (268, 269), both flagged.
This matches the O6 contested summary quoted in N11 ("lists O6-08/10/12/19/23
only", `.ua/.../N11/report.md:75-76`).

## A. The 15 catalog `contested:true` entries

All line refs are `webapp/src/data/paper-catalog.json` (annotation line;
`contested` line is annotation+2 unless noted). Quotes are exact substrings.

| # | arXiv | Verdict | In-repo evidence (file:line, quoted) |
|---|---|---|---|
| [226] | 2308.02654 | **KEEP** | :4399 "Původní detekce ~4σ; pozdější přehodnocení (Zou et al.) významnost snižuje — záznam je označen jako sporný (contested)." Counter-pole [227] in-repo. |
| [227] | 2603.24893 | **KEEP** | :4419 "signál slábne na ~2,0–2,9σ bez přesvědčivého AGN důkazu. Druhý pól sporu O6-08; obě práce číst vždy spolu." |
| [274] | 2305.15458 | **KEEP** | :5217 "spor o významnost řeší Zou et al. 2026 — záznam je součástí contested sporu O6-08." Names counterpart arXiv 2308.02654 in same annotation. |
| [229] | 2009.01075 | **KEEP** | :4453 "primár ~85 M☉ … Appka (gw-events.json) používá novější GWTC-2.1 hodnoty 98,4/57,2 M☉ — obě verze a Fishbachův straddle scénář (2009.05472) patří ke sporu O6-10 (contested)." |
| [230] | 2009.05472 | **KEEP** | :4471 "primár může mezeru překlátět statisticky (straddle), místo aby ji porušoval fyzikálně. Klíčová protiinterpretace k discovery tvrzení." Zero-marker in own annotation (machine count above) but explicitly named as a dispute pole by [229] at :4453 — counterpart evidence rescues the flag. |
| [231] | 2509.04151 | **KEEP** | :4491 "Sporná dvojice s Ray & Kalogera (2510.18867) — contested." Corroborated on a second surface: `webapp/src/data/recent-results.json:68-70` gives both sides' numbers and `"status": "Sporné — contested"`. |
| [232] | 2510.18867 | **KEEP** | :4509 "žádný ostrý pokles v 40–50 M☉, PISN cutoff ≥57 M☉ … Druhý pól sporu O6-10 — číst spolu s Tong et al." |
| [242] | 2210.05595 | **KEEP** | :4678 "migrace a rozpad rezonančních řetězů jako alternativní vysvětlení propadu kolem ~1,8 R⊕ vůči fotoevaporaci. Sporný pár O6-12 — contested." |
| [258] | 2404.01967 | **KEEP** | :4952 "Modely akrece valounů + fotoevaporace (0,1–1,5 M☉): valley škáluje R ∝ M★^0,14 … Modelový pól sporu O6-12." Pair partner for [242] under the shared O6-12 code (see §C for the unflagged neighbours). |
| [254] | 1310.3495 | **KEEP** | :4883 "Všechny single-degenerate BPS modely vyloučeny >99 %, double-degenerate konzistentní po přeškálování 3–9×. Sporný pól O6-19." |
| [255] | 2001.05967 | **KEEP** | :4901 "obecně nekonzistentní se single-degenerate BPS, podporuje double-degenerate. Sporný pól O6-19." |
| [256] | 2402.16635 | **KEEP** | :4918 "Pro 2 ze 3 kosmických SFH nejlépe sedí single-degenerate; pro třetí věrohodná směs 34 % SD + 66 % DD. … Sporný pól O6-19 (channel fraction závisí na SFH)." Opposite channel preference to [254]/[255] — the pair is real. |
| [257] | 2512.16991 | **REMOVE** (recommendation) | :4934 "více evolučních cest (SD, DD, He-donor) přispívá k populaci SN Ia, ale přímá pozorování progenitorů chybí; povaha systému zůstává nevyřešena." No "spor/contested/O6-19" marker (one of only 2 zero-marker flagged entries; unlike [230] no counterpart annotation names it), no competing pole — a synthesis white paper stating generic unresolvedness. That is exactly the Labbé-shaped case (conditional/unresolved ≠ contested, accepted fact). Removing the flag at :4936 leaves the [254]–[256] O6-19 pair intact. See `patch.diff` (unapplied) + Q-N04-CRIT. |
| [268] | 1605.03111 | **KEEP** | :5116 "druhá komponenta (Wolf–Rayet SN) predikuje He/CNO-dominantní, Fe-chudé složení nad second knee. Jeden pól sporu O6-23 (contested)." Corroboration: glossary `webapp/src/lib/learn/glossary.ts:304` "whether they mark Galactic component cutoffs or the Galactic→extragalactic handover is contested"; timeline `webapp/src/lib/learn/timeline.ts:348` "keep two readings alive". |
| [269] | 1706.05872 | **KEEP** | :5133 "galakticko-extragalaktické předání u ankle, kompozice z X_max. Druhý pól sporu O6-23 (contested)." |

Checked neighbours that stay unflagged (completeness, no change recommended):
[225] 1911.05791 annotation :4378 "Kotvící zdroj O6-08 ke sporům kolem UHZ1" — review
anchor, no pole claim; [228] 2510.01322 annotation :4436 "Čtvrtý zdroj sporu O6-08" —
simulation source compared to JWST candidates, no competing simulation and no
detection-significance claim in-repo; "zdroj sporu" (a source *for* the dispute
orbit) is not itself a pole. Both precedents match [257]-as-review-synthesis.

Rendering note (no decision): the badge exists and is text, not colour-only —
`webapp/src/components/research/CatalogPanel.tsx:74`
`{entry.contested && <NeuBadge tone="orange">sporné</NeuBadge>}`; type field
`webapp/src/lib/research/catalog.ts:14` `contested?: boolean`. Seed collapses
absent → `"false"` (`scripts/seed_content.py:302`), so any accepted flag change
needs seed regeneration by the coordinator (N03 V3 covers the
unknown≠false conflation; not re-decided here).

## B. GW events (surface: `webapp/src/data/gw-events.json:1`, single-line file; fields below machine-parsed this session)

No GW row carries a `contested` key (0/17, machine count above) and the
interface has no such field (`webapp/src/lib/astro/gwCatalog.ts:1-28`), so
"ADD" below means: add the field via N02, then set it — per the N08 sketch
(`.ua/.../N08/report.md:63-71`). N08 gap 6 lists exactly these four as
candidates "**not decided here**" (`.ua/.../N08/report.md:55`) and leaves the
ruling to N04 under `Q-GW-CONTESTED` (`N08/report.md:93`).

| Event | Verdict | In-repo evidence |
|---|---|---|
| GW190521 | **ADD** (GW surface only; catalog papers [229]/[230] already KEEP above) | Catalog :4453 (quoted in §A) names the dispute and the value split (~85 M☉ discovery vs 98,4/57,2 GWTC-2.1 — the gw row's own m1=98.4, m2=57.2). Timeline `webapp/src/lib/learn/timeline.ts:351`: "the heavier sits inside the predicted pair-instability gap; how it got there is still argued" (and uses the discovery masses ~85/66, differing from the gw row). Glossary `glossary.ts:292`: gap "edges contested". Against that, the gw row note presents gap membership as settled ("The primary sits in the pair-instability gap…") with `class_src="derived-cut"` — provenance.tex:62 forbids flattening a contested item into a settled claim. N08:55 concurs GW190521 is the in-repo-evidenced candidate. Safe-meaning proposal for Q-COPY: row must not present pair-instability-gap membership as settled; point to the catalog pair. |
| GW190425 | **UNDECIDABLE-Q** | Row: m1=2.1 (−0.4/+0.5), m2=1.3, `mf=None`, `far=0.034`, `pastro=0.78349`, `class_src="derived-cut"`, note asserts "The second binary neutron star…". N08 flags it only as candidate (`N08/report.md:37,55`: "pastro <0.99, classification contested-candidate"). Machine grep this session: `190425` occurs 0 times in paper-catalog, recent-results, glossary, timeline, quizbank — no competing BNS/NSBH reading is named anywhere in-repo, and `pastro` is detection probability, not a class probability. Needs primary GWTC-2.1 classification probabilities (N16) before any ADD. Q-GW-CONTESTED. |
| GW230529_181500 | **UNDECIDABLE-Q** | Row: m1=3.66, interval [2.45, 4.48] straddles the `NS_CUT = 3` render threshold (`webapp/src/lib/astro/gwCatalog.ts:44,51-55`: `m1 >= NS_CUT → NSBH`), `mf=None`, note: "The primary lands in the 3-5 solar-mass window that neither neutron stars nor black holes were expected to populate." `230529` 0 hits outside gw-events (grep this session). The repo's own model for an unsettled class is `class_src="ambiguous"` (GW190814 only, 1/17; note "Nobody has settled which", UI "(nejistá)" at `GwEventsPage.tsx:97`), **not** a contested flag (0/17 have any field). Whether this event needs `ambiguous`, `contested`, or both is an N02 schema choice — Q-GW-CONTESTED. Lean recorded, not decided: the proven defect today is the derived-cut rendering hiding the straddle, which the ambiguous route already fixes in-repo. |
| GW151012 | **KEEP ABSENT** (do-not-add; remove from candidate list) | Note is past-tense and resolved in-repo: "O1's third candidate, too quiet to claim on its own at the time; reanalysis moved it into the confident list." Masses are unambiguous BBH (m1=24.8, m2=13.6, both ≫ cut), `mf=37.1` present. `far/pastro=None` is a provenance gap shared with 6 other early GWTC-2.1 rows (`N08/report.md:46`), not a dispute. `151012` 0 hits outside gw-events; no competing view exists in-repo. A detection-history caveat would be wording (Q-COPY/N08), not a contested flag. |

## C. Radius-valley cluster (neighbours of the flagged pair)

Flagged pair [242]/[258] KEEP per §A (both annotations carry the O6-12 dispute
code). N03 referral: "[242], [258] contested vs [259] … and [260] … not flagged"
(`.ua/.../N03/report.md:139`). Cross-surface framing is generic-mechanism
unsettledness, not a named pair: glossary `glossary.ts:295` "whether stripping
of H envelopes or primordial composition carves it is unsettled"; quiz
`webapp/src/lib/learn/quizbank.ts:127` "Soutěží vysvětlení ztrátou H/He obálek
… versus primordiálně vodnaté minineptuny"; timeline `timeline.ts:350` "a
valley no single formation story yet explains".

| # | arXiv | Verdict | In-repo evidence |
|---|---|---|---|
| [259] | 2205.14020 | **UNDECIDABLE-Q** | :4970 "Core-powered mass-loss předpovídá sklon valley ≈ −0,11 (na hmotnosti nezávislý) … odlišitelné od fotoevaporace právě u M trpaslíků." A genuine third-mechanism prediction, directly comparable to [260]'s measured slope — symmetry argues ADD; but it carries no spor/O6 marker, names no counterpart paper, and under the pairs-only criterion used in §A the flag would rest on mechanism-generic competition (glossary/quiz above), which no other catalogue mechanism paper is flagged for. Coordinator must pick the criterion (Q-N04-CRIT → Q-N04-RV). |
| [260] | 2507.07181 | **KEEP ABSENT** | :4987 "valley u M-trpaslíků na 1,64±0,03 R⊕, R_p ∝ M★^(0,15±0,04) — plošší než extrapolace z Kepler FGK, ve prospěch pebble/water-world režimu před čistou fotoevaporací." Observational discriminator scoped to its TESS (<120 pc) sample; no dispute marker, no counter-measurement in-repo. Flagging the discriminating observation alone would flatten the evidence hierarchy. If Q-N04-RV adopts the mechanism criterion, revisit [259]+[260] jointly — never [260] alone. |

## D. PBH, Bullet Cluster, Labbé control

| Item | Verdict | In-repo evidence |
|---|---|---|
| PBH (primordial black holes as DM) | **UNDECIDABLE-Q** (lean: keep prose, add no flag anywhere) | Prose claim exists only in glossary: `webapp/src/lib/learn/glossary.ts:289` "as a dark-matter candidate its status is contested, because observations cap how much of the dark matter may take this form at each mass" (CS :290 "má sporný status"); quiz `webapp/src/lib/learn/quizbank.ts:125` states `f_{PBH} < 1` with no source. No catalog row exists to flag: PBH catalog hits = 0 (machine count, §counts), DM-topic rows 9/9 unflagged. No surface can carry the flag today: `GlossaryTerm` (`glossary.ts:3-9`) and `TimelineEntry` (`timeline.ts:4-14`) have no contested/source field (N11 blocker B-N11-1, `N11/report.md:254-259`). N11 verdict "B — missing source … a contested claim needs a fetched primary source. No catalog row exists to flag. Q-N11-4" (`N11/report.md:116`); PBH is also outside the X01 evidence-base candidate classes (`N11/report.md:46-47,287-291`). Route options stay with coordinator: fetch a primary f_PBH source + catalog row (N03/N16), or downgrade prose — Q-N11-4 / Q-COPY. |
| Bullet Cluster (1E0657-558) | **UNDECIDABLE-Q** (lean: do-not-add contested:true on current in-repo evidence) | Catalog [8] astro-ph/0608407: title :146 "A direct empirical proof of the existence of dark matter"; annotation :161 "Prostorový posun těžiště celkové hmoty od baryonového centra na 8σ nelze vysvětlit úpravou gravitačního zákona, což dokazuje, že většina hmoty v systému je neviditelná." — `contested` key absent (entry spans :144-162, no contested line; machine: DM rows 9/9 absent). The endorsement wording is the paper's own claim restated in repo voice (N11: `N11/report.md:114`), while the timeline surface is neutral: `timeline.ts:345` "weak lensing puts most of the mass away from the hot plasma and near the galaxies" (machine: timeline `8σ` count = 0; catalog `dokazuje` count = 1). No in-repo annotation presents a modified-gravity reading of 1E0657-558 (grep `gravitačního zákona` = 1 hit, :161 only; the 3 `modified gravity`-topic catalog rows [189] 0805.1726, [200] 1501.07274, [210] 0901.3775 are generic theory/review, none addresses this cluster) — so a pairs-only ADD has no pole to cite. N11 options (attribution / alternative note / contested) remain open as Q-N11-5 (`N11/report.md:292-295`); the in-repo precedent for neutral wording already exists at timeline:345 — aligning catalog attribution to it is a Q-COPY wording decision, not made here. |
| Labbé [239] 2207.12446 (control) | **KEEP ABSENT** (accepted fact verified, no change) | Annotation :4629 conditional wording ("Podmíněné tvrzení — kandidáti, dokud spektroskopie nerozhodne per objekt."), RUBIES follow-up cited; `contested` key absent over :4616-4630 (N01: `.ua/.../N01/report.md:192-194`; N03: `.ua/.../N03/report.md:137`). Compliant with accepted fact 4 — and the precedent that conditional/unresolved wording alone does not earn the flag (used for [257] in §A). |

## Minimal patch sketch (`patch.diff`, UNAPPLIED — recommendation only)

One hunk: remove `"contested": true` from [257] 2512.16991
(`webapp/src/data/paper-catalog.json:4936`). Verified with
`git apply --check` against HEAD `fe554ab`: passes (check only; nothing
applied). Coordinator must still, after accepting: regenerate seed twice
(determinism; `seed_content.py:302` collapses absent → `"false"`, so the DB
row follows automatically), then run narrow Vitest (catalog/research) +
wider gates per roadmap N50 — none run by this node.

Deliberately NOT in the patch: GW190521 GW-field addition (needs N02 schema
first; sketch already in `N08/report.md:63-71`, endorsed here for that one
event only); [259] addition (undecidable, Q-N04-RV); any PBH/Bullet change
(undecidable, Q-N11-4/Q-N11-5); any annotation rewording (Q-COPY).

## Q-* flags (no node decides these)

- **Q-N04-CRIT:** confirm the pairs-only criterion (accepted facts) vs the
  provenance.tex:38 "or insufficient evidence" disjunct, before applying the
  [257] removal. If the broader disjunct wins, [257] stays and the same logic
  must be re-audited repo-wide (Labbé [239] is explicitly exempt by accepted
  fact, so the two readings cannot both be applied uniformly without a
  coordinator ruling).
- **Q-N04-RV:** radius-valley [259] (and joint [260] revisit) under whichever
  criterion Q-N04-CRIT settles.
- **Q-GW-CONTESTED** (existing, `N08/report.md:93`): GW190425 + GW230529 need
  primary classification probabilities via N16; GW190521 add needs the N02
  `contested` field + Q-COPY safe wording. GW151012 closed as keep-absent.
- **Q-N11-4** (PBH source fetch vs prose downgrade) and **Q-N11-5** (Bullet:
  attribution vs alternative-reading note vs contested) — routed unchanged
  from N11, with this node's lean recorded above (no flag to add on current
  in-repo evidence for either).
- **Q-COPY:** implicated by every wording-level remedy above (GW190521 note,
  Bullet attribution, PBH prose); not decided here.
- Untouched standing Q items: Q-DEL, Q-VERCEL, Q-PUSH, Q-PENTAD — none
  implicated.

## Verification performed by this node

- `nice -n19 wt list` + `git status`/`rev-parse` (HEAD `fe554ab`, foreign
  `?? N30/` noted, untouched).
- `nice -n19 python3` audits (outputs pasted in §Machine counts): catalog
  281/15 counts + sha; DM-topic and PBH/Bullet greps; GW 17-row field/class
  audit with per-event values; zero-marker flagged-entry scan ([230], [257]);
  O6-code grouping; `190425`/`230529`/`151012` zero-hit greps outside
  gw-events; modified-gravity topic-row inventory ([189]/[200]/[210]).
- Full reads: roadmap N04 (:82-83), N03 (§6), N08 (gaps + Q list), N11
  (§§3.1/4/6/7 PBH+Bullet), provenance.tex:30-66, N01 accepted facts.
- `git apply --check` on `patch.diff`: passes (nothing applied).
- Not run (forbidden by task scope): build, Vitest, lint, servers, full
  gates, seed regeneration. UI badge rendering was inspected in source only
  (`CatalogPanel.tsx:74`), not executed.

## Terminal state

`complete` (adjudication). Acceptance evidence: §A–D tables with file:line
quotes for all 15 current flags + 4 GW candidates + radius neighbours [259]/[260]
+ PBH + Bullet + Labbé control; machine counts pasted; one apply-checked patch
sketch. Limitations: in-repo evidence only (no primary-source fetch — GW190425/
GW230529/PBH/Bullet-add questions explicitly left UNDECIDABLE-Q for N16/N02/
coordinator); exact UI wording left to Q-COPY.
