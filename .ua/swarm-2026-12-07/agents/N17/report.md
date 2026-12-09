# N17 — Research view provenance (static audit)

- Node: N17 (research UI child), roadmap `papers/astrophysics-roadmap.tex:121-122`:
  "Reader-visible source and contested status … rendering patch; provenance
  display; safe links; loading/empty/error states" with acceptance
  "source, year, contested, scope not stripped; external links safe;
  keyboard accessible". Dependencies per roadmap: N03, N04, N16.
- Design contract: `papers/astrophysics-design-system.tex:121-122`
  ("Research and learn"): paper entries show title, authors, year, source
  link, **catalog source, contested, topic, annotation scope, DOI/arXiv
  when present and verified status**; external links use safe URLs and
  appropriate rel; state by text/semantics not color alone
  (`papers/astrophysics-design-system.tex:104`); Czech UI strings stay Czech.
- Inputs honored: N02 report §3/§5 (paper fields, consumer map, `contested`
  null-semantics, annotation as authored Czech summary — N02 report.md:131-133),
  N03 report §1/§4/§6 (281 rows, URL consistency, contested inventory,
  DOI-vs-arXiv URL referral to N17 at N03 report.md:174).
- Scope honored: static, read-only audit; only this report written (patch
  sketch embedded §7, no separate `patch.diff`). No commit/push/install/
  server/full gates, no browser. All measurement commands `nice -n19`,
  single process. Tree clean at audit (`HEAD cd4e945`, `git status` empty).
- **UNVERIFIED (rendered items):** every claim about rendered pixels,
  screen-reader announcement, focus order in a live DOM, touch-target
  perception, contrast ratios and Phosphor SVG exposure to AT is static
  inference from source only — no browser was run (shared browser broken,
  per task). Such items are marked UNVERIFIED below.
- Accepted facts preserved: Labbé `2207.12446` is not contested (present in
  current data without `contested` key, measured §1); `contested:true` only
  for truly contested items. Every undecided point is a `Q-*` flag (§8),
  never a decision by this node. Czech strings quoted from UI stay Czech;
  candidate new Czech strings in §7 are `Q-COPY` placeholders, not copy.

## Verdict

The catalog card renders the bibliographic core (title/authors/year/arXiv/
source link/contested-or-nothing) and every external link in `research/*`
carries `target="_blank" rel="noopener noreferrer"`. Provenance is lost in
four places, in severity order: (1) the contested flag and annotation are
**stripped when a paper enters the library**, (2) the **annotation is
unlabeled** prose (173/281 annotations contain digits) indistinguishable
from a source abstract, (3) **filters silently hide 10–12 of the 14
contested papers** with no count saying so, and (4) **topics are silently
truncated** (`slice(0, 2)` hides topics on 210/281 entries). DOI and
`primaryCategory` are never shown on the catalog card; verified status and
catalog source do not exist in the data model (`catalog.ts:4-15`) and are
not rendered. Topic-filter coverage is 21 of 313 distinct topics
(derived `count >= 8`, `catalog.ts:25`) with no counts or rationale shown.

## 1. Measured data baseline (this session, `nice -n19 python3`)

Current `webapp/src/data/paper-catalog.json`: 281 rows; keys exactly
`{arxiv, doi, title, authors, year, primaryCategory, topics, annotation,
url, contested?}`; `contested:true` on **14**, explicit `false` 0, absent
267; `url` non-null 281/281, all `https` (272 `arxiv.org`, 9 `doi.org`);
`arxiv` 272, `doi` 202, both 193, neither 0; URL contains own arXiv ID /
DOI on every row (0 mismatches); topics distinct 313 (157 entries ×3
topics, 53 ×4, 62 ×2, 9 ×1 → 210 entries with >2 topics); only 21 topics
have count ≥ 8; 173/281 annotations contain a digit; 17 entries have sole
`["X et al."]` authors, 126 contain any `et al.`; `primaryCategory` null
on 9 (the DOI-only rows); year range 1929–2026.

