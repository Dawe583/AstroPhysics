# N05 — Glossary integrity (audit, read-only)

- Node: N05 per `papers/astrophysics-roadmap.tex:85-86` (Owner: learn data
  child; Goal: valid glossary links and bilingual completeness; Inputs:
  glossary.ts, routes, formulas, contested terms, UI copy; Dependency: N02;
  Acceptance: every required field valid, links resolve, LaTeX formulas
  render, no duplicate IDs; Verifier: Vitest, KaTeX render test, check-docs,
  scan for unsupported numeric claims; Stop: if copy policy Q-COPY must be
  decided).
- Worktree: `.worktrees/pwa-ipad`. HEAD moved during audit (`fe554ab` →
  `5da507a`, foreign sessions committing in parallel; untouched by this node).
  `webapp/src/lib/learn/glossary.ts` is unchanged since N11's `139dce9`
  (`git log --oneline 139dce9..HEAD -- webapp/src/lib/learn/glossary.ts` =
  empty), so N11 glossary findings and all line refs below are current.
- Task premise correction: there is no `lib/learn/glossary` directory; the
  surface is the single module `webapp/src/lib/learn/glossary.ts` (367 lines;
  `GlossaryTerm` interface :3-9, entries :12-362, `glossaryTerm()` helper
  :365-367).
- Skills loaded: `astrophysics-dark-matter` (stale on limits per N11 §0 —
  used only for X01-6/O6-22 structure), `astrophysics-black-holes-wormholes`
  (reuse-first modules, TOV/gap gotchas).
- Evidence base: N11 report (`agents/N11/report.md` §1 X01-6/O6-22, §3.1-3.4,
  §5 patch sketch) + machine audit of `glossary.ts` this session.
- Terminal state: **complete as audit; application blocked** (B-N05-1).
  `patch.diff` next to this report is a sketch, unapplied,
  `git apply --check` passes at HEAD `5da507a` (check only; nothing applied).

## 1. Machine counts (python parse of glossary.ts, `nice -n19`)

| Check | Result |
|---|---|
| Entries parsed | **117** (agrees with roadmap baseline :39 and N01/N44 count in task) |
| Duplicate `id` (exact / casefold) | 0 / 0 |
| Duplicate `termEN` / `termCS` (diacritic-folded) | 0 / 0 |
| Cross-entry `termEN` == other entry `termCS` | 0 |
| Empty/whitespace fields (of 5 fields × 117) | 0 in every field |
| `termEN == termCS` (identical both languages) | 9: `parsec, baryon, delta-v, pulsar, supernova, kilonova, magnetar, axion, titan` (proper names / loans; informational, not a defect) |
| `definitionEN == definitionCS` | 0 |
| Min definition length | EN 80 chars (`dark-energy`), CS 73 chars (`tov-limit`) — no stubs |
| Definition endings not in `.!?)` | 0 |
| Entry keys | exactly the 5 interface fields on 117/117 |
| `source` field | **0/117** |
| `contested` field | **0/117** |
| `formula` field | **0/117** |
| `related` / link field | **0/117** |
| `arXiv` / DOI string anywhere in entry | **0/117** |
| `$…$` LaTeX delimiters in definitions | **0/117** (EN and CS) |
| Unicode math symbols in definition | 17/117 EN, 17/117 CS, symmetric (same 17 ids both languages) |
| Digits in `definitionEN` | 26/117 |
| Numeric EN-vs-CS token mismatch candidates | 1 (`photon-sphere`; manual read: equivalent — EN digits "1.5 times", CS spelled "jedné a půl násobku"; **not deficient**) |
| CS definitions >50 chars with zero Czech diacritics | 0 |
| EN definitions containing Czech diacritics | 1 (`jwst-early-massive-galaxies`, "Labbé" proper name; **not deficient**) |

