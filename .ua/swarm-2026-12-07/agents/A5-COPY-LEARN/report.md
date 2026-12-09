# A5-COPY-LEARN — Q-COPY pass on Learn glossary/topic/timeline + Mass-radius heading

- Node: A5-COPY-LEARN (copy implementation). Rule applied: user-approved
  **Q-COPY rule (c) — minimal change, facts win**.
- Worktree `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `7f6bb79` at start.
  Worktree untouched by this node (read-only); scratch copies lived in the
  approved temp dir `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/a5-copy-learn/`.
- Deliverables: this report + `patch.diff` (4 files, +10 / −5:
  `LearnPage.tsx` +7/−1, `MassRadiusPanel.tsx` +2/−2, `10-systems.spec.ts` +1/−1,
  `12-learn.spec.ts` +0/−1). Nothing committed, pushed, installed or served;
  **no browser was launched**.
- Inputs read: `agents/N19-FIX/report.md`, `agents/N14/report.md`,
  `agents/N45-FIX/report.md` + `patch.diff`.

## 1. Changes, old → new

### 1.1 Glossary clear action (red-pin regex `/vymazat|zrušit|vyčistit/i`)

| Where | Old | New |
|---|---|---|
| `webapp/src/pages/LearnPage.tsx:257` | *(none)* | `const searchRef = useRef<HTMLDivElement>(null);` |
| `webapp/src/pages/LearnPage.tsx:269` | `<div className="min-w-[200px] flex-1">` | `<div className="min-w-[200px] flex-1" ref={searchRef}>` |
| `webapp/src/pages/LearnPage.tsx:272-276` | *(none)* | `{q && (<NeuButton size="sm" variant="ghost" onClick={() => { setQ(""); searchRef.current?.querySelector<HTMLInputElement>("input")?.focus(); }}>Vymazat</NeuButton>)}` |

- Behaviour: the button exists only while the query is non-empty, clears `q`
  and refocuses the search input. No shared component was changed: `NeuInput`
  forwards no ref (`webapp/src/components/ui/NeuInput.tsx:8-24`), so the
  existing container-ref + `querySelector` pattern from N19-FIX
  (`LearnPage.tsx:127-128`) is reused.
- Accessible name is exactly `Vymazat`, matching N45-FIX's documented regex
  (`agents/N45-FIX/report.md:56-57`). It is the only button in the glossary
  panel matching that regex (EN/CS language buttons do not), so Playwright
  strict mode is satisfied.

### 1.2 Mass-radius heading (Q-COPY-HEADING, N14 F2)

| Where | Old | New |
|---|---|---|
| `webapp/src/components/viz/MassRadiusPanel.tsx:72` | `<h2 className="obs-h2">Mass–radius diagram</h2>` | `<h2 className="obs-h2">Diagram hmotnost–poloměr</h2>` |
| `webapp/src/components/viz/MassRadiusPanel.tsx:83` | aria-label prefix `Mass–radius diagram: …` | aria-label prefix `Diagram hmotnost–poloměr: …` (rest of the label unchanged) |
| `webapp/e2e/10-systems.spec.ts:31` | `getByRole("heading", { name: "Mass–radius diagram" })` | `getByRole("heading", { name: "Diagram hmotnost–poloměr" })` |

- Wording is the candidate from N14 §5, now decided by this node under rule
  (c): Czech, derived from the existing aria phrasing, same en dash as the
  rest of the panel. No other consumer of the old heading name exists in the
  repo (grep: only `MassRadiusPanel.tsx` and `10-systems.spec.ts:31` in code;
  other hits are `.ua` reports/patches and the roadmap).

### 1.3 Companion: promote the glossary red pin

| Where | Old | New |
|---|---|---|
| `webapp/e2e/12-learn.spec.ts:157` | `test.fail();` | *(removed)* |

This is **not** a weakening: `test.fail()` marks an expected failure and flips
to a suite failure ("unexpected pass") once the behaviour exists
(`agents/N45-FIX/report.md:124-135`). With the clear button added, every
assertion of that pin is now satisfied, so the pin must be promoted in the
same change. It is the last remaining `test.fail()` in `12-learn.spec.ts`
(the focus and timeline pins were already promoted after their fixes landed).
If the coordinator prefers to promote separately, dropping this one hunk
leaves the patch green except for that pin's unexpected pass.

## 2. Q-COPY ratification (N19-FIX strings, already in HEAD)

Ratified **as-is**; no rewrite. All three are minimal Czech one-liners, facts
win:

| Q item | String | Location | Verdict |
|---|---|---|---|
| Q-COPY-1 | `Žádný pojem neodpovídá hledání.` | `LearnPage.tsx:284` (visible) | Keep; the new `Vymazat` button adds the action without changing the sentence |
| Q-COPY-2 | `Téma {topic ?? "Vše"}: {n} karta/karty/karet ke zopakování.` | `LearnPage.tsx:92` (sr-only status) | Keep; correct Czech plural via `czechCount` |
| Q-COPY-3 | `{track}: {n} událost/události/událostí` | `LearnPage.tsx:410` (sr-only status) | Keep; correct Czech plural via `czechCount` |

Q items closed by this node: **Q-COPY-1** (text ratified + clear action), **Q-COPY-2**,
**Q-COPY-3**, **Q-COPY-HEADING**. Not touched: Q-COPY-METHOD
(`MassRadiusPanel.tsx` "Metoda" header) and the other standing Q-COPY(1-6)
decisions.

## 3. Verification (measured, `nice -n19`)

**Patch applies cleanly to HEAD `7f6bb79`** (worktree unchanged):

```
$ git apply --check <scratch>/patch.diff && echo "APPLY-CHECK OK"
APPLY-CHECK OK
$ git apply --stat <scratch>/patch.diff
 webapp/src/pages/LearnPage.tsx                |    8 +++++++-
 webapp/src/components/viz/MassRadiusPanel.tsx |    4 ++--
 webapp/e2e/10-systems.spec.ts                 |    2 +-
 webapp/e2e/12-learn.spec.ts                   |    1 -
 4 files changed, 10 insertions(+), 5 deletions(-)
