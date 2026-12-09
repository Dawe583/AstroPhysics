# V-CONTENT-1 — Glossary content batch spec (26 deficient entries → top 10)

- Node: content subagent, spawned by the coordinator session. Worktree
  `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD measured this session
  `0ad98c4` (`fix(catalog): drop false claim that app has no direct-detection
  limit`), clean working tree at start (`git status --porcelain` empty).
- Inputs: `N05/report.md` (glossary integrity audit, 26 deficient entries in
  §8), `N07/report.md` (quiz provenance audit), plus `N04` (contested
  adjudication), `N11` (DM evidence), `N16` (source-verification contract)
  where they constrain a decision.
- Terminal state: **complete as spec**. No source file edited. Only this
  report and `patch.diff` were written, both in this directory. `patch.diff`
  is unapplied; `git apply --check` passes at `0ad98c4` (check only).
- Constraints honoured: read-only outside this directory; every proposed
  content addition cites one of the four allowed in-repo data sources
  (glossary, catalog annotations, quizbank, `papers/` tex); `contested:true`
  proposed only where a catalog contested pair exists; no invented numbers;
  Q-COPY and all Q-* decisions flagged, never decided.

## 1. Evidence rules applied

1. **Allowed content sources (whitelist, per task):**
   `webapp/src/lib/learn/glossary.ts`,
   `paper-catalog.json` annotations,
   `webapp/src/lib/learn/quizbank.ts`,
   `papers/*.tex`.
   Code modules (e.g. `webapp/src/lib/astro/rockets.ts`) are cited only as
   *supporting context*, never as the source of a proposed string.
2. **A formula may be added to a glossary definition only if it already
   exists in a quizbank `eq.*` or `kb.*` card.** Checked entry by entry.
3. **`contested:true` only for truly contested items** (accepted fact):
   pair/claim named on both sides in the catalog (`contested` bool or a
   counterpart annotation). N04's pairs-only rule carried over.
4. Any number or scope not present in the whitelist is **BLOCKED-N16**,
   even when it is a textbook value.

Machine-checked counts this session (`nice -n19 python3`, read-only):
glossary entries **117**; paper-catalog rows **281** with
`contested:true` **14** at this HEAD (N04 measured 15 at `fe554ab`; its
recommended contested-flag removal on `2512.16991` is now applied, commit
`92b7779`); PBH catalog hits
**0**; cosmology `Ωc`/`0.120` hits in the whitelist **0** (the only regex
hit is a numeric coincidence inside `trappist1-b-fold.json`).

## 2. The 26 entries and ranking key

The 26 = union of N05 §3–§7 lists (N05 §8): `vis-viva, delta-v,
virial-theorem, lambda-cdm, core-cusp-problem, primordial-black-hole,
pair-instability-mass-gap, cosmic-ray-knee, photon-sphere, parsec,
light-year, cmb, chandrasekhar-limit, baryon-acoustic-oscillations,
recombination, big-bang-nucleosynthesis, standard-siren, magnetar,
energy-condition, radius-valley, lithium-problem, supermassive-black-hole-seed,
super-earth-formation, isco, tov-limit, hawking-radiation`.

Ranking key, in order:

1. **Executable from the whitelist** (a concrete field value fully backed by
   an allowed source) before non-executable.
2. **BH/wormhole before dark matter before adjacent domains** (standing
   priority, applied within each executability tier).
3. **Severity**: meaning reversal / contested-framing loss / missing
   condition before precision enrichment.

Consequence: **all three DM entries of the 26 are blocked or partial**
(`lambda-cdm`, `core-cusp-problem`, `primordial-black-hole`) because the
flagged evidence (Ωc, halo scope, a PBH primary source) exists in no
whitelisted source. They stay ahead of non-BH/DM blocked items in the queue
but cannot enter the executable top 10. That is an evidence result, not a
preference against DM.

## 3. Top 10 (executable, ranked) and exact proposed fields

All 10 are pure text swaps inside `definitionEN`/`definitionCS` of
`glossary.ts`; no new fields, no range/wording decisions. They are the 9
hunks in `patch.diff`. "Source" is the proposed provenance string for the
eventual `source` field (schema blocked, Q-N05-1).

### 1. `pair-instability-mass-gap` (BH) — CS translation completion

- Defect: N05 §7 / N07 §3: CS drops the EN clause "so stars leave no
  remnant there" (glossary.ts:292 vs :293).
- `definitionEN`: unchanged.
- `definitionCS`:
  - old: `Předpovězená mezera (zhruba 50–130 M☉, hrany sporné), kde pár-vá nestabilita zhrouceného jádra zabrání vzniku černé díry.`
  - new: `Předpovězená mezera (zhruba 50–130 M☉, hrany sporné), kde pár-vá nestabilita zhrouceného jádra zabrání vzniku černé díry, takže tam hvězdy nezanechají žádný pozůstatek.`
- Formula: none.
- Source: `glossary.ts:292` (EN half of the same entry).
- Contested: **propose `contested: true`** (paper-catalog rows arXiv:2509.04151 and arXiv:2510.18867 both `contested:true`, N04 KEEP). Schema blocked.
- Q-COPY: **no** (translation fidelity; no new wording policy).
- Not in patch: the range itself (glossary 50–130 vs `kb.pair-gap` ~50–120
  vs Tong ~44 secondary @90 % vs Ray ≥57) is a contested-content decision
  → Q-N07-1 / Q-N05-4, untouched.

### 2. `isco` (BH) — spin condition gap

- Defect: N05 §7: 6 GM/c² / 3·r_s is the a* = 0 value; the spin dependence is
  stated only qualitatively.
- `definitionEN`:
  - old: `The tightest orbit on which matter can circle a black hole forever; inside it everything spirals in. Where it sits betrays the hole's spin.`
  - new: `The tightest orbit on which matter can circle a black hole forever; inside it everything spirals in. Where it sits betrays the hole's spin: 6 GM/c² for a non-spinning hole, shrinking toward GM/c² at maximal prograde spin.`
- `definitionCS`:
  - old: `Nejtušší stabilní kruhová dráha, po níž hmota může obíhat černou díru donekonečna; uvnitř už vše padá do spirály. Její poloha prozradí rotaci díry.`
  - new: `Nejtušší stabilní kruhová dráha, po níž hmota může obíhat černou díru donekonečna; uvnitř už vše padá do spirály. Její poloha prozradí rotaci díry: 6 GM/c² u nerotující díry, k GM/c² se stahuje při maximálním prográdním otáčení.`
- Formula: none added as a formula field; the values are prose numbers.
- Source: `quizbank.ts:120` (`kb.isco-spin`: "Nerotující díra: ISCO = 6 GM/c² … prograde rotace a* → 1 stahuje ISCO k GM/c² … η ≈ 5,7 % … ~32 % při a* = 0,998").
- Q-COPY: **yes** (new definition wording, even though every number is sourced).

### 3. `tov-limit` (BH/NS) — EOS condition gap

- Defect: N05 §7: number-free; other surfaces already carry the range
  (`quizbank.ts:108`, `WorkbenchCalcs.tsx:73-74`).
- `definitionEN`:
  - old: `The heaviest a neutron star can be before giving up and collapsing into a black hole.`
  - new: `The heaviest a neutron star can be before giving up and collapsing into a black hole, about 2.0–2.3 M☉ depending on the equation of state of its core.`
- `definitionCS`:
  - old: `Nejtěžší možná neutronová hvězda, než se vzdá a zhroutí se do černé díry.`
  - new: `Nejtěžší možná neutronová hvězda, zhruba 2,0–2,3 M☉ podle stavové rovnice jádra, než se vzdá a zhroutí se do černé díry.`
- Source: `quizbank.ts:108` (`kb.tov`: "Nad ~2,0–2,3 M☉ (podle stavové rovnice jádra) degenerace neutronů neudrží hvězdu").
- Q-COPY: **yes**.

### 4. `hawking-radiation` (BH) — temperature scale absent

- Defect: N05 §7: no formula or number in the glossary; the eq/kb cards carry both.
- `definitionEN`:
  - old: `Black holes leak a faint quantum warmth and slowly evaporate; smaller means hotter.`
  - new: `Black holes leak a faint quantum warmth and slowly evaporate; smaller means hotter: a solar-mass hole glows at just 61 nK, colder than the CMB.`
- `definitionCS`:
  - old: `Černé díry prosakují slabé kvantové teplo a pomalu se vypařují; menší znamená teplejší.`
  - new: `Černé díry prosakují slabé kvantové teplo a pomalu se vypařují; menší znamená teplejší: díra o hmotnosti Slunce září jen 61 nK, chladněji než reliktní záření.`
- Formula: the exact `T_H = ħc³/(8πGMk_B)` exists at `quizbank.ts:52` (`eq.hawking`) and `:95` (`kb.hawking`); this spec adds only the sourced number to prose (no LaTeX: glossary has zero `$…$` delimiters, N05 §1).
- Source: `quizbank.ts:52` (`eq.hawking` back: "Sluneční díra má 61 nK — chladnější než CMB").
- Q-COPY: **yes**.

### 5. `cosmic-ray-knee` (astro, contested) — CS direction reversal

- Defect: N05 §7 / N07 §3: EN "Galactic→extragalactic handover" is
  mistranslated as "přechod ke galaktickému původu" (to Galactic).
- `definitionEN`: unchanged.
- `definitionCS`:
  - old fragment: `nebo přechod ke galaktickému původu, je sporné`
  - new fragment: `nebo přechod od galaktického k extragalaktickému původu, je sporné`
- Source: `glossary.ts:304` (EN half: "the Galactic→extragalactic handover").
- Contested: **propose `contested: true`** (arXiv:1605.03111 + arXiv:1706.05872 both `contested:true`; N04 KEEP). Schema blocked.
- Q-COPY: **no** (fidelity fix; the CS currently says the opposite of the EN).
- Not in patch: `kb.cr-knee` one-pole framing and the "second knee ~10¹⁷ eV"
  value → Q-N07-2.

### 6. `radius-valley` (exoplanet, contested) — third mechanism missing

- Defect: N05 §5/§8 digit-bearing definition without attribution; N07 §4:
  the catalog's radius-valley pair includes a **migration** pole that the
  glossary's binary framing omits.
- `definitionEN`:
  - old fragment: `whether stripping of H envelopes or primordial composition carves it is unsettled`
  - new fragment: `whether H-envelope stripping, primordial composition or migration carves it is unsettled`
- `definitionCS`:
  - old fragment: `zda ho vyhrabává únik atmosfér, nebo výchozí složení, není rozhodnuto`
  - new fragment: `zda ho vyhrabává únik atmosfér, výchozí složení, nebo migrace, není rozhodnuto`
- Source: `paper-catalog.json` arXiv:2210.05595 annotation ("migrace a rozpad rezonančních řetězů jako alternativní vysvětlení propadu kolem ~1,8 R⊕ vůči fotoevaporaci"); pair partner arXiv:2404.01967.
- Contested: already framed as unsettled; a `contested` field would need the same N02 schema (both pair rows are `contested:true`).
- Q-COPY: **yes**.

### 7. `chandrasekhar-limit` (stellar) — value without its μe scope

- Defect: N05 §5: digit-bearing definition, no attribution; the quizbank
  card gives the exact coefficient and the μe = 2 value.
- `definitionEN`:
  - old: `The maximum mass, about 1.4 solar masses, that electron degeneracy pressure can support; beyond it a white dwarf collapses or detonates.`
  - new: `The maximum mass that electron degeneracy pressure can support, about 1.4 solar masses (1.46 M☉ for a carbon–oxygen core, μe = 2); beyond it a white dwarf collapses or detonates.`
- `definitionCS`:
  - old: `Nejvyšší hmotnost, zhruba 1,4 hmotnosti Slunce, kterou udrží degenerační tlak elektronů; za ní se bílý trpaslík zhroutí nebo vybuchne.`
  - new: `Nejvyšší hmotnost, kterou udrží degenerační tlak elektronů, zhruba 1,4 hmotnosti Slunce (1,46 M☉ pro uhlíkovo-kyslíkové jádro, μe = 2); za ní se bílý trpaslík zhroutí nebo vybuchne.`
- Formula: `M_Ch ≈ 5.836/μe² M☉` exists at `quizbank.ts:68` (`eq.chandra`); kept in prose form, no LaTeX added.
- Source: `quizbank.ts:68` (`eq.chandra` back: "Zhruba 1,46 M☉ pro μ_e = 2 (uhlík–kyslík)").
- Q-COPY: **yes** (choosing to display 1.46 next to 1.4 is a wording/precision choice).

### 8. `standard-siren` (GW/cosmology) — example without its value

- Defect: N05 §5: digit-bearing (event designation) definition, no attribution;
  the catalog row for the exact example carries the measurement.
- `definitionEN`:
  - old fragment: `combined with a redshift it yields the Hubble constant, as GW170817 demonstrated.`
  - new fragment: `combined with a redshift it yields the Hubble constant, as GW170817 demonstrated (H0 = 70.0 +12.0/−8.0 km/s/Mpc).`
- `definitionCS`:
  - old fragment: `po spojení s rudým posuvem dává Hubbleovu konstantu, což ukázala GW170817.`
  - new fragment: `po spojení s rudým posuvem dává Hubbleovu konstantu, což ukázala GW170817 (H₀ = 70,0 +12,0/−8,0 km/s/Mpc).`
- Source: `paper-catalog.json` arXiv:1710.05835 annotation ("H_0 = 70,0^{+12,0}_{-8,0} km s^-1 Mpc^-1 (maximum posterioru a 68% kreditní interval)").
- Q-COPY: **yes**.

### 9. `virial-theorem` (general astrophysics) — formula only verbal

- Defect: N05 §3: keyword-claimed "theorem"; the symbolic relation exists in the quizbank.
- `definitionEN`:
  - old: `In a settled self-gravitating system, twice the kinetic plus the potential energy equals zero, shed energy and it heats up.`
  - new: `In a settled self-gravitating system, twice the kinetic plus the potential energy equals zero (2K + U = 0), shed energy and it heats up.`
- `definitionCS`:
  - old: `V usazené soustavě vázané vlastní gravitací platí dvojnásobná kinetická energie plus potenciální rovna nule, ztratíte-li energii, zahřeje se.`
  - new: `V usazené soustavě vázané vlastní gravitací platí 2K + U = 0 (dvojnásobná kinetická energie plus potenciální rovna nule), ztratíte-li energii, zahřeje se.`
- Source: `quizbank.ts:116` (`kb.virial` equation `2K + U = 0 ⇒ E = -K = U/2`).
- Q-COPY: **yes** (minor; symbolic restatement only).

### 10. `delta-v` (engineering) — rocket equation claimed, not shown

- Defect: N05 §3: "strictly budgeted by the rocket equation" with no equation.
- `definitionEN`:
  - old: `Change in velocity, the currency rockets spend, strictly budgeted by the rocket equation.`
  - new: `Change in velocity, the currency rockets spend, strictly budgeted by the rocket equation (relativistically a mass ratio exp((c/v_e)·artanh β)).`
- `definitionCS`:
  - old: `Změna rychlosti, měna, kterou rakety utrácejí, přísně rozpočtená raketovou rovnicí.`
  - new: `Změna rychlosti, měna, kterou rakety utrácejí, přísně rozpočtená raketovou rovnicí (relativisticky hmotnostní poměr exp((c/v_e)·artanh β)).`
- Formula: present in `quizbank.ts:109` (`kb.rocket` summary: "Poměr hmot roste jako exp((c/v_e) artanh β)"). The classical Δv = v_e ln(m0/mf) is **not** in the quizbank, so it is not added.
- Q-COPY: **yes**.

## 4. Queue 11–26 (not executable in this batch)

Statuses: BLOCKED-N16 = needs primary/external verification; SRC = source
string only (no text change); NO-ACTION = false positive.

| # | id | Domain | Why not fixed | In-repo evidence that exists |
|---|---|---|---|---|
| 11 | `photon-sphere` | BH | BLOCKED-N16: Kerr photon-sphere values absent from whitelist | `astro/blackholes.ts:43` computes `1.5·r_s` only for Schwarzschild (code outside whitelist); no quizbank/catalog statement |
| 12 | `supermassive-black-hole-seed` | BH | PARTIAL → BLOCKED-N16 | Catalog UHZ1 rows give direct-collapse seed 10⁴–10⁵ M☉ and observed BH 10⁷–10⁸ M☉ (arXiv:2308.02654, 2603.24893, 2305.15458, all contested); ~10 M☉ and ~10⁹ M☉ have no whitelist source |
| 13 | `lambda-cdm` | DM | PARTIAL → BLOCKED-N16 for the flagged value | `paper-catalog.json` arXiv:1807.06209 gives Ωm = 0.315 ± 0.007, H0 = 67.4 ± 0.5, σ8 = 0.811 ± 0.006; Ωc h² = 0.120 ± 0.001 is absent everywhere in the whitelist (grep 0) |
| 14 | `core-cusp-problem` | DM | BLOCKED-N16 for the numeric scope | Catalog arXiv:1707.04256 row exists (no `contested` key), annotation matches the current definition; "below ~1 Mpc and ~10¹¹ M☉" is not in the repo |
| 15 | `primordial-black-hole` | DM/BH | BLOCKED-N16 | PBH catalog hits 0; no recent-results row; prose is already hedged "contested" and N04 says do **not** add a flag without a source |
| 16 | `vis-viva` | formula | BLOCKED-N16 | Full `v² = μ(2/r − 1/a)` exists only in `astro/rockets.ts:13` (code, outside whitelist); `quizbank.ts:59` `eq.orbvel` is the circular special case v = √(GM/r) only |
| 17 | `baryon-acoustic-oscillations` | cosmology | BLOCKED-N16 | ~150 Mpc not in quizbank; catalog SDSS BAO row has 100 h⁻¹ Mpc at z = 0.35 (a different quantity) |
| 18 | `recombination` | cosmology | BLOCKED-N16 | z ≈ 1100 / 380 000 yr absent from quizbank and catalog annotations |
| 19 | `magnetar` | NS | BLOCKED-N16 | 10¹⁴–10¹⁵ G absent; catalog magnetar review arXiv:1703.00068 (:2363) gives no field value |
| 20 | `super-earth-formation` | exoplanet | BLOCKED-N16 | ~10–100 d absent from whitelist |
| 21 | `light-year` | units | BLOCKED-N16 / definitional | 9.5×10¹² km is c × 1 yr by definition; no whitelist number states it |
| 22 | `cmb` | cosmology | SRC | 2.7 K appears at `quizbank.ts:122` (`kb.hawking-evaporation`: "chladnější než CMB (2,7 K)"); source string only, no text change |
| 23 | `parsec` | units | SRC | Definition itself states 1 AU / 1″; `quizbank.ts:33` (`eq.parallax`) and `:78` (`eq.lightmin`: "Jeden parsek světlo urazí za 3,26 roku") corroborate 3.26 ly; source string only |
| 24 | `lithium-problem` | BBN | SRC | Catalog arXiv:1203.3551 annotation states "3–4× více ⁷Li" verbatim; definition already matches; source string only |
| 25 | `energy-condition` | BH/wormhole | NO-ACTION | Formula `ρ + p_r ≥ 0` is already in both languages; the only "digit" is the 0 threshold |
| 26 | `big-bang-nucleosynthesis` | BBN | NO-ACTION | The digit is the proper name "helium-4", not a numeric claim |

## 5. BLOCKED-N16 register (what a primary-source check must supply)

- `photon-sphere`: Kerr photon-sphere radius vs spin (and the safe qualifier).
- `supermassive-black-hole-seed`: source for ~10 M☉ and ~10⁹ M☉ inside the first Gyr.
- `lambda-cdm`: Ωc h² = 0.120 ± 0.001 (N11 X01-6; Planck 1807.06209).
- `core-cusp-problem`: scope "below ~1 Mpc and ~10¹¹ M☉" (N11 O6-22; Bullock & Boylan-Kolchin 2017).
- `primordial-black-hole`: a primary f_PBH limit + a catalog row (Q-N11-4).
- `vis-viva`: the general vis-viva formula as an allowed data source (or promote `rockets.ts` to the whitelist by coordinator decision).
- `baryon-acoustic-oscillations`, `recombination`, `magnetar`, `super-earth-formation`, `light-year`: the ten-digit values themselves.

## 6. Contested-flag proposals (schema blocked, Q-N05-1)

| id | Proposal | Evidence |
|---|---|---|
| `pair-instability-mass-gap` | `contested: true` | arXiv:2509.04151 + arXiv:2510.18867 both `contested:true`; N04 KEEP |
| `cosmic-ray-knee` | `contested: true` | arXiv:1605.03111 + arXiv:1706.05872 both `contested:true`; N04 KEEP |
| `primordial-black-hole` | **no flag** (keep prose only) | No catalog row, no counterpart pole; N04 UNDECIDABLE-Q, lean keep prose |
| `radius-valley` | `contested: true` only if the field is added | arXiv:2210.05595 + arXiv:2404.01967 both `contested:true` |

## 7. `patch.diff` (unapplied)

- One file: `webapp/src/lib/learn/glossary.ts`. 9 hunks, 10 entries, 18
  replaced strings, 102 diff lines, 14 473 bytes.
- Evidence: `git apply --check .ua/swarm-2026-12-07/agents/V-CONTENT-1/patch.diff`
  → **passes** at HEAD `0ad98c4`. Nothing applied, nothing executed.
- Not in the patch: any contested range/value decision, any new field
  (`source`, `contested`), any formula in LaTeX, any entry from §4.
- **Post-apply requirement (coordinator, N50):** 8 of the 10 hunks change
  `definitionEN`; `def.*` quiz cards are generated from it, so
  `scripts/seed_content.py` must be re-run and the quizbank Vitest file
  checked. The two CS-only hunks (`pair-instability-mass-gap`,
  `cosmic-ray-knee`) do not change EN cards.
- Conflict warning: the patch's hunks do not overlap N05's sketch
  (interface, `lambda-cdm`, `core-cusp-problem`), but the worktree is shared
  with foreign sessions; re-run `git apply --check` immediately before any
  apply.

## 8. Q flags

- **Q-COPY (implicated by 8 of 10):** `isco`, `tov-limit`,
  `hawking-radiation`, `radius-valley`, `chandrasekhar-limit`,
  `standard-siren`, `virial-theorem`, `delta-v` introduce new
  user-facing wording. The two CS fixes are translation fidelity, not a
  wording policy choice; I still list them under Q-COPY review as CS copy:
  `pair-instability-mass-gap`, `cosmic-ray-knee`.
- **Q-N05-1:** schema for `source`/`contested` fields (all §5/§6 proposals
  depend on it).
- **Q-N05-3:** related-links vacuum (0 rendered links, 52 unlinked
  cross-mentions, N05 §4) — no in-batch fix; needs a `related` field and UI.
- **Q-N05-4 / Q-N07-1:** pair-gap range and component/CL scoping
  (50–130 vs 50–120 vs 44 vs ≥57) — not decided here.
- **Q-N07-2:** `kb.cr-knee` one-pole framing and second-knee value.
- **Q-N11-2 / Q-N11-4:** DM halo condition; PBH sourcing.
- **Q-N07-9:** add provenance fields to `QuizCard`/`GlossaryTerm`.
- Reserved user decisions untouched: Q-DEL, Q-VERCEL, Q-PUSH, Q-PENTAD.

## 9. Verification performed by this node

- Read `N05/report.md` (337 lines), `N07/report.md` (270 lines),
  `N04/report.md` (contested criterion and verdicts), `N16/report.md` (head),
  `glossary.ts` (367 lines, full), `quizbank.ts` (186 lines, full),
  `recent-results.json` (110 lines, full), `papers/astrophysics-roadmap.tex`
  and `astrophysics-provenance.tex` (relevant sections),
  `astro/blackholes.ts`, `astro/rockets.ts`.
- Parsed `paper-catalog.json` (281 rows) with `nice -n19 python3`, printing
  the annotations used above: 1807.06209, 1710.05835, 1707.04256,
  2509.04151, 2510.18867, 2009.01075, 2009.05472, 1605.03111, 1706.05872,
  2210.05595, 2404.01967, 2308.02654, 2603.24893, 2305.15458, 2306.16213,
  2507.14707, 2207.12446, 1203.3551, 1903.04467.
- Machine checks: glossary entries 117; catalog rows 281, contested 14;
  PBH hits 0; Ωc in whitelist 0; each of the 18 target strings occurs
  exactly once in `glossary.ts`; all 10 formula/scope claims asserted
  present in `quizbank.ts` (61 nK, 2.0–2.3 M☉, 6 GM/c², 2K + U = 0,
  1.46, 2.7 K, 3.26, exp((c/v_e) artanh β)).
- `patch.diff` was generated programmatically from `glossary.ts` with
  `difflib` and checked with `git apply --check` (pass). No U+FFFD in the
  patch.
- Not run (forbidden by task): Vitest, build, lint, check-docs, seed
  regeneration, servers, full gates. No claim of a green suite is made.

## 10. Blockers

- **B-VC1-1 (schema):** `source`/`contested` fields do not exist
  (`GlossaryTerm` = 5 fields, glossary.ts:3-9); §5/§6 proposals are spec
  only until Q-N05-1 is decided.
- **B-VC1-2 (copy):** 8 of 10 text swaps need Q-COPY sign-off before apply.
- **B-VC1-3 (evidence):** 11 entries depend on primary-source verification
  (BLOCKED-N16, §5) that this node may not perform.
- **B-VC1-4 (process):** no gates were run; the patch carries only
  `git apply --check` evidence.
