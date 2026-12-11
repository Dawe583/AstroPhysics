# Q-COPY policy - report

Work item: Q-COPY family policy, adopted by the owner on 2026-12-11. Task: write the copy/licensing/wording policy as named rules and resolve the Q-COPY1-6 mapping question.
Worktree: `.worktrees/pwa-ipad` at `fdc490c` (read-only). Edits were made in the scratch copy `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/q-copy` and are delivered as `patch.diff`.

## Deliverables

- `docs/guides/copy-policy.md` (new): 24 named rules (a)-(x), each with a short statement, why, and a good/bad example drawn from the swarm sketches (N10, N14, N17, N18, N19, N25, N35).
- `papers/astrophysics-roadmap.tex`: the Decision log records the adoption with the rule index and the retirement of Q-COPY1-6; Q-COPY moved from the open list to the decided list (same pattern as Q-PENTAD). Rule (c) keeps the 2026-12-09 decision verbatim in spirit (minimal change, verified facts win over wording).

## Rules summary

| Rule | Subject |
|---|---|
| (a) | Czech is the UI language (`lang="cs"` default; language setting switches the whole interface) |
| (b) | Content keeps its language and is marked with `lang` (English educational content stays English) |
| (c) | Minimal change; verified facts win over wording (2026-12-09 decision, kept) |
| (d) | Scientific qualifiers are mandatory and survive translation |
| (e) | Never invent numbers |
| (f) | Numbers, units and Czech typography (decimal comma, U+2212, NBSP before units) |
| (g) | Errors say what failed and what is safe - never server internals |
| (h) | Aria-only and sr-only strings are user copy |
| (i) | Gated and undecided states are named as gates |
| (j) | Contested items are labelled and the disagreement is named |
| (k) | Hypothetical constructs name model, observation status and required physics |
| (l) | Tense and mood follow evidence status |
| (m) | Source status is preserved (no upgrade or downgrade) |
| (n) | Provenance labels only what the data supports |
| (o) | No hype, invented confidence, flattery or medical-style claims |
| (p) | Czech plurals and count messages |
| (q) | Counts state what is counted and the scope |
| (r) | Empty and no-match states are distinct and actionable |
| (s) | Shortening never drops a qualifier |
| (t) | Terminology is established or explained |
| (u) | Tables carry units in headers and in sort names |
| (v) | Dates use calendar-day semantics |
| (w) | Accessible names are unique and match visible labels |
| (x) | Licensing and source reuse |

## Q-COPY1-6

**Retired, not mapped.** No source ever defined the six-way mapping; only the range endpoints `Q-COPY1` and `Q-COPY6` occur as tokens (N50:131-133, C7:288), so mapping any number to a concrete rule would be invention. The named rules (a)-(x) carry the policy, and the node sub-IDs (`Q-COPY-HEADING`, `Q-COPY-METHOD`, `Q-COPY-ANNOTATION`, `Q-COPY-CONTESTED-COUNT`, `Q-COPY-NEWWINDOW`, `Q-COPY-TOPIC-THRESHOLD`, `Q-COPY-GATED`) remain valid references.

## Verification

`nice -n19 node webapp/scripts/check-docs.mjs 230` from the scratch root: **exit 0, 21 ok, 0 FAIL**.

```text
ok stale '106 testů' chybi ve vsech dokumentech
ok stale '1515 stránek' chybi ve vsech dokumentech
ok stale 'bez retenčního limitu' chybi ve vsech dokumentech
ok stale 'se neprořezává' chybi ve vsech dokumentech
ok kazdy count doc uvadi pocet e2e testu
ok docs se shoduji na poctu e2e testu (230)
ok argv[2] je cele cislo (230)
ok guides/developer/setup.md obsahuje ocekavany pocet e2e testu (230)
ok guides/developer/ci-cd.md obsahuje ocekavany pocet e2e testu (230)
ok guides/developer/webapp.md obsahuje ocekavany pocet e2e testu (230)
ok workspace-sync-feature.md obsahuje ocekavany pocet e2e testu (230)
ok sync.md tvrdi retenci nejvyse 100 verzi
ok api/index.md tvrdi retenci 100 verzi
ok pwa.md background_color odpovida manifestu (#05080f)
ok pwa.md theme_color odpovida manifestu (#05080f)
ok stale '#151719' chybi v pwa.md
ok stale '#0f1420' chybi v pwa.md
ok vercel.md oznacuje produkcni URL za spornou
ok deployment docs netvrdi 'Ověřená adresa'
ok dashboard.md uvadi /systems
ok dashboard.md uvadi /prehled
```

