# A4-COPY-WH — wormhole safe-copy patch (W1, W2, W5, W9)

- Worktree: `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `729ccf4` when the patch was generated. The worktree also carries concurrent uncommitted edits from other swarm nodes (`presets.ts`, `compact.ts`, `StudioCharts.tsx`, tests); they do not touch the four target sites, and `git apply --check` passes against the current worktree content (git offsets the `presets.ts` hunk because concurrent edits shifted lines). Line numbers below are HEAD numbers, as in N10's report.
- Input: `.ua/swarm-2026-12-07/agents/N10/report.md` (audit) and `N10/verification.md`.
- Authority: user-approved `Q-COPY` rule (c) — *minimal change, facts win*. Czech UI strings stay Czech; all existing facts and numbers preserved; no new claims.
- Output: `patch.diff` in this directory. It is NOT applied to the worktree (node is read-only outside this directory). `git apply --check` passes.
- No commit/push/install/server/full gates. `nice -n19` used for every command.

## Patch contents (4 items, 3 files, 6 lines)

| item | file:line | change |
|---|---|---|
| W5 | `webapp/src/lib/learn/timeline.ts:349` | ER=EPR stated as conjecture, bridge marked non-traversable, "not an observed tunnel" |
| W9 | `webapp/src/lib/studio/presets.ts:282` | `timemachine` blurb: regimes marked hypothetical + one NEC/chronology clause |
| W1 | `webapp/src/lib/learn/glossary.ts:70-71` | wormhole: hypothetical + no observation marker, conditional verb |
| W2 | `webapp/src/lib/learn/glossary.ts:259-260` | traversable wormhole: hypothetical + could + no observation marker |

## Per item

### W5 — `timeline.ts:349` ER = EPR (HIGH)

old:
```
"title": "ER = EPR: entanglement is geometry", "text": "Juan Maldacena and Leonard Susskind: Entangled particles are connected by a microscopic Einstein-Rosen bridge — ER = EPR — turning quantum entanglement into a statement about spacetime connectivity."
```
new:
```
"title": "ER = EPR: a conjectured bridge", "text": "Juan Maldacena and Leonard Susskind proposed, as a conjecture, that entangled particles might be connected by a microscopic, non-traversable Einstein-Rosen bridge — ER = EPR. The proposal links quantum entanglement to spacetime connectivity; it is not an observed tunnel."
```
Rationale: N10 found the entry stating a 2013 conjecture declaratively, with no conjecture/non-traversable marker, contradicting `quizbank.ts:118` ("Zůstává domněnkou, nikoli pozorovaným tunelem") and the design-system copy policy. The new text matches the quizbank standard (reported proposal + explicit "not an observed tunnel") and adds "non-traversable", which the ER bridge is.
Deviation from N10's sketch: N10 wrote "entangled black-hole pairs"; I kept the existing "entangled particles" because narrowing or widening the scope is a separate content decision, not a wording qualifier (minimal change; the app's quizbank card already says "každá provázaná dvojice"). The equation field `ER = EPR` is untouched (its KaTeX rendering issue is N06's finding, not a copy change).

### W9 — `presets.ts:282` `timemachine` blurb (MED-HIGH)

old:
```
blurb: "Dva režimy: Gödelův náklon kuželů za r_c a červí díra s tažením ústí. Exaktní SR účetnictví.",
```
new:
```
blurb: "Dva hypotetické režimy: Gödelův náklon kuželů za r_c a červí díra s tažením ústí. Exaktní SR účetnictví; červí díra vyžaduje narušení NEC a naráží na Hawkingovu ochranu chronologie.",
```
Rationale: the first visible text presented both regimes and "exact SR accounting" with no NEC/chronology caveat (the caveat existed only in the verify-row detail at `:299`). The skill contract requires time-machine copy itself to name the NEC/chronology-protection caveat. "hypotetické" is a one-word marker; the caveat is one clause. NEC terminology matches the existing verify detail ("narušení NEC") and "ochrana chronologie" matches `glossary.ts:66-68`.
Not changed: "Exaktní SR účetnictví" stays as-is. N10 suggested "Přesné SR účetnictví pro offset" to defuse the precision halo; that is a further wording decision (the exactness claim is true for the offset arithmetic), so it stays optional under Q-COPY.

### W1 — `glossary.ts:70-71` Wormhole (MED)

old EN:
```
A shortcut tunnel joining distant places or moments of spacetime; keeping one open needs exotic negative-energy matter nobody has.
```
new EN:
```
A hypothetical shortcut tunnel joining distant places or moments of spacetime; no wormhole has been observed, and keeping one open would need exotic negative-energy matter nobody has.
```
old CS:
```
Tunel-zkratka spojující vzdálená místa či okamžiky prostoru a času; otevřený vydrží jen s exotickou hmotou záporné energie, kterou nikdo nemá.
```
new CS:
```
Hypotetický tunel-zkratka spojující vzdálená místa či okamžiky prostoru a času; žádná červí díra nebyla pozorována a otevřený by vydržel jen s exotickou hmotou záporné energie, kterou nikdo nemá.
```
Rationale: present-tense definition read as an existing object; adds hypothetical + explicit no-observation marker and makes the exotic-matter requirement conditional ("would need" / "by vydržel"). Existing facts (shortcut, places/moments, exotic negative-energy matter) are preserved.
Kept per Q-COPY (c): the jocular "nobody has / nikdo nemá" tone (Q-N10-5 is still an open user decision), and no NEC/chronology expansion (N10's fuller sketch put the NEC burden on the traversable variant; the adjacent `traversable-wormhole` and `energy-condition` entries carry it).

### W2 — `glossary.ts:259-260` Traversable wormhole (MED)

old EN:
```
A wormhole whose throat has no horizon, so travellers can pass through and return, held open by exotic matter.
```
new EN:
```
A hypothetical wormhole whose throat has no horizon, so travellers could pass through and return, held open by exotic matter; no traversable wormhole has been observed.
```
old CS:
```
Červí díra, jejíž hrdlo nemá horizont, takže jí cestovatelé mohou projít a vrátit se; otevřenou ji drží exotická hmota.
```
new CS:
```
Hypotetická červí díra, jejíž hrdlo nemá horizont, takže by jí cestovatelé mohli projít a vrátit se; otevřenou by ji udržela exotická hmota. Žádná průchozí červí díra nebyla pozorována.
```
Rationale: "can pass through and return" stated a capability; now hypothetical scope, conditional mood, and an explicit no-observation sentence. Exotic matter stays named.
Not added (flagged as optional below): N10's "Morris–Thorne model" scoping and the explicit null-energy-condition clause; the `energy-condition` entry already states that a traversable wormhole must break the NEC at the throat.

## Verification

- `git apply --check --verbose .ua/swarm-2026-12-07/agents/A4-COPY-WH/patch.diff` → `Checking patch webapp/src/lib/learn/timeline.ts... Checking patch webapp/src/lib/studio/presets.ts... Checking patch webapp/src/lib/learn/glossary.ts...` exit 0 (APPLY-CHECK OK).
- Added-line literal check (python): 6 added lines; all double-quoted literals balanced; no backslashes in any new string → safe inside the existing double-quoted TS string literals.
- Not run: oxlint on changed files (the patch is unapplied and this node may not write the source files; oxlint has no stdin mode), KaTeX render check (no equation string changed), build/vitest/pytest/`seed_content.py --check` (forbidden by node scope).
- After applying, the coordinator should run: `nice -n19 <python> scripts/seed_content.py` (see below), `nice -n19 webapp/node_modules/.bin/oxlint webapp/src/lib/learn/timeline.ts webapp/src/lib/learn/glossary.ts webapp/src/lib/studio/presets.ts`, and the learn vitest suite.

## Required follow-up after applying (derived artifact)

`supabase/seed.sql` is generated from these TS sources by `scripts/seed_content.py` ("never edit seed.sql by hand; regenerate it after any content change"). The old strings are mirrored at `supabase/seed.sql:360,423,528,561,624`. The last content commit `df5254d` regenerated seed.sql together with the glossary change, so the patch alone would leave `seed_content.py --check` red. This node could not include the regenerated SQL (only `report.md` + `patch.diff` are writable here); the coordinator must regenerate after applying.

## Stayed flagged (not patched)

Warp-track and adjacent rows were left alone per the node instruction (physics decision needed / outside scope):

- **A1** `timeline.ts:191` Alcubierre, **A2** `:330-331` Van den Broeck, **A3** `:332-333` Natário, **A5** `:336-337` Bobrick–Martire — warp-drive framing needs a physics decision (hypothetical/no-observation marker, exotic-matter caveat). A4 (`:334-335`) is PASS.
- **W6** `timeline.ts:342` Morris–Thorne–Yurtsever and **W7** `:343` Visser (`warp` track) — W6 still lacks the chronology-protection caveat N10 flagged MED-HIGH; full rewording is a Q-COPY decision.
- **A6** `glossary.ts:64-65` closed timelike curve ("permitted by exact solutions") — needs a decision on mathematical vs physical permissibility.
- **W10** `presets.ts:299` verify detail (chronology append optional), **W11** `:305-306`, **W12** `:324-326` (tone Q-N10-5), **W14** `quizbank.ts:117`, **W15** `:118` (optional "neprůchozím"), **W16** `:119`, **W17** `paper-catalog.json:4282` ("certifičnost" meaning unknown — Q-N10-4, do not guess), **W18** `:4747`, **W19** `RoadmapPage.tsx:95-96`.
- **Q-N10-1** length cost, **Q-N10-2** `contested` classification (N04 dependency), **Q-N10-3** absent Simpson–Visser / Damour–Solodukhin / GW-echo coverage, **Q-N10-4** "certifičnost", **Q-N10-5** jocular tone, **Q-N10-6** Bobrick–Martire source sense.
