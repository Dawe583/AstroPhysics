# Copy policy (Q-COPY)

Status: adopted by the owner on 2026-12-11; recorded in the Decision log of `papers/astrophysics-roadmap.tex`.
Scope: every user-facing string of the AstroPhysics webapp and its docs - visible text, aria-only and screen-reader text, metadata, scientific prose, error and empty states - in Czech or English.

Examples cite the swarm node reports (N10, N14, N17, N18, N19, N25, N35); a cited string is a sketch unless it is explicitly called current copy.

Rules are named (a)-(x). Rule (c) keeps the decision recorded on 2026-12-09. When rules pull in different directions, (c) decides: verified facts win over wording and over format.

## Rules

### (a) Czech is the UI language

**Rule.** Czech is the default interface language (`webapp/index.html` declares `lang="cs"`). The language setting may switch the whole interface to English, and `document.documentElement.lang` follows that setting. Every user-facing string is Czech unless it is translated in the dictionary.
**Why.** The product is Czech-first and the language switch is explicit; mixed-language chrome is confusing and a screen reader pronounces it with the wrong voice.
**Example.** Good: a reset action labelled "Vymazat filtr" (N18). Bad: a control left in English ("Clear filter") inside an otherwise Czech dialog.

### (b) Content keeps its language and is marked

**Rule.** Czech UI stays Czech; English educational content - the English side of a glossary term, paper titles, source quotes, English timeline entries - stays English and keeps its original wording. The page stays `lang="cs"` unless the entire interface is switched; an embedded English fragment carries `lang="en"` (a Czech fragment inside an English page carries `lang="cs"`). Never let English text silently inherit `lang="cs"`.
**Why.** Screen readers and translators must know the language of each fragment; the glossary is deliberately bilingual and source text must not be translated away.
**Example.** Good: `lang={current.lang ?? "cs"}` on Learn cards and `lang="en"` on particle names (existing code); the Czech-only suffix " (nové okno)" next to an unchanged English paper title (N17). Bad: an English glossary definition rendered in a Czech page without `lang="en"`, or switching the whole document to English because one card is English.

### (c) Minimal change; verified facts win over wording

**Rule.** Only false, unsafe or ambiguous copy is edited; no stylistic rewrite. When a fact cannot fit a format, the fact wins and the omission is stated.
**Why.** Recorded decision (2026-12-09). Rewrites churn translations and can introduce new errors; verified facts are the authority.
**Example.** Good: N10 leaves W3, W8 and W13 unchanged because they are already correct. Bad: rewriting a paper annotation whose odd term ("certifičnost") has no established intent instead of asking the author (Q-N10-4).

### (d) Scientific qualifiers are mandatory and survive translation

**Rule.** `hypothetical`, `model-dependent`, `contested`, `upper limit`, `lower limit`, `no observation`, `unknown`, `not verified`, `source quoted` must be present when true and must survive translation (Czech: hypotetický, závislý na modelu, sporný, horní/dolní mez, žádné pozorování, neznámý, neověřený, citovaný zdroj).
**Why.** Design-system copy policy; a dropped qualifier turns a model into a fact.
**Example.** Good: N10 W15 "Zůstává domněnkou, nikoli pozorovaným tunelem." Bad: N10 W5 "Entangled particles are connected by a microscopic Einstein-Rosen bridge" - a conjecture stated declaratively.

### (e) Never invent numbers

**Rule.** No invented number, unit, date, uncertainty, count or source. If data is absent, say unknown or omit it; never estimate silently.
**Why.** A fabricated value is indistinguishable from a measured one, and the roadmap execution model forbids invention.
**Example.** Good: N25 keeps Rp/Mp errors and `dur` out of T1 until their format is decided (Q-PENTAD). Bad: a caption promising "poměr hmot" (mass ratio q) when no q column or q value is displayed (N25 F4); filling a missing uncertainty with 0.

### (f) Numbers, units and Czech typography

