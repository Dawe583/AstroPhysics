# N10 — Wormhole safe-copy audit

- Worktree: `.worktrees/pwa-ipad` (branch `pwa-ipad`). HEAD drifted during audit
  (`fe554ab` at start → `5da507a` at line re-verification, coordinator commits);
  all line numbers below were re-measured at `5da507a` and matched.
- Scope: read-only audit of wormhole copy in glossary, timeline (incl. `warp`
  track), Studio presets (`wormhole`, `timemachine` wormhole mode), learn cards,
  plus adjacent surfaces found by scan (paper catalog annotations, `RoadmapPage`,
  `StudioCharts`). Only this report was written. No commit/push/install/server/gates.
- Inputs read: `papers/astrophysics-roadmap.tex:47,100-101` (N10 contract:
  *no wormhole observation claimed; invalidated lambda excluded; EHT not
  overstated; echoes null vs disputed separated*; stop if source status cannot
  be established), `papers/astrophysics-design-system.tex:134` (copy policy:
  *hypothetical / model-dependent / contested / no observation / unknown* must
  survive translation; `Q-COPY`, `Q-COPY1–Q-COPY6` are user decisions), and
  `~/.claude/skills/astrophysics-black-holes-wormholes/SKILL.md:45-54,56-72`
  (Morris–Thorne preset must state exotic matter is required and never imply
  buildability from ordinary matter; time-machine copy must name the NEC /
  chronology-protection caveat, not just the offset arithmetic).

## Verdict (summary)

No sentence found claims an **observed** wormhole. The exotic-matter / NEC
caveat is already present in most preset and learn-card copy. The real risks are
framing gaps: a conjecture stated declaratively (timeline ER=EPR), a
time-machine regime whose blurb carries no caveat at first read (Studio
`timemachine`), and generic present-tense definitions that present hypothetical
traversable travel as a capability. Two hunted N10 topics have **no copy at
all**: Simpson–Visser, Damour–Solodukhin, gravitational-wave echoes (0 hits) —
absence, not overstatement. Dependency N04 is missing
(`.ua/swarm-2026-12-07/agents/N04/` does not exist in this worktree) and both
catalog wormhole entries lack a `contested` field — classification stays open
(Q-N10-2). Source status is locally established from catalog provenance only
(Morris–Thorne–Yurtsever 1988, DOI 10.1103/PhysRevLett.61.1446, theoretical
construction; Maldacena–Susskind 2013, arXiv:1306.0533, stated conjecture);
no live external re-fetch was in this node's scope.

Risk key: **HIGH** = hypothesis/feasibility stated as established at first
read · **MED** = hypothetical/NEC/chronology qualifier missing in the entry ·
**LOW** = qualifier implicit, polish only · **PASS** = reviewed, no change
proposed (some PASS rows are templates for fixing others).

All proposed wordings are **sketches only** under `Q-COPY`; coordinator/user
decides. Czech UI proposals stay Czech; timeline/glossary English proposals
stay English. No `patch.diff` is attached on purpose: the wording is
unapproved, so an apply-ready diff would overstate its status.

## Main table — wormhole copy proper

