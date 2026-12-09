# B7-GLOSSARY — `GlossaryTerm.source` field + evidence-backed source strings

- Node: B7-GLOSSARY, implementation child of the pwa-ipad session. Inputs: N05
  audit (`agents/N05/report.md`), N11 evidence matrix (`agents/N11/report.md`).
- Worktree: `.worktrees/pwa-ipad`, HEAD `36ff34f`. Pre-existing dirty files
  (`server/auth.py`, `server/tests/test_auth.py`) are foreign work and were not
  touched.
- Deliverables: this report + `patch.diff` (unapplied). `patch.diff` was
  generated against `webapp/src/lib/learn/glossary.ts` at HEAD and verified with
  `git apply --check`.
- Terminal state: **complete as patch; application and seed regeneration are the
  coordinator's**.

## 1. Decision

- Field name/type: optional `source?: string` on `GlossaryTerm` (the N05
  recommendation for Q-N05-1). No `contested`, `formula`, `related` or
  `src_url` field is added.
- **No contested flags were added anywhere.** Entries whose evidence section is
  contested (O6-10 pair-instability, O6-23 cosmic-ray knee) receive only a
  `source` string; a contested flag needs a contested pair and N04 semantics.
- Definitions are untouched. Every entry hunk only appends `source` after the
  existing `definitionCS`.

## 2. Interface change

`webapp/src/lib/learn/glossary.ts:3-9`

```ts
// old
export interface GlossaryTerm {
  id: string;
  termEN: string;
  termCS: string;
  definitionEN: string;
  definitionCS: string;
}

// new (one line added)
export interface GlossaryTerm {
  id: string;
  termEN: string;
  termCS: string;
  definitionEN: string;
  definitionCS: string;
  source?: string;
}
```

The field is optional, so no existing entry or consumer breaks. Consumers today:
`quizbank.ts:145-148` (reads `termEN`/`definitionEN` only), `quizbank.test.ts`,
and `scripts/seed_content.py` (field extraction of named keys only).

## 3. Entries patched (11)

`old` is the entry tail before the change; `new` appends the source string.
Only the tail shown changes — definitions stay byte-identical.

