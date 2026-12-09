# N11 — Dark-matter evidence matrix (audit, read-only)

- Node: N11 per `papers/astrophysics-roadmap.tex` (Owner: dark-matter verifier;
  Goal: model-specific limits, not universal exclusion; deps N02, N04).
- Worktree: `.worktrees/pwa-ipad`, HEAD `139dce9` (clean at audit start).
- Skill loaded: `astrophysics-dark-matter` (`~/.claude/skills/.../SKILL.md`).
- Evidence base mandated by task: X01-6 + O6-22 in
  `/Users/dawe/Developer/AstroPhysics/.ua/swarm-2026-12-07/reports/`
  (`W7-X01.md:146-184`, `W7-O6.md:165-170`, origin `W7-X04.md:143-174`).
- App surface audited: `webapp/src/lib/learn/glossary.ts`, `quizbank.ts`,
  `timeline.ts`, `webapp/src/data/paper-catalog.json` (281 rows),
  `webapp/src/data/recent-results.json` (12 rows), `cosmology.ts`, `presets.ts`.
- Extra verification (read-only, this node): arXiv abs pages for the 5 limit
  papers cited by `recent-results.json` (2410.17036, 2502.18005, 2408.00664,
  2507.11930, 2408.15227). No numbers were added by this node; existing app
  numbers were only checked against abstracts.
- Terminal state: **complete as audit; application blocked** (see Blockers).
  No source files were edited. `patch.diff` next to this report is a sketch
  against HEAD `139dce9`, unapplied and not gate-verified.

## 0. Load-bearing discrepancy in the task premise

Task premise: "NO DM mass/coupling/cross-section limits exist in app."

**False at HEAD.** Two commits post-date the skill's snapshot:

- `7864079` added 4 DM `recent-results` entries (LZ / XENONnT / PandaX-4T /
  ADMX), commit message: "DM detection recent-results (LZ/XENONnT/PandaX/ADMX
  abstract-verified)".
- `e4453e6` quantified glossary (`wimp`, `axion`, new `direct-detection`) and
  quiz (`wimp-nulls`, new `direct-detection-curve`), commit message: "DM
  direct-detection glossary/quiz quantified".

The skill file still states the pre-`7864079` position ("no limits anywhere").
Roadmap N11 itself (not the task text) expects the quantified state: inputs
"LZ; XENONnT; PandaX; ADMX", acceptance "each limit has mass, coupling,
interaction, confidence, halo model; no candidate disproven universally".
This audit therefore uses: X01-6/O6-22 as the identity+structure evidence
base, roadmap N11 acceptance as the limit-completeness criterion, and the 5
arXiv abstracts as the primary-source check for limit numbers. See Q-N11-1.

## 1. Evidence base (what X01-6 + O6-22 actually verify)

### X01-6 — particle identity (`W7-X01.md:146-184`, verified)

- Candidate classes only: WIMP, QCD axion / ALP, or another BSM particle;
  mass and couplings are the unknown (`:147-150`).
- Single quoted abundance in the whole evidence base:
  `Ω_c h^2 = 0.120 ± 0.001` (Planck, arXiv:1807.06209) (`:150`).
- Existence evidence is indirect; no laboratory handle; no detection claimed
  in fetched abstracts (`:151-159`).
- WIMP side (Schumann 2019, arXiv:1903.03026): "ultra-sensitive detectors
  located in underground laboratories", "stringent low-background
  requirements" (`:154-156`).
- Axion side (Marsh 2015/16, arXiv:1510.07633): variants PQWW, KSVZ, DFSZ
  with different couplings; production via misalignment, defects, thermal,
  vacuum realignment; searches ADMX, CASPEr named (`:156-165`).
- Explicit: "No mass/coupling numbers appear in the fetched abstracts, so
  none are quoted" (`:165-166`). Bertone & Hooper 1605.04909 is wave-1
  historical context, **not** the X01-6 evidence base (`:166-168`, `:190`).
- Guessed ID 1904.02454 was an unrelated hyperspectral paper, discarded;
  correct Schumann ID found by title search (`:177-182`). Method warning
  retained in skill; re-applied here (all 5 IDs fetched and title-checked).

### O6-22 — small-scale structure (`W7-O6.md:165-170` = `W7-X04.md:143-174`)