```

**Lint** (oxlint, repo `.oxlintrc.json`, on the patched scratch copies):

```
$ npx oxlint -c .oxlintrc.json <4 patched files>
exit=0   (no diagnostics)
```

**Behavioural vitest** (scratch config in the temp dir, jsdom + the repo's
`vitest.setup.ts`; the test imports the patched scratch `LearnPage.tsx`, all
other modules from the worktree):

- Asserted: no clear button with an empty query → typing `qqzzxx` shows
  `0 z N pojmů` and exactly one matching button → clicking it empties the
  input, moves focus back to it, and removes the button.
- Patched `LearnPage.tsx`:

```
 Test Files  1 passed (1)
      Tests  1 passed (1)
```

- Negative control, original `LearnPage.tsx`:

```
 FAIL  learn-clear.test.tsx
 TestingLibraryElementError: Unable to find an accessible element with the role "button" and name `/vymazat|zrušit|vyčistit/i`
 Test Files  1 failed (1)
      Tests  1 failed (1)
```

**Playwright listing** (no browser), scratch copy of the whole `e2e/` dir with
the two patched specs:

```
$ npx playwright test --list --config <scratch>/playwright.list.config.ts
Total: 176 tests in 17 files
$ npx playwright test --list          # unpatched worktree baseline
Total: 176 tests in 17 files
```

Both specs parse; test counts are unchanged (heading rename and pin promotion
add/remove no test).

**Not run:** browser e2e (forbidden for this node), full gates, build/tsc.
The rendered heading and the actual click/refocus flow in a real browser are
therefore UNVERIFIED here; the vitest run covers the refocus contract in jsdom
and the e2e promotion is covered by the coordinator's browser gate.
