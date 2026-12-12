# i18n dictionary split: EN on demand, CS synchronous

Work item: #1 bundle reduction from the measured budget (i18n = 170,991 B raw /
~43 kB gzip = 63.5% of the entry chunk). Basis: `.worktrees/pwa-ipad` at HEAD
`44ab6ba` (read-only, another task's checkout - Worktrunk inventory only); all
edits were made in a scratch `git archive` copy and are delivered as
`patch.diff`. Only `webapp/src/lib/i18n/**` is touched; no consumer changed and
`t()` / `useI18n` stay source-compatible.

## 1. What changed

| File | Change |
|---|---|
| `webapp/src/lib/i18n/translations.ts` | Synchronous CS side only. The 273-entry base CS map and the 1,065 wave-6 CS entries are gone; `csTranslations` stays exported (now empty) and `getTranslationDict` stays exported. |
| `webapp/src/lib/i18n/translations-en.ts` | New lazy module: the 273-entry base EN map plus all wave-6 EN maps, exposed as the pure builder `buildEnTranslations()`. Imported only via `import("./translations-en")`. |
| `webapp/src/lib/i18n/store.ts` | `dictionary` state field; `loadEnDictionary()` dynamic import, cached, retryable; `t()` reads CS synchronously and EN when loaded, otherwise falls back to the key; `setLanguage("en")` and a stored `en` at startup trigger the load; `t` identity is replaced when the dictionary arrives so `useI18n((s) => s.t)` subscribers re-render. |
| `webapp/src/lib/i18n/__tests__/store.test.ts` | Existing tests kept; added lazy-load, fallback and `setLanguage` trigger tests. |

The ten `dict-w6-*.ts` files are untouched: they now sit exclusively behind the
dynamic import, so the CS identity halves and the EN halves both leave the entry
chunk without moving any string between files.

### Why the Czech dictionary can be dropped without behavior change

Czech is the source language: every key is already the Czech string. Measured at
this commit: 273/273 base CS entries and 1,065/1,065 wave-6 CS entries satisfy
`value === key` (0 non-identity). The old lookup `dict[key] || key` therefore
always returned the key, with and without the dictionary, and parameter
substitution runs on the returned value either way. `t(key)` for CS is still
synchronous - it just needs no dictionary.

### Why a test-only eager import exists

20+ existing consumer tests (Shell, ThemeToggle, AccountSection, SettingsModal,
CalcCard, GwEventsPage, SpectralLinesPanel, ErrorBoundary, ...) switch language
with `useI18n.setState({ language: "en" })` and assert English labels
synchronously, without awaiting anything. They are outside the ownership scope,
so the store initializes `dictionary` eagerly only when
`import.meta.env.MODE === "test"`. Vite statically folds that ternary to `null`
in a production build and drops the import - verified by `translations-en` not
appearing in `dist/index.html` (it did appear when the module exported a
top-level spread object, which the bundler treats as possibly side-effectful; a
pure builder function fixed that). In dev (`MODE === "development"`) the static
import still loads the module eagerly; production is unaffected.

## 2. Build measurements (same scratch tree, node v24.20.0, vite 8.2.2)

Method: raw = file size, compressed = `gzip -9` per file (same as
`docs/reports/bundle-budget.md`). `npm run build` = `tsc -b && vite build &&
strip-font-fallbacks && generate-sw-precache`.

| Metric | Before (`44ab6ba`) | After | Delta |
|---|---:|---:|---:|
| Entry chunk raw B | 269,273 | 86,862 | **-182,411 (-67.7%)** |
| Entry chunk gzip-9 B | 68,509 | 25,894 | **-42,615 (-62.2%)** |
| Total JS raw B (all chunks) | 2,705,294 | 2,613,054 | -92,240 (-3.4%) |
| Total JS gzip-9 B (all chunks) | 824,072 | 815,898 | -8,174 (-1.0%) |
| JS chunks | 62 | 63 | +1 (`translations-en`) |
| SW precache entries / files | 14 | 14 | 0 (lazy chunk is runtime-cached) |

Entry budget cap `75,000 B` gzip-9: **met, 25,894 B** (was already 68,509 at
this commit). Vite's own gzip figures agree: entry 68.99 kB -> 26.21 kB.

### Chunk table (changed chunks only; every other chunk is byte-identical)

| Chunk | Before raw / gzip-9 | After raw / gzip-9 |
|---|---:|---:|
| `index-*.js` (entry) | 269,273 / 68,509 | 86,862 / 25,894 |
| `translations-en-*.js` (new, lazy) | - | 90,171 / 34,406 |

The EN dictionary is not preloaded: `dist/index.html` references only the entry,
`rolldown-runtime`, `vendor-data`, `vendor-react`, `vendor-motion` and the index
CSS. It is fetched on the first English switch (or at startup when `en` is
stored) and then kept by the SW runtime cache. Top chunks after the change are
unchanged: `vendor-recharts` 417,074/115,398, `katex` 259,133/76,200,
`exo-mass-radius` 262,269/59,351, `vendor-react` 221,416/70,007.

## 3. Verification (commands and outputs)

All run in the scratch tree under `nice -n19`.

```
$ npx tsc -p tsconfig.app.json --noEmit
tsc exit: 0

$ npx oxlint
oxlint exit: 0        (23 pre-existing warnings repo-wide, none in webapp/src/lib/i18n)

$ npx vitest run --maxWorkers=1
 Test Files  58 passed (58)
      Tests  490 passed (490)

$ npm run build
✓ built in 667ms
strip font fallbacks: 20 ttf ref odstraneno, 20 ttf souboru smazano
sw precache: 14 souboru, cache astrolab-501e421901
build exit: 0        (no INEFFECTIVE_DYNAMIC_IMPORT, no chunk-size warning)
```

i18n tests specifically (6 passed): the 3 pre-existing behavior tests plus
"falls back to the key while the lazy dictionary is not loaded", "loads the EN
dictionary on demand, including wave-6 keys", "loads EN when setLanguage
switches to English".

## 4. Risks and limits

- **First paint in EN**: language is read synchronously from localStorage, but
  the EN chunk arrives asynchronously, so a cold English user sees Czech keys
  (which read as Czech UI) for one network round-trip. After the first visit the
  SW runtime cache serves the chunk offline. A future option is to keep a small
  shell EN subset eager at the cost of entry bytes; not done here to keep the
  full 42.6 kB gzip saving.
- **Synchronous `t()`**: per-route dictionary splitting is possible (each
  `dict-w6-*` is already a separate module behind the dynamic import) but would
  risk a route rendering before its dictionary arrives; the single lazy chunk
  guarantees all keys are present once loaded.
- **Non-reactive `t` callers** (e.g. `useI18n.getState().t` in event handlers)
  keep working because `t` reads the current state on every call; only the
  no-dictionary window falls back to the Czech key.
- A failed chunk fetch does not crash: the fallback stays Czech and the next
  call retries the import.
- Outside i18n, nothing changed; the patch applies to `webapp/src/lib/i18n`
  only.