- Unknown: cores "both less dense and less cuspy than naively predicted in
  ΛCDM"; cure = baryon physics, DM physics, or both (degeneracy is the core
  unknown) (`W7-O6.md:166-167`).
- Scope: below ~1 Mpc and ~10^11 M☉; bundled problems Cusp/Core, Missing
  Satellites, Too-Big-to-Fail, faint-dwarf deficit (`:167`).
- Status: ΛCDM "demonstrably successful" on large scales; small-scale
  challenges unresolved as of the 2017 review; no resolution declared
  (`:168`). Source: Bullock & Boylan-Kolchin 2017, arXiv:1707.04256.
- O6-22 is **open/degenerate, not listed as contested** (contested summary
  `W7-O6.md:194-196` lists O6-08/10/12/19/23 only). Identity (X01-6) and
  structure (O6-22) are separate unknowns, cross-referenced only
  (`W7-X01.md:207`, `W7-O6.md:191`).
- O6 merge dropped the DM-identity candidate (429s); identity is citable to
  X01-6, not O6 (`W7-O6.md:202`).

## 2. App inventory (DM surface at HEAD)

| Surface | DM content |
|---|---|
| Glossary (`glossary.ts`) | `dark-matter` (:78), `lambda-cdm` (:90), `wimp` (:279), `axion` (:282), `dark-matter-detection` (:285), `primordial-black-hole` (:288), `core-cusp-problem` (:351), `direct-detection` (:360). Interface (:3-9) has **no source/contested fields**. |
| Quiz (`quizbank.ts`) | `wimp-nulls` (:123), `axion-misalignment` (:124), `pbh-abundance` (:125), `direct-detection-curve` (:134); context `lcdm` (:100), `virial` (:116). |
| Timeline (`timeline.ts`) | `zwicky-1937` (:339), `bullet-cluster-2006` (:345). Interface (:4-12) has **no source field**. |
| Catalog (`paper-catalog.json`) | 9 rows with topic `dark matter`: Zwicky 1937 (10.1086/143864), Rubin-era M31 rotation (10.1086/150317), Bullet Cluster (astro-ph/0608407), Bertone & Hooper (1605.04909), DES overview (1601.00329), Superradiance (1501.06570), Schumann (1903.03026), Marsh (1510.07633), Bullock & Boylan-Kolchin (1707.04256). **None has `contested:true`** (15 contested rows exist elsewhere). No PBH row. No rows for the 5 limit papers. Planck 1807.06209 row exists (Ωm=0.315±0.007; no Ωc split). |
| Recent results (`recent-results.json`) | 4 DM rows: `lz-wimp-limit` (:75), `xenonnt-wimp-limit` (:84), `pandax-lowmass` (:93), `admx-dfsz-33` (:102) — each with `numbers`/`uncertainty`/`status`/`source`/`url`, the strongest provenance surface in the app. |
| Code | `cosmology.ts:24-52` flat ΛCDM only (Ωm=0.315, ΩΛ=0.685 lumped; no Ωc/Ωb split). `presets.ts:209-226` galaxy preset is toy rotation-curve kinematics (220 km/s @ 8 kpc), not a halo fit. No DM entries in `particles.json`/`particles.ts`. |

## 3. Claim-by-claim matrix

Verdicts vs X01-6/O6-22: **S** supported · **B** beyond evidence base ·
**STALE** contradicted by current app. N11 completeness per limit:
mass / interaction (SI or model) / CL / halo model. "Coupling" is quoted
only as cross-section or DFSZ model label — no coupling constants exist in
the evidence base or abstracts audited, and none may be invented.

### 3.1 Identity / existence claims