No LaTeX compiler is available in this environment; the roadmap edit was checked structurally instead (brace balance 0, all 12 `\begin`/`\end` environments properly nested). No build, lint, Vitest or Playwright run was needed for a docs-only patch.

## Next actions

The policy decides wording *requirements*; it does not approve a specific string. Everything below still lands through a normal patch with its tests and review.

### Determined by the policy (fix required)

- **N10**: W1, W2, W5, W6, W7, W9, W12 (row 326), W14 - rules (d), (k), (l), (m); A1, A2, A3, A6 - rules (k), (l).
- **N14**: `Q-COPY-HEADING` (candidate "Diagram hmotnost–poloměr" derived from the existing aria phrasing) - rules (t), (w).
- **N17**: annotation scope label (S1.2) - (n); contested count (S1.3) - (j), (q); new-window suffix (S2.5) - (h), (w); catalog empty vs no-match and radar error (S4.13) - (r), (g).
- **N18**: visible search label (M1) - (w); reset action and EmptyState (M2) - (r); Czech plurals in the live count (M3) - (p), (q); per-entry accessible names (H2) - (h), (w).
- **N19**: C1, C2, C4, C5 - rules (q), (r), (h), (w); C3 keeps the qualifier per (s) but its truncation policy is still a UX choice.
- **N25**: GW caption must stop promising a mass-ratio column that does not exist (F4) - (e), (u); sortable header names keep unit and direction - (h), (u); MassRadius heading - (t), (w).
- **N35**: H2 reload disclosure, H3 installed-in-browser panel, H7 failure copy - rules (g), (i), (e); H6 guide nits - (m); H1 storage warning once the partition behaviour is confirmed on the device.

### Policy says no change (or an optional polish only)

- **N10**: W3, W8, W13 PASS; W4, W10, W11, W15, W16, W18 optional only; A4, A8 PASS; A7 optional prefix.

### Still needs the owner's eye

- **Tone and length budgets**: Q-N10-1 (boilerplate length), Q-N10-5 (jocular vs formal).
- **Classification and scope**: Q-N10-2 (ER=EPR conjecture vs contested; N04 is missing), Q-N10-3 (add Simpson-Visser / Damour-Solodukhin / GW-echo content?), Q-N10-4 (`certifičnost` author intent), Q-N10-6 and A5 (Bobrick-Martire source check).
- **Formats and data**: Q-GW-UNC (GW intervals in-cell vs detail), Q-PENTAD (Systems Rp/Mp errors and `dur`), Q-TBL-* table formats, Q-N17-TOPIC-COUNTS (chip threshold/counts).
- **Link destinations**: Q-N19-05 before N19 C6 can be written.
- **N35**: the H1 partition premise needs a real-device check; update-toast snooze duration is a UX-policy choice.
- **Licensing**: rule (x) states the requirement; actual licence evidence for any bundled media or third-party excerpt is still the owner's to supply.

### Coordinator follow-up outside the granted edit paths

- `papers/astrophysics-provenance.tex:172` and `papers/astrophysics-design-system.tex:134` still say Q-COPY and Q-COPY1--Q-COPY6 remain user decisions. They should be synced with the adopted policy; only `papers/astrophysics-roadmap.tex` and `docs/guides/copy-policy.md` were in this task's write scope.

## Limits

- No rendered UI check: examples come from the node reports at HEAD, not from shipped copy.
- The roadmap section was not compiled to PDF; only structural checks were possible.
- The policy resolves the family, not every sketch: optional stylistic edits remain optional under rule (c).