| # | file:line | current sentence (quote, shortened only where marked …) | risk | proposed safer wording (sketch, Q-COPY) |
|---|---|---|---|---|
| W1 | `webapp/src/lib/learn/glossary.ts:70-71` | EN: "A shortcut tunnel joining distant places or moments of spacetime; keeping one open needs exotic negative-energy matter nobody has." CS: "Tunel-zkratka spojující vzdálená místa či okamžiky prostoru a času; otevřený vydrží jen s exotickou hmotou záporné energie, kterou nikdo nemá." | MED — generic present tense presents wormholes as existing things; conflates all wormholes with *traversable* ones (non-traversable ER bridges are solutions needing no exotic matter held open), and "moments" smuggles time travel with no NEC/chronology note. "kterou nikdo nemá / nobody has" frames it as a stock shortage, not unknown existence. | EN: "A hypothetical shortcut tunnel in solutions of the equations of relativity, joining distant places or moments of spacetime; no wormhole has been observed. A traversable variant could be held open only by exotic negative-energy matter violating the energy conditions, whose existence in the required form is not known." CS: "Hypotetický tunel-zkratka v řešeních rovnic relativity, spojující vzdálená místa či okamžiky prostoru a času; žádná červí díra nebyla pozorována. Průchozí variantu by otevřenou mohla držet jen exotická hmota se zápornou energií porušující energetické podmínky, jejíž existence v potřebné formě není známa." |
| W2 | `webapp/src/lib/learn/glossary.ts:259-260` | EN: "A wormhole whose throat has no horizon, so travellers can pass through and return, held open by exotic matter." CS: "Červí díra, jejíž hrdlo nemá horizont, takže jí cestovatelé mohou projít a vrátit se; otevřenou ji drží exotická hmota." | MED — "can pass through and return" states a capability; no hypothetical/no-observation marker; exotic matter named but NEC violation and the "return" (time-machine) path carry no chronology caveat. | EN: "In the hypothetical Morris–Thorne model, a wormhole whose throat has no horizon: travellers could (in the model) pass through and return. The construction requires exotic matter violating the null energy condition, such matter is not known, and no traversable wormhole has been observed." CS: "V hypotetickém Morrisově–Thorneově modelu červí díra, jejíž hrdlo nemá horizont: cestovatelé by jí (v modelu) mohli projít a vrátit se. Konstrukce vyžaduje exotickou hmotu porušující nulovou energetickou podmínku, taková hmota není známa a žádná průchozí červí díra nebyla pozorována." |
| W3 | `webapp/src/lib/learn/glossary.ts:262-263` | EN: "The original bridge in the maximally extended Schwarzschild geometry, joining the interiors of black holes — but it pinches off before anything can cross." CS: "Původní most v maximálně rozšířené Schwarzschildově geometrii, spojující vnitřky černých děr — ale sevře se dřív, než jím cokoli projde." | PASS/LOW — correctly non-traversable and scoped to the (mathematical) maximal extension. Optional append only. | No change needed. Optional EN append: "…— a mathematical solution, not an observed object." CS: "…(matematické řešení, ne pozorovaný objekt)." |
| W4 | `webapp/src/lib/learn/glossary.ts:265-266` | EN: "A rulebook for sensible matter: it demands ρ + p_r ≥ 0 …; a traversable wormhole must break it at the throat." CS analog. | LOW — conditional definition, factually right; alone it doesn't say the breaking matter is unobserved. Acceptable as a cross-reference term. | Optional end-clause CS: "…; hypotetický model průchozí červí díry ji musí v hrdle porušit exotickou hmotou, která není známa." EN: "…a (hypothetical) traversable wormhole must break it at the throat with exotic matter that is not known." |
| W5 | `webapp/src/lib/learn/timeline.ts:349` | Title: "ER = EPR: entanglement is geometry". Text: "Juan Maldacena and Leonard Susskind: Entangled particles are connected by a microscopic Einstein-Rosen bridge — ER = EPR — turning quantum entanglement into a statement about spacetime connectivity." | **HIGH** — declarative present states a conjecture as an established connection. No "conjecture/hypothesis", no "non-traversable". Contradicts the app's own stronger surfaces (quizbank W15, catalog W16) and design-system copy policy. | Title sketch: "ER = EPR: a conjectured bridge". Text: "Juan Maldacena and Leonard Susskind proposed, as a conjecture, that entangled black-hole pairs might be connected by a microscopic, non-traversable Einstein-Rosen bridge — ER = EPR. The proposal identifies entanglement with spacetime connectivity; it is not an observed tunnel and implies no traversable shortcut." |
| W6 | `webapp/src/lib/learn/timeline.ts:342` | "Mike Morris, Kip Thorne and Ulvi Yurtsever: A throat with no horizon that travellers could pass through and return from — and, once the mouths are moved relative to each other, a time machine; held open only by exotic matter." (title "Traversable wormholes", track `warp`) | MED-HIGH — "could pass" is conditional and exotic matter is named, but no hypothetical/no-observation marker, and the time-machine clause asserts the construction yields a time machine with **no chronology-protection caveat in the entry** (skill: time-travel copy must name NEC/chronology-protection, not just the build). | "Mike Morris, Kip Thorne and Ulvi Yurtsever: In their hypothetical model, a throat with no horizon could be passed through and returned from, and moving the mouths relative to each other would (in the model) produce a time-machine offset. It could be held open only by exotic matter violating the NEC, and Hawking's chronology-protection conjecture argues quantum effects would destroy such a time machine before it could run. No traversable wormhole has been observed." (Shortening for timeline format = Q-COPY.) |
| W7 | `webapp/src/lib/learn/timeline.ts:343` | "Matt Visser: A systematic construction of traversable wormhole spacetimes, pinning down the throat geometry and exactly where the exotic matter has to sit." | LOW-MED — "construction of spacetimes" is mathematical-model language and exotic matter is located, but "hypothetical/model" is never said; title repeats W6's unqualified form. | "Matt Visser: A systematic construction of hypothetical traversable-wormhole spacetimes (mathematical models), pinning down the throat geometry and exactly where the exotic matter would have to sit." |
| W8 | `webapp/src/lib/learn/timeline.ts:338` | "Albert Einstein and Nathan Rosen: The maximally extended Schwarzschild geometry contains a bridge between black-hole interiors — a wormhole, but a non-traversable one." | PASS — scoped to the geometry, non-traversable stated. No change. | — |
| W9 | `webapp/src/lib/studio/presets.ts:282` | `timemachine` blurb: "Dva režimy: Gödelův náklon kuželů za r_c a červí díra s tažením ústí. Exaktní SR účetnictví." | MED-HIGH — first visible text presents the wormhole regime and "exact SR accounting" with no NEC/chronology caveat; arithmetic exactness lends credibility to feasibility (precision halo). Caveat exists only in a verify-row detail (W10). Skill explicitly requires the caveat in time-travel copy, not only in offset arithmetic. | "Dva hypotetické režimy: Gödelův náklon kuželů za r_c a model červí díry s tažením ústí. Přesné SR účetnictví pro offset; wormhole režim předpokládá porušení NEC a naráží na Hawkingovu ochranu chronologie — není to prokázaná realizace stroje času." |
| W10 | `webapp/src/lib/studio/presets.ts:299` | Verify row "zákon offsetu červí díry", detail: "Δτ = 2T(1−1/γ) při β = 0,9; vyžaduje narušení NEC" | LOW — NEC caveat present (good); chronology protection absent. Row is a formula check (Δτ anchor 2,2564… verified by skill), not an existence claim. | Optional detail append CS: "; Hawkingova ochrana chronologie takový stroj času zpochybňuje". |
| W11 | `webapp/src/lib/studio/presets.ts:305-306` | Title "Morris-Thorne červí díra"; blurb "Pro b(r) = r₀^(p+1)/r^p platí flare-out pro KAŽDÉ p a narušení NEC je nevyhnutelné." | LOW/PASS — model-scoped formula, NEC unavoidable stated in blurb (satisfies skill). Only gap: the word "hypothetical" never appears on the preset. | Optional blurb prefix CS: "Hypotetický Morrisův–Thorneův model: pro b(r) = … platí flare-out pro KAŽDÉ p a narušení NEC je nevyhnutelné." |
| W12 | `webapp/src/lib/studio/presets.ts:324-326` | Detail rows: "hrdlo se rozevírá: průchozí krk, ne horizont" · "= (b′(r₀)−1)/(8πr₀²) — narušení nulové energetické podmínky" · "exotickou hmotu nikdo neskladuje" | LOW — geometry/NEC rows are model statements, no feasibility claim. Row 326's joke phrasing ("nobody stocks it") understates "not known to exist in required form"; tone choice is Q-COPY (Q-N10-5). | Row 326 sketch CS: "exotická hmota porušující NEC není v potřebné formě známa". Rows 324-325: no change. |
| W13 | `webapp/src/components/viz/StudioCharts.tsx:124` | Subtitle: "r₀ = … m; flare-out ∀p, NEC vždy < 0." | PASS — chart subtitle is formula-scoped, no existence/feasibility claim. | — |
| W14 | `webapp/src/lib/learn/quizbank.ts:117` | "Tunel drží otevřené hrdlo bez horizontu; rozevírat se musí podmínkou flare-out b′(r₀) < 1, a žádný tvar hrdla to neobejde — exotická hmota je nutnost, ne volba." | LOW-MED — exotic-matter necessity is emphatic (good), but the card presents the hypothetical tunnel in generic present tense with no "model / not observed" marker. | Prefix sketch CS: "V hypotetickém Morrisově–Thorneově modelu tunel drží otevřené hrdlo bez horizontu; …" (rest unchanged). |
| W15 | `webapp/src/lib/learn/quizbank.ts:118` | "Maldacena a Susskind navrhli, že každá provázaná dvojice je spojena mikroskopickým Einsteinovým–Rosenovým mostem: provázanost a geometrie by byly dvě tváře téže věci. Zůstává domněnkou, nikoli pozorovaným tunelem." | PASS (template) — reported-proposal scope + explicit "conjecture, not an observed tunnel". This is the wording standard W5 should match. Residual nit only: non-traversability not spelled out. | Optional insert CS: "…mikroskopickým **neprůchozím** Einsteinovým–Rosenovým mostem…". |
| W16 | `webapp/src/lib/learn/quizbank.ts:119` | "Vztah ρ + p_r = (b′(r₀) − 1)/(8πr₀²) dává v hrdle při splnění flare-out nutně zápornou hodnotu, takže tunel žádá exotickou hmotu porušující nulovou energetickou podmínku; volba tvaru p to neodstraní." | LOW/PASS — derivation-scoped, NEC/exotic necessity exact. Title "Proč průchozí červí díra potřebuje zápornou energii" presupposes the generic object, normal for a formula card. | Optional title CS: "Proč **hypotetická** průchozí červí díra potřebuje zápornou energii". |
| W17 | `webapp/src/data/paper-catalog.json:4282` (entry starts :4267, Maldacena–Susskind 2013) | "Hypotéza ER=EPR: provázané dvojice černých děr jsou spojené Einsteinovou–Rosenovou červí dírou; certifičnost (complementarita horizontů) formulována jako ekvivalence provázanosti a geometrie. Propojuje informační paradox, firewall debatu a geometrii entanglementu v jedné přesné formulaci (mosty jsou neprůchozí — jde o identitu provázanosti a geometrie, ne o průchozí tunel)." | LOW on science — opens with "Hypotéza" and closes with the exemplary "(mosty jsou neprůchozí … ne o průchozí tunel)". Mid-clause declaratives sit inside hypothesis scope. Separate wording defect: "certifičnost" is not a standard Czech term and its intended meaning cannot be established locally (Q-N10-4). `contested` flag absent (Q-N10-2). | Science wording: no change needed. Flag "certifičnost (complementarita horizontů)" for coordinator/author intent before any rewrite; do not guess a replacement here. |
| W18 | `webapp/src/data/paper-catalog.json:4747` (Morris–Thorne–Yurtsever 1988) | "Základní práce o průchozích červích dírách: hrdlo vyžaduje exotickou hmotu s negativní energií (porušení slabých energetických podmínek), časová manipulace přes relativní pohyb ústí vede ke strojům času a Hawkingovu chronology-protection argumentu. Standardní referenční konstrukce traversable wormhole." | LOW/PASS — describes the paper's argument; exotic matter **and** chronology protection both named (stronger than timeline W6). "vede ke strojům času" is acceptable inside a paper summary. | Optional prefix CS: "Základní teoretická práce o hypotetických průchozích červích dírách: …" |
| W19 | `webapp/src/pages/RoadmapPage.tsx:95-96` | "Warp-drive, červí díry a struny přicházejí až po zvládnutí relevantní matematiky a etablované fyziky." | LOW — in context this is curriculum sequencing ("phases build on each other"), not a claim that such objects will exist or be built. Ambiguous verb only. | Optional CS: "…**probírají se** až po zvládnutí relevantní matematiky a etablované fyziky." (Only if coordinator wants the sequencing reading made explicit.) |