Unicode-math ids (17): `blackbody-radiation, hubble-tension, recombination,
magnetar, energy-condition, wimp, axion, pair-instability-mass-gap,
radius-valley, biosignature-false-positive, cosmic-ray-knee,
dynamical-dark-energy, lithium-problem, supermassive-black-hole-seed,
tests-of-general-relativity, jwst-early-massive-galaxies, direct-detection`.

## 2. CZ+EN completeness — pass (machine), one enforcement gap

- Every entry has non-empty `termEN`, `termCS`, `definitionEN`,
  `definitionCS` (117/117 each). No missing-translation list exists beyond
  empty-field criterion; no truncated definitions (§1).
- Enforcement caveat (code, not data): quiz generation gates only EN —
  `quizbank.ts:146` skips a term only if `termEN`/`definitionEN` is empty;
  an empty CS field would pass silently. Test `quizbank.test.ts:29-39`
  mirrors the EN-only gate. CS rendering is exercised only via the EN/CS
  toggle in `LearnPage.tsx:252-253`. No CS-completeness test was found.
  Roadmap verifier "Vitest" was not run (task forbids gates); the above is
  static reading + machine parse.

## 3. Formula presence where claimed

Structural fact: `GlossaryTerm` has **no formula field** and definitions
contain **zero `$…$` delimiters** (`MathText.tsx:10-33` splitMath is a no-op
on glossary text; unicode symbols render as plain text). Formulas live in
`quizbank.ts` (`FORMULA_SEEDS` 47 static count + `CONCEPT_SEEDS` 44), in a
separate id namespace with **no link** from glossary ids.

Keyword-claimed entries (machine: `equation|formula|theorem|law|relation`
in term/definition; manual correction applied):

| Entry | Claim | Formula in glossary | Formula elsewhere (unlinked) | Verdict |
|---|---|---|---|---|
| `vis-viva` (:108) | termEN "Vis-viva equation" | **absent** (verbal only) | none as displayed equation; `eq.orbvel` (quizbank:59) is circular-orbit only; `WorkbenchCalcs.tsx:235` mentions vis-viva in a Δv label without displaying it | **DEFICIENT under claimed criterion** |
| `delta-v` (:105) | defEN "strictly budgeted by the rocket equation" | **absent** | `kb.rocket` (quizbank:109) gives the *relativistic* rocket equation | **DEFICIENT in glossary** |
| `virial-theorem` (:120) | termEN "Virial theorem" | verbal only ("twice the kinetic plus the potential energy equals zero") | `kb.virial` equation `2K + U = 0` (quizbank:116) | partial |
| `dynamical-dark-energy` (:306) | defEN "equation of state evolves, w(a) instead of constant −1" | present both languages (`w(a)`, `w₀ > −1`, `wₐ < 0`) | — | OK (prose form) |

False positive excluded: `stochastic-gravitational-wave-background` matched
"cor**relation**s"; it claims no formula.

Secondary map — formula-bearing concepts whose formula exists only in
quizbank, unlinked to the glossary id (12): `schwarzschild-radius` →
`eq.schwarzschild` (quizbank:51); `hawking-radiation` → `eq.hawking` (:52);
`eddington-limit` → `eq.eddington` (:53); `chirp-mass` → `eq.chirp` (:54);
`stellar-parallax` → `eq.parallax` (:33); `hubble-constant` → `eq.hubble`
(:38); `transit` → `eq.transit` (:57, plus `kb.transit` :106);
`blackbody-radiation` → `eq.wien` (:61) + `eq.stefan` (:62), glossary def
itself carries `T⁴` both languages; `roche-limit` → `eq.roche` (:67);
`chandrasekhar-limit` → `eq.chandra` (:68); `isco` → `kb.isco-spin` (:120,
η equation); `tov-limit` → `kb.tov` (:108, summary range, no `equation`
field). In-glossary formula present: `energy-condition` (`ρ + p_r ≥ 0`,
both languages, :264-266).

## 4. Related links — absent surface, not a pass