| Claim | Location | Verdict | Note |
|---|---|---|---|
| DM known only by gravity; "map its pull, never yet the stuff itself" | glossary `dark-matter` | **S** (X01-6 indirect-only) | Keep verbatim per skill checklist. |
| ΛCDM = cold DM + Λ | glossary `lambda-cdm` | **S**, incomplete | Omits the sole X01-6 number Ωc h²=0.120±0.001 and O6-22's small-scale caveat (covered separately by `core-cusp-problem`). Ωc absent from entire app lib/data (grep: no hits in `lib/`, `recent-results.json`, `paper-catalog.json`). Patch sketch adds it. |
| WIMP = BSM, weakly interacting, sought underground without success | glossary `wimp` (base clause) | **S** (X01-6 Schumann) | Quantified tail: see §3.3. |
| Axion/ALP candidates; PQWW/KSVZ/DFSZ couple differently; ADMX+CASPEr must scan parameter space | glossary `axion` (base clause) | **S** (X01-6 Marsh) | Quantified tail: see §3.3. |
| Axions from misalignment behave as cold matter | quiz `axion-misalignment` | **S** (X01-6 lists misalignment production) | — |
| Existence accepted, identity open (history survey) | catalog Bertone & Hooper 1605.04909 | **S as context only** | X01-6 explicitly denies it evidence-base status for identity. Annotation wording is compatible; do not cite it for identity anywhere downstream. |
| Schumann review = X01-6 identity source | catalog 1903.03026 annotation | **S** for identity; **STALE** last sentence | "appka dosud žádnou mez přímé detekce neobsahuje" is false since `7864079`+`e4453e6`. Patch sketch fixes. Middle clause "citlivostní škálování… systematiky pozadí" is **B** (not in X01-6's fetched-abstract summary; Q-N11-9). |
| Marsh = second X01-6 direction, no detection yet | catalog 1510.07633 annotation | **S**, one **B** phrase | "minihala" not in X01-6 summary text; verbatim-check before retaining (Q-N11-9). |
| Virial theorem weighs galaxies incl. DM | quiz `virial` | B (method, uncontroversial) | No DM-specific claim; no action. |
| Zwicky-Coma missing mass; Bullet mass separated from plasma | timeline `zwicky-1937`, `bullet-cluster-2006`; catalog rows | **B** | Existence evidence is outside X01-6 (identity) and O6-22 (structure). Timeline texts carry no numbers and no alternatives — acceptable as history, but they must not be cited as X01-6/O6-22-verified. Catalog Bullet annotation goes further: "8σ… nelze vysvětlit úpravou gravitačního zákona, což dokazuje" — the 8σ/MOND-exclusion wording is the paper's own claim (title: "direct empirical proof"), not in the evidence base; no contested/alternative framing. N04 decision (Q-N11-5). Rubin row numbers (~225 km/s etc.) likewise self-sourced only. |
| Three detection channels: direct / indirect (annihilation-decay products) / collider production | glossary `dark-matter-detection` | **B** | X01-6 supports direct only (WIMP recoil; ADMX/CASPEr). Indirect+collider taxonomy has no source in evidence base (Q-N11-8). |
| PBH candidate "status is contested, observations cap the fraction at each mass"; quiz `f_PBH < 1` explanation | glossary `primordial-black-hole`, quiz `pbh-abundance` | **B — missing source** | PBH appears nowhere in X01-6/O6-22 (grep: no PBH entry; X01-6 classes are particle classes). Wording is generic and probably true, but per repo method a contested claim needs a fetched primary source. No catalog row exists to flag. Q-N11-4. |

### 3.2 Structure claims (O6-22)

| Claim | Location | Verdict | Note |
|---|---|---|---|
| Halos predicted cuspy/dense; many dwarfs cored/less dense; feedback-vs-DM degenerate; bundled with missing satellites + too-big-to-fail | glossary `core-cusp-problem`, catalog Bullock annotation | **S** (O6-22 core) | Both omit O6-22's scope (≈1 Mpc, ≈10^11 M☉) and as-of-2017/no-resolution qualifier. Present-tense without date can read as current consensus; patch sketch adds scope+date to glossary (catalog left to N03/N04 pass). |
| CDM success on large scales | (implicit) | **S** | Only via O6-22 `:168`; glossary `lambda-cdm` doesn't state it. Fine. |

### 3.3 Quantified limits — abstract verbatim check (this node)

All five arXiv IDs fetched from `arxiv.org/abs/...` this session; titles
match collaborations/experiments. App numbers vs abstract text:

- **LZ** (2410.17036, PRL 135, 011802): abstract states 4.2±0.1 t·yr,
  280 live days, masses ≥9 GeV/c², "strongest SI exclusion set is
  2.2×10⁻⁴⁸ cm² at the 90% confidence level… for a mass of 40 GeV/c²",
  median sensitivity 5.1×10⁻⁴⁸ cm². → `recent-results` LZ row is
  **verbatim-accurate**. Halo model is **not named in the abstract**;
  the row's uncertainty ("limit platí pro standardní halo model") is
  therefore abstract-unstated (body-check needed, Q-N11-2).
- **XENONnT** (2502.18005, PRL 135, 221003): abstract states 3.1 t·yr,
  masses above 10 GeV/c², minimum 1.7×10⁻⁴⁷ cm² at 90% CL for
  30 GeV/c², best median 1.4×10⁻⁴⁷ @ 41 GeV/c². → row **verbatim-accurate**;
  no halo claim made (halo column empty, Q-N11-2).
- **PandaX-4T standard** (2408.00664, PRL 134, 011805): abstract states
  1.54 t·yr, lowest **90% CL** SI exclusion 1.6×10⁻⁴⁷ cm² at 40 GeV/c².
  → app row numbers right, but the **CL is dropped** in the app text.
  Patch sketch restores "@ 90 % CL" (verbatim-supported).
- **PandaX-4T light** (2507.11930): abstract states most stringent SI
  limits in 2.5–5.0 GeV/c², at 3 GeV/c²: 1.1×10⁻⁴³ cm² (plus SD-neutron
  1.6×10⁻³⁸ and SD-proton 5.6×10⁻³⁷, not in app — fine). **CL and halo
  model absent from abstract.** → app title superlative is
  abstract-supported **within the stated mass range** (title says
  "při nízkých hmotnostech", number at 3 GeV — range qualifier should
  stay attached in any reuse). Dual provenance flaw: `source`/`url`
  name only 2408.00664; 2507.11930 appears only inside `uncertainty`
  prose, and `status` mixes published+preprint. Schema-level fix waits
  on N02 (Q-N11-3).
- **ADMX** (2408.15227, PRL 134, 111002): abstract states verbatim
  "excludes (with a 90% confidence level) DFSZ axions with masses
  between 3.27 to 3.34 μeV, assuming a standard halo model with a local
  energy density of 0.45 GeV/cm³ made up 100% of axions". → `recent-results`
  row and glossary `axion` tail **verbatim-accurate and complete**.

### 3.4 N11 condition completeness (mass / interaction / CL / halo)

| Limit surface | Mass | Interaction | CL | Halo | Universal-exclusion wording? |
|---|---|---|---|---|---|
| LZ — recent-results | ✓ 40 GeV/c², ≥9 range | ✓ SI | ✓ 90% | △ SHM asserted, not abstract-stated | No — correctly scoped. Title superlative "nejsilnější" is abstract's "world-leading", but title drops the ≥9 GeV scope (numbers field keeps it). |
| LZ — glossary `wimp`, `direct-detection` | ✓ | ✓ SI | ✓ 90% | ✗ absent | No — "without excluding WIMPs in general" ✓ |
| LZ — quiz `wimp-nulls`, `direct-detection-curve` | ✓ | ✓ SI | ✓ 90% | ✗ absent | No ✓ |
| XENONnT — recent-results | ✓ 30, >10 range | ✓ SI | ✓ 90% | ✗ absent | No ✓ |
| XENONnT — quiz `direct-detection-curve` | ✓ 30 GeV/c² | △ SI only by context | ✗ absent | ✗ absent | CSV: numbers at different masses explicitly not comparable ✓ |
| PandaX std — recent-results | ✓ 40 GeV/c² | ✓ SI | ✗ dropped (abstract: 90%) | ✗ absent | No ✓ |
| PandaX light — recent-results | ✓ 3 GeV/c² (2.5–5.0 range in abstract) | ✓ SI | ✗ absent everywhere audited | ✗ absent | No ✓ (superlative range-bound) |
| ADMX — recent-results, glossary `axion` | ✓ 3.27–3.34 μeV | ✓ DFSZ model | ✓ 90% | ✓ SHM ρ=0.45, 100% | No — "not of axions in general" ✓ |
| ADMX — quiz `wimp-nulls` clause | ✓ | ✓ DFSZ | ✗ absent | ✓ SHM ρ stated | No ✓ |

Condensed surfaces (glossary/quiz) systematically drop the halo condition
that `recent-results` half-keeps. That is condition loss on reuse — the
exact failure N11 exists to prevent — but restoring it for LZ/XENONnT/
PandaX requires paper-body halo parameters (ρ₀, v₀, v_esc), not abstracts.
Do not invent; see Blockers/Q-N11-2.

## 4. Claims missing source or contested status (consolidated list)

Missing source **in the mandated evidence base** (may still be true;
require fetch or wording downgrade):

1. All quantified limit numbers (§3.3) — not in X01-6/O6-22 by design
   ("none are quoted", X01-6). Mitigated: verified verbatim against
   primary abstracts this node; still needs coordinator ratification as
   N11 evidence annex (Q-N11-1).
2. LZ halo-model assertion in `recent-results` uncertainty — absent from
   abstract. (Q-N11-2)
3. PandaX light-mass CL + halo; PandaX standard CL dropped in app text.
   (Q-N11-3; standard CL fix is in patch sketch)
4. PBH contested/f-cap claims (glossary prose + quiz) — no source, no
   catalog row, no contested flag anywhere. (Q-N11-4)
5. Bullet Cluster 8σ + modified-gravity exclusion + "proof" endorsement
   (catalog; timeline softer). No contested flag. (Q-N11-5, N04)
6. Rubin rotation numbers; Zwicky/Bullet timeline existence framing.
   Self-sourced catalog rows only. (Q-N11-5)
7. `dark-matter-detection` indirect/collider channels. (Q-N11-8)
8. Marsh "minihala"; Schumann annotation middle clause. (Q-N11-9)
9. Quiz `lcdm` numbers (13.80 Gyr, 42.5%) — outside X01-6/O6-22; routed
   out of N11 scope, flagged for N05/N07 provenance pass.

Contested/uncertain status **present but structurally weak**:

10. PBH "contested" exists only as glossary prose; `GlossaryTerm` has no
    contested/source field, and catalog (the only surface with a
    `contested` bool) has no PBH row. Same structural gap for timeline.
11. O6-22 is open-but-not-contested per evidence base; app presents it
    undated. Add as-of qualifier (patch sketch, glossary only).
12. Time-bound superlatives in recent-results titles (LZ "nejsilnější",
    PandaX "nejpřísnější") will drift; abstracts support them as-of
    publication. N15/N16 should recheck on a cadence; titles should keep
    mass-range scope attached (LZ title currently drops ≥9 GeV/c²).

Missing **from** the app (evidence-backed, absent):

13. Ωc h² = 0.120 ± 0.001 (Planck) — the only number X01-6 verifies;
    absent everywhere (Planck catalog row gives Ωm only). Patch sketch.
14. Catalog rows for 2410.17036, 2502.18005, 2408.00664, 2507.11930,
    2408.15227 — recent-results cites them; catalog/search surface
    cannot find them. Needs N03 identity pass + seed regeneration.
    (Q-N11-7)

Explicitly **not** found (good): no DM mass windows, coupling constants,
exclusion plots, "favoured candidate" language, or universal-exclusion
phrasing anywhere in the audited surface. No candidate is presented as
disproven in general; every quantified exclusion carries model/range
scoping in at least the `recent-results` row.

## 5. Patch sketch (`patch.diff`, unapplied)

Four hunks, three files, all numbers traceable to text quoted above:

1. `paper-catalog.json` Schumann row: delete the stale final clause,
   point to recent-results limit rows.
2. `recent-results.json` PandaX row: restore "@ 90 % CL" on the standard
   limit (abstract 2408.00664 verbatim).
3. `glossary.ts` `lambda-cdm`: append Ωc h² = 0.120 ± 0.001 (Planck)
   EN+CS (X01-6).
4. `glossary.ts` `core-cusp-problem`: append O6-22 scope + as-of
   ("below ~1 Mpc and ~10¹¹ M☉… Bullock & Boylan-Kolchin 2017") EN+CS.

Deliberately **not** in the patch: halo-model restoration in
glossary/quiz (blocked on body-fetch, Q-N11-2), PBH sourcing (Q-N11-4),
Bullet rewording (N04/Q-N11-5), catalog row additions (N03/Q-N11-7),
PandaX dual-source schema (N02/Q-N11-3). Coordinator applies; narrow
checks after applying: JSON parse of both data files, quizbank/glossary
Vitest files, catalog seed regeneration determinism (per roadmap N50).

## 6. Blockers

- **B-N11-1 (dependency):** N02 provenance schema and N04 contested-flag
  review outputs are not present in this worktree (no
  `.ua/swarm-2026-12-07/agents/N02|N04/`). `GlossaryTerm` and
  `TimelineEntry` have no source/contested fields; catalog `contested`
  is an unadorned bool. Per-claim provenance for glossary/timeline
  cannot be applied until N02 lands. Independent audit work proceeded.
- **B-N11-2 (evidence):** Halo-model parameters for LZ, XENONnT, PandaX
  (standard+light) are not stated in the fetched abstracts. N11
  acceptance ("each limit has… halo model") is therefore not satisfiable
  from abstracts alone; requires paper-body fetch via N16. Not invented
  here. ADMX is the only fully-conditioned limit today.
- **B-N11-3 (evidence):** PBH, Bullet-8σ, Rubin-numbers, and
  indirect/collider-channel claims have no coverage in X01-6/O6-22 and
  were outside this node's 5-abstract fetch budget. They are listed as
  missing-source, neither endorsed nor refuted.
- **B-N11-4 (process):** Task forbids full gates/servers; patch sketch
  is unapplied and execution-unverified. Coordinator must run narrow
  checks post-apply (see §5). No claim of a green build/test is made.

## 7. Open questions (Q-*)

- **Q-N11-1:** Ratify the 5 limit abstracts as an N11 evidence annex
  superseding X01-6's "no numbers quoted" for those rows (recommended,
  with verdicts in §3.3), or revert quantified copy to X01-6-only
  wording? Also update the stale `astrophysics-dark-matter` skill
  snapshot accordingly. (Coordinator decision; copy touchpoint Q-COPY.)