## Adjacent rows — timeline `warp` track and time-machine glossary
(same hypothetical/exotic-matter risk class; warp drives are not wormholes, flagged separately so coordinator can scope them in or out)

| # | file:line | current sentence | risk | proposed safer wording (sketch, Q-COPY) |
|---|---|---|---|---|
| A1 | `webapp/src/lib/learn/timeline.ts:191` (id `:186`) | "Miguel Alcubierre: A GR solution that moves a bubble faster than light — at the cost of negative energy density." | MED — "GR solution" scopes it mathematically and negative energy is named, but "moves … faster than light" reads as propulsion capability; no hypothetical/no-observation marker. | "Miguel Alcubierre: A hypothetical GR solution in which a bubble moves faster than light — at the cost of negative energy density; no such drive has been observed or built." |
| A2 | `webapp/src/lib/learn/timeline.ts:330-331` | "Chris Van Den Broeck: A warp bubble with a much larger interior but a thinner wall sharply reduces the total energy requirement, though it remains negative." | LOW-MED — "cheaper/reduces the energy requirement" frames an engineering optimization path; the negative-energy caveat is present but no exotic/unobserved marker. | "…sharply reduces the (still negative) energy requirement of the hypothetical metric, though it remains negative-energy exotic matter." |
| A3 | `webapp/src/lib/learn/timeline.ts:332-333` | "José Natário: A warp metric whose moving observers have zero spatial expansion, showing that superluminal travel in general relativity does not require space to be expanded behind the ship." | MED — "showing that superluminal travel … does not require…" is a metric property, but standalone it implies GR permits physical superluminal travel; no exotic-matter caveat in-entry. | "José Natário: A warp metric (mathematical model) whose moving observers have zero spatial expansion — a property of the metric; the spacetime still requires exotic matter, and no superluminal travel has been observed." |
| A4 | `webapp/src/lib/learn/timeline.ts:334-335` | "Francisco Lobo and Matt Visser: Warp-drive spacetimes unavoidably violate the energy conditions, and quantum inequalities then limit how much negative energy can be sustained." | PASS — exemplary caveat. | — |
| A5 | `webapp/src/lib/learn/timeline.ts:336-337` | "Alexey Bobrick and Gianni Martire: A general classification of warp-drive spacetimes that separates physically realisable metrics from those that require exotic matter." | MED — "physically realisable metrics" can be misread as "some warp drives are buildable"; the technical sense (classification by energy conditions) is not given, and source scope was not re-verified in this node (Q-N10-6). | Sketch pending source check: "…separating warp-drive metrics by whether they require exotic matter; no superluminal warp drive is physically established." |
| A6 | `webapp/src/lib/learn/glossary.ts:64-65` (+ `:67-68`) | EN: "A worldline looping back into its own past, a time machine permitted by certain exact solutions of relativity." CS analog. (`chronology-protection` at :67-68 correctly says "Hawking's conjecture / Hawkingova domněnka".) | MED — "permitted by exact solutions" is mathematical permissibility that reads as physical permission; the chronology caveat lives in a separate term, unlinked in-sentence. | EN append: "…; mathematical permissibility in a solution is not physical realizability, and Hawking's chronology-protection conjecture argues quantum effects destroy such machines." CS append: "…; matematická přípustnost v řešení není fyzikální realizovatelnost a Hawkingova ochrana chronologie tvrdí, že kvantové efekty takové stroje ničí." |
| A7 | `webapp/src/lib/learn/quizbank.ts:50` and `:104` | ALC back: "Bublina stlačuje prostor vepředu a roztahuje vzadu; energetický účet záporný (exotická hmota)." · concept: "Bublina stlačuje prostor vepředu; účet E = −v²R²/(36Δ) je záporný a porušuje Ford-Roman o řády." | LOW — metric description in present tense, but negative/exotic accounting named in both. | Optional CS prefix: "V hypotetické Alcubierrově metrice bublina stlačuje…" |
| A8 | `webapp/src/lib/studio/presets.ts:333` | `warp-bubble` blurb: "…plus Fordův–Romanův limit, který tenké stěny nevyhnutelně lámou." | PASS — caveat in the blurb itself (the pattern W9 lacks). | — |