- `related`/link field: 0/117 (§1). Rendered links: 0 — `LearnPage.tsx
  :250-254` renders plain `NeuCard` + `MathText`, no per-term route, no
  anchors. Per-term URLs: none (`grep glossaryId|termId|glossary/` in
  `webapp/src` = no hits; `CommandPalette.tsx:73` navigates only `/learn`).
- `glossaryTerm(id)` helper (:365): **0 callers** in `webapp/src`
  (grep `glossaryTerm(` hits only the definition).
- Quiz derivation (positive): `quizbank.ts:145-148` generates `def.<id>`
  cards for every EN-complete term → 117/117 statically (117 EN-complete ×
  0 duplicate ids; prefixes `def.`/`eq.`/`kb.` cannot collide).
- Unlinked cross-reference surface (machine): definitions mention other
  glossary terms in 52 entry→entry pairs across 39 entries (e.g.
  `hertzsprung-russell-diagram` → `white-dwarf, spectral-type,
  main-sequence`; `standard-siren` → `redshift, hubble-constant,
  distance-ladder`). All render as plain text.
- Verdict: 0 broken links, 0 working links. Roadmap acceptance "links
  resolve" is vacuous today. Q-N05-3.

## 5. Source/contested field absence inventory

- Structured fields: `source` 0/117, `contested` 0/117 (§1). Interface
  (:3-9) is exactly `{id, termEN, termCS, definitionEN, definitionCS}`.
- Tier-1 contested **prose** (machine: `contest|sporn` in either language;
  exact list, 3): `primordial-black-hole` (:288, "its status is contested" /
  "má sporný status"), `pair-instability-mass-gap` (:291, "edges contested"
  / "hrany sporné"), `cosmic-ray-knee` (:303, "is contested" / "je sporné").
  All three carry the status only as prose; no flag, no note, no source.
- Tier-2 unsettled-prose (machine regex, 6 real + 1 false positive):
  `hubble-constant` (:93), `hubble-tension` (:189), `radius-valley` (:294),
  `eternal-inflation-measure` (:309), `type-ia-progenitor` (:342),
  `core-collapse-supernova` (:345). False positive:
  `stochastic-gravitational-wave-background` (:234, "unresolved sources" =
  unresolved foreground, not unsettled science) — excluded.
- Manual-read prose-status additions the regex missed (11):
  `chronology-protection` (:66, labelled conjecture), `naked-singularity`
  (:276, conjecture), `singularity-resolution` (:321), `black-hole-
  information-paradox` (:318), `lithium-problem` (:312), `baryogenesis`
  (:315), `titan` (:300), `trappist-1-atmospheres` (:330),
  `earths-water-origin` (:333), `super-earth-formation` (:336),
  `enceladus-ocean` (:339). These are open/unknown framings, **not**
  contested-flag candidates per se; tier-1 (3) is the contested-prose set.
- Named-source tokens inside definitions (machine, 11 ids):
  `hubble-tension, equivalence-principle, wimp, axion,
  dynamical-dark-energy, singularity-resolution, tests-of-general-relativity,
  jwst-early-massive-galaxies, dormant-black-hole, hierarchical-merging,
  direct-detection`. Attribution is prose-only; structured source = 0/117.
- Numeric definitions with **no** attribution token (machine, 17/117 of the
  26 digit-bearing defs): `photon-sphere, parsec, light-year, cmb,
  chandrasekhar-limit, baryon-acoustic-oscillations, recombination,
  big-bang-nucleosynthesis, standard-siren, magnetar, energy-condition,
  pair-instability-mass-gap, radius-valley, cosmic-ray-knee,
  lithium-problem, supermassive-black-hole-seed, super-earth-formation`.
  Criterion = absence of attribution token in prose, **not** proof of
  error (several are definitional constants). Roadmap's "scan for
  unsupported numeric claims" cannot be closed per-entry until a source
  field exists (N02).

## 6. Dark-matter terms (8) — evidence gaps per N11

