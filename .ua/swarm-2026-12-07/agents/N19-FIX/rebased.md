# N19-FIX — rebase/verification against HEAD 48d6049

- Status: **ALREADY-DONE** (the old patch is in main, later evolved by upstream i18n/a11y waves).
- Worktree: `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `48d6049`.
- Old patch was written against `6b32c68` (N19-FIX report). It touches only
  `webapp/src/pages/LearnPage.tsx` (+54 / −18).
- No `patch.rebased.diff` is produced: there is nothing left to apply (empty diff).

## 1. Intended behavior (from N19-FIX report + patch.diff)

1. **HIGH-2 focus management** after state swaps:
   - reveal → focus first grade button (`data-focus="grades"`), fallback question `h3` (`tabIndex={-1}`) → `[role='tabpanel']`;
   - grade → focus next reveal button (`data-focus="reveal"`);
   - reset trigger → focus confirm pair; cancel / successful reset → focus restored reset trigger.
   Implemented with a `pendingFocus` ref + one post-render effect and container refs (`quizRef`, `resetRef`).
2. **MED-1 glossary**: count line `{n} z {total} pojmů` becomes a persistent
   `role="status" aria-atomic="true"`; empty filter result shows an empty state
   instead of an empty grid.
3. **MED-2 announcements**: timeline track change announces `{track}: {n} událost/…`;
   quiz topic change announces `{topic}: {n} karta/…` (mount silent), using a Czech
   plural helper (`czechCount`).

## 2. Already applied at HEAD

The patch landed upstream unchanged as commit **`df64623`** (`fix(learn): restore focus
after reveal/grade/reset and announce result counts`) and was later adapted by
`d90a15a` (glossary clear button) and the i18n waves (`59665db`, `91e1486`, …).

Proof that the old patch is exactly what landed:

```
$ git -C <worktree> show --stat --oneline df64623
df64623 fix(learn): restore focus after reveal/grade/reset and announce result counts
 webapp/src/pages/LearnPage.tsx | 72 +++++++++++++++++++++++++++++++-----------
 1 file changed, 54 insertions(+), 18 deletions(-)

$ cd $SCRATCH/check-apply   # df64623^ file + old patch.diff
$ git apply -p1 <worktree>/.ua/swarm-2026-12-07/agents/N19-FIX/patch.diff
$ diff -q webapp/src/pages/LearnPage.tsx <df64623 file>
IDENTICAL: old patch applied to df64623^ == df64623 file
```

The old patch does **not** apply on HEAD (drift; applying it would duplicate present code):

```
$ git apply --check -p1 <worktree>/.ua/swarm-2026-12-07/agents/N19-FIX/patch.diff
error: patch failed: webapp/src/pages/LearnPage.tsx:61
error: webapp/src/pages/LearnPage.tsx: patch does not apply
exit=1
```

## 3. Hunk-by-hunk mapping (HEAD `webapp/src/pages/LearnPage.tsx`, 532 lines)

| Old patch hunk | HEAD state | Location |
|---|---|---|
| `czechCount` helper | replaced by `pluralWord` from `@/lib/utils` | `:24`, used `:98`, `:110`, `:427` |
| `topicAnnounce` state, `quizRef`/`resetRef`/`pendingFocus` refs | present | `:69-73` |
| `prevTopic` effect → topic announcement | present, extended to topic **and language** via `announceKey` (mount silent) | `:91-100` |
| `grade()` sets `pendingFocus = "reveal"` | present | `:115` |
| pending-focus effect (selector + fallback chain) | present | `:130-138` |
| `doReset()` sets `pendingFocus = "reset"` | present | `:160` |
| `ref={quizRef}` on quiz root | present | `:168` |
| topic announcement span | present | `:195` |
| question `h3 tabIndex={-1}` | present | `:203` |
| reveal wrapper `data-focus="reveal"` + `pendingFocus = "grades"` | present | `:209-210` |
| grade grid `data-focus="grades"` | present | `:223` |
| `ref={resetRef}` on reset row | present | `:244` |
| cancel → `pendingFocus = "reset"`, trigger → `"confirm"` | present | `:249`, `:252` |
| glossary count `role="status"`, empty state | present (+ clear-search button from `d90a15a`) | `:292-304` |
| timeline `count` + sr-only status | present | `:415`, `:426-428` |

HIGH-1 (`?tab=` whitelist) is also already fixed at HEAD independently:
`const activeTab = panels.some((pn) => pn.id === tab) ? tab : "quiz";` (`:499`, commit `e0589e4`).

## 4. What changed vs the old patch (HEAD is newer, not worse)

- `czechCount` → shared `pluralWord` (also EN-aware).
- Topic announcement keyed on `topic|language` instead of a `prevTopic` ref (language switch also announces).
- All strings go through `t()`; the Czech/English wording lives in
  `webapp/src/lib/i18n/dict-w6-ui.ts` (`Žádný pojem neodpovídá hledání.`, `Téma {topic}: {count} {word} ke zopakování.`), not inline.
- Answer live region renders `<MathText text={current.back} lang=…>` instead of a raw template string.
- Glossary got a `Vymazat` clear button that returns focus to the search input (`d90a15a`).

## 5. Verification (measured, `nice -n19`; scratch = HEAD archive, repo untouched)

Lint (config lives in `webapp/`, not repo root):

```
$ cd $SCRATCH/webapp && npx oxlint -c .oxlintrc.json src/pages/LearnPage.tsx
exit=0   (no diagnostics)
```

Nearest existing tests (no LearnPage component test exists in `webapp/src/**/__tests__`):

```
$ cd $SCRATCH/webapp && npx vitest run src/lib/learn/__tests__/srs.test.ts src/lib/learn/__tests__/quizbank.test.ts
 Test Files  2 passed (2)
      Tests  12 passed (12)
```

Behavioral vitest recreated in scratch only (`webapp/src/pages/__tests__/LearnPage.behavior.test.tsx`,
jsdom + repo `vitest.setup.ts`, renders the real `LearnPage` in `MemoryRouter`): 6 tests =
reveal→first grade button, grade→next reveal button, reset confirm/cancel focus, glossary
status + empty state, timeline track announcement, quiz topic announcement.

```
HEAD (48d6049 file):      Test Files  1 passed (1)      Tests  6 passed (6)
Negative control, file at df64623^ (pre-fix, 470 lines):
  × reveal moves focus to first grade button
  × grade moves focus to next reveal button
  × reset confirm and cancel move focus
  × glossary count is a persistent status and empty state shows
  × timeline track change announces count
  × quiz topic change announces count
                          Test Files  1 failed (1)      Tests  6 failed (6)
```

No test file was added to the repo; the test exists only in the scratch dir.

## 6. Q flags / notes for the coordinator

- No new decision is required for N19-FIX: its behavior is at HEAD and verified.
- If the Q-COPY wording (original report Q-COPY-1..3) is to change, edit
  `webapp/src/lib/i18n/dict-w6-ui.ts` now, not `LearnPage.tsx`.
- Q-N19-01 landed as option (b) (first interactive control). Switching to option (a)
  (heading landing after grade) would only change the selector at `:135`.
- Remaining N19 items are still open and unrelated to this patch: MED-3 (MathFormula,
  Q-N19-02), MED-4 disclosure semantics, MED-5 error regions, MED-6 wording, LOW-1..5.