## N10 acceptance mapping (roadmap:101)

| criterion | result | evidence |
|---|---|---|
| No wormhole observation claimed | **PASS** | Full `webapp/src` keyword scan (wormhole / červí díra / Morris / Einstein-Rosen / ER=EPR / traversable / průchozí / exotick* / hrdlo / tunel / most-in-context). Zero sentences assert an observed wormhole; quizbank:118 explicitly denies it. False hits excluded: Simpson quadrature (`presets.ts:33-34`, `ladder.ts`), English "most", Czech "přechod*". |
| Invalidated lambda excluded | **Vacuous / gap** | No Simpson–Visser λ-parameter copy exists (0 hits for `Simpson-Visser`, `Damour`, `Solodukhin` in `webapp/src`). Nothing invalidated is presented — because nothing on these models is presented at all. Coverage decision is Q-N10-3, not an unsafe-copy fix. |
| EHT not overstated (re wormholes) | **PASS** | EHT timeline entries (`timeline.ts:258-263, 354, 358-359`) contain no wormhole/mimicker claim; no EHT-as-wormhole-evidence copy exists anywhere in scan scope. |
| Echoes null vs disputed separated | **Vacuous / gap** | No gravitational-wave-echo content exists (0 hits for echo/ozvěn* in wormhole sense). The null-vs-disputed distinction cannot be violated by absent copy; adding it would be new content (Q-N10-3), not a wording fix. |
| Source status established (stop rule) | **Partial** | Established locally from catalog provenance (1988 construction; 2013 conjecture — see header). Not live re-fetched in this node; formal `contested` classification depends on missing N04 (Q-N10-2). |

