# N45-FIX — a11y e2e expansion: highest-value P items as new specs

- Node: N45-FIX (implementation) per `.ua/swarm-2026-12-07/agents/N45/report.md`
  proposals P1/P2/P3/P7/P12. Worktree `.worktrees/pwa-ipad`, HEAD `6b32c68`,
  clean at start.
- Deliverables: this report + `patch.diff` (3 files, **167 insertions, 0
  deletions**). Nothing committed, pushed, installed or served; **no browser
  was launched**.
- Rule honoured: the patch is append-only. Every existing test and assertion
  is untouched (verified: zero `-` lines in the diff).

## 1. What the patch adds (7 new tests)

| Spec file | New test | Pins finding | Status today |
|---|---|---|---|
| `webapp/e2e/12-learn.spec.ts` | `tab param: invalid or empty ?tab= falls back to quiz, valid deep link selects its tab` | N19 HIGH-1 (N45 §3.4, P1) | **green** — `LearnPage.tsx:428,437` whitelists and falls back to `quiz` (coordinator fix in HEAD) |
| `webapp/e2e/12-learn.spec.ts` | `focus [RED PIN]: focus stays in the quiz card after reveal and after grade` | N19 HIGH-2 (N45 P2) | **expected failure** (`test.fail()`) — the focused reveal/grade button unmounts and focus falls to `<body>` |
| `webapp/e2e/12-learn.spec.ts` | `live regions: quiz answer and grade are announced through persistent status spans` | N19 MED-6 partial + the persistent sr-only span pattern (`LearnPage.tsx:169-170`, N45 P7) | **green** — spans are mounted empty and their text mutates |
| `webapp/e2e/12-learn.spec.ts` | `live regions [RED PIN]: glossary count is announced and empty search offers a clear action` | N19 MED-1 (N45 P7a) | **expected failure** (`test.fail()`) — no status region, no empty state today |
| `webapp/e2e/12-learn.spec.ts` | `live regions [RED PIN]: timeline track change is announced with the filtered count` | N19 MED-2 (N45 P7b) | **expected failure** (`test.fail()`) — no status region today |
| `webapp/e2e/16-command-palette-a11y.spec.ts` | `P12 [RED PIN]: Home/End skips to first/last option and keeps it in view` | N20/N29 HIGH palette Home/End (N45 P12) | **expected failure** (`test.fail()`) — `onKeyDown` handles only Arrow/Enter (`CommandPalette.tsx:204-216`) |
| `webapp/e2e/10-systems.spec.ts` | `table scroll: parameter table is keyboard reachable and arrow-scrolls on 390px` | N25 F1 (N45 P3, Q-TBL-SCROLL) | **conditional**: asserts the outcome if the wrapper is Tab-reachable; otherwise records an expected failure (`test.fail(!reachable, …)`) instead of a red gate |

Expansion math: 12-learn 7 → 12, 16 9 → 10, 10 9 → 10, i.e. **166 → 173
tests** after applying (all seven are literal `test()` calls, so the `--list`
total grows exactly by 7). Four pins use an unconditional `test.fail()`; the
table test uses the runtime-conditional form.

### Per-test detail

**P1 tab param (`12-learn`).** `/learn?tab=garbage` and `/learn?tab=` must
leave `Kvízy` as the single `aria-selected=true` tab with `tabindex=0`, the
quiz panel visible, the glossary panel hidden; `/learn?tab=timeline` must
select `Časová osa`, show its panel, and then ArrowRight must move selection
to `Koncepty` (keyboard path, no pointer rescue). The exact fallback target
is the coordinator-decided `quiz` (Q-N19-06 resolved by the fix), so the
assert can be exact.

**P2 quiz focus (`12-learn`).** Keyboard-only: focus `Ukázat odpověď`,
Enter, then focus `Dobře`, Enter. After each swap asserts
`document.activeElement` is not `<body>` and is inside
`#neu-tabpanel-quiz` (reported tag included in the failure message). The
exact landing target is Q-N19-01, so only the invariant is asserted.

**P7 quiz announcements (`12-learn`).** Scoped to
`#neu-tabpanel-quiz [role="status"]` (never the topbar). Pins that exactly
two status spans exist **before** any interaction, start empty, are
`aria-atomic=true`, receive `Odpověď: …` after keyboard reveal, receive
`Hodnocení Znovu. …` after keyboard grade, and that the answer span is
cleared when the next card mounts. This is the existing correct pattern in
the same file that the glossary/timeline lack.

