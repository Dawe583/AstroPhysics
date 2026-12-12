# Q-CONTESTED-SET / Q-N04-CRIT — one criterion for the `contested` flag + review of the remaining 14

Date: 2026-12-12. Work item: owner-delegated decision (2026-12-11) to define the criterion for the
catalog `contested` flag and to review the 14 records that still carry it.

- Worktree: `.worktrees/pwa-ipad` (read-only). The brief names HEAD `7d2445c`; that commit is an
  ancestor, and another agent moved the branch while this review ran (`e4f8af5` at archive time,
  `619733a` at write time). The catalog is byte-identical across all three:
  281 entries, sha256[:12] `3b5513bcda49`, `contested: true` = 14. The review is unaffected.
- Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/q-contested`
  (archive of HEAD, own git, `base` commit `91ea1f8`).
- Deliverable: `patch.diff` (1 file, doc note only, +2 lines), `git apply --check` passes at
  current HEAD `619733a`.

## 1. Inventory of the flag

### Data surfaces

- `webapp/src/data/paper-catalog.json` — the only source of the boolean:
  14 of 281 entries carry `"contested": true` (lines listed in §3). The N04 REMOVE for
  `[257] 2512.16991` is already in HEAD: that entry (`:4939-4951`) has no `contested` key.
- `webapp/src/data/recent-results.json:66-70` — `pair-instability-gap-edge` with
  `"status": "Sporné — contested"`. This is a display string, not the boolean, and is
  corroboration for the O6-10 pair `[231]`/`[232]`.
- `webapp/src/lib/learn/glossary.ts` — `GlossaryTerm` (`:3-9`) has **no** `contested` field
  (0/117). Three definitions mention contestation in prose only (`primordial-black-hole`,
  `pair-instability-mass-gap`, `cosmic-ray-knee`); prose is not the flag.
- Supabase mirror: `supabase/migrations/20261209000000_content_schema.sql:20`
  (`contested boolean not null default false`), `supabase/seed.sql` (generated from the catalog),
  `scripts/seed_content.py:306` (writes `true`/`false`) and `:517` (column copy).

### Code path that renders it

- Type: `webapp/src/lib/research/catalog.ts:17` (`PaperCatalogEntry.contested?`),
  `webapp/src/lib/research/types.ts:23` (`LibraryItem.contested?`).
- Copy into the library: `webapp/src/lib/research/catalog.ts:76`
  (`contested: entry.contested ?? undefined`).
- Render: `webapp/src/components/research/CatalogPanel.tsx:80`
  `{entry.contested && <NeuBadge tone="orange">{t("sporné")}</NeuBadge>}` and
  `webapp/src/components/research/LibraryPanel.tsx:106` (same badge on library items;
  translation `webapp/src/lib/i18n/dict-w6-research.ts:205` `"sporné": "contested"`).
- Persistence: `webapp/src/store/useDashboard.ts:714` (destructure) and `:738`
  (`...(typeof contested === "boolean" ? { contested } : {})`); tests
  `webapp/src/store/__tests__/hydrate.test.ts:57-76`, `restore.test.ts:108-113`.

## 2. The criterion (ONE rule)

> A record is **contested** iff it is one pole of a named two-sided dispute:
> (1) its own annotation states a specific competing claim, measurement or interpretation
> (markers `spor` / `sporný` / `protiinterpretace` / `contested`, or an `O6-XX` dispute code),
> **or** a counterpart's annotation names it (arXiv id) or shares its `O6-XX` code; **and**
> (2) the opposing pole is present on another in-repo surface (catalog record, data file,
> glossary or timeline entry).
>
> **Not** contested: generic unresolvedness, conditional or candidate wording, a review/anchor
> role, or a one-sided claim with no named counter-pole. A flag is cleared only when no
> counterpart states the other reading.

Derivation (no new philosophy): `papers/astrophysics-provenance.tex:38` defines contested as
"A claim, result or interpretation with credible dispute or insufficient evidence. Required:
safe statement, competing view, source on each side when available, what evidence would settle
it and exact UI wording", and `:62` forbids flattening it into settled fact. N04's operational
rule (`N04/report.md:34-42`) is the same pairwise test. All 14 remaining records fit exactly this
shape: each is a pole of a dispute that another in-repo record (or data surface) states from the
other side. The "insufficient evidence" and retraction/supersession branches of the provenance
definition are not exercised by any of the 14, so this review does not decide them; they stay in
`Q-CONTESTED-SET` scope.

## 3. Application to the 14

All line refs are `webapp/src/data/paper-catalog.json` (annotation line; `contested` line =
annotation + 2). Quotes are exact substrings of the current file.

| # | arXiv | Group | Verdict | In-repo evidence |
|---|---|---|---|---|
| 226 | 2308.02654 | O6-08 | **KEEP** | `:4413` "Původní detekce ~4σ; pozdější přehodnocení (Zou et al.) významnost snižuje — záznam je označen jako sporný (contested)." Counter-pole [227] present. |
| 227 | 2603.24893 | O6-08 | **KEEP** | `:4433` "signál slábne na ~2,0–2,9σ bez přesvědčivého AGN důkazu. Druhý pól sporu O6-08; obě práce číst vždy spolu." |
| 274 | 2305.15458 | O6-08 | **KEEP** | `:5232` "spor o významnost řeší Zou et al. 2026 — záznam je součástí contested sporu O6-08." Names counterpart arXiv 2308.02654 in the same annotation. |
| 229 | 2009.01075 | O6-10 | **KEEP** | `:4467` "Appka (gw-events.json) používá novější GWTC-2.1 hodnoty 98,4/57,2 M☉ — obě verze a Fishbachův straddle scénář (2009.05472) patří ke sporu O6-10 (contested)." |
| 230 | 2009.05472 | O6-10 | **KEEP** | Own annotation `:4485` "Klíčová protiinterpretace k discovery tvrzení"; named as dispute pole by [229] `:4467`. |
| 231 | 2509.04151 | O6-10 | **KEEP** | `:4505` "Sporná dvojice s Ray & Kalogera (2510.18867) — contested." Second surface: `recent-results.json:66-70` gives both sides' numbers and `"status": "Sporné — contested"`. |
| 232 | 2510.18867 | O6-10 | **KEEP** | `:4523` "Druhý pól sporu O6-10 — číst spolu s Tong et al." |
| 242 | 2210.05595 | O6-12 | **KEEP** | `:4694` "alternativní vysvětlení propadu kolem ~1,8 R⊕ vůči fotoevaporaci. Sporný pár O6-12 — contested." Pair partner [258] via the shared code. |
| 258 | 2404.01967 | O6-12 | **KEEP** | `:4967` "Modelový pól sporu O6-12." Shares the O6-12 code with [242]. |
| 254 | 1310.3495 | O6-19 | **KEEP** | `:4899` "Všechny single-degenerate BPS modely vyloučeny >99 %, double-degenerate konzistentní po přeškálování 3–9×. Sporný pól O6-19." |
| 255 | 2001.05967 | O6-19 | **KEEP** | `:4917` "obecně nekonzistentní se single-degenerate BPS, podporuje double-degenerate. Sporný pól O6-19." |
| 256 | 2402.16635 | O6-19 | **KEEP** | `:4934` "Pro 2 ze 3 kosmických SFH nejlépe sedí single-degenerate; … Sporný pól O6-19 (channel fraction závisí na SFH)." Opposite channel preference to [254]/[255]. |
| 268 | 1605.03111 | O6-23 | **KEEP** | `:5131` "druhá komponenta (Wolf–Rayet SN) … Jeden pól sporu O6-23 (contested)." Corroborated: `glossary.ts:305` knee "is contested", timeline `:348` "keep two readings alive". |
| 269 | 1706.05872 | O6-23 | **KEEP** | `:5148` "galakticko-extragalaktické předání u ankle, kompozice z X_max. Druhý pól sporu O6-23 (contested)." |

## 4. Counts

- 14 reviewed: **KEEP 14 · CLEAR 0 · UNDECIDABLE 0**.
- By dispute group: O6-08 = 3, O6-10 = 4, O6-12 = 2, O6-19 = 3, O6-23 = 2.
- Because no record is CLEAR, there is no data change: `paper-catalog.json`, `seed.sql` and
  `recent-results.json` stay untouched and no seed regeneration is needed.

## 5. Changes (`patch.diff`)

- `papers/astrophysics-provenance.tex` (+2 lines): one paragraph after the claim-class list
  recording the criterion above, next to the existing `contested` definition.
- No data or UI change.

## 6. Verification

- `cd webapp && nice -n19 npx vitest run --maxWorkers=1 src/lib/learn/__tests__/katex-syntax.test.ts src/components/ui/__tests__/mathTextParser.test.ts src/lib/research/__tests__/catalogUrl.test.ts src/lib/research/__tests__/catalogMath.test.ts src/store/__tests__/hydrate.test.ts src/store/__tests__/restore.test.ts`
  → **Test Files 6 passed (6), Tests 35 passed (35)** (the glossary/catalog consumers plus the
  contested-field hydration/restore tests).
- `check-science` not run: it checks science assertions in data artifacts; no data artifact
  changed here (doc prose only).
- `git apply --check patch.diff` at current HEAD `619733a` passes; in scratch the reverse check
  confirmed the patch matches the edited working tree exactly.