- **Q-N11-2:** Fetch paper bodies (N16) for SHM parameters (ρ₀/v₀/v_esc)
  for LZ/XENONnT/PandaX, or accept "halo model unstated in abstract" as
  the recorded condition in glossary/quiz? LZ recent-results SHM clause
  stands unverified until then.
- **Q-N11-3:** PandaX light-mass paper (2507.11930): body-fetch its CL
  (abstract-silent), and how to represent dual-source provenance in
  `recent-results` (two rows? N02 schema field?) until N02 lands.
- **Q-N11-4:** PBH: fetch a primary f_PBH constraint source and add a
  catalog row + contested handling, or downgrade glossary/quiz wording
  to candidate-class only ("one imagined form; fraction capped per
  mass — source pending")? PBH is not an X01-6 particle class; keep
  identity/structure/PBH as three separate unknowns.
- **Q-N11-5:** Bullet/Rubin/Zwicky existence framing (N04): keep
  catalog Bullet annotation's proof/8σ endorsement as paper-claim
  attribution, add alternative-reading note, or mark contested?
  Timeline texts need no change if catalog carries the caveat.
- **Q-N11-6:** Ωc clause in `lambda-cdm` (patch hunk 3): accept, or keep
  glossary number-free and put Ωc only in catalog Planck annotation?
  (Q-COPY territory.)
- **Q-N11-7:** Add catalog rows for the 5 limit papers (N03 identity
  check first; 2507.11930 publication status per its DOI record), then
  regenerate seed. Until then recent-results is the only findable
  surface for LZ/XENONnT/PandaX/ADMX numbers.
- **Q-N11-8:** `dark-matter-detection` three-channel taxonomy: source it
  (one review) or trim to direct-only per X01-6?
- **Q-N11-9:** Verbatim-check Marsh "minihala" and Schumann annotation
  middle clause against their abstracts; drop phrases that fail
  (cheap fetches, deferred from this node).

Reserved user decisions untouched: Q-DEL, Q-VERCEL, Q-PUSH, Q-PENTAD.
Q-COPY is implicated only via Q-N11-1/Q-N11-6 wording; not decided here.

## 8. Verification performed by this node

- Read roadmap N11, skill file, X01-6/O6-22/X04-4 texts in full relevant
  sections (`W7-X01.md:146-210`, `W7-O6.md:165-209`, `W7-X04.md:143-174`).
- Grepped/read all DM surfaces listed in §2 at HEAD `139dce9`; extracted
  all 9 catalog DM-topic rows and all 4 recent-results DM rows by script.
- Fetched 5 arXiv abs pages; compared every app limit number, mass, CL,
  exposure, and superlative against abstract text (§3.3). ADMX/LZ/XENONnT
  rows verbatim-clean; PandaX-standard CL omission and PandaX-light
  CL/halo absence found.
- Confirmed absences by grep: Ωc value, PBH catalog row, 5 limit-paper
  catalog rows, DM `contested:true` rows, DM content in `particles.*`.
- Not run (forbidden by task): build, Vitest, lint, servers, full gates.
  Patch sketch therefore carries no execution evidence beyond
  `git apply --check` passing against HEAD `139dce9` (check only;
  nothing was applied).
