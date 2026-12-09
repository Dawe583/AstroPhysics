# N07 — Quiz provenance synchronization (audit, read-only)

- Node: N07 per `papers/astrophysics-roadmap.tex:91-92` (owner: quiz child;
  goal: cards follow verified source material; inputs `quizbank.ts`, glossary,
  timeline, science facts, contested list; deps N05, N06, N04).
- Worktree: `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `fe554ab` (measured
  at audit start; N11's `139dce9` baseline is superseded — all counts below
  re-measured at `fe554ab`).
- Inputs read: roadmap N07 (+ N04/N05/N06/N11/N19 lines), N11 report in full,
  N01 report (§Learn-content counts), N44 report (§2 quiz row),
  `webapp/src/lib/learn/quizbank.ts` (186 lines, full),
  `__tests__/quizbank.test.ts` (76 lines, full), `glossary.ts` (relevant
  entries + interface), `timeline.ts` (contested-topic entries),
  `webapp/src/pages/LearnPage.tsx` QuizTab/ConceptsTab/GlossaryTab,
  `scripts/seed_content.py` deck rebuild, `paper-catalog.json` contested rows,
  `recent-results.json` DM/GW rows, `supabase/seed.sql` quiz section.
- Terminal state: **complete as audit; application blocked** on Q-* (§8).
  No source files edited. `patch.diff` next to this report is a mechanical-only
  sketch against `fe554ab`, unapplied; `git apply --check` passes (check only,
  nothing applied, nothing executed).

## 0. Premise check — 208 = 117 + 47 + 44: TRUE, re-measured

Line-based script extraction over `quizbank.ts`/`glossary.ts` (regex over the
whole file miscounts across the `FormulaSeed[]` annotation — first attempt
returned 44≠47 and was discarded, evidence of method, not of the bank):

```
FORMULA 47 unique 47 dupes []
CONCEPT 44 unique 44 dupes []
cross overlap: ['casimir', 'chirp', 'drake', 'eddington', 'hawking', 'transit']
glossary 117 unique 117 dupes []
deck total if no EN-empty: 208
test CONCEPT_IDS 44 unique 44
in seeds not test: [] | in test not seeds: []
order same: True
```

- No duplicate ids within any seed set; the 6 cross-set pre-prefix overlaps
  are neutralized by the `eq.`/`kb.` prefixes in `buildDeck()` (`quizbank.ts:151,160`).
- All 117 glossary entries have non-empty `termEN`/`definitionEN`/
  `definitionCS`/`termCS` (script-parsed), so no `def.*` card is skipped by
  the EN-empty guard (`quizbank.ts:146`). Empty `back`/`summary` in eq/kb
  seeds: none (script).
- `supabase/seed.sql` (read-only parse): 208 unique `quiz_cards` rows —
  `Counter({'def': 117, 'eq': 47, 'kb': 44})`; sampled backs (`kb.pair-gap`,
  `kb.cr-knee`, `kb.wimp-nulls`, `kb.hubble-tension`, `eq.extinction`,
  `def.primordial-black-hole`) are verbatim-current vs `quizbank.ts`.
  Seed is fresh for the sampled ids, including the deficient cards in §3 —
  any wording fix requires seed regeneration (coordinator step, N50).
- UI shows live lengths, no hardcoded 208: `LearnPage.tsx:443`
  (`${QUIZ_CARDS.length} karet · ${GLOSSARY_TERMS.length} pojmů`); grep for
  `208` in `webapp/src` hits only an unrelated `2085.0` particle width.

## 1. ID uniqueness and guard asymmetry (structural finding S2)

Uniqueness today holds by construction + data, but the guards are asymmetric:

- `buildDeck()` silently drops later duplicates (`quizbank.ts:138-144`,
  first-wins `Set`). `scripts/seed_content.py:222-223` mirrors this exactly
  (`deck.setdefault`) — faithful mirror, including the silence.
- `seed_content.py:190-193` asserts glossary id uniqueness and non-empty
  EN/CS fields (loud). **No equivalent assert exists for formula/concept
  seed ids**; the printed counts (`seed_content.py:267-268`) use raw seed
  lengths, so a dropped duplicate shows only as deck-total ≠ printed sum.
- `quizbank.test.ts:5-15` enumerates all 44 concept ids (exact, order-equal
  to seeds — measured above) and `:41-48` asserts each `kb.*` exists.
  **Formula seeds are not enumerated**: `:53-59` derives `formulaCount`
  from the deck itself, so a dropped/duplicated `eq.*` seed passes the test.
  No test asserts non-empty front/back for any card kind.
- Patch sketch (`patch.diff`, mechanical only): pin `formulaByPrefix == 47`
  + non-empty-front/back test; seed-side unique-id asserts for both seed sets.

## 2. Reveal-after-answer logic — static audit (`LearnPage.tsx` QuizTab)

Core gating is correct as self-test UX:

- `revealed` starts false (`:59`); back text and equation render **only** in
  the revealed branch (`:178-197`); the unrevealed branch (`:171-177`) shows
  prompt + "Ukázat odpověď" button only. Grade buttons exist only after
  reveal (`:186-195`), and the 1–4 keyboard grader is registered only when
  `revealed` (`:107-117`, with INPUT/TEXTAREA/contentEditable guard `:111`).
- `revealed` resets on grade (`:99`), on topic change (`:77-80`), and on
  reset (`:128`); `again` requeues the card hidden (`:102`).
- The `sr-only` status span (`:169`) is empty before reveal — no DOM leak of
  `back` pre-reveal (post-reveal it duplicates the visible answer for AT;
  minor double-read, N19 territory).

Limits (by design vs defect — flagged, not decided, Q-N07-8):

- **Answer-open tabs bypass the gate by design.** `ConceptsTab` renders all
  `kb.*` backs+equations unconditionally (`:406-414`) and `GlossaryTab`
  renders all `def.*` EN/CS definitions (`:253`). The same cards are thus
  browseable before any quiz attempt. Reveal is UI gating, not secrecy.
- `grade()` itself (`:91-105`) does not check `revealed`; safety rests on
  the only two callers (buttons, keyboard) being gated. Today `gradeCard`
  has no other production caller (grep: only `LearnPage.tsx:94` + tests).
- Focus after grading drops to `<body>` (grade button unmounts; no focus
  landing on the next card). Adjacent to N19; recorded here only because it
  is reveal-flow mechanics.

## 3. Deficient cards — evidence per question id

Severity: **H** = sync break or one-sided contested framing measured across
surfaces; **M** = condition/source loss vs sibling surface; **L** = scope or
precision hygiene. "Deficient" means the card as written does not meet
roadmap N07 acceptance ("answers match verified claims; no invented
precision"); it does not assert the underlying science claim is false.

| Card id | Sev | Deficiency (evidence) |
|---|---|---|
| `kb.pair-gap` (`quizbank.ts:126`) | H | Range sync break: quiz "~50 a ~120 M☉" vs `def.pair-instability-mass-gap` "roughly 50–130 M☉, edges contested" (`glossary.ts:292`) vs catalog/recent-results Tong et al. lower edge "~44 M☉ (sekundární hmotnosti, 90 %)" (arXiv 2509.04151 annotation; `recent-results` `pair-instability-gap-edge`) vs rival pole 2510.18867 ("žádný ostrý pokles v 40–50 M☉, PISN cutoff ≥57 M☉"). Quiz states neither component mass (primary/secondary/total), no CL, and only the S-factor caveat — one pole's framing. GW190521 "~85 M☉" is the discovery-paper primary (catalog 2009.01075 annotation) while the same annotation notes `gw-events.json` uses GWTC-2.1 98,4/57,2 M☉; quiz and timeline (`timeline.ts:351`, "85 and 66") use discovery values with no version scoping. |
| `kb.cr-knee` (`quizbank.ts:130`) | H | One-pole contested framing: asserts single-Galactic-component insufficiency above ~2×10¹⁶ eV and He/CNO composition above second knee as fact, with no "sporné/contested" wording. That is exactly one pole of catalog contested pair O6-23 (1605.03111 annotation: "Jediná galaktická komponenta nevysvětluje spektrum nad ~2×10¹⁶ eV; druhá komponenta predikuje He/CNO-dominantní…"). The rival pole (1706.05872, Auger+TA world average, ankle handover) is absent from the card. `def.cosmic-ray-knee` frames it correctly ("is contested", `glossary.ts:304`) and timeline `auger-2007` keeps "two readings alive" (`timeline.ts:348`); both catalog rows carry `contested:true`. Quiz extras not in glossary def: "second knee ~10¹⁷ eV" (glossary gives knee+ankle only). |
| `kb.wimp-nulls` (`quizbank.ts:123`) | M | Condition loss vs siblings (N11 §3.4 carried): LZ clause has SI + 40 GeV/c² + 90% CL but no halo model; ADMX clause has DFSZ + 3,27–3,34 μeV + SHM ρ=0,45 but **no 90% CL**, which `def.axion` (`glossary.ts:283`) and the `admx-dfsz-33` recent-results row both carry. Within one card, CL is present for LZ and dropped for ADMX. Universal-exclusion wording correctly absent. |
| `kb.direct-detection-curve` (`quizbank.ts:134`) | M | Numbers sync (LZ 2,2×10⁻⁴⁸ @40 GeV/c² SI 90% CL; XENONnT 1,7×10⁻⁴⁷ @30 GeV/c²) and the "different masses not comparable" caveat is present — good. But the XENONnT clause drops the 90% CL and SI label that the `xenonnt-wimp-limit` recent-results row carries (N11 §3.4). Coverage note: PandaX rows (standard + low-mass) exist in recent-results but in no quiz card. |
| `kb.pbh-abundance` (`quizbank.ts:125`) + `def.primordial-black-hole` (`glossary.ts:288-290`) | M | Framing is correctly prose-contested (no settled-fact claim; back is conditional), but the claim has **no source anywhere in the app**: catalog PBH rows = 0 (measured at `fe554ab`), no recent-results PBH row, PBH absent from N11's X01-6/O6-22 evidence base. Inherited as Q-N11-4. Structurally unflaggable in UI (S1 below). |
| `kb.lcdm` (`quizbank.ts:100`) | M | "13,80 Gyr; ~42,5 %" with "Planckovými parametry" — no year, no Ω values, no uncertainty in the card. `def.lambda-cdm` carries no numbers, so no glossary cross-check exists; catalog Planck row annotation gives Ωm only (N11 §2). The test pins the unsourced-in-card number (`quizbank.test.ts:64` expects "42,5 %"). `LearnPage.tsx:466` cites "Planck 2018" globally in the footer, not per card. N11 §4.9 routed this here. |
| `def.jwst-early-massive-galaxies` (`glossary.ts:348-350`, back = EN verbatim `quizbank.ts:147`) | M | Stale conditional vs catalog: glossary says "if spectroscopy confirms them, the stellar-mass density…far exceeds…" (present-tense conditional) while catalog 2207.12446 annotation records RUBIES spectroscopic follow-up — 2 headline candidates confirmed at high z, masses 10⁹–10¹¹ M☉ depending on dusty-AGN fraction, one object an AGN at z=5,62. Glossary reads as pre-confirmation state. Correctly **not** contested-marked in either surface (accepted fact preserved). |
| `eq.extinction` (`quizbank.ts:75`) | M | Missing condition: back "A_V = 1,55 mag" from E(B−V)=0,5 implies R_V=3,1 (1,55/0,5, arithmetic) but R_V is never stated — not in the card, not in `def.interstellar-extinction` (`glossary.ts:249-251`, no R_V). Flux "~24 %" arithmetic checks (10^−0,62≈0,24). As a recall card the unstated constant is condition loss. |
| `kb.godel-kerr` (`quizbank.ts:110`) | L | Qualifier loss vs glossary: quiz "Hawkingova ochrana chronologie říká, že kvanta smyčky zničí" drops the conjecture label that `def.chronology-protection` carries ("Hawking's conjecture", `glossary.ts:67`). |
| `def.type-ia-supernova` (`glossary.ts:168-170`) | L | Unscoped uniformity: "remarkably uniform peak brightness" with no correction/scatter scope, while `eq.snia` (`quizbank.ts:36`) scopes it ("po Phillipsově korekci… rozptyl 0,15 mag"). Two quiz backs on the same object carry different precision scopes. (`def.type-ia-progenitor`, `glossary.ts:342-344`, correctly frames the progenitor as unresolved.) |
| `eq.snia` (`quizbank.ts:36`) | L | No source/year for M_B=−19,3 and 0,15 mag scatter in the back prose (catalog SN Ia contested rows concern rates/progenitor, which the card does not assert — scope of the claim itself is fine). |
| `eq.VIR` (`quizbank.ts:44`), `kb.drake` (`quizbank.ts:105`), `eq.ZETA`/`kb.zeta` (`quizbank.ts:45,93`), `kb.bekenstein-bound` (`quizbank.ts:103`) | L | Unsourced exact counts / unscoped exactness: "ověřeno 2940 identitami", "9,7 řádů" (uncertainty span), "4 nezávislé regularizace se shodnou", "AdS/CFT to činí přesným". None carries a source, derivation input, or scope in the card. Flagged as invented-precision risk per roadmap acceptance; **not** asserted false here (would need primary checks, out of node budget) — Q-N07-7. |
| `eq.ALC` (`quizbank.ts:50`) | L | `numeric:true` (kind `number`) but the back contains no numeric value ("energetický účet záporný") — kind mislabel vs sibling `eq.ZETA` which does carry −1/12. |
| Formula fronts, 22/47 (`quizbank.ts:152`) | L | `front = "Uveď vztah: ${title}."` blindly appends ".": 20 titles ending "?" yield "?.", 2 ending "." yield ".." (script-measured: ?-titles `orbvel, escvel, wien, ml-relation, doppler, rv, teq, roche, chandra, bh-density, hubble-time, critdens, pogson, angsize, rayleigh, extinction, scaleheight, synodic, lightmin, shapiro`; dot-titles `kepler3, stefan`). Mechanical fix in `patch.diff` (strip terminal `[?.]` before appending ".", mirrored in `seed_content.py:244`). |
| `def.dynamical-dark-energy` (`glossary.ts:306-308`) | L | Numbers sync verbatim with catalog DESI DR2 row 2503.14738 (3,1σ DESI+CMB; 2,8–4,2σ with SN by sample) but the catalog's condition "podmíněno uzavřenými systematikami" is dropped in glossary/quiz. |
| `def.tests-of-general-relativity` (`glossary.ts:327-329`) | L | Present-tense dated catalog: "GWTC-1 finds no inconsistency and bounds m_g ≤ 4,7×10⁻²³ eV/c²" with no as-of; the app now carries GWTC-4.1/5.0-era rows (`recent-results` `gw231123-heaviest`, `gw250114-loudest`). Stale-present framing; GW numbers themselves are N08-owned. |

En-route glossary sync defects found while cross-checking (quiz uses EN
backs, so the quiz is unaffected; owners N05):

- `def.cosmic-ray-knee` CS mistranslation: EN "Galactic→extragalactic
  handover" (`glossary.ts:304`) vs CS "přechod ke galaktickému původu"
  ("transition to galactic origin", `:305`) — CS reverses the direction.
- `def.pair-instability-mass-gap` CS truncation: CS drops the EN clause
  "so stars leave no remnant there" (`glossary.ts:292-293`).

## 4. Contested-topic sync matrix (catalog `contested:true` = 15 rows, measured)

| Catalog contested group | Glossary def card | Quiz kb card | Timeline | Verdict |
|---|---|---|---|---|
| Pair gap: 2009.01075 + 2009.05472, 2509.04151 + 2510.18867 | `pair-instability-mass-gap`: "edges contested" ✓, range 50–130 | `kb.pair-gap`: range ~50–120, one-pole caveat ✗ (§3) | `gw190521-2020`: "still argued" ✓, discovery masses | Quiz deficient vs all three siblings |
| Radius valley: 2210.05595 + 2404.01967 | `radius-valley`: "is unsettled" ✓ | `kb.radius-valley`: competing explanations named, "rozhodnou přesné hmotnosti" ✓ | `fulton-2017`: "no single formation story yet explains" ✓ | Synced; quiz list (photoevaporation/core-powered vs primordial water worlds) is a subset of catalog models (migration/pebble poles exist) but does not claim exhaustiveness |
| CR ankle: 1605.03111 + 1706.05872 | `cosmic-ray-knee`: contested ✓ (CS defect above) | `kb.cr-knee`: one pole as fact ✗ (§3) | `auger-2007`: two readings ✓ | Quiz deficient |
| SN Ia rates/progenitor: 1310.3495, 2001.05967, 2402.16635, 2512.16991 | `type-ia-progenitor`: unresolved ✓; `type-ia-supernova`: unscoped uniformity (L) | no kb card; `eq.snia` calibration scoped (L source) | — | Mostly synced |
| UHZ1: 2308.02654, 2603.24893, 2305.15458 | no UHZ1 term; `supermassive-black-hole-seed` generic "channel unknown" ✓ | no UHZ1 card | — | Synced by absence; no overclaim |

Hypothetical/open topics outside the catalog contested set — framing check:

- `kb.er-epr`: explicitly "Zůstává domněnkou, nikoli pozorovaným tunelem" ✓.
- Wormhole trio (`kb.morris-thorne-throat`, `kb.traversable-negative-energy`,
  `eq.ALC`): necessity claims are model-internal derivations (flare-out),
  `def.wormhole` states the exotic matter is something "nobody has" ✓.
- `kb.nanograv-origin`: numbers verbatim vs catalog 2306.16213 annotation
  (67 pulsars, Hellings–Downs, BF > 10¹⁴) and origin correctly unresolved,
  exotic models not excluded ✓ — matches the annotation's own caveat.
- `kb.frb-engine`: magnetar universality left open; FRB 20240114A budget
  tension matches catalog 2507.14707 ✓.
- `kb.tov`: EoS-scoped range ✓ vs qualitative `def.tov-limit`, no contradiction.
- Paired eq/kb numerics cross-checked consistent: `eq.casimir` 1,30 mPa @1µm
  ↔ `kb.casimir` ~1,3 atm @10nm (×100⁴ via d⁻⁴ — arithmetic verified);
  `eq.hawking`/`kb.hawking` 61 nK both; `kb.bpt`/`kb.isco-spin` 5,7 % / ~32 %
  @a*=0,998 consistent.
- DM cards contain no universal-exclusion phrasing anywhere (matches N11);
  deficiencies are dropped conditions only (§3).

Exemplary card (both surfaces): `kb.hubble-tension` ≡ `def.hubble-tension`
— identical numbers with year+source+method ("SH0ES 2022… Planck 2018…
prostou kvadraturou ≈4,9σ, práce uvádí ~5σ… vždy uváděj rok a zdroj",
`quizbank.ts:133`, `glossary.ts:190-191`). This is the scope-citation
pattern the deficient cards lack.

## 5. Structural findings

- **S1 — No provenance fields exist to cite scope with.** `QuizCard`
  (`quizbank.ts:9-17`) and `GlossaryTerm` (`glossary.ts:3-9`) have no
  `source`/`contested`/`asOf` field; the words `source`/`contested` do not
  occur in `quizbank.ts` at all (grep exit 1, measured). Contested status
  exists only as the catalog bool (15 rows) and in glossary/quiz prose.
  `LearnPage` renders no contested/source badge in QuizTab or ConceptsTab
  (grep: no `contested` in `LearnPage.tsx`). Even a correctly hedged card
  cannot display its status; a deficient one cannot be flagged in UI.
  Per-claim provenance depends on the N02 schema (same blocker as N11 B-N11-1).
- **S2 — Guard asymmetry** (§1): concept ids enumerated in tests, formula
  ids not; seed asserts glossary-only. Currently clean data, missing guards.
- **S3 — Reveal is presentation-only** (§2): Koncepty/Glosář tabs publish
  the same answers unconditionally; `grade()` has no reveal precondition.

## 6. Patch sketch

`patch.diff` (mechanical only, `git apply --check` passes at `fe554ab`,
unapplied, not executed): (1) formula-front punctuation strip in
`quizbank.ts:152` + python mirror `seed_content.py:244`; (2) test pin
`formulaByPrefix == 47` + non-empty front/back assert; (3) seed-side
unique-id asserts for formula/concept seeds. No science wording is changed
in the patch — every rewording in §3 is Q-gated (§8) because it decides
range/wording choices. Coordinator applies, then regenerates seed
(`scripts/seed_content.py`, per roadmap N50) and runs narrow checks:
quizbank Vitest file, seed regeneration determinism.

## 7. Blockers

- **B-N07-1 (dependency):** N02 provenance schema not landed in this
  worktree at audit start (no `agents/N02|N04|N05|N06/` dirs at first
  `ls`). Those directories appeared mid-audit from concurrent swarm
  writers (foreign, untouched, not consumed); all evidence above is from
  primary source files at `fe554ab`. S1 cannot be fixed until N02 lands;
  contested verdicts used the catalog bool + annotations as ground truth.
- **B-N07-2 (process):** task forbids full gates/servers/install; Vitest
  was not executed. Counts are script-measured; the patch carries only
  `git apply --check` evidence. Coordinator must run the narrow checks in §6.
- **B-N07-3 (evidence):** unsourced exact counts (§3, L-row) were not
  primary-verified by this node; flagged as unverified, neither endorsed
  nor refuted.

## 8. Open questions (Q-* — flagged, never decided here)

- **Q-N07-1:** `kb.pair-gap` + `def.pair-instability-mass-gap`: which range
  statement (quiz ~50–120 vs glossary 50–130 vs Tong ~44 secondary @90% vs
  rival ≥57 cutoff), with which component-mass/CL scoping and contested-pair
  wording? Includes GW190521 85 (discovery) vs 98,4 (GWTC-2.1 in
  `gw-events.json`) versioning — coordinate with N04/N08.
- **Q-N07-2:** `kb.cr-knee`: reword to two-pole contested form (per
  1605.03111 + 1706.05872), or attribute to one pole with a contested label?
  And source the "second knee ~10¹⁷ eV" value (absent from glossary def).
- **Q-N07-3:** DM condition completion in quiz (halo for LZ clause, 90% CL
  for ADMX/XENONnT clauses) — inherits Q-N11-2 (halo needs paper-body fetch);
  CL restorations are abstract-verified per N11 §3.3 but wording is coordinator's.
- **Q-N07-4:** PBH sourcing (inherits Q-N11-4): fetch a primary f_PBH source
  + catalog row, or downgrade glossary/quiz wording to candidate-class only?
- **Q-N07-5:** `kb.lcdm` citation form (year, Ω values, uncertainty) —
  Q-COPY-adjacent; also whether `quizbank.test.ts:64` should keep pinning
  "42,5 %" without a source-bearing card text.
- **Q-N07-6:** `def.jwst-early-massive-galaxies` refresh to the RUBIES state
  already recorded in the catalog annotation (wording via N05/coordinator).
- **Q-N07-7:** Unsourced exact counts (`eq.VIR` 2940, `kb.drake` 9,7 řádů,
  `eq.ZETA` 4 regularizace, `kb.bekenstein-bound` exactness): source each
  from a primary fetch or remove the precision.
- **Q-N07-8:** Reveal bypass by design: should Koncepty/Glosář tabs keep
  publishing quiz answers unconditionally (reference browsing), or is
  reveal-before-grade meant to be a real gate? Product choice (with N19).
- **Q-N07-9:** Add `source`/`contested`/`asOf` fields to `QuizCard` /
  `GlossaryTerm` (N02 schema dependency) so contested status can render
  in QuizTab/ConceptsTab instead of living only in prose?
- **Q-N07-10:** Glossary CS defects en route (N05-owned): `cosmic-ray-knee`
  CS direction reversal, `pair-instability-mass-gap` CS clause truncation —
  fix in N05 pass; quiz EN backs unaffected.

Reserved user decisions untouched: Q-DEL, Q-VERCEL, Q-PUSH, Q-PENTAD.
Q-COPY implicated only via Q-N07-5 wording form; not decided here.

## 9. Verification performed by this node

- Read roadmap N07 + N04/N05/N06/N11/N19 context, N11 report (full), N01/N44
  count sections; `quizbank.ts` and `quizbank.test.ts` in full; glossary
  interface + all contested/DM entries; LearnPage quiz/concepts/glossary tabs.
- Script-measured (read-only python, `nice -n19`): seed-set counts/uniqueness,
  cross-set overlap, glossary EN/CS non-emptiness, test CONCEPT_IDS vs seeds
  (exact order match), empty eq/kb backs (none), formula-title punctuation
  classes (20 "?" + 2 "."), catalog 281 rows / 15 contested / PBH 0 / DM-topic
  9, recent-results 12 rows, seed.sql 208 unique quiz rows (117/47/44) with
  sampled backs verbatim-current. One faulty regex attempt (44≠47) discarded
  and re-measured line-based — reported in §0.
- Arithmetic spot-checks without external fetches: `eq.extinction` flux
  (10^−0,62≈0,24 ✓) and implied R_V=3,1 unstated; `eq.casimir`↔`kb.casimir`
  d⁻⁴ scaling (1,3 mPa→~1,3 atm over 1µm→10nm ✓).
- `git apply --check` on `patch.diff`: passes at `fe554ab` (offset notes
  only). Nothing applied.
- Not run (forbidden by task): Vitest, build, lint, servers, seed regeneration,
  full gates. No claim of a green test suite is made.