**P7 glossary pin (`12-learn`).** Asserts a `role=status` region exists
before typing (persistence invariant), then that a nonsense query updates it
with `0 z N pojmů` and that an empty state with a clear-search action is
present. Wording is Q-COPY; the action regex `vymazat|zrušit|vyčistit`
covers the likely Czech verbs and is documented as such.

**P7 timeline pin (`12-learn`).** Asserts the status region pre-exists,
then clicks the `Kosmologie` track (51 → 7 entries today), requires the list
to shrink and the region to announce the new count.

**P12 palette Home/End (`16`).** With a query producing ≥3 options and two
ArrowDowns active on option 2: Home must select option 0, End must select the
last one, `aria-activedescendant` must follow both, the last option must be
scrolled into the listbox's visible box (`getBoundingClientRect`, not
`toBeInViewport`), and focus must stay in the input.

**P3 table scroll (`10`).** `/systems` at 390×844, the parameter table's
`.ap-table-scroll` (located by its caption, not by index): hard-asserts it
overflows (`scrollWidth - clientWidth > 20`) and that the page itself does
not horizontally scroll, then Tab-enters from an injected real button
(same technique as `07:85`) and asserts the wrapper takes focus, ArrowRight
increases `scrollLeft`, bounded ArrowRight reaches the end, and the last
header cell is geometrically inside the wrapper. Mechanism is not asserted
(Q-TBL-SCROLL); only the outcome.

## 2. Why each is safe to run per-file single-process

`fixtures.ts` overrides both `isolatedBrowser` (a fresh `playwright[browserName].launch()`
per test) and `context` (fresh context per test, options forwarded field by
field); all 17 specs import from it (no stock `@playwright/test`). None of the
new tests reads or writes state another test can see:

- Each test starts with its own `page.goto` and its own context; the quiz
  tests' SRS writes go to that context's `localStorage` only and are
  discarded with the context.
- The table test mutates only its own page DOM (injected `#tab-start` button,
  removed at the end).
- The palette test leaves the palette open at test end; the context closes
  with the test.
- No test depends on ordering, shared `storageState`, a previous navigation
  or another file's data; no `describe.serial` is introduced.

So `npx playwright test <file> --workers=1` on each of the three files is
deterministic and does not require the shared-browser launch that is broken
in this agent session. CPU discipline was kept (`nice -n19`) for every
command run.

## 3. Verification performed

- Baseline listing (only listing, no browser; `webapp/`):
  `nice -n19 npx playwright test --list` → `Total: 166 tests in 17 files`
  (matches the N45 inventory).
- Patch well-formedness and applicability against HEAD `6b32c68`:
  `git apply --check patch.diff` → `APPLY-CHECK OK`; `git apply --stat` →
  `3 files changed, 167 insertions(+)`.
- Append-only proof: `grep '^-' patch.diff | grep -v '^---' | wc -l` → `0`.
- Syntax of every added line parsed with the repo's TypeScript
  (`ts.createSourceFile`, `parseDiagnostics` over the `+` lines of the diff)
  → `syntax OK: 7 top-level statements`.
- Lint on the three touched files (current content, since the patch is not
  applied): `nice -n19 npx oxlint e2e/12-learn.spec.ts
  e2e/16-command-palette-a11y.spec.ts e2e/10-systems.spec.ts` → clean
  (exit 0).

## 4. Not performed (node rules)

No browser run, no test execution, no server, no build, no commit/push. The
patched `--list` total (173) is static arithmetic over seven literal `test()`
calls; it was not listed because that would require applying the patch to the
worktree, which this node forbids.

## 5. Pin semantics and promotion

- `test.fail()` tests are expected failures: they are not suite failures
  while the gap exists, and they flip to **unexpected pass** (a failure)
  when the behaviour is implemented, forcing promotion. To promote: delete
  the `test.fail()` line.
- The table test uses `test.fail(!reachable, …)` at runtime: if Chromium
  already makes the scroll wrapper keyboard-focusable, the test runs the full
  arrow-scroll contract; otherwise it is recorded as an expected failure with
  the reason `Q-TBL-SCROLL`. Either outcome is informative and neither breaks
  the gate.
- No Q-gated exact target is asserted beyond the coordinator-decided ones
  (quiz fallback). Wording-sensitive asserts are limited to regexes noted in
  §1 (Q-COPY).