**Rule.** Czech prose uses the decimal comma (0,9), U+2212 minus (−), ± or asymmetric +hi/−lo, a non-breaking space between number and unit (50–5000 nm, 512 kB, −12,4 %), and explicit units in table headers ([M_⊙]). Code, identifiers and file paths may keep the dot.
**Why.** A dot decimal and a hyphen minus are read incorrectly in Czech; a line break between number and unit destroys the value.
**Example.** Good: `β = 0,9`, `50–5000&nbsp;nm`, `−{published_depth_pct}&nbsp;%`. Bad: `η(0.998)` next to `0,9998` in the same Czech prose (compact.ts docstring), or `34.6 (-2.6/+4.4)` in Czech UI copy instead of `34,6 (−2,6/+4,4)`.

### (g) Errors say what failed and what is safe - never server internals

**Rule.** An error message states what failed in user terms, what remains safe (data kept, nothing lost), and a true recovery action. It never echoes server detail: exception text, stack traces, SQL, file paths, secrets or a raw `detail` string. A status number may appear as "Chyba {status}" only next to a human sentence. Auth errors do not enumerate accounts.
**Why.** Internals help attackers and mean nothing to users; a false remedy is worse than no remedy.
**Example.** Good: "Server je nedostupný. Lokální data zůstávají beze změny." and "Přihlášení se nezdařilo — zkontrolujte e-mail a heslo.". Bad: pasting a FastAPI `detail` or exception string into a toast; N35 H7 "Zkus načíst stránku znovu." when the browser may not re-fire the install prompt.

### (h) Aria-only strings are user copy

**Rule.** `aria-label`, descriptions, sr-only text, live-region announcements and alt text obey every rule here, in Czech, with the same honesty and no-leak requirements. Accessible names are unique per item and include context.
**Why.** A screen-reader user hears only these strings; they are not metadata.
**Example.** Good: N17 `aria-label={"Zdroj: " + title + " (nové okno)"}`; N19 C2 "Téma {topic}: {n} karet ke zopakování". Bad: N18 H2 - 281 links named only "Zdroj" and 281 buttons named "Přidat do knihovny"; N25 sort name "Řadit podle m1" that drops the unit and direction.

### (i) Gated and undecided states are named as gates

**Rule.** When a feature, destination or decision is pending, say what is pending or render nothing; never show a guess, a dead link, a placeholder href or "brzy" as if it were the feature. Sketches marked Q-COPY-GATED do not land as copy before their gate.
**Why.** A placeholder presented as a feature is a false claim; a dead href is unsafe.
**Example.** Good: N19 §5 "render nothing for unmapped - never a placeholder/dead href" until Q-N19-05 decides link rendering. Bad: an anchor with `href="#"` or an invented destination for the 10 unmapped timeline links.

### (j) Contested items are labelled and the disagreement is named

**Rule.** Contested content carries the "sporné" label (badge and count), keeps the contested flag through conversion, hydration and display, names what is contested, and is never framed as universal fact.
**Why.** Design system: contested questions are not framed as universal fact; dropping the flag silently changes the science claim.
**Example.** Good: N17 S1.1-S1.3 "sporné" badge plus "{shown} z {total} publikací · z toho sporných {shown} z {total}". Bad: the catalog where the `contested` field is absent on wormhole entries (N10 W17, Q-N10-2) or is lost when converting to `LibraryItem`.

### (k) Hypothetical constructs name the model, the observation status and the required physics

**Rule.** Wormholes, warp drives, time machines and similar constructs are written as "hypotetický model", state "nebylo pozorováno" when true, and name the required exotic matter / NEC violation and chronology protection where relevant. Never imply buildability from ordinary matter.
**Why.** These objects are solutions of equations, not observed capabilities; exact arithmetic is not evidence of feasibility.
**Example.** Good: N10 W9 "Dva hypotetické režimy: ... wormhole režim předpokládá porušení NEC a naráží na Hawkingovu ochranu chronologie — není to prokázaná realizace stroje času." Bad: current W9 "Dva režimy: ... Exaktní SR účetnictví." with the caveat only in a verify row.

### (l) Tense and mood follow evidence status