| # | id | old tail | new source | Evidence (file:line) |
|---|---|---|---|---|
| 1 | `lambda-cdm` | `…zrychluje." },` | `X01-6: Ω_c h^2 = 0.120 ± 0.001 (Planck, arXiv:1807.06209)` | `.ua/swarm-2026-12-07/reports/W7-X01.md:150` (`Ω_c h^2 = 0.120 ± 0.001`), `:176-177` (Planck `arXiv:1807.06209`) |
| 2 | `core-cusp-problem` | `…„too-big-to-fail“." },` | `O6-22: below ~1 Mpc and ~10^11 solar masses; unresolved as of the 2017 review (Bullock & Boylan-Kolchin, arXiv:1707.04256)` | `W7-O6.md:167` (`below ~1 Mpc and ~10^11 solar masses`), `:168` (`As of the 2017 review`), `:170` (`arXiv:1707.04256`, Bullock & Boylan-Kolchin) |
| 3 | `jwst-early-massive-galaxies` | `…z UV-výběrů." },` | `O6-21: >10^10 solar masses at 7.4 < z < 9.1, 500–700 Myr after the Big Bang (Labbé et al., arXiv:2207.12446)` | `W7-O6.md:159` (`500–700 Myr after the Big Bang`), `:161` (`>10^10 solar masses`, `7.4 < z < 9.1`), `:163` (`arXiv:2207.12446`) |
| 4 | `tests-of-general-relativity` | `…4,7×10⁻²³ eV/c²." },` | `O6-11: m_g ≤ 4.7×10^-23 eV/c^2 (90% credible), arXiv:1903.04467` | `W7-O6.md:87` (`m_g ≤ 4.7×10^-23 eV/c^2 (90% credible)`), `:89` (`arXiv:1903.04467`) |
| 5 | `dynamical-dark-energy` | `…se supernovami podle vzorku." },` | `DESI DR2, arXiv:2503.14738 (3.1σ DESI BAO + CMB; 2.8–4.2σ with supernovae)` | `W7-O6.md:22` (`3.1σ for DESI BAO + CMB`, `2.8–4.2σ with supernovae`); `webapp/src/data/paper-catalog.json:4612` (`3,1σ`, `2,8–4,2σ`), `:4599` (`arXiv:2503.14738`) |
| 6 | `dormant-black-hole` | `…ve vzdálenosti 590 pc." },` | `Gaia BH3, arXiv:2404.10486` | `paper-catalog.json:5269` (`32,70 ± 0,82 M☉`, `590 pc`), `:5255` (`arXiv:2404.10486`) |
| 7 | `wimp` | `…nevylučovala WIMP obecně." },` | `LZ, arXiv:2410.17036` | `webapp/src/data/recent-results.json:77` (`2,2×10⁻⁴⁸ cm² @ 90 % CL pro 40 GeV/c²`), `:80` (`arXiv:2410.17036`) |
| 8 | `direct-detection` | `…jediné univerzální číslo." },` | `LZ, arXiv:2410.17036` | same as #7 |
| 9 | `axion` | `…ne axionů obecně." },` | `ADMX, arXiv:2408.15227` | `recent-results.json:104` (`3,27–3,34 μeV`, `90 % CL`, `0,45 GeV/cm³`), `:107` (`arXiv:2408.15227`) |
| 10 | `pair-instability-mass-gap` | `…žádný pozůstatek." },` | `O6-10: published gap predictions ~50–120 Msun and ~50–130 Msun (arXiv:2509.04151, arXiv:2510.18867)` | `W7-O6.md:79` (`~50–120 Msun` and `~50–130 Msun`), `:82` (both arXiv ids) |
| 11 | `cosmic-ray-knee` | `…je sporné." },` | `O6-23: knee ~3×10^15 eV, ankle ~4×10^18 eV (Thoudam et al., arXiv:1605.03111)` | `W7-O6.md:173` (`knee at ~3×10^15 eV`, `ankle at ~4×10^18 eV`, "energies as stated by Thoudam et al."), `:177` (`arXiv:1605.03111`) |