Set per N11 §2: `dark-matter, lambda-cdm, wimp, axion,
dark-matter-detection, primordial-black-hole, core-cusp-problem,
direct-detection` — all 8 present, 0 missing.

| Entry | Digits | Gap (N11 evidence) |
|---|---|---|
| `dark-matter` (:78) | no | none under X01-6 (indirect-only wording kept) |
| `lambda-cdm` (:90) | no | **Ωc h² = 0.120 ± 0.001 (Planck, arXiv:1807.06209) missing** — sole X01-6 number; targeted grep: no `Ωc`/`0,120`/`0.120` in glossary.ts, `cosmology.ts`, `recent-results.json`; Planck catalog row annotation carries Ωm = 0,315 ± 0,007 only (1807.06209, machine-checked) |
| `wimp` (:279) | yes (LZ 2.2×10⁻⁴⁸ cm², 90% CL, 40 GeV/c²) | halo condition absent (N11 §3.4; body-fetch = Q-N11-2) |
| `axion` (:282) | yes (DFSZ 3.27–3.34 μeV, 90% CL, SHM ρ = 0.45 GeV/cm³) | none — only fully conditioned DM limit in glossary |
| `dark-matter-detection` (:285) | no | indirect/collider channels beyond X01-6 (Q-N11-8) |
| `primordial-black-hole` (:288) | no | contested prose only; no source, no catalog row (machine: catalog `"primordial black"` hits = 0), no flag (Q-N11-4) |
| `core-cusp-problem` (:351) | no | **O6-22 scope missing**: below ~1 Mpc and ~10¹¹ M☉, unresolved as of Bullock & Boylan-Kolchin 2017 (arXiv:1707.04256; catalog row exists, no `contested` key) |
| `direct-detection` (:360) | yes (LZ curve, 90% CL) | halo condition absent (Q-N11-2) |

DM summary: 3/8 digit-bearing, 1/8 fully conditioned (`axion`), 2 missing
documented values (`lambda-cdm`, `core-cusp-problem`), 1 prose-only
contested (`primordial-black-hole`).

## 7. Black-hole terms (23) — evidence gaps

Set: skill-listed BH glossary terms ∪ {`black-hole-shadow`,
`dormant-black-hole`, `hierarchical-merging`, `naked-singularity`} = 23 ids;
all present, 0 missing. (`primordial-black-hole` counted in both §6/§7.)

Deficient under tested criteria (exact list):

- `pair-instability-mass-gap` (:291): "roughly 50–130 M☉, edges contested"
  prose with no catalog version or source. Catalog machine-check: rows
  arXiv:2509.04151 and arXiv:2510.18867 both `contested: true` — the two
  papers disagree on edges (BH skill gotcha), glossary presents one range.
- `tov-limit` (:135): number-free, no EOS caveat. Other surfaces now carry
  the range (quizbank:108 `kb.tov` "~2,0–2,3 M☉ (podle stavové rovnice)";
  `WorkbenchCalcs.tsx:73-74,80` range wording) — glossary lags both.
- `isco` (:18) + `photon-sphere` (:15): Schwarzschild-only condition
  unstated. Numbers present are correct for a*=0 (photon sphere 1.5× horizon
  radius; ISCO spin-dependence), but per BH skill the 3·r_s / 1.5·r_s
  shortcuts are a*=0 only; glossary defs carry no qualifier.
- `hawking-radiation` (:33): no formula/number in glossary (formula only in
  `eq.hawking`, quizbank:52).
- `primordial-black-hole`: see §6.

Numeric BH claims with prose attribution only (source field absent
globally, §5): `dormant-black-hole` (:354, Gaia BH3 32.70 ± 0.82 M☉ @
590 pc), `hierarchical-merging` (:357, GWTC-4.0 ~14%, spins ~70%),
`supermassive-black-hole-seed` (:324, ~10 M☉ / ~10⁴–10⁵ M☉ / ~10⁹ M☉),
`schwarzschild-radius` (:27, ~3 km per solar mass).