**Rule.** Measured facts use the present tense; models and unobserved possibilities use the conditional ("v modelu by ... mohli"), never the capability present ("mohou projít"). A paper's proposal is reported as a proposal ("navrhli").
**Why.** Grammar carries the claim; "can pass" states a capability nobody observed.
**Example.** Good: N10 W2 sketch "cestovatelé by jí (v modelu) mohli projít a vrátit se". Bad: current W2 "cestovatelé mohou projít a vrátit se".

### (m) Source status is preserved

**Rule.** Conjecture stays conjecture, contested stays contested, an established measurement stays established; never upgrade (domněnka → fakt) or downgrade (měření → "možná") the source's own status. Use the source's term: hypotéza, domněnka, návrh, měření, mez.
**Why.** Catalog provenance is the only status evidence available; silent upgrades are scientific misinformation.
**Example.** Good: N10 W17 opens "Hypotéza ER=EPR" and closes "mosty jsou neprůchozí ... ne o průchozí tunel". Bad: W5's declarative present tense.

### (n) Provenance labels only what the data supports

**Rule.** Attach source/scope labels ("Anotace katalogu:", "zdroj: ...", DOI/arXiv, "ověřeno") only when the corresponding field exists and is verified. Never add provenance-class text the data model does not carry.
**Why.** A label is a claim about origin; `annotation_prov` is absent from the catalog model today (N17 S1.2).
**Example.** Good: show DOI/arXiv only when present and verified (design system). Bad: prefixing an annotation with a provenance class that no field backs.

### (o) No hype, invented confidence, flattery or medical-style claims

**Rule.** No superlatives, marketing adjectives, fake certainty ("určitě", "dokazuje", "revoluční"), precision used as credibility, or health claims. Confidence comes from a measurement or a stated model assumption.
**Why.** Design-system policy; the app teaches.
**Example.** Good: N10 W2 "no traversable wormhole has been observed". Bad: "Exaktní SR účetnictví." as the first line of a time-machine preset (precision halo), or the joke "exotickou hmotu nikdo neskladuje" that understates unknown existence.

### (p) Czech plurals and count messages

**Rule.** Use Czech plural rules - 1 publikace, 2-4 publikace, 5+ publikací - through the existing `pluralWord` helper; no frozen plural in status or live-region text. English strings use English plurals.
**Why.** A frozen plural is grammatically wrong for most values and reads as machine text.
**Example.** Good: LearnPage `pluralWord(language, ...)`. Bad: N18 M3 always "… publikací".

### (q) Counts state what is counted and the scope

**Rule.** A count names the entity, the scope and any filter: "{n} z {total} pojmů", "{n} událostí", "z toho sporných {a} z {b}". Announce settled values (defer or debounce), not every keystroke.
**Why.** A bare number is unverifiable, and a live region firing per keystroke is unusable.
**Example.** Good: N17 S1.3, N19 C1 and C2. Bad: N18 M3 re-announcing on every character with no scope.

### (r) Empty and no-match states are distinct and actionable

**Rule.** Distinguish "nothing exists" from "nothing matches"; echo the active filter; offer a reset action that returns focus to the input; never a dead end.
**Why.** Users cannot tell whether to change the query or the data.
**Example.** Good: N19 C1 "Nenalezeno. Zkus jiný dotaz." plus "Vymazat hledání"; N18 M2 persistent "Vymazat filtr" and EmptyState with action and focus return. Bad: the bare "Nic nenalezeno. Zkus jiný výraz nebo téma." with no action and no echo of the query (N18 M2 current).

### (s) Shortening never drops a qualifier

**Rule.** When length forces a cut, cut the least load-bearing part; never drop hypothetical / no-observation / NEC / contested / uncertainty qualifiers. If something is omitted, state the omission. Verify that `truncate` does not hide a distinguishing qualifier.
**Why.** Rule (c): facts win over format; a truncated qualifier becomes a false claim.
**Example.** Good: N10 W6 keeps the NEC and chronology caveat in the shortened timeline text. Bad: cutting "není známa" from "exotická hmota není známa" to fit a row; N19 C3's long `front` in a live announcement without a truncation policy.