Rule applied to every string above: only tokens/values that exist verbatim in
the cited in-repo file are restated (`Msun`, `solar masses`, `h^2`, etc. are
kept in the evidence file's own spelling). Where the evidence uses a different
notation than the glossary (e.g. `h^2` vs `h²`), the source string follows the
evidence file, not the glossary.

## 4. Entries skipped and why

117 entries total; 11 now carry `source`; 106 skipped.

Candidates with digits that were checked and skipped:

- `hubble-tension` — three ladder values are exact in-repo (73.04 ± 1.04
  `paper-catalog.json:4595`; 73.24 ± 1.74 `:726`; 74.03 ± 1.42 `:930`), but
  `67.36 ± 0.54`, `8.4 %` and `4.9σ` are **not** verbatim in-repo (catalog
  `:1054` and `W7-O6.md:15` have `67.4 ± 0.5` and ~5σ). Partial exactness only →
  skipped rather than add a source that silently covers half the numbers.
- `tov-limit` — `2.0–2.3 M☉` exists only in derived content
  (`quizbank.ts` `kb.tov`, `seed.sql`), not in an evidence file → skipped.
- `hawking-radiation` — `61 nK` exists only in derived content (`quizbank.ts`)
  and `W7-F21.md` (a Czech-copy audit quoting quizbank, itself older than
  HEAD), not evidence → skipped.
- `radius-valley` — `~1.8`, `~1.4`, `~2.4 R⊕` are verbatim at `W7-O6.md:94`,
  but they are the problem-statement framing across competing models, not one
  attributable source → skipped (a single source string would misattribute).
- `super-earth-formation` — `10–100 days` is verbatim at `W7-O6.md:122`, same
  framing issue, no single attributable source → skipped.
- `supermassive-black-hole-seed` — `~10`, `~10^4–10^5`, `~10^9 M☉` at
  `W7-O6.md:66` are attributed to different works in one sentence (Inayoshi
  review, BRAHMA/Bhowmick, UHZ1/Natarajan) → skipped to avoid a false single
  attribution.
- `hierarchical-merging` (`14 %`, `70 %`), `baryon-acoustic-oscillations`
  (`150 Mpc`), `recombination` (`z ≈ 1100`, `380 000 let`), `lithium-problem`
  (`3–4×`), `magnetar` (`10¹⁴–10¹⁵ G`) — exact numbers were not located
  verbatim in the in-repo evidence files searched → skipped.
- `chandrasekhar-limit` (`1.4 M☉`) — the only in-repo `1,4 M_sun` hits are
  unrelated neutron-star radius context (`paper-catalog.json:2631`, `:4169`) →
  skipped.
- `photon-sphere` (1.5), `isco` (6 GM/c²), `virial-theorem` (2K + U = 0),
  `energy-condition` (ρ + p_r ≥ 0), `parsec` (3.26 ly), `light-year`
  (9.5 trillion km), `cmb` (2.7 K), `big-bang-nucleosynthesis` (helium-4),
  `standard-siren` (GW170817 is an event name, not a measured value) —
  definitional constants, names or formulas with no evidence-base source →
  skipped.
- All remaining entries have no digits in either definition, so there is no
  in-repo number to anchor a source to → skipped (e.g. `dark-matter`,
  `dark-matter-detection`, `primordial-black-hole`, `hubble-constant`,
  `black-hole-information-paradox`, `singularity-resolution`).

## 5. Verification performed

- `git apply --check .ua/swarm-2026-12-07/agents/B7-GLOSSARY/patch.diff` at HEAD
  `36ff34f` → **OK** (check only, nothing applied to the worktree).
- `oxlint -c webapp/.oxlintrc.json` on a patched copy in the pre-approved temp
  dir: exit 0, output **identical** to the unpatched copy (no new findings).
- `scripts/seed_content.extract_array()` on the patched copy: **117 rows, 117
  unique ids, 11 rows with `source`** — the seed parser accepts the extra field.
- `npx vitest run --maxWorkers=1 src/lib/learn` (baseline, patch unapplied):
  **2 files, 12 tests passed**.
- Not run (forbidden): build, `tsc`, full pytest, check-docs, check-contrast,
  Playwright, servers. The patch carries no compile/test evidence beyond the
  checks above.

## 6. Notes for the coordinator

- **Seed must be regenerated.** `scripts/seed_content.py` embeds
  `sha256(glossary.ts)` in the seed manifest (`supabase/seed.sql:8`), so
  `seed_content.py --check` will fail until the seed is regenerated. Row
  content is unchanged: `glossary_rows` emit only id/term/text
  (`seed_content.py:406-422`).
- **Per-entry source does not reach the DB.** `public.glossary_terms` has no
  per-entry source column; `source_ref` is table-level
  (`supabase/migrations/20261209000000_content_schema.sql:78`). If the DB
  should carry the per-entry source, that is a separate schema decision.
- **Docs drift (pre-existing + new).** `docs/guides/user/learn.md:74-80`
  documents `GlossaryTerm` without `source` (and says 82 terms although the
  file has 117). Not updated here; outside this patch's scope.
- `patch.diff` has plain `---/+++` headers (no `diff --git` line);
  `git apply` accepts it, `git am` would not.
- N05's sketch (`agents/N05/patch.diff`) used the same format; this patch
  supersedes it for the entries listed in §3 and must still not be applied
  blindly together with N11's definition-text hunks (same context lines).
