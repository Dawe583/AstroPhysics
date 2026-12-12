# Copy integration (Q-COPY policy) - report

Work item: apply the copy sketches determined by the adopted Q-COPY policy (`docs/guides/copy-policy.md`, rules (a)-(x)).
Source of the apply list: `.ua/q-work/copypolicy/report.md` § "Determined by the policy (fix required)", cross-checked against the node reports N10, N14, N17, N18, N19, N25, N35.

- Worktree (READ-ONLY): `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad` at `44ab6ba`.
- Scratch copy: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/night-copy` (`git archive HEAD`, own git base commit, symlinked `node_modules`).
- Deliverables: `patch.diff` here (generated with `git add -N . && git diff` in the scratch copy, `node_modules` excluded via `.git/info/exclude`), this report.
- Ownership respected: the patch touches only `webapp/src/pages/LearnPage.tsx` and `webapp/src/components/research/CatalogPanel.tsx`. No `webapp/src/lib/i18n/**`, no data, no docs, no CSS, no e2e.

## How i18n was handled

`t()` falls back to the key, and the dictionaries (owned by another agent) live under `lib/i18n`. Where a sketch string is new, the Czech text is now the `t()` key at the call site (Czech renders correctly via fallback) and the missing English dictionary entry is listed under **I18N follow-up**. No dictionary file was edited. Sketches whose only option was to rewrite an *existing* translated key were not applied (marked BLOCKED-BY-I18N) because their English value would be orphaned.

## Applied (SKETCH -> FILE -> OLD -> NEW, verbatim)

| Sketch | File | OLD | NEW |
|---|---|---|---|
| N18 M1, rule (w) | `webapp/src/components/research/CatalogPanel.tsx` | `<NeuInput value={query} onChange={setQuery} placeholder={t("Hledat v katalogu publikací…")} icon={MagnifyingGlass} ariaLabel={t("Hledat v katalogu publikací")} />` | `<NeuInput id="catalog-search" label={t("Hledat v katalogu publikací")} value={query} onChange={setQuery} placeholder={t("Hledat v katalogu publikací…")} icon={MagnifyingGlass} />` (visible label; `ariaLabel` dropped so `NeuInput` does not shadow it; existing key reused) |
| N18 M2, rule (r) | same | `<p className="px-1 text-sm text-[var(--nm-muted)]">{t("Nic nenalezeno. Zkus jiný výraz nebo téma.")}</p>` | `<EmptyState text={t("Nic nenalezeno. Zkus jiný výraz nebo téma.")} action={<NeuButton size="sm" onClick={resetFilters}>{t("Vymazat filtr")}</NeuButton>} />` plus a persistent `Vymazat filtr` button (disabled with no active filter); `resetFilters` clears query+topic and returns focus to `#catalog-search` |
| N18 M3, rules (p), (q) | same | `<p role="status" …>{t("{shown} z {total} publikací", { shown: String(shown.length), total: String(PAPER_CATALOG.length) })}</p>` | `<p role="status" aria-atomic="true" …>{t("{shown} z {total} {word}", { shown: …, total: …, word: pluralWord(language, PAPER_CATALOG.length, cs: publikace/publikace/publikací, en: publication/publications) })}</p>` |
| N18 H2, rules (h), (w) | same | add-to-library button with no per-entry name | `ariaLabel={added ? t("V knihovně: {title}", { title: entry.title }) : t("Přidat do knihovny: {title}", { title: entry.title })}` |
| N19 C4, LOW-1 digit hints | `webapp/src/pages/LearnPage.tsx` | `{GRADES.map((g) => … <div …>{t(g.hint)}</div>)}` | `{GRADES.map((g, i) => … <div …>{i + 1} · {t(g.hint)}</div>)}` -> reads "1 · Nevím", "2 · S námahou", "3 · OK", "4 · Hned" (digits are literals, no key change; the sketch's hint text "Nevěděl jsem" has since drifted to "Nevím" - the digit mapping is the sketch content) |

Rendered Czech count text for the current 281-row catalog is unchanged by M3 (`281 z 281 publikací`, `1 z 281 publikací`), so the exact e2e assertions keep passing.

## Already applied at HEAD 44ab6ba (no change)

| Sketch | Evidence |
|---|---|
| N14 Q-COPY-HEADING, rules (t), (w) | `MassRadiusPanel.tsx:80` `Diagram hmotnost–poloměr`; `:89` aria-label prefix `Diagram hmotnost–poloměr:` (plus the N14 sort-before-sampling fix at `:62`) |
| N19 C2, rules (q), (h) | `LearnPage.tsx:99` `Téma {topic}: {count} {word} ke zopakování.`; `:426-428` timeline status `{track}: {count} událostí` with `pluralWord` |
| N25 F4 mass-ratio caption, rules (e), (u) | `GwEventsPage.tsx:85` caption no longer promises `poměr hmot`; q exists only in the detail KPI (`:144`) |
| N17 S1.2 annotation scope, rule (n) | `CatalogPanel.tsx:43` `Anotace je redakční shrnutí v češtině, ne abstrakt článku.` (translated key). The sketch's per-card prefix `Anotace katalogu:` was not added - the scope is already stated and rule (c) forbids a stylistic duplicate |
| N19 C1, rules (r), (q) | `LearnPage.tsx:292` status region `{count} z {total} pojmů`; `:283-285` clear action that returns focus; e2e 12-learn:158-167 (RED PIN) already passes. The exact sketch strings (`Nenalezeno. Zkus jiný dotaz.` / `Vymazat hledání`) were not substituted (rule (c): current text is honest and actionable) |

## Blocked

### BLOCKED-BY-OWNERSHIP (file outside pages/components)

N10 W1, W2, W5, W6, W7, W9, W12, W14, A1, A2, A3, A6 (policy determined; rules (d), (k), (l), (m)) live in `webapp/src/lib/learn/glossary.ts`, `timeline.ts`, `quizbank.ts`, `webapp/src/lib/studio/presets.ts`, `webapp/src/data/paper-catalog.json`. W19 (`RoadmapPage.tsx`) is in scope but was only "optional" in N10; W13 is PASS.

### BLOCKED-BY-E2E (would break selectors in files I do not own)

| Sketch | Needed string | Blocking assertion |
|---|---|---|
| N17 S1.3 contested count, rules (j), (q) | `{shown} z {total} publikací · z toho sporných {a} z {b}` | `webapp/e2e/14-paper-catalog.spec.ts:44,48,53` `toHaveText("1 z 281 publikací")` / `"0 z 281 publikací"` (exact) |
| N17 S2.5 new-window suffix, rules (h), (w) | `Zdroj: {title} (nové okno)` | `webapp/e2e/14-paper-catalog.spec.ts:102` `toHaveAccessibleName(\`Zdroj: ${title}\`)` (exact) |
| N19 C5 glossary visible label, rule (w) | label `Hledat pojem` aligned with placeholder | `webapp/e2e/12-learn.spec.ts:161` `getByRole("textbox", { name: "Hledat v glosáři" })` |

### BLOCKED-BY-I18N (would rewrite an existing translated key)

| Sketch | Existing key | Why |
|---|---|---|
| N25 F4 sort-scope caption, rule (u) | `GwEventsPage.tsx:85` `Detekce gravitačních vln: … Kliknutím na hlavičku řadíš.` | "Kliknutím na hlavičku řadíš" implies every header sorts; the rewrite would orphan the EN entry. Also `GwEventsPage.test.tsx:10,29` pins the sort names, so the N25 sort-name fix (unit+direction) has no verbatim wording and no test-safe form |
| N35 H7 failure copy, rule (g) | `Instalaci se nepodařilo spustit. Zkus načíst stránku znovu.` | the false remedy is inside the key; no verbatim replacement exists |

### BLOCKED - no verbatim sketch string

- N17 S4.13 catalog empty vs no-match (rules (r), (g)): the N17 sketch says only "placeholder Q-COPY"; the EmptyState action applied above is the part that had a concrete string. Radar error: `ResearchRadarPanel.tsx:73` renders `t(error)` (server/exception text - rule (g) violation), but the honest replacement wording and `role="alert"` vs `status` are undecided.
- N19 C3 grade announcement (rule (s)): qualifier must survive, truncation policy is an open UX choice.
- N35 H2 reload disclosure, H3 installed-in-browser panel, H6 guide nits (rules (g), (i), (m)): the report sketches placement only, no wording.
- N35 H1 storage warning: GATED on the real-device storage-partition check (device unavailable).
- N14 Q-COPY-METHOD (`Metoda` vs `Metoda objevu`): not in the policy-determined list; new key needed.

## Q flags (left open, nothing decided here)

Q-N10-1..6 (incl. Q-N10-4 `certifičnost`, Q-N10-5 tone), Q-N17-LIB-CONTESTED, Q-N17-DOI-URL, Q-N17-TOPICS-DISPLAY, Q-N17-TOPIC-COUNTS, Q-N18-URL, Q-N18-SORT, Q-N18-TOPICS, Q-N19-01, Q-N19-03, Q-N19-04, Q-N19-05, Q-GW-UNC, Q-TBL-*, Q-PENTAD, Q-SYS-ERR, Q-PUSH, Q-VERCEL, Q-COPY-METHOD.

## I18N follow-up (new keys needing an English entry; dictionary owned by another agent)

- `Vymazat filtr`
- `{shown} z {total} {word}`
- `Přidat do knihovny: {title}`
- `V knihovně: {title}`

## Tests / gates

Run in the scratch copy, `nice -n19`, no other work in parallel:

- `npx tsc -b` -> exit 0.
- `npm run lint` (oxlint) -> exit 0, warnings only (none in the changed lines).
- `npx vitest run --maxWorkers=1` -> **58 files, 487 tests, all passed**.

No test file was modified. The applied strings were chosen so that existing selectors keep matching: `getByRole(name)` is substring by default (add-button suffix), the visible label equals the previous accessible name (M1), and the count text is byte-identical for the current data (M3). The blocked items above list the exact e2e lines that must change together with them.

## Limits

- Rendered/browser check not run (the shared Playwright browser is broken in this environment); the e2e reasoning is static.
- The patch is against the scratch archive of `44ab6ba`; the deliverable lives in the main repo (`.ua/night-work/copy-apply/`), not in the read-only worktree.