No gap found (under tested criteria): `energy-condition` (formula both
languages), `wormhole` / `traversable-wormhole` / `einstein-rosen-bridge`
(exotic-matter-required and pinches-off wording matches BH skill safe-copy
rules), `singularity-resolution` (no-framework-confirmed scoped),
`black-hole-information-paradox` (holographic-models scope stated),
`chronology-protection` (universal "always" occurs inside a labelled
conjecture — wording note only, Q-N05-6 territory).

## 8. Consolidated deficient entries (exact list, 26/117)

Union of §3–§7 criteria (a term listed once):

- Formula claimed but absent in glossary: `vis-viva`, `delta-v`
  (partial: `virial-theorem`).
- Documented value missing: `lambda-cdm` (Ωc), `core-cusp-problem` (scope).
- Tier-1 contested prose without flag/source: `primordial-black-hole`,
  `pair-instability-mass-gap`, `cosmic-ray-knee`.
- Digits-bearing definition, no attribution token (§5 list, 17):
  `photon-sphere, parsec, light-year, cmb, chandrasekhar-limit,
  baryon-acoustic-oscillations, recombination, big-bang-nucleosynthesis,
  standard-siren, magnetar, energy-condition, pair-instability-mass-gap,
  radius-valley, cosmic-ray-knee, lithium-problem,
  supermassive-black-hole-seed, super-earth-formation`.
- BH condition gaps: `isco`, `tov-limit`, `hawking-radiation`
  (`photon-sphere` already counted above).

Cleared after manual read (not deficient): `photon-sphere` numeric
mismatch (spelled-out CS), `jwst-early-massive-galaxies` diacritic
("Labbé"), `stochastic-gravitational-wave-background` tier-2/keyword false
positives, the 9 `termEN == termCS` proper-name pairs.

## 9. Patch sketch (`patch.diff`, unapplied)

Three hunks, one file (`webapp/src/lib/learn/glossary.ts`), definitions
untouched; only field additions where the repo already documents the value:

1. Interface (:3-9): add optional `source?: string;`.
2. `lambda-cdm` (:90-92): `source: "X01-6: Ωc h² = 0.120 ± 0.001 (Planck,
   arXiv:1807.06209)"` — value documented in N11 §1 (X01-6), skill file,
   and targeted grep confirms it is absent from glossary today.
3. `core-cusp-problem` (:351-353): `source: "O6-22: below ~1 Mpc and
   ~10¹¹ M☉, unresolved as of Bullock & Boylan-Kolchin 2017
   (arXiv:1707.04256)"` — documented in N11 §1/§3.2 (O6-22).

Deliberately not in the patch: definition-text changes (Ωc into the
`lambda-cdm` definition, scope into the `core-cusp-problem` definition —
these are N11 patch hunks 3-4 and Q-COPY/Q-N11-6), `contested` fields
(N04/N02 semantics), halo restoration (Q-N11-2 body-fetch), formula fields
(N02 schema), related links (Q-N05-3). **Conflict warning:** N11 hunks 3-4
rewrite the same definition lines this patch uses as context — apply one
set, then re-context the other; do not apply both blindly. Field naming
(`source` vs N02-style `src_url`) must be reconciled before apply
(Q-N05-1). `git apply --check` passes at HEAD `5da507a`; no compile/test
evidence (forbidden gates, B-N05-4).

## 10. Blockers

- **B-N05-1 (schema/dependency):** N02's report landed in this worktree
  during the audit (`agents/N02/report.md`, timestamped mid-audit), but its
  schema sketch covers `GwEvent` / `PaperCatalogEntry` / seed / DB
  (N02 :351-399) and declares glossary/timeline/quiz authored-text stamping
  out of scope (N02 :209). No `GlossaryTerm` provenance fields are defined
  anywhere. Field additions therefore remain a sketch until the coordinator
  extends or adopts an N02-style glossary schema. Independent audit work
  proceeded.
