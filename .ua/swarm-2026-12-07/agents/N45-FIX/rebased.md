# N45-FIX rebase/verification report

- Node: N45-FIX rebase agent. Worktree `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`,
  branch `pwa-ipad`, HEAD `48d6049` (latest main merge).
- Inputs: `N45/report.md`, `N45-FIX/report.md`, `N45-FIX/patch.diff`
  (base `6b32c68`, 3 files, 167 insertions).
- **Status: EMPTY REBASE — every addition of the old patch is already at HEAD**
  (two tests verbatim, five adapted upstream). No file was changed in this
  worktree; the only write is this report. `patch.rebased.diff` is not created
  because the rebased diff is empty (task rule: only if non-empty).

## 1. Intended additions (old patch, from N45-FIX report §1)

| P item | Spec | Test | Pin |
|---|---|---|---|
| P1 | `12-learn.spec.ts` | `tab param: invalid or empty ?tab= falls back to quiz, valid deep link selects its tab` | N19 HIGH-1 |
| P2 | `12-learn.spec.ts` | `focus [RED PIN]: focus stays in the quiz card after reveal and after grade` | N19 HIGH-2 |
| P7 | `12-learn.spec.ts` | `live regions: quiz answer and grade are announced through persistent status spans` | N19 MED-6 |
| P7a | `12-learn.spec.ts` | `live regions [RED PIN]: glossary count is announced and empty search offers a clear action` | N19 MED-1 |
| P7b | `12-learn.spec.ts` | `live regions [RED PIN]: timeline track change is announced with the filtered count` | N19 MED-2 |
| P12 | `16-command-palette-a11y.spec.ts` | `P12 [RED PIN]: Home/End skips to first/last option and keeps it in view` | N20/N29 HIGH |
| P3 | `10-systems.spec.ts` | `table scroll: parameter table is keyboard reachable and arrow-scrolls on 390px` | N25 F1 |

## 2. Already-applied check at HEAD

All 7 tests exist at HEAD. Exact comparison of each patch-added block against
HEAD content (script `compare_patch.py` in the scratch dir, `difflib`):

| Test | HEAD location | Result vs old patch |
|---|---|---|
| P1 tab param | `12-learn.spec.ts:81` | **identical** |
| P2 quiz focus | `12-learn.spec.ts:107` | same body; `test.fail();` removed, name lost `[RED PIN]` |
| P7 quiz live regions | `12-learn.spec.ts:136` | adapted: `toHaveCount(3)` (was 2), statuses named `answerStatus=nth(1)`, `gradeStatus=nth(2)` (was `nth(0)`/`nth(1)`) |
| P7a glossary | `12-learn.spec.ts:158` | same body; `test.fail();` removed (name still says `[RED PIN]`) |
| P7b timeline | `12-learn.spec.ts:170` | same body; `test.fail();` removed, name lost `[RED PIN]` |
| P12 palette Home/End | `16-command-palette-a11y.spec.ts:114` | same body; `test.fail();` removed, name lost `[RED PIN]` |
| P3 table scroll | `10-systems.spec.ts:147` | **identical** |

Why HEAD dropped the expected-failure markers: the behaviours were fixed at
HEAD, so `test.fail()` would now turn green tests into "unexpected pass"
failures. Source evidence (current worktree):

- glossary: status region `LearnPage.tsx:292`, clear button `:284` ("Vymazat"),
  empty state `:294` ("Žádný pojem neodpovídá hledání.").
- timeline: persistent status region `LearnPage.tsx:426`.
- quiz: three status spans now exist (`LearnPage.tsx:195`, `:204`, `:205`) —
  hence HEAD's `nth(1)`/`nth(2)` adaptation; focus restore at `:137` with
  `pendingFocus` (`:72-73`) and `h3 tabIndex={-1}` (`:203`).
- palette: `Home`/`End` handled at `CommandPalette.tsx:242-245`, active option
  scrolled into view at `:192-194`.

## 3. Rebase attempt (scratch copy of HEAD, disposable)

Scratch: `git archive HEAD | tar -x`, `git init`, base commit `e890a27`,
`node_modules` symlinked from the worktree.

```
$ git apply --check .ua/swarm-2026-12-07/agents/N45-FIX/patch.diff
error: patch failed: webapp/e2e/12-learn.spec.ts:77
error: webapp/e2e/12-learn.spec.ts: patch does not apply
error: patch failed: webapp/e2e/16-command-palette-a11y.spec.ts:110
error: webapp/e2e/16-command-palette-a11y.spec.ts: patch does not apply
error: patch failed: webapp/e2e/10-systems.spec.ts:96
error: webapp/e2e/10-systems.spec.ts: patch does not apply
exit=1
```

```
$ git apply --reject .ua/swarm-2026-12-07/agents/N45-FIX/patch.diff
Applying patch webapp/e2e/12-learn.spec.ts with 1 reject...
Rejected hunk #1.
Applying patch webapp/e2e/16-command-palette-a11y.spec.ts with 1 reject...
Rejected hunk #1.
Applying patch webapp/e2e/10-systems.spec.ts with 1 reject...
Rejected hunk #1.
```

Every hunk rejects because its additions already exist at HEAD. Adapting the
rejects to the new upstream content would mean deleting/reverting existing
tests, which the task forbids; the correct adaptation is therefore the empty
one. No code comments were added anywhere.

## 4. Verification in scratch (static only, no browser)

```
$ cd $SCRATCH/webapp && nice -n19 npx playwright test --list
...
Total: 230 tests in 32 files

$ nice -n19 npx playwright test --list e2e/12-learn.spec.ts e2e/16-command-palette-a11y.spec.ts e2e/10-systems.spec.ts
...
Total: 36 tests in 3 files
# 12-learn: 12, 16-command-palette-a11y: 10, 10-systems: 14

$ nice -n19 npx oxlint -c .oxlintrc.json e2e/12-learn.spec.ts e2e/16-command-palette-a11y.spec.ts e2e/10-systems.spec.ts
# no output
oxlint exit=0
```

The old-patch arithmetic "166 → 173" is superseded: upstream added specs, so
HEAD now lists 230 tests in 32 files, including the 7 rebased ones.

## 5. Not performed

- No browser run and no test execution: shared Playwright browser launch is
  broken in this environment; only `--list` (parse/collect) was run.
- Consequently the green/red state of the five adapted tests (the four former
  RED PINs) is inferred from source, not observed. If one is still red, the
  suite fails at HEAD independently of this rebase.
- No commit, push or install; no tracked file modified.

## 6. Q flags (coordinator)

- **Q-N45-4** `12-learn.spec.ts:158` still has `[RED PIN]` in its name but no
  `test.fail()` (behaviour appears fixed). Stale name only; renaming an
  upstream test is a coordinator decision, not done here.
- **Q-N45-5** Next rendered run should confirm the four former RED PIN tests
  pass without `test.fail()` (focus, glossary, timeline, palette Home/End).
  Static evidence says yes; a browser is required to prove it.
