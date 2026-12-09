# V-E2E-1 — catalog search, contested persist, source link names (e2e specs)

- Node: V-E2E-1, implementation node (write specs only; no browser runs).
- Worktree `.worktrees/pwa-ipad`, HEAD `84f15d4`.
- `patch.diff` touches **only** `webapp/e2e/14-paper-catalog.spec.ts`, append-only
  (+76 / −0). No existing assertion is modified or weakened; the single hunk
  starts with the last three context lines of the existing test
  (`expect(chipName.length)...`, `});`). `git apply --check` passes.

## 1. What the patch adds

Three new tests appended to the existing `14-paper-catalog.spec.ts`, reusing
`./fixtures` (`test`, `expect`) exactly like the existing test.

### 1a. Search by DOI and by arXiv ID (search-index fix)

`/research catalog finds a paper by DOI and by arXiv ID`:

- Opens `/research` → tab `Katalog publikací`.
- Asserts the status line is `1 z 281 publikací` and the only card's `h3` is
  `A direct empirical proof of the existence of dark matter` for
  `10.1086/508162` (DOI), then for `astro-ph/0608407` (arXiv), then asserts the
  arXiv badge of that card.
- Negative control: `10.9999/neexistuje` → `0 z 281 publikací` and the
  `Nic nenalezeno...` empty state.

Why these values (verified against `webapp/src/data/paper-catalog.json` with the
same `fold`/haystack as `catalog.ts:29-36`): the catalog has 281 entries; each
query matches exactly one entry (the DOI query 1, the arXiv query 1), so the
count assertion is exact and not shared with any annotation hit.

### 1b. Contested paper keeps the `sporné` badge after reload (hydrate fix)

`/research contested paper keeps the sporné badge in the library after reload`:

- Searches `2009.01075` → exactly one catalog card, title
  `GW190521: A Binary Black Hole Merger with a Total Mass of 150 Solar Masses`,
  catalog badge `sporné` visible (`CatalogPanel.tsx:74`).
- `Přidat do knihovny` → button flips to disabled `V knihovně`.
- Switches to tab `Knihovna`, scopes to `#research-panel-knihovna`, finds the
  `h3` with the title and asserts `sporné` is visible inside its parent card
  (`LibraryPanel.tsx:104`).
- `page.reload()` (tab state resets to `Poznámky` by design, so the test
  re-opens `Knihovna`) and repeats the same two assertions, which exercises
  `hydrateLibrary` keeping `contested` (`useDashboard.ts:711-740`). Persistence
  is safe across reload: the store debounces writes 150 ms but flushes on
  `pagehide` (`useDashboard.ts:1043-1070`, `:1099-1110`).

Search `2009.01075` matches exactly one entry; the seed library has one
non-contested item, so the badge is unambiguous.

### 1c. Unique accessible names on catalog source links

`/research catalog source links expose unique accessible names`:

- Searches `planck` (11 entries in the current data, all with `url`).
- For every visible card it locates the link by accessible name
  `/^Zdroj: /`, reads the card `h3`, and asserts
  `toHaveAccessibleName("Zdroj: " + title)` (`CatalogPanel.tsx:82`).
- Asserts >1 collected name and that `new Set(names).size === names.length`,
  i.e. no two source links share a name; a duplicate-title regression fails.

## 2. Selector discipline (no topbar ambiguity)

Every query is scoped or role-unique: `getByRole("tab")` for the research
tablist, `getByRole("textbox", { name: "Hledat v katalogu publikací" })`,
`getByRole("status")` filtered by `/publikací/` inside `#main-content`, list
cards via `#main-content ul > li`, library cards via `#research-panel-knihovna`.
No bare text locator is used for `sporné` outside a card scope, and no
`getByRole("status")` without the `publikací` filter.

## 3. Verification

- TS syntax: `typescript.transpileModule` over the appended snippet with
  `reportDiagnostics: true` → `TS syntax OK`.
- Patch: `git apply --check --verbose .ua/swarm-2026-12-07/agents/V-E2E-1/patch.diff`
  → `Checking patch webapp/e2e/14-paper-catalog.spec.ts...` `APPLY CHECK OK`.
- `npx playwright test --list` (nice -n19, allowed command) →
  `Total: 173 tests in 17 files`. Note: this lists the **unpatched** tree
  (read-only constraint forbids applying the patch here), so the 3 new tests
  are not in that count; the file currently has 1 test, post-patch it has 4.

## 4. Limits

- Browsers were not run (shared browser cannot launch on this host, Mach 141),
  so the new tests are not executed here; they are static + syntax verified
  only. Runtime verification belongs to a host where Playwright can launch.
- No full gates, no commit/push.
- No open product decisions; no Q-* items raised.