Discrepancy vs inputs (flagged, not adjudicated): N03 measured 15 contested
incl. `[257] 2512.16991` (N03 report.md:117-135); current file has 14 and
`2512.16991` carries no `contested` key (measured). N02 also cites 15
(N02 report.md:122). Which set is correct is N04's (`Q-CONTESTED-SET` §8);
this node only records that the UI renders whatever key is present.

## 2. Per-paper-entry rendering — `CatalogPanel.tsx` vs design contract

Card structure: `webapp/src/components/research/CatalogPanel.tsx:61-102`
(`<ul>` of cards; mount point `webapp/src/pages/ResearchPage.tsx:191-192`).
Field-by-field against `design-system.tex:122`:

| Design-required element | Rendered? | Evidence |
|---|---|---|
| title | yes | `CatalogPanel.tsx:68` `<h3>` |
| authors | yes, as stored | `CatalogPanel.tsx:69-71` `authors.join(", ")`; truncation upstream (17 sole-`et al.` measured §1), not marked in UI |
| year | yes, bare number | `CatalogPanel.tsx:70` after `·`; no `<time dateTime>` |
| source link | yes iff `url` | `CatalogPanel.tsx:79-88`; bundled data always non-null (§1) |
| catalog source | **no** | only `sr-only` heading `CatalogPanel.tsx:24` "Katalog publikací" + search placeholder `:31`; no visible statement that the source is this local catalog, no retrieval date (field absent, `catalog.ts:4-15`) |
| contested | conditional only | `CatalogPanel.tsx:74` `{entry.contested && <NeuBadge tone="orange">sporné</NeuBadge>}`; absent/`false` indistinguishable (data: absent 267, `false` 0) — consistent with N02 null="not assessed" semantics, but UI never says absence was not assessed |
| topic | partial, truncated | `CatalogPanel.tsx:76-78` `topics.slice(0, 2)` — topics 3–4 hidden on 210 entries (§1) |
| annotation scope | **no** | `CatalogPanel.tsx:72` bare `<p>{entry.annotation}</p>`; no label/scope text anywhere in file; 173/281 annotations contain digits (§1) |
| DOI when present | **no (catalog)** | `doi` never referenced in `CatalogPanel.tsx`; only arXiv badge `:75`. DOI shown later in LibraryPanel (`LibraryPanel.tsx:110-113`) |
| arXiv when present | yes | `CatalogPanel.tsx:75` neutral badge with raw id |
| verified status | **no** | no such field in `PaperCatalogEntry` (`catalog.ts:4-15`); nothing rendered |

