# N07 copy pass — Q-N07-1..10 (owner delegated via copy policy, 2026-12-11)

Worktree `.worktrees/pwa-ipad` at HEAD `44ab6ba` (read-only; the only in-repo write is this directory).
Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/night-n07` (archive of HEAD + `git init` base commit).
Inputs: `.ua/swarm-2026-12-07/agents/N07/report.md`, `.ua/swarm-2026-12-07/agents/N50/q-decision-sheet.md`, `docs/guides/copy-policy.md`.
No tracked file outside `webapp/src/lib/**` was changed. Quotations keep the file text; NBSP is shown as a normal space.

## Summary (5 lines)

1. APPLY: Q-N07-2 (`kb.cr-knee` → two-pole contested form) and Q-N07-3 (restore 90% CL for the ADMX and XENONnT clauses; LZ halo stays HOLD).
2. NO-OP: Q-N07-10 — both glossary CS defects were already fixed at HEAD (verified strings).
3. HOLD: Q-N07-1, Q-N07-4, Q-N07-5, Q-N07-6, Q-N07-7, Q-N07-8, Q-N07-9 (range/version, sourcing, product or schema decisions; policy does not pick the value).
4. Gates in scratch: Vitest 7 files / 155 tests passed; `check-science.mjs` 21 assertions passed; `seed_content.py --check` fails as expected (3 quiz rows), regenerated and then reverted.
5. `patch.diff` = 3 string edits in `webapp/src/lib/learn/quizbank.ts` (26 lines); `git apply --check` passes against the worktree HEAD.

## Policy rules used

- (c) minimal change; (d) qualifiers mandatory when true; (e) never invent numbers;
  (j) contested items labelled and the disagreement named; (m) source status preserved;
  (n) provenance only what the data supports; (o) no invented confidence; (s) shortening never drops a qualifier.
- Rule (c) decides conflicts: verified facts win over wording and format.
- When the policy leaves more than one honest option (which range, which mass version, which citation form), the item is HOLD, not decided here.

## APPLY / HOLD table

### Q-N07-1 — `kb.pair-gap` + `def.pair-instability-mass-gap` range/CL/version

Old (verbatim fragments):

- `kb.pair-gap` title: `Proč by mezi ~50 a ~120 M☉ neměly z hvězd vznikat černé díry?`
- `kb.pair-gap` summary: `Nestabilita párů mění tlak v jádru tak, že hvězda exploduje a nic nezbude. GW190521 ale obsahuje díru ~85 M☉ uvnitř mezery; hrana mezery závisí mj. na rychlosti ¹²C(α,γ)¹⁶O.`
- `def.pair-instability-mass-gap` EN: `A predicted gap (roughly 50–130 M☉, edges contested) where pair instability in a collapsing core should prevent a black hole, so stars leave no remnant there.`
- `def.pair-instability-mass-gap` CS: `Předpovězená mezera (zhruba 50–130 M☉, hrany sporné), kde pár-vá nestabilita zhrouceného jádra zabrání vzniku černé díry, takže tam hvězdy nezanechají žádný pozůstatek.`

Proposed (NOT applied): unify the range across both surfaces and scope the GW190521 mass by version, e.g.
`Hrany mezery jsou sporné (GWTC-4 analýzy: dolní hrana ≈44 M☉ v sekundárních hmotnostech při 90% věrohodnosti, jinde připuštěn cutoff ≥57 M☉); GW190521 obsahuje díru ~85 M☉ (discovery paper; GWTC-2.1 dává 98,4/57,2 M☉) uvnitř mezery.`

Decision: **HOLD** — the range (50–120 vs 50–130 vs ≈44 vs ≥57), the component-mass/CL scoping and the 85 vs 98,4/57,2 version are an owner + N04/N08 choice; rule (e) forbids picking one silently. Adding a contested label alone would not remove the remaining range mismatch, so no partial edit.

### Q-N07-2 — `kb.cr-knee` two-pole contested form

Old (verbatim, `quizbank.ts` CONCEPT_SEEDS `cr-knee`):

```
Knee ~3×10¹⁵ eV, second knee ~10¹⁷ eV, ankle ~4×10¹⁸ eV. Jedna galaktická složka nestačí nad ~2×10¹⁶ eV; rozhodne složení měřené přes Xmax (např. lehké He/CNO u second knee).
```

New (APPLIED):

```
Knee ~3×10¹⁵ eV, second knee ~10¹⁷ eV, ankle ~4×10¹⁸ eV. Zda zlomy znamenají konce galaktických složek, nebo galakticko-extragalaktické předání, je sporné: podle jednoho modelu jediná galaktická složka spektrum nad ~2×10¹⁶ eV nevysvětlí a druhá komponenta dá He/CNO-dominantní složení nad second knee, zatímco světový průměr Auger+TA klade předání až k ankle.
```

Decision: **APPLY** — rules (j) and (m): the old text stated one pole of contested pair O6-23 as fact. Both poles are taken from the catalog annotations of arXiv:1605.03111 and arXiv:1706.05872; no number was added or changed. The `second knee ~10¹⁷ eV` value is left untouched (it has no in-repo source; sourcing it is still open, see Q-N07-2).

### Q-N07-3 — DM condition completion (CL / halo)

Old (verbatim fragments):

- `kb.wimp-nulls`: `U ADMX totéž platí pro DFSZ při 3,27–3,34 μeV za SHM ρ = 0,45 GeV/cm³.`
- `kb.direct-detection-curve`: `zatímco XENONnT má minimum 1,7×10⁻⁴⁷ cm² při 30 GeV/c² — čísla pro různé hmotnosti nelze porovnávat jako jedinou univerzální hranici.`

New (APPLIED):

- `kb.wimp-nulls`: `U ADMX totéž platí pro DFSZ při 3,27–3,34 μeV (90% CL) za SHM ρ = 0,45 GeV/cm³.`
- `kb.direct-detection-curve`: `zatímco XENONnT má minimum 1,7×10⁻⁴⁷ cm² při 30 GeV/c² (90% CL, SI) — čísla pro různé hmotnosti nelze porovnávat jako jedinou univerzální hranici.`

Decision: **APPLY (CL only)** — rule (d): the CL is true and already carried by the sibling surfaces (`recent-results` rows `admx-dfsz-33` "90 % CL", `xenonnt-wimp-limit` "SI minimum … @ 90 % CL"; glossary `axion`, `direct-detection`; N11 §3.3 abstract-verified). LZ halo-model completion stays **HOLD** (needs paper body, Q-N11-2); nothing was invented.

### Q-N07-4 — PBH sourcing

Old (verbatim fragments):

- `def.primordial-black-hole` EN: `A black hole imagined to form in the early universe rather than from a dying star; as a dark-matter candidate its status is contested, because observations cap how much of the dark matter may take this form at each mass.`
- `def.primordial-black-hole` CS: `Černá díra představovaná jako vzniklá v raném vesmíru, nikoli kolapsem umírající hvězdy; jako kandidát na temnou hmotu má sporný status, protože pozorování omezují, jak velký podíl temné hmoty může mít tuto formu při dané hmotnosti.`
- `kb.pbh-abundance`: `… Kde strop klesne pod jedna, tam primordiální díry samy nestačí být veškerou temnou hmotou — buď chybí jiná složka, nebo daná hmotnostní oblast pro ně neplatí.`

Proposed (NOT applied): no text change until a primary f_PBH source + catalog row exists; if the owner prefers, downgrade to candidate-class wording only.

Decision: **HOLD** — no PBH source anywhere in the app (catalog 0 rows, no recent-results row); the copy is already hedged ("imagined", "contested", caps). Rule (m) forbids changing status without a source; adding a limit would violate (e).

### Q-N07-5 — `kb.lcdm` citation form

Old (verbatim, `kb.lcdm`):

```
Integrace 1/H(z) s Planckovými parametry dává 13,80 Gyr; temná energie přidá ~42,5 % proti hmotě samotné.
```

Proposed (NOT applied): add the year/source to the numbers actually present (e.g. `s Planckovými parametry (Planck 2018)`) and only then Ω values/uncertainty, if a whitelisted source states them.

Decision: **HOLD** — Ω values and uncertainty are absent from the in-repo evidence; the attribution form is exactly the Q-N07-5 owner decision, and `quizbank.test.ts` pins `42,5 %`. Rule (n) forbids attaching a provenance label the data does not support.

### Q-N07-6 — `def.jwst-early-massive-galaxies` refresh

Old (verbatim):

- EN: `Labbé et al.'s six photometric candidates at 7.4 < z < 9.1 with M⋆ > 10¹⁰ M☉; if spectroscopy confirms them, the stellar-mass density at 500–700 Myr far exceeds UV-selected expectations.`
- CS: `Šest fotometrických kandidátů Labbé et al. při 7,4 < z < 9,1 s M⋆ > 10¹⁰ M☉; potvrdí-li je spektroskopie, hustota hvězdné hmoty po 500–700 Myr výrazně přesahuje očekávání z UV-výběrů.`

Proposed (NOT applied): reflect the RUBIES follow-up already in the catalog annotation (two headline candidates spectroscopically confirmed; masses 10⁹–10¹¹ M☉ depending on the dusty-AGN fraction; one red object is an AGN at z = 5,62), keeping the per-object conditional.

Decision: **HOLD** — wording belongs to N05/coordinator (N07 says so); the mass range depends on the AGN fraction, so any number choice must be owner-reviewed. The catalog annotation itself still marks the statement conditional per object, so the current copy is not a policy violation.

### Q-N07-7 — unsourced exact counts

Old (verbatim fragments):

- `eq.VIR`: `… ověřeno 2940 identitami.`
- `kb.drake`: `… nejistotě dominuje samotné L (9,7 řádů).`
- `eq.ZETA`: `… 4 nezávislé regularizace se shodnou.`
- `kb.zeta`: `Součtu 1+2+3+… patří −1/12 analytickým pokračováním ζ(s); posouvá intercept normálního uspořádání.`
- `kb.bekenstein-bound`: `… AdS/CFT to činí přesným.`

Proposed (NOT applied): either cite a primary source for each count/exactness claim, or drop the precision (`ověřeno` without the count, `AdS/CFT dává přesnou formulaci`).

Decision: **HOLD** — the counts may be true; removing them without evidence would be a science-content loss, and adding sources needs primary checks outside this node. Rules (e)/(o) forbid inventing a source, not the existing claim.

### Q-N07-8 — reveal-before-grade gate

No copy string. `LearnPage.tsx` QuizTab gates the back by `revealed`, but Koncepty/Glosář tabs publish the same answers unconditionally (`LearnPage.tsx:253,406-414`).

Decision: **HOLD** — product choice (with N19), not a copy-policy wording question. No code touched (also outside the N07 file ownership).

### Q-N07-9 — provenance fields on `QuizCard` / `GlossaryTerm`

No copy string. Current: `GlossaryTerm` has an optional `source?: string` (`glossary.ts:3-10`); `QuizCard` still has only `id/front/back/equation/topic/kind/lang` (`quizbank.ts:9-17`).

Decision: **HOLD** — schema decision (N02/Q-N05-1), not a wording item; no field invented here.

### Q-N07-10 — glossary CS defects (N05-owned en route)

Old defective (from the N07 report at `fe554ab`):

- `cosmic-ray-knee` CS: `… nebo přechod ke galaktickému původu, je sporné` (EN says Galactic→extragalactic).
- `pair-instability-mass-gap` CS: missing the EN clause `so stars leave no remnant there`.

Current at HEAD `44ab6ba` (verbatim):

- `cosmic-ray-knee` CS: `Zlomy ve spektru kosmického záření u ~3×10¹⁵ eV (koleno) a ~4×10¹⁸ eV (kotník); zda jde o konce galaktických složek, nebo přechod od galaktického k extragalaktickému původu, je sporné.`
- `pair-instability-mass-gap` CS: `Předpovězená mezera (zhruba 50–130 M☉, hrany sporné), kde pár-vá nestabilita zhrouceného jádra zabrání vzniku černé díry, takže tam hvězdy nezanechají žádný pozůstatek.`

Decision: **NO-OP (already applied at HEAD)** — both defects are gone; nothing to patch. The EN cards are unchanged.

## Applied diff (`patch.diff`, 1 file, 3 strings)

```diff
@@ -120,18 +120,18 @@ const CONCEPT_SEEDS: ConceptSeed[] = [
-  { id: "wimp-nulls", … U ADMX totéž platí pro DFSZ při 3,27–3,34 μeV za SHM ρ = 0,45 GeV/cm³." },
+  { id: "wimp-nulls", … U ADMX totéž platí pro DFSZ při 3,27–3,34 μeV (90% CL) za SHM ρ = 0,45 GeV/cm³." },
-  { id: "cr-knee", … Jedna galaktická složka nestačí nad ~2×10¹⁶ eV; rozhodne složení měřené přes Xmax (např. lehké He/CNO u second knee)." },
+  { id: "cr-knee", … Zda zlomy znamenají konce galaktických složek, nebo galakticko-extragalaktické předání, je sporné: podle jednoho modelu jediná galaktická složka spektrum nad ~2×10¹⁶ eV nevysvětlí a druhá komponenta dá He/CNO-dominantní složení nad second knee, zatímco světový průměr Auger+TA klade předání až k ankle." },
-  { id: "direct-detection-curve", … zatímco XENONnT má minimum 1,7×10⁻⁴⁷ cm² při 30 GeV/c² — čísla …
+  { id: "direct-detection-curve", … zatímco XENONnT má minimum 1,7×10⁻⁴⁷ cm² při 30 GeV/c² (90% CL, SI) — čísla …
```

(`…` marks unchanged context; the full verbatim hunks are in `patch.diff`.)

## Verification (pasted outputs, scratch)

```
$ cd webapp && nice -n19 npx vitest run --maxWorkers=1 src/lib/learn src/lib/astro
 Test Files  7 passed (7)
      Tests  155 passed (155)

$ nice -n19 node webapp/scripts/check-science.mjs
Science regressions passed (21 assertions).
```

Derived artifact (`supabase/seed.sql`), regenerated in scratch only:

```
$ nice -n19 python3 scripts/seed_content.py --check
seed check FAIL: …/supabase/seed.sql differs from regenerated SQL (432327 vs 432549 B)

$ nice -n19 python3 scripts/seed_content.py
deck rebuilt: 208 cards (glossary 117, formulas 47, concepts 44)
wrote …/supabase/seed.sql (432549 B)

$ git diff --stat supabase/seed.sql
 supabase/seed.sql | 6 +++---
 1 file changed, 3 insertions(+), 3 deletions(-)   # exactly the 3 edited kb.* rows

$ git checkout -- supabase/seed.sql                 # reverted; not part of the deliverable patch
```

`seed.sql` is outside the N07 file ownership, so the patch does not contain it. **Coordinator follow-up:** regenerate `supabase/seed.sql` after applying `patch.diff`.

Patch checks (`git add -N webapp/src` instead of `.`, so the scratch `node_modules` symlinks do not enter the diff):

```
$ git apply --check --reverse patch.diff   # on the modified scratch tree
reverse-check OK
$ git -C .worktrees/pwa-ipad apply --check patch.diff   # forward, against HEAD, check only
forward-check on worktree HEAD OK
```

## Limits

- `kb.cr-knee` keeps `second knee ~10¹⁷ eV`, which has no in-repo source (Q-N07-2 still open).
- Halo-model conditions for LZ/XENONnT/PandaX need paper-body parameters (Q-N11-2), not restored here.
- No full gate suite, build or server was run; only the narrow checks above in scratch.
