# N10 — coordinator verification (single writer)

Spot-checked at HEAD `5da507a` before committing the audit report:

- `webapp/src/lib/learn/timeline.ts` entry `er-epr-2013`: text "Entangled particles are connected by a microscopic Einstein-Rosen bridge — ER = EPR" stated declaratively, no conjecture qualifier. HIGH finding confirmed.
- Contrast confirmed: `webapp/src/lib/learn/quizbank.ts` entry `er-epr` explicitly says it remains a conjecture, not an observed tunnel.
- `webapp/src/lib/studio/presets.ts:282` timemachine blurb ("Dva režimy… Exaktní SR účetnictví.") carries no NEC/chronology caveat at first read. Confirmed.
- `grep -rniE "wormholes? (exist|exists|are real)" webapp/src` → 0 hits. No observed-wormhole claim confirmed.
- Glossary generic present-tense definitions confirmed at `webapp/src/lib/learn/glossary.ts:69` (`wormhole`) and `:258-259` (`traversable-wormhole`).

Disposition: report committed only. All wording fixes withheld pending Q-COPY (user decision per standing rules); Q-N10-1..6 remain flagged in the report. No source copy changed in this wave.