Positive: contested badge is text + tone, not color-only — `NeuBadge`
renders children text (`webapp/src/components/ui/NeuBadge.tsx:24-27`) with
orange tone/dot (`NeuBadge.tsx:17`). But the word "sporné" alone does not
say *what* is contested (paper's claim? annotation? a number?) and no data
field carries the scope (`contested_note` absent from `catalog.ts:4-15`;
N02 proposed it, N02 report.md:59). Wording/scope is `Q-COPY` (§8).

## 3. Downstream stripping — Catalog → Library

- `toLibraryItem` (`webapp/src/lib/research/catalog.ts:50-63`) carries
  title/authors/year/doi/arxiv/url but **drops `contested`, `topics`,
  `annotation`, `primaryCategory`**; `LibraryItem` has no contested field
  (`webapp/src/lib/research/types.ts:14-26`), so the library card
  (`LibraryPanel.tsx:100-131`) cannot show the badge. A contested paper
  that the reader saves **loses its contested status in the very view meant
  for reading** — direct violation of roadmap acceptance "contested not
  stripped" (`astrophysics-roadmap.tex:122`). Tension with N02 report.md:253-255
  ("provenance fields do not propagate into library items in v1 … would
  change persisted dashboard shape") → `Q-N17-LIB-CONTESTED` (§8).
- Source destination silently changes between views: catalog `url` is the
  arXiv URL for all 193 dual-ID rows (N03 report.md:106; §1 hosts), while
  library link prefers DOI: `LibraryPanel.tsx:98`
  `i.doi ? https://doi.org/${i.doi} : …`. Both IDs are displayed in the
  library (`LibraryPanel.tsx:110-113`), which mitigates, but the catalog
  card shows neither DOI nor a choice. → `Q-N17-DOI-URL` (N03 referral).
- Library link text distinguishes kind (`LibraryPanel.tsx:119`
  "Otevřít DOI/arXiv/odkaz") — better than catalog's generic "Zdroj" (§5).

## 4. Filters and search — provenance of the filter itself

- Topic buttons: `CatalogPanel.tsx:40-55` (`role="group" aria-label="Téma"`,
  `aria-pressed` `:49`) — keyboard-focusable native buttons via `NeuButton`
  (`NeuButton.tsx:72` renders `motion.button`). Button labels are bare topic
  names: no counts (`CatalogPanel.tsx:44-54`), so the reader cannot see how
  many papers a topic filter will show.
- Filter list provenance: `CATALOG_TOPICS` (`catalog.ts:19-27`) keeps only
  topics with count ≥ 8 (`catalog.ts:25`) → 21 of 313 topics (§1). The
  other 292 topics have **no filter button and no explanation**; some are
  still visible on cards (`CatalogPanel.tsx:76-78`, when within first 2).
  Whether counts/threshold note should be shown is `Q-N17-TOPIC-COUNTS`.
- Filter application is exact topic membership (`catalog.ts:39`); clearing
  by re-click (`CatalogPanel.tsx:50`). No URL state (owns N18).
- **Silent hiding of contested:** simulating each filterable topic over
  current data (this session): every topic filter hides 10–12 of the 14
  contested papers (e.g. `supernovae`: 3 shown, 11 hidden; `cosmology`:
  2 shown, 12 hidden). The only feedback is the count line
  `CatalogPanel.tsx:36-38` "{shown} z {total} publikací" (`role="status"`) —
  it never mentions contested papers filtered out. Filter *logic* is N18's
  (`astrophysics-roadmap.tex:125`), but the missing contested count in the
  status line is an N17 display defect. → patch §7-S1.3, wording `Q-COPY`.
- Search haystack (`catalog.ts:41`) covers title/authors/annotation/topics
  but **not year, arXiv ID, DOI or primaryCategory** — searching the arXiv
  badge visible on the card (`CatalogPanel.tsx:75`) returns zero matches
  and the misleading empty text (§6). Referral to N18 (filter owner), not
  patched here.
- Search input is labelled (`CatalogPanel.tsx:33` `ariaLabel`), count is
  `role="status"` (`:36`) — positive static evidence; live announcement
  behavior UNVERIFIED (no browser).

## 5. Link safety (all `research/*` + ResearchPage resources)

Grep this session: every external `<a>` in scope has
`target="_blank" rel="noopener noreferrer"` —
`CatalogPanel.tsx:83-84`, `LibraryPanel.tsx:117`,
`ExternalsPanel.tsx:24,29,34,49`, `ResearchRadarPanel.tsx:78`,
`ResearchPage.tsx:411-412`. Measured safety specifics:

- Bundled catalog URLs: 281/281 `https`, ids match URL (§1); rendered via
  unchecked cast `catalog.ts:17` (`raw as PaperCatalogEntry[]`) — no
  runtime scheme validation, type even allows `url: null` (`catalog.ts:13`)
  while data is always non-null (N02 report.md:127).
- **No scheme allowlist for non-bundled URLs:** `resource.url`
  (`ResearchPage.tsx:410`) comes from persisted/imported dashboard state;
  hydration accepts any string (`webapp/src/store/useDashboard.ts:633-635`
  `typeof url === "string"`). Same for library `url` fallback
  (`webapp/src/store/useDashboard.ts:729`, rendered `LibraryPanel.tsx:117-120`)
  and Radar feed `item.url` (`ResearchRadarPanel.tsx:78`, external API
  data, `fetch` at `:35`). A `javascript:`/`data:` value would be rendered
  as a clickable href; no `https?://` gate exists in these paths (grep for
  `safeUrl`/`startsWith("https` in `lib/research` + ResearchPage: 0 hits).
  Severity medium (self/imported data), patch §7-S3.9.
- Builders encode user query: `externals.ts:2,5` (`encodeURIComponent`);
  `buildArxivIdUrl` falls back to encoded search (`externals.ts:16`),
  DOI branch prefixes `https://doi.org/` (`externals.ts:13`). Exoplanet
  builder ignores query (`externals.ts:7-9`) and the UI honestly says so
  (`ExternalsPanel.tsx:37`) — positive.
- One insecure scheme: Simbad quick link `http://` (`externals.ts:25`),
  the only non-`https` entry in `QUICK_LINKS` (`externals.ts:19-26`).
  Top-level navigation, so no mixed-content block; UNVERIFIED whether the
  host upgrades (`Q-N17-SIMBAD-HTTPS`).
- Markdown links (Notes preview): only `https?://` matches become links,
  with `target="_blank" rel="noopener noreferrer"`
  (`webapp/src/lib/research/markdown.ts:49`); input is HTML-escaped first
  (`markdown.ts:59`). `MarkdownPreview.tsx:10` `dangerouslySetInnerHTML`
  relies on that renderer — static reading finds the escaping sound.
- Generic accessible names: catalog link text is just "Zdroj"
  (`CatalogPanel.tsx:86`) repeated per card; resources "Otevřít"
  (`ResearchPage.tsx:416`); Radar "Otevřít primární zdroj"
  (`ResearchRadarPanel.tsx:78`). No `aria-label` names the paper/resource;
  screen-reader link lists would be indistinguishable (UNVERIFIED rendered,
  static text certain). New-window is announced nowhere in these three
  (icon only); ExternalsPanel states it visibly (`ExternalsPanel.tsx:18`
  "(otevře se v novém panelu)") — the honest precedent. → §7-S2.5/6.
- Touch targets: catalog source link is `text-xs` inline-flex with no
  min-height (`CatalogPanel.tsx:81-87`); Radar link `text-xs`
  (`ResearchRadarPanel.tsx:78`); library link `text-[11px]`
  (`LibraryPanel.tsx:118`). In-file precedent for 44px exists:
  `ResearchPage.tsx:413` `min-h-[44px] min-w-[44px]`. Rendered size
  UNVERIFIED. → §7-S2.8.
- Icon hiding inconsistent: `aria-hidden="true"` present at
  `CatalogPanel.tsx:86`, `ResearchPage.tsx:179`, `NeuButton.tsx:96,101`;
  absent at `ExternalsPanel.tsx:26,31,36`, `LibraryPanel.tsx:119`,
  `ResearchRadarPanel.tsx:78`. Whether Phosphor SVGs are exposed to AT is
  UNVERIFIED (no browser).
- Invalid nesting: quick-link cards wrap a `NeuButton` inside `<a>`
  (`ExternalsPanel.tsx:49-51`); `NeuButton` renders a real `<button>`
  (`NeuButton.tsx:72-105`) → interactive-in-interactive. → §7-S2.7.

## 6. Empty / error / loading states per panel

| Panel | Empty | Error | Loading |
|---|---|---|---|
| Catalog (`CatalogPanel.tsx`) | plain `<p>` "Nic nenalezeno. Zkus jiný výraz nebo téma." `:59` — not `EmptyState`, no reset action; conflates "no match" with "empty catalog" (count `:36-38` would show "0 z 0") | none possible (static import `catalog.ts:1,17`); if JSON broke, import fails at build — no runtime error UI exists | none (static) |
| Library (`LibraryPanel.tsx`) | `EmptyState` `:93-94` (`role="status"`, `EmptyState.tsx:18`) | validation via `alert()` `:29`; clipboard failure falls back to `alert(bib)` `:40` | none |
| Radar (`ResearchRadarPanel.tsx`) | `EmptyState` `:66`, gated on `!loading && !error` | plain `NeuCard` text `:65` — no `role="alert"`/`status`; message from server `result.error` or `cause.message` `:37-40`, rendered as React text (no HTML injection); retry via "Obnovit" button `:59-61` | button text "Načítám…" `:60` + disabled `:59`, but `NeuButton` `loading` prop not passed, so no `aria-busy` (`NeuButton.tsx:78`) |
| Notes (ResearchPage) | `EmptyState` `ResearchPage.tsx:262-263` | save validation `alert("Vyplň název poznámky")` `:133` | none |
| Diary / ObsLog | `EmptyState` `DiaryPanel.tsx:86-87`, `ObsLogPanel.tsx:68-69` | `alert()` validation `DiaryPanel.tsx:29`, `ObsLogPanel.tsx:31` | none |
| Externals / MarkdownPreview | n/a static; preview labels scope honestly (`NotesTools.tsx:62` "Náhled první poznámky (…)") | import failure `alert("Import se nezdařil")` `NotesTools.tsx:26` | none |

`EmptyState` supports an `action` slot (`EmptyState.tsx:11,27`) that the
catalog empty state does not use — reset-filters action is the obvious
candidate (§7-S4.13). `alert()`-only validation is a cross-panel pattern
owned primarily by N24; recorded here as it affects Research error states.

Radar provenance specifics (in-scope as a Research view): source badge with
honest fallback "Vědecký zdroj" (`ResearchRadarPanel.tsx:71`), topic badge
`:72`, date with honest unknown `dateLabel` → "Datum neuvedeno" `:20-24`,
title fallback "Bez názvu" `:75`, authors only if present `:76`, abstract
bare `:77` (no scope label — same class of defect as catalog annotation,
but feed abstracts are source text; label wording `Q-COPY`), `doi` typed
(`:14`) but never rendered/linked, freshness line "Poslední běh: … ·
výstup z Apify Datasetu" `:57`. No contested concept exists for feed items.

ResearchPage resources strip: `resources` cards
(`ResearchPage.tsx:391-424`) show kind label `:403-405` and title `:407`,
honest "Bez odkazu" when no URL `:419`, but the stored `note`
(`webapp/src/lib/types.ts:54`) is never rendered. Tablist/panels are
statically sound: roving tabindex + arrow/Home/End keys
(`ResearchPage.tsx:98-109,163-183`), `tabpanel` wiring `:185-207`.

## 7. Patch sketch (coordinator applies; ordered by severity)

Czech strings below are placeholders under `Q-COPY` — coordinator/user
decides final wording; no node here decides copy. No new dependency.
Rendered/a11y effect of every item is UNVERIFIED until coordinator runs
Vitest + per-file e2e + a11y checks (roadmap verifiers,
`astrophysics-roadmap.tex:122`).

```diff
# S1.1 (high, provenance) contested survives Catalog -> Library
# webapp/src/lib/research/types.ts (LibraryItem :14-26)
+  contested?: boolean;
# webapp/src/lib/research/catalog.ts (toLibraryItem :50-63)
+    ...(entry.contested ? { contested: true } : {}),
# webapp/src/components/research/LibraryPanel.tsx (card badges :101-104)
+  {i.contested && <NeuBadge tone="orange">sporné</NeuBadge>}
# hydration: optional boolean passthrough next to useDashboard.ts:729 pattern
# (additive; old persisted items without the key stay undefined = not assessed)
# GATE: Q-N17-LIB-CONTESTED (vs N02 report.md:253-255 persisted-shape caution)

# S1.2 (high, provenance honesty) annotation scope label on catalog card
# webapp/src/components/research/CatalogPanel.tsx:72
-  <p className="text-sm ...">{entry.annotation}</p>
+  <p className="text-sm ..."><span className="...">Anotace katalogu:</span> {entry.annotation}</p>
# placeholder wording = Q-COPY-ANNOTATION. Do NOT add prov-class text until
# N02 fields exist in data (annotation_prov absent from catalog.ts:4-15 today).

# S1.3 (high, provenance honesty) filtered-out contested count in status line
# webapp/src/components/research/CatalogPanel.tsx:36-38
+  const contestedShown = shown.filter(e => e.contested).length;
+  const contestedTotal = PAPER_CATALOG.filter(e => e.contested).length;
# "{shown} z {total} publikací · z toho sporných {contestedShown} z {contestedTotal}"
# (placeholder = Q-COPY-CONTESTED-COUNT; filter logic itself stays N18's)

# S1.4 (medium-high, provenance) stop truncating topics on the card
# webapp/src/components/research/CatalogPanel.tsx:76
-  {entry.topics.slice(0, 2).map((t) => (
+  {entry.topics.map((t) => (
# measured max 4 topics/entry (section 1) so render-all stays compact;
# alternative "+N" expander = Q-N17-TOPICS-DISPLAY

# S2.5/S2.6 (a11y) link purpose + new-window announcement
# CatalogPanel.tsx:80-87 / ResearchPage.tsx:409-417 / ResearchRadarPanel.tsx:78
#   add aria-label with the entry/resource title + sr-only " (nové okno)"
#   e.g. aria-label={`Zdroj: ${entry.title} (nové okno)`}   [Q-COPY-NEWWINDOW]
# LibraryPanel.tsx:117-120 already names kind; add title there too (same pattern)

# S2.7 (a11y) interactive-in-interactive
# webapp/src/components/research/ExternalsPanel.tsx:48-52
#   replace <a><NeuButton/></a> with a single <a> styled nm-btn
#   (NeuButton is <motion.button>, NeuButton.tsx:72) -- no new component needed

# S2.8 (a11y/touch) 44px targets on text links, precedent ResearchPage.tsx:413
# CatalogPanel.tsx:81 className += "min-h-[44px] min-w-[44px]"
# ResearchRadarPanel.tsx:78, LibraryPanel.tsx:118: same min-h treatment

# S3.9 (link safety) https allowlist at render for non-bundled URLs
# new tiny helper in webapp/src/lib/research/ (coordinator picks home):
#   safeHttpsUrl(u?: string): string | null  // URL parse, protocol === "https:"
# ResearchPage.tsx:408 / LibraryPanel.tsx:98 / ResearchRadarPanel.tsx:78:
#   render link only for safeHttpsUrl(...) non-null, else existing honest
#   no-link text ("Bez odkazu", ResearchPage.tsx:419 precedent)
# GATE: Q-N17-HTTPS-ONLY -- may http: resources ever be legitimate?

# S3.10 (link safety) webapp/src/lib/research/externals.ts:25
-  { label: "Simbad", href: "http://simbad.u-strasbg.fr/simbad/" },
+  { label: "Simbad", href: "https://simbad.u-strasbg.fr/simbad/" },
# GATE: Q-N17-SIMBAD-HTTPS -- host TLS upgrade UNVERIFIED (no network check here)

# S4.11 (completeness) DOI visible on catalog card
# CatalogPanel.tsx:75 area: render DOI (badge or mono line like LibraryPanel.tsx:110-113)
# when entry.doi present. Link destination choice stays Q-N17-DOI-URL (N03 referral):
# do not silently switch card url from arXiv to DOI without coordinator ruling.

# S4.12 (completeness) primaryCategory: render or remove deliberately
# catalog.ts:10 field has no consumer in CatalogPanel; if shown, place beside topics.
# GATE: Q-N17-PRIMARYCAT

# S4.13 (states) catalog empty = EmptyState + reset action
# CatalogPanel.tsx:58-59 -> EmptyState (EmptyState.tsx:11 action slot exists)
#   action clears query+topic; text distinguishes empty catalog (total=0)
#   from no-match, placeholder Q-COPY. Radar error (ResearchRadarPanel.tsx:65):
#   add role="alert" (or status per coordinator) + pass loading to NeuButton
#   (aria-busy, NeuButton.tsx:78) instead of text-only loading (:60).

# S4.16 (filter provenance) topic button counts
# CatalogPanel.tsx:44-54 label += ` (${count})` from catalog.ts topicCounts;
# threshold note is Q-COPY-TOPIC-THRESHOLD / Q-N17-TOPIC-COUNTS.

# Referrals, no patch here:
# - search haystack misses year/arXiv/DOI (catalog.ts:41) -> N18 filter owner
# - alert()-only validation (LibraryPanel.tsx:29 etc.) -> N24
# - contested set membership 14 vs 15 -> N04 (Q-CONTESTED-SET)
```

## 8. Q-* flags (coordinator/user-owned; this node decides none)

- `Q-COPY-ANNOTATION` / `Q-COPY-CONTESTED-COUNT` / `Q-COPY-NEWWINDOW` /
  `Q-COPY-TOPIC-THRESHOLD` (family `Q-COPY`, `design-system.tex:134`):
  Czech wording for annotation-scope label, filtered-contested count,
  new-window suffix, topic-threshold note. Placeholders in §7 are not copy.
- `Q-N17-DOI-URL` (from N03 report.md:174): for 193 dual-ID rows, catalog
  `url` points to arXiv while LibraryPanel prefers DOI — show both IDs on
  card (S4.11) and/or unify link destination? Coordinator decides.
- `Q-N17-LIB-CONTESTED`: propagate `contested` into `LibraryItem`
  (S1.1, additive optional) despite N02 report.md:253-255 caution about
  persisted dashboard shape (N36 owns persistence).
- `Q-N17-TOPICS-DISPLAY`: render all topics (S1.4, max 4 measured) vs
  "+N" disclosure. Also whether hidden topics should appear in card
  `aria-label`.
- `Q-N17-PRIMARYCAT`: display `primaryCategory` on card or drop from
  display model entirely (present on 272 rows, `catalog.ts:10`).
- `Q-N17-TOPIC-COUNTS`: counts on topic buttons + threshold (≥8,
  `catalog.ts:25`) disclosure (S4.16).
- `Q-N17-HTTPS-ONLY`: https-only allowlist for user/feed URLs (S3.9) —
  are any legitimate `http:` resource URLs expected?
- `Q-N17-SIMBAD-HTTPS`: Simbad https upgrade (S3.10) — unverified host TLS.
- `Q-CONTESTED-SET` (N04): current file marks 14 contested, N03/N02
  measured 15 incl. `2512.16991` (§1 discrepancy). N04 owns membership;
  UI renders keys as-is.
- Referrals: haystack fields → N18; `alert()` validation → N24;
  annotation prov classes in UI blocked on N02 schema fields landing in
  `catalog.ts:4-15` + N16 verification (no verified status can be rendered
  until data carries it — rendering a fake "ověřeno" would violate
  `design-system.tex:96` green=verified-only).

## 9. Verification evidence (this session)

- Full reads: `ResearchPage.tsx`, all 8 files in
  `webapp/src/components/research/` (`CatalogPanel`, `LibraryPanel`,
  `ExternalsPanel`, `ResearchRadarPanel`, `NotesTools`, `DiaryPanel`,
  `ObsLogPanel`, `MarkdownPreview`), `webapp/src/lib/research/catalog.ts`,
  `externals.ts`, `types.ts`, `citations.ts`, `markdown.ts`,
  `webapp/src/components/ui/NeuBadge.tsx`, `EmptyState.tsx`, `NeuButton.tsx`,
  roadmap N17 (`astrophysics-roadmap.tex:121-122`), design Research section
  (`astrophysics-design-system.tex:121-122`), N02 + N03 reports (full).
- Measurements (`nice -n19 python3`, single process): catalog §1 baseline
  (rows/keys/contested 14/URL hosts/ids/topics 313/≥8=21/per-entry counts/
  annotations-with-digit 173/et-al counts/year range); contested ID list;
  per-topic-filter hidden-contested simulation (§4, all 9 topics with
  shown-contested ≥ 2 listed in run output; range 10–12 hidden).
- Greps: all `href=/target=/rel=` in `research/*` + ResearchPage (8 link
  sites, all with rel — §5); `safeUrl|startsWith("https` in research lib +
  ResearchPage: 0 hits; hydration URL passthrough (`useDashboard.ts:633-635,729`).
- Not run (forbidden here): browser/render/screenshot, Vitest, e2e, build,
  lint, any gate. Coordinator must run per roadmap verifiers
  (`astrophysics-roadmap.tex:122`): Vitest, e2e per-file, render snapshots,
  a11y checks — rendered behavior of every §2–§6 claim and of patch §7 is
  UNVERIFIED until then.

## Terminal state

`complete` (static audit). Acceptance evidence: per-field rendering table
§2 with file:line; link-safety inventory §5 (8 sites + scheme gaps);
contested-visibility measurements §1/§4; downstream stripping §3; per-panel
empty/error/loading table §6; severity-ordered patch sketch §7; Q-* flags
§8. Limitations: no browser (rendered/SR/focus/contrast UNVERIFIED);
contested membership and all copy decisions explicitly not made here;
verified-status rendering impossible until N02/N16 supply the fields (§8).