- **B-N05-2 (copy):** Putting Ωc/scope into definition text is Q-COPY
  territory (roadmap N05 stop rule; = Q-N11-6). Not decided here.
- **B-N05-3 (science):** Pair-gap edge versioning, TOV range wording, and
  a*=0 qualifiers belong to N09 (BH verifier); flagged, not decided.
- **B-N05-4 (process):** Task forbids gates/servers; Vitest, KaTeX render,
  build, check-docs not run. Glossary text contains zero `$…$` delimiters,
  so the KaTeX path is statically unreachable from glossary data — stated
  as static fact, not render evidence.

## 11. Open questions (Q-*, flagged — never decided here)

- **Q-N05-1:** Glossary provenance field names/types: adopt the sketch's
  minimal `source?: string`, or N02-style fields (cf. `src_url`,
  `contested?: boolean | null`, `contested_note` on other surfaces), and
  who stamps existing entries? Blocks applying `patch.diff`.
- **Q-N05-2:** Ωc display location: definition text (N11 hunk 3), `source`
  field only, or both? (Q-COPY / Q-N11-6.) Same question for the
  `core-cusp-problem` scope (N11 hunk 4).
- **Q-N05-3:** Related links: add a `related` id field + rendering
  (N02 schema, N19 UI), or accept plain cards and amend roadmap acceptance
  "links resolve" to "no links exist"? 52 unlinked cross-mentions measured.
- **Q-N05-4:** `pair-instability-mass-gap`: versioned/range wording given
  catalog rows 2509.04151 / 2510.18867 are `contested: true` and disagree
  on edges? (N09.)
- **Q-N05-5:** `tov-limit`: add the ~2.0–2.3 M☉ EOS-dependent range wording
  already used at quizbank:108 and WorkbenchCalcs:73-74, in one sync
  change? (N09; BH skill: never fix one file alone.)
- **Q-N05-6:** `isco` / `photon-sphere`: add Schwarzschild-only (a*=0)
  qualifier to glossary defs, and reword `chronology-protection` "always"
  inside its conjecture? (N09 / Q-COPY.)

Reserved user decisions untouched: Q-DEL, Q-VERCEL, Q-PUSH, Q-PENTAD.
Q-COPY implicated only via Q-N05-2/Q-N05-6; not decided here.

## 12. Verification performed by this node

- Read roadmap N05 (:85-86), N11 report+patch in full, `glossary.ts` in full
  (367 lines), consumers `LearnPage.tsx:226-259`, `MathText.tsx` (46 lines),
  `quizbank.ts` (buildDeck :137-165, seeds :32-135), `quizbank.test.ts`.
  (All line refs verified against working tree at audit end.)
- Machine parse (python, `nice -n19`): 117 entries; duplicate/empty/length/
  punctuation checks; field inventory; formula-keyword, unicode-math,
  digit-token EN/CS symmetry, diacritic, contested-prose tier-1/tier-2,
  named-token, cross-mention scans — all counts in §1-§8. Regex false
  positives manually cleared and listed in §8.
- Targeted greps: `Ωc|0,120|0.120` in glossary.ts/cosmology.ts/
  recent-results.json = no hits; `glossaryTerm(` callers = 0; per-term route
  patterns = no hits; `vis-viva` across src = WorkbenchCalcs:235 label +
  presets blurb only; TOV range wording at quizbank:108,
  WorkbenchCalcs:73-74,80.
- Catalog JSON parse (281 rows): `"primordial black"` hits = 0; Planck
  1807.06209 annotation Ωm snippet confirmed, no Ωc; Bullock 1707.04256 row
  present without `contested` key; 2509.04151 + 2510.18867 rows
  `contested: true`.
- `git log 139dce9..HEAD -- glossary.ts` empty (N11 findings current);
  `git apply --check patch.diff` OK at HEAD `5da507a` (check only).
- Not run (forbidden by task): Vitest, build, lint, check-docs, KaTeX
  render, servers. No source files edited; only this directory written.
