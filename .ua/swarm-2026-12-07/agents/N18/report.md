# N18 audit — research filtering / search / sort (paper catalog)

Worktree `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`, HEAD `cd4e945` (moved from
`76668ec` during audit by coordinator commits outside this node; catalog files last touched
`645cf22`, working tree clean for audited paths at read time — verified `git diff --stat HEAD`
empty for `CatalogPanel.tsx`/`catalog.ts`).
Scope: `papers/astrophysics-roadmap.tex:124-125` (N18: "Find entries without hiding caveats";
output: filter logic, search fields, empty states, keyboard, URL state if safe; acceptance:
"filters preserve contested/source context; no accidental hiding of unknowns; typeahead
accessible"; verifier: Vitest, e2e, keyboard checklist; stop rule in roadmap:125).
Design contract: `papers/astrophysics-design-system.tex` — forms labels `:112-113`, tables
sorting `:115-116`, shared states/status politeness `:103-104`, research entries `:121-122`,
offline honesty (unknown ≠ zero) `:28`, accessible-by-construction `:26`.

Read-only static audit. No browser, no server, no gates run, per node instructions.
Only this report (+ `patch.diff` sketch) written. Measured data facts below come from a
read-only `python3` count over `webapp/src/data/paper-catalog.json`; **no timings were
measured or invented** — performance section is code-path analysis only.

Dependency note: roadmap N18 depends on N17 (roadmap:125). No `agents/N17/` report existed
in this worktree when the audit inventory was taken; the directory appeared during the
audit and uncommitted N17 edits to the same files landed in the working tree meanwhile
(observed: source-link `aria-label` in `CatalogPanel.tsx`, `contested` passthrough in
`catalog.ts` `toLibraryItem` — foreign work, untouched by this node). Filtering logic
(`catalog.ts`) is auditable independently; findings that overlap N17 provenance *display*
are marked **boundary** and not decided here. All line refs below are vs HEAD `cd4e945`
unless stated; `patch.diff` is generated against HEAD, so its H2 link hunk will conflict
with — and should be dropped in favor of — the in-flight N17 working-tree edit if that
lands first.

## Verdict by requested axis

| Axis | Result |
|---|---|
| Label association (search input) | **PARTIAL FAIL** — accessible name exists via `aria-label`, but no visible `<label>` (design-system:113 "Labels are explicit") |
| `aria-live` result counts | **PASS with noise** — persistent `role="status"` in catalog; announces on every keystroke, fixed plural form; Notes/Library have no live count at all |
| Keyboard operability | **PARTIAL** — native buttons/input, focus-visible CSS exists; no Esc/clear, no arrow-key chip nav, 281-card tab order, focus lost when "add" button disables itself |
| Clear / reset | **FAIL** — no clear button for query, no reset-all; only manual text deletion + re-clicking active chip / "Vše" |
| Empty states | **PARTIAL FAIL** — plain `<p>`, no action, does not echo active query/topic; purpose-built `EmptyState` with `action` exists unused here |
| Focus after filter change | **PASS in search/chips, FAIL on add-to-library** — input/chip keep focus (not remounted); activating "Přidat do knihovny" disables the focused button → focus lost (standard DOM behavior, inference) |
| Performance shape (281 rows) | **ACCEPTABLE shape, wasteful constants** — per-keystroke re-fold of all 281 haystacks + full 281-card render; no precomputed index, no deferred query; no pagination. No timings claimed |
| State in URL | **ABSENT** — query/topic/tab are local `useState`; lost on refresh, tab switch (unmount), not shareable/back-able. `LearnPage` has a `useSearchParams` precedent |
| Sort (catalog) | **ABSENT** — catalog order is raw JSON order (years non-monotonic, unexplained); sort exists only for Notes (`ResearchPage`) |
| Search fields coverage | **PARTIAL FAIL** — title/authors/annotation/topics only; arXiv ID, DOI, year unsearchable |
| Filtered topic visible on card | **FAIL (82 entries)** — cards render only first 2 topic badges; the active chip topic is often not shown |
| Existing e2e for catalog | **STALE/RED (static certainty)** — expects "220 z 220", data now has 281 |

## Measured data facts (`paper-catalog.json`, read-only count)

- 281 entries; file size 217691 bytes (`wc -c`). Roadmap baseline agrees: roadmap:39 "281 paper-catalog rows".
- Topics: 313 distinct; only 21 meet the `count >= 8` chip threshold (`catalog.ts:24-27`); 292 topics are never offered as chips (still searchable via haystack, `catalog.ts:41`).
- Contested entries: 14. Entries with `arxiv: null`: 9 (all have DOI — none lacks both); `doi: null`: 79; `url: null`: 0.
- Topics per entry: max 4; 210 entries have >2 topics, but cards show `entry.topics.slice(0, 2)` (`CatalogPanel.tsx:76`) → **82 entries carry an ≥8-count (chip) topic at index ≥2**, i.e. a topic you can filter by that the resulting card does not display.
- Annotation length: mean 325.1 chars, max 692 (measured) — input size for the per-keystroke fold cost below.
- Year order in JSON is not monotonic (first entries 1965, 1929, 1974; range 1929–2026, measured).

## Findings by severity

### HIGH

**H1 — Stale e2e count assertion is statically red.**
`webapp/e2e/14-paper-catalog.spec.ts:8` expects `"220 z 220 publikací"` and `:14` negates
`"220 z 220"`. The status text is rendered from live data (`CatalogPanel.tsx:37`
`{shown.length} z {PAPER_CATALOG.length} publikací`) and the catalog now has 281 rows
(roadmap:39, measured above), so the rendered text is "281 z 281 publikací" and line 8
cannot pass. This is the only e2e covering catalog filtering; `17-a11y-names.spec.ts:100-107`
covers tab wiring only. There is **no unit test** for `filterCatalog` (searched
`webapp/src` + `webapp/e2e`: only `CatalogPanel.tsx`, `catalog.ts`, e2e 14/17 reference it;
`src/lib/research/__tests__/` contains only `markdown.test.ts`).
Patch sketch: fix count in e2e (see `patch.diff`); longer-term assert both numbers equal via
regex instead of pinning a row count that drifts with every data backfill.

**H2 — Identical accessible names for every link and button (×281).**
Every card renders link text "Zdroj" (`CatalogPanel.tsx:80-87`, no `aria-label`) and button
text "Přidat do knihovny" / "V knihovně" (`CatalogPanel.tsx:89-96`, no per-entry name). With
the unfiltered view that is 281 links and 281 buttons with indistinguishable names in the
screen-reader links/buttons lists (WCAG 2.4.4 link purpose spirit; design-system:26 correct
name requirement). DOM order (preceding `<h3>` title, `:68`) helps linear reading but not
list navigation. Same pattern exists in `LibraryPanel.tsx:119` ("Otevřít …") — adjacent,
N17/N19 boundary. Patch sketch in `patch.diff` adds per-entry `aria-label`s; exact wording
is **Q-COPY** (below), not decided here.

### MEDIUM

**M1 — Search input has no visible label; name comes only from `aria-label`.**
`CatalogPanel.tsx:28-34` passes `ariaLabel` but no `label` to `NeuInput`. `NeuInput` renders
a `<label htmlFor>` only when `label` is passed (`NeuInput.tsx:39-43`) and sets
`aria-label={ariaLabel ?? label}` (`NeuInput.tsx:56`). Result: the accessible name works
(e2e 14:13 `getByRole("textbox", { name: "Hledat v katalogu publikací" })` can pass), but
there is no visible, clickable label — placeholder text (`:31`, duplicates the name) is the
only visible cue and vanishes on typing. Design-system:113 requires explicit labels.
Not a hard WCAG name failure; it is a contract failure. `patch.diff`: pass `label=…`
(and drop `ariaLabel`, since `NeuInput.tsx:56` gives `ariaLabel` precedence and would
shadow the label). Note the same `ariaLabel`-only pattern in Notes search
(`ResearchPage.tsx:239-245`) and tag filter (`NotesTools.tsx:44`) — one fix pattern, three sites.

**M2 — No clear/reset affordance; empty state is a dead end.**
- Query: no clear (×) button; input is `type="text"` by default (`NeuInput.tsx:27`, no
  `type` passed at `CatalogPanel.tsx:28-34`), so no native search-cancel either. Clearing
  requires focus + select-all/delete.
- Topic: reset paths are "Vše" chip (`CatalogPanel.tsx:41-43`) or re-clicking the active
  chip to toggle off (`:50`). Re-click-to-deselect is not discoverable from appearance
  (active chip only changes variant/pressed state).
- Empty state (`CatalogPanel.tsx:58-59`) is a bare `<p>` "Nic nenalezeno. Zkus jiný výraz
  nebo téma." — downgraded copy, no button inside it, and it does not echo the active
  query/topic that produced zero results. The purpose-built component exists with an
  `action` slot and `role="status"` (`EmptyState.tsx:11,18,27`) and is already used for
  Library (`LibraryPanel.tsx:94`) and Notes (`ResearchPage.tsx:263`), but not here.
- `patch.diff` sketch: persistent "Vymazat filtr" button (disabled when no filter active)
  + `EmptyState` with reset action; reset handler returns focus to the search input via
  explicit `id="catalog-search"` (NeuInput accepts `id`, `NeuInput.tsx:20,31`) because a
  button that unmounts on its own click would otherwise drop focus. **String is proposed
  pending Q-COPY.**

**M3 — Aria-live count exists but is noisy and grammatically frozen.**
Positive: `<p role="status">` (`CatalogPanel.tsx:36-38`) is always mounted, so the live
region exists before any change (correct pattern; implicit `aria-live="polite"`,
atomic by default for `status`). Problems:
1. It re-announces on **every keystroke** — filtering is immediate on each character
   (`CatalogPanel.tsx:19`, no debounce/`useDeferredValue`), so a screen-reader user typing
   "planck" gets up to 6 queued count announcements. Design-system:104 "status messages
   have correct politeness" — polite is right, frequency is the issue.
2. Fixed plural: text is always "… publikací" (`:37`) — Czech needs 1 publikace /
   2–4 publikace / 5+ publikací. **Wording = Q-COPY**, flagged not decided.
3. Adjacent gap: Notes search/sort (`ResearchPage.tsx:238-263`) and Library status filter
   (`LibraryPanel.tsx:84-91`) have **no** live count at all. If N18's live-count pattern is
   adopted, these two are the consistency follow-up (likely N19/N22 territory).
`patch.diff` sketch: `useDeferredValue(query)` for the filter computation (keeps typing
responsive, count settles after the deferred render) + explicit `aria-atomic="true"`.

**M4 — Search does not cover arXiv ID, DOI, or year.**
Haystack is title + authors + annotation + topics only (`catalog.ts:41`). The entry model
carries `arxiv`, `doi`, `year`, `primaryCategory` (`catalog.ts:5-14`), yet pasting an
arXiv ID (which is displayed as a badge, `CatalogPanel.tsx:75`) or a year finds nothing
unless the string also occurs in annotation text. Boundary with N17: 9 entries have
`arxiv: null` and their DOI is rendered **nowhere** on the card (only arXiv badge at
`:75`; all 281 have `url`, so a "Zdroj" link exists). Search-field fix is separable and
included in `patch.diff` (`catalog.ts` hunk adds arxiv/doi/year to a precomputed index).

**M5 — Single-select chip groups use toggle-button semantics.**
Topic chips: `role="group"` + `aria-pressed` per chip (`CatalogPanel.tsx:40-54`), but state
is a single `topic: string | null` (`:17`) — exactly one can be pressed, and "Vše" is just
the null state (`:41`). `aria-pressed` describes independent toggles; behavior is
radio-group-like (APG single-select). Same pattern in Notes sort
(`ResearchPage.tsx:246-258`, `aria-pressed` on mutually exclusive `SortMode`) and Notes tag
chips (`NotesTools.tsx:47-58`). Screen-reader users hear "toggle button, pressed/not
pressed" and must infer exclusivity; sighted users see primary-variant styling. Either
`radiogroup/radio` semantics or a native `<select>` for sort would match behavior.
Flagged as pattern mismatch; choosing the replacement pattern is N29's contract call
(roadmap:157-158 dependency direction intact — N18 reports, N29 owns ARIA contracts).

**M6 — Focus is lost when "Přidat do knihovny" succeeds.**
Button is `disabled={added}` (`CatalogPanel.tsx:92`); after keyboard activation it flips
to disabled + ghost variant (`:91,94-95`), and a focused button that becomes disabled drops
focus to `<body>` (standard browser behavior — marked as inference, not rendered-verified).
The user then restarts Tab navigation from the top of a 281-card list. `patch.diff` sketch:
keep the button focusable, guard the click, expose state with `aria-pressed`. Filter-change
focus itself is fine: typing keeps focus in the (never remounted) input
(`CatalogPanel.tsx:28-34`), chip clicks keep focus on the chip (`:45-53`); the list only
re-renders below (`:61-102`, stable keys via `catalogEntryKey`, `catalog.ts:46-48`).

**M7 — Filtered-by topic is invisible on 82 cards.**
Filter matches any topic (`catalog.ts:39`), card shows only first two topic badges
(`CatalogPanel.tsx:76`). Measured: 82 entries have a chip-eligible topic (≥8 occurrences)
at position ≥2. User filters by chip "cosmology", results show cards whose visible badges
say e.g. "structure formation · history of astronomy" — undermines trust that the filter
did what it claims, near roadmap's "no accidental hiding" acceptance (roadmap:125).
Fix is trivially bounded (measured max 4 topics/entry): render all topic badges.
Included in `patch.diff`. Note the converse acceptance already holds: `filterCatalog`
returns whole entry objects (`catalog.ts:38-43`), so contested badge (`CatalogPanel.tsx:74`),
arXiv badge and source link are never stripped by filtering — caveats are preserved per
acceptance, they are just (per M7/N17) sometimes not displayed.

**M8 — No catalog sort; result order is unexplained JSON order.**
There is no sort control in `CatalogPanel` at all; `filterCatalog` preserves input order
(`catalog.ts:38`). Measured year order is non-monotonic (1929–2026, first entry 1965).
Users cannot sort by year/title or surface contested-first. **Whether/how to sort is a
presentation decision: Q-N18-SORT below** (roadmap stop rule: stop if requested
sort/filter conflicts with honest presentation, roadmap:125). For contrast, Notes sort
exists (`ResearchPage.tsx:42-48,93,123-130,246-259`) with `localeCompare(..., "cs")` for
alpha; if catalog sort is ever added, that is the in-repo precedent. Design-system:116
(sorting exposes column/direction) applies to tables (N25); catalog is a card list, so
:116 is cited as spirit, not literal requirement.

**M9 — URL state absent; filter state dies on tab switch and refresh.**
`query`/`topic` are local `useState` (`CatalogPanel.tsx:16-17`); the panel itself mounts
only while its tab is active (`ResearchPage.tsx:191-193`), and the Research tab is also
local state (`ResearchPage.tsx:97`). Route is bare `/research` (`App.tsx:55`); no
`useSearchParams` anywhere in Research (grep: only `LearnPage.tsx:427-429` uses it, with
`{ replace: true }`). Consequences: filtered view cannot be shared/bookmarked, browser
Back does not step through filters, refresh and tab-away both wipe query+topic.
Roadmap:125 says "URL state if safe" — safety trade-off (query terms would land in
history/logs; `replace` avoids per-keystroke history spam) is **Q-N18-URL**, flagged not
decided. `LearnPage.tsx:427-429` is the ready-made in-repo pattern if decided yes.

### LOW

**L1 — Chip counts computed then thrown away.** `catalog.ts:19-27` builds topic counts to
select chips (≥8) but exports names only; chips show no counts (`CatalogPanel.tsx:44-54`),
unlike Library's "Vše (n)" (`LibraryPanel.tsx:88`). Showing counts would also make the
21-of-313 threshold legible. Threshold change itself is **Q-N18-TOPICS**.

**L2 — Search fold misses non-decomposing letters.** `fold()` (`catalog.ts:29-30`) strips
NFD combining marks — Czech diacritics decompose and fold correctly — but letters like
ł/ø/ß do not decompose and will not match ASCII-er variants. Minor for a Czech UI;
recorded, not inflated.

**L3 — Multi-word query is a phrase match.** `fold(haystack).includes(needle)`
(`catalog.ts:42`) requires the whole trimmed query as one substring, in order. Tokenized
AND semantics would be a behavior change; noted for coordinator, not sketched (would need
its own test).

**L4 — Card component not memoized per-entry.** `CatalogPanelInner` is wrapped in `memo`
(`CatalogPanel.tsx:108`), `NeuCard` is memoized (`NeuCard.tsx:82`), but cards are inline
JSX (`:62-102`), so every keystroke re-creates all card element trees and React reconciles
them (stable keys limit actual DOM churn). `NeuInput` is memo-wrapped
(`NeuInput.tsx:71`); `NeuButton`'s named export used via `ui/index.ts` `export *` is the
non-memoized function (`NeuButton.tsx:36` vs memo default `:109`). Negligible alone;
compounds with L5.

## Performance shape (code-path only — no timings measured or claimed)

Per keystroke in the search box, the current path is:

1. `setQuery` re-renders `CatalogPanelInner` (`CatalogPanel.tsx:16,19`).
2. `filterCatalog` (`catalog.ts:37-43`): `fold(needle)` once (good); then for each of 281
   entries — topic check first (`:39`, cheap `includes` on a ≤4-element array, good
   prefilter), empty-needle fast path before haystack build (`:40`, good — initial render
   pays no fold cost), otherwise builds the haystack string by concatenation
   (`:41`, title + authors.join + annotation + topics.join) and runs `fold()` over it
   (`:29-30`: `toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")`) and `includes`.
   Annotation alone averages 325 chars (measured), so the per-keystroke work is
   ~281 × (string build + NFD normalize + regex replace over a few hundred chars),
   allocated fresh every keystroke. The folded haystacks are invariant across queries but
   are never cached — contrast `topicCounts`, which *is* computed once at module load
   (`catalog.ts:19-27`). `patch.diff` sketches a module-level precomputed index
   (also fixes M4); fallback path preserves the generic `entries` parameter.
3. Render: up to 281 `<li>` cards, each a `motion.div` subtree (`NeuCard.tsx:75`) with
   badges/link/button (`CatalogPanel.tsx:61-102`). No pagination, windowing, or
   "show more" — the unfiltered view always mounts all 281 cards. Stable keys
   (`catalogEntryKey`, `catalog.ts:46-48`) mean retained cards reconcile instead of
   remounting; clearing a query re-inserts the full set.
4. `inLibrary` Set is memoized on `library` only (`CatalogPanel.tsx:20`) — correct shape.

Shape verdict: cost is O(281 × haystack) string work + O(shown) DOM reconciliation per
keystroke, all synchronous on the typing path (no `useDeferredValue`/`startTransition`,
no debounce). At 281 rows this is structurally small; the wasteful part is recomputing
invariant folds, which precomputation removes entirely. Payload shape: the full
217691-byte JSON is statically imported (`catalog.ts:1,17`) into the lazily-loaded
Research route chunk (`App.tsx:16`) — bundle measurement belongs to N46, noted here only
because the same import makes the precomputed index free of extra fetch cost.
**No millisecond claim is made anywhere in this report.**

## Keyboard checklist (static)

| Interaction | Evidence | Verdict |
|---|---|---|
| Tab to search input, type (live filter) | native `<input>` via `NeuInput.tsx:46-62`; `onChange` per char `CatalogPanel.tsx:30` | PASS |
| Visible focus on input | wrapper `.nm-input:focus-within` ring `neumorphism.css:199-202`; input `outline-none` `:196` compensated by ring | PASS (static; rendered contrast unverified — N30) |
| Tab/Enter/Space on topic chips | real `<button type="button">` `NeuButton.tsx:72-75`; `:focus-visible` outline `neumorphism.css:140` | PASS |
| Arrow-key navigation between chips | none; Tab walks every chip (21) then every card control | PARTIAL — acceptable for toggle group, burdensome with 281 cards (281 links + 281 buttons in tab order when unfiltered) |
| Esc to clear search | no handler; `NeuInput` keydown handles only Enter/`onEnter` (`NeuInput.tsx:34-36`), catalog passes no `onEnter` | FAIL (minor; covered by M2 reset sketch) |
| Enter in search | no-op (live filter); harmless | PASS |
| Activate "Přidat do knihovny" by keyboard | native button; after success becomes `disabled` → focus lost (M6) | FAIL |
| Research tab arrow keys | implemented `ResearchPage.tsx:98-109,163-182` (roving tabindex, Home/End) — catalog reachable by keyboard | PASS |
| Focus after typing / chip click | controls not remounted on filter change (`CatalogPanel.tsx:19,62`) | PASS |

## URL state

Absent (M9). Facts: query/topic/tab are component state
(`CatalogPanel.tsx:16-17`, `ResearchPage.tsx:92,97,110`); route carries no params
(`App.tsx:55`); panel unmounts on tab change (`ResearchPage.tsx:192`), discarding state;
the one in-repo precedent is `LearnPage` (`LearnPage.tsx:427-429`, `replace: true`).
Decision required before any sketch is applied: **Q-N18-URL**.

## Open questions flagged (never decided here)

- **Q-N18-URL** — Should catalog `q`/`topic` (and/or Research tab) live in the URL?
  Trade-offs: shareable/bookmarkable views + Back-button behavior vs search terms in
  history/logs. Roadmap:125 conditions it on "if safe". Owner: coordinator/user.
- **Q-N18-SORT** — Should the catalog gain sort modes (year/title/contested-first), given
  current order is unexplained JSON order (M8)? Roadmap stop rule (roadmap:125) requires
  honesty check before adding.
- **Q-N18-TOPICS** — Chip threshold ≥8 exposes 21 of 313 topics (`catalog.ts:24-27`);
  should threshold/counts on chips change (L1)?
- **Q-COPY** (existing, roadmap:47) — new strings proposed in `patch.diff`
  ("Vymazat filtr"), Czech plural forms for the live count (M3), and per-entry
  accessible-name wording (H2) all need the copy decision before application.
- Dependency: **N17** (provenance display) has no report in this worktree yet; M4's
  DOI-rendering half and H2's LibraryPanel twin are boundary items for N17/N19.

## Patch sketch summary (`patch.diff` — not applied to the repo; mechanically validated only)

Validation actually performed: generated against HEAD `cd4e945` file contents, then
`git apply --check` + real apply in a temp directory holding HEAD copies — exit 0, and the
applied copy contains exactly one `Zdroj:` aria-label (an earlier draft generated from the
concurrent working tree would have duplicated it; regenerated). No build, lint, typecheck,
or test was run on the patched code (node constraint: no gates). Rebase caveat: see
dependency note — the H2 link hunk overlaps the in-flight uncommitted N17 edit.

Ordered by the severities above; every hunk is independently droppable:

1. `webapp/e2e/14-paper-catalog.spec.ts` — 220 → 281 (H1).
2. `webapp/src/components/research/CatalogPanel.tsx` —
   - `useDeferredValue(query)` + explicit `aria-atomic` (M3);
   - visible `label=` + `type="search"` + explicit `id` on search input (M1);
   - persistent reset button + `EmptyState` with action, focus returns to input (M2; string pending Q-COPY);
   - render all topic badges instead of `slice(0, 2)` (M7);
   - per-entry `aria-label` on source link and add-button; add-button stays focusable with `aria-pressed`, click guarded (H2, M6; wording pending Q-COPY).
3. `webapp/src/lib/research/catalog.ts` — module-level precomputed folded search index
   including arXiv/DOI/year, with fallback for non-default `entries` (M4 + perf shape).

Coordinator verification after any application, per roadmap N18 verifier (roadmap:125):
Vitest (add `filterCatalog` unit tests — none exist), e2e 14 per-file, keyboard checklist
above re-run rendered. This node ran **no** server, browser, install, or gate, per
instructions; rendered claims (focus-loss on disable, live-region announcement behavior,
focus-ring contrast) are static inferences marked as such and need rendered confirmation.

## What already passes (so the patch doesn't regress it)

- Live count region always mounted before first change (`CatalogPanel.tsx:36-38`).
- Filters never strip contested/source/url from returned entries (`catalog.ts:38-43` →
  `CatalogPanel.tsx:74-88`); acceptance "preserve contested/source context" holds at the
  data level (display gaps are M7/boundary-N17).
- Diacritic-insensitive matching for Czech text via NFD fold (`catalog.ts:29-30,37,42`).
- Empty-needle and topic-prefilter fast paths (`catalog.ts:39-40`); needle folded once (`:37`).
- Stable React keys from stable IDs (`catalog.ts:46-48`); memoized `inLibrary` Set
  (`CatalogPanel.tsx:20`); module-level topic counts computed once (`catalog.ts:19-27`).
- Native buttons/input throughout; `:focus-visible` outlines exist
  (`neumorphism.css:140,199-202`; high-contrast reinforcement `high-contrast.css:114,162-164`).
- Research tablists fully keyboard-wired (`ResearchPage.tsx:98-109,163-182`); catalog is
  reachable and operable by keyboard, just verbose at 281 cards.
- Notes sort uses Czech collation (`ResearchPage.tsx:124`) and pressed-state group
  (`:246-258`) — precedent, whatever pattern N29 settles on.