### (t) Terminology is established or explained

**Rule.** Use the established Czech scientific term first; keep a technical term in English when no Czech equivalent is established (e.g. flare-out) and explain it; never invent a Czech term without author intent. One concept, one term across the app.
**Why.** Invented terms are unsearchable and untranslatable; "certifičnost" has no establishable meaning (Q-N10-4).
**Example.** Good: "červí díra", "hrdlo", "exotická hmota", "narušení nulové energetické podmínky". Bad: guessing a replacement for "certifičnost (complementarita horizontů)"; the header "Metoda" when the column means "Metoda objevu" (N14).

### (u) Tables carry units in headers and in sort names

**Rule.** Every table column header carries its unit ([M_⊙], %, ...); a sortable header's accessible name contains the column label, unit and direction; sort state uses one pattern (`aria-sort` on the current header only). Units never live only in cells.
**Why.** A cell without a header unit is ambiguous, and an aria-label that replaces the button content strips the unit (N25 F4).
**Example.** Good: `<th aria-sort="descending"><button>m1 [M_⊙] ↓</button>`. Bad: mc headers without [M_⊙] while sibling columns have it; "Řadit podle m1" without unit or direction; "Odchylka" with % only in cells.

### (v) Dates use calendar-day semantics

**Rule.** Displayed dates and deadlines are local calendar days (due dates at noon), overdue is a calendar-day comparison, and no timezone or precision is invented.
**Why.** A timestamp comparison marks today's task overdue, and users think in days.
**Example.** Good: a task due today is not "Po termínu" until tomorrow. Bad: comparing UTC instants so a task due today shows overdue, or printing "12. 12. 2026 14:37" when only a date exists.

### (w) Accessible names are unique and match visible labels

**Rule.** One widget pattern per behaviour; a visible label must match, or be contained in, the accessible name; per-item names include the item title; state is exposed once (`aria-pressed` or `aria-selected`, not both inconsistently).
**Why.** Duplicate names make list navigation useless, and mismatched labels break voice control.
**Example.** Good: N18 M1 passes a visible `label` and drops `ariaLabel` (NeuInput gives ariaLabel precedence); per-entry "Přidat do knihovny: {title}". Bad: 281 × "Zdroj"; `aria-selected` on a plain `<tr>` plus `aria-pressed` on its inner button (N25 F4).

### (x) Licensing and source reuse

**Rule.** Every reused source keeps its attribution (source link plus DOI/arXiv where present); excerpts stay short, quoted and attributed; external links use https with an appropriate `rel`; no media is bundled without a licence. Data artifacts name their upstream (NASA Exoplanet Archive, TESS, GWOSC, SIMBAD, ...).
**Why.** Q-COPY covers licensing; unattributed reuse is both a legal and a scientific-provenance problem.
**Example.** Good: catalog cards link the source and show DOI/arXiv when verified; the https-only Simbad external link (N17 S3.10). Bad: an `http://` external link, a pasted abstract presented as our own text, or a figure with no licence.

## Q-COPY1-Q-COPY6

Q-COPY1-Q-COPY6 are retired as a numbering scheme. No source ever defined the six-way mapping - only the range endpoints Q-COPY1 and Q-COPY6 occur as tokens (N50:131-133, C7:288) - so mapping any number to a rule would be invention. Rules (a)-(x) above carry the policy, and the node sub-IDs (Q-COPY-HEADING, Q-COPY-METHOD, Q-COPY-ANNOTATION, Q-COPY-CONTESTED-COUNT, Q-COPY-NEWWINDOW, Q-COPY-TOPIC-THRESHOLD, Q-COPY-GATED) remain valid references.

## Applying the rules

- A copy fix cites the rule(s) it satisfies in its commit or report.
- The rules decide wording requirements; they do not approve a specific string. A proposed string still needs its normal test and review.
- Where the rules leave more than one honest option - tone, length budget, classification of a source - the owner decides (for example Q-N10-1, Q-N10-2, Q-N10-5).