## Open questions for coordinator (`Q-COPY` umbrella; nothing here decided)

- **Q-COPY (all rows W1–W19, A1–A8):** every proposed wording is a sketch.
  Sub-number mapping to Q-COPY1–Q-COPY6 is not stated in the sources read —
  coordinator to register.
- **Q-N10-1:** Accept the length cost of "hypotetický model / nebyla
  pozorována" boilerplate in glossary + timeline format? (Design policy:
  facts win over format fit, omissions stated.)
- **Q-N10-2:** N04 dependency missing; `contested` field absent on catalog
  entries 1306.0533 / 10.1103/PhysRevLett.61.1446. Who classifies ER=EPR
  (conjecture vs contested) and the 1988 construction?
- **Q-N10-3:** Is absent Simpson–Visser / Damour–Solodukhin / GW-echo /
  EHT-mimicker coverage an accepted scope boundary, or wanted new content?
  (This node invents no copy for it.)
- **Q-N10-4:** Intended meaning of "certifičnost" in `paper-catalog.json:4282`
  — author intent unknown; do not guess-replace.
- **Q-N10-5:** Tone: keep the jocular "nikdo nemá / nikdo neskladuje"
  (glossary:71, presets:326) or switch to formal unknown-existence wording?
- **Q-N10-6:** Bobrick–Martire "physically realisable" (timeline:337) —
  verify the paper's technical sense before rewording A5.

## Method & limits

Keyword scans with `nice -n19` python/grep over `webapp/src`
(`*.ts/*.tsx/*.json`, tests excluded) for wormhole/Morris/Einstein-Rosen/
ER=EPR/traversable/exotick*/hrdlo/tunel/provázan*/Simpson/Damour/echo/EHT,
then full-context reads of every hit region in `glossary.ts`, `timeline.ts`,
`quizbank.ts`, `presets.ts`, `StudioCharts.tsx`, `paper-catalog.json`,
`RoadmapPage.tsx`. Preset inventory confirms there is no separate ER=EPR
Studio preset (ids checked: `wormhole` = Morris–Thorne, `timemachine` includes
the wormhole mode). Limits: keyword scan can miss keyword-free paraphrases —
mitigated by the hrdlo/tunel/most/provázan* sweeps; no rendered-UI check, no
build/tests/server run (forbidden by node scope); no live source fetch.
Stale-orphan note: skill mentions `src/data/timeline.json` as a stale
duplicate — the file does not exist in this worktree (checked), live source is
`lib/learn/timeline.ts` only.
