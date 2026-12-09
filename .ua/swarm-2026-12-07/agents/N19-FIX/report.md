# N19-FIX — Learn focus management + filter announcements (implementation)

- Node: N19-FIX, implementation of N19 §3 HIGH-2 (focus loss) and the
  behavior-only halves of MED-1/MED-2 (persistent status regions, glossary
  empty state). Source audit: `agents/N19/report.md`.
- Worktree `.worktrees/pwa-ipad`, HEAD `6b32c68` (N19 was anchored at
  `cd4e945`; all touched anchors re-grepped at HEAD before patching, they are
  unchanged: topic effect `:77-80`, reveal button `:174-176`, grade grid
  `:186-195`, reset row `:209-217`, glossary `:241-256`, timeline `:362-369`).
- `LearnPage.tsx` is 470 lines at HEAD. `patch.diff` touches **only**
  `webapp/src/pages/LearnPage.tsx` (+54 / −18) and applies cleanly
  (`git apply --check` OK). `MathFormula` / `MathFormula.tsx` is untouched
  (MED-3 stays with its owner, Q-N19-02).

## 1. What the patch implements

### 1a. HIGH-2 — focus after reveal / grade / reset

Mechanism: a `pendingFocus` ref + one post-render effect, container refs and
`querySelector` (no ref forwarding needed on `NeuButton`; its prop list
`NeuButton.tsx:8-25` has no ref, so wrapping containers are used instead).

- `pendingFocus` union `:72`; refs `:70-71`; effect `:122-129`:
  - selector per intent `:126`: `grades` → `[data-focus='grades'] button`,
    `reveal` → `[data-focus='reveal'] button`, reset/confirm → first
    `button` in the reset row;
  - fallback chain `:128`: target button → question `h3` → `[role='tabpanel']`
    (the panel is already `tabIndex={0}`, `:460`).
- Reveal: handler sets `pendingFocus = "grades"` before `setRevealed(true)`
  (`:201`); grade grid is tagged `data-focus="grades"` (`:214`) and the
  question heading got `tabIndex={-1}` (`:194`) for the fallback.
- Grade: `grade()` sets `pendingFocus = "reveal"` (`:106`); the reveal button is
  wrapped in `data-focus="reveal"` (`:200`). Covers same-card re-queue
  (`again`) and the last-card case (falls back to the tabpanel).
- Reset: confirm pair is inside the ref'd row (`:235`); the trigger requests
  `confirm` (`:243`), cancel requests `reset` (`:240`), a successful reset
  requests `reset` (`:151`) so focus returns to the re-mounted trigger.
  A failed reset leaves the still-mounted confirm button focused.

Landing choice: Q-N19-01 option (b) ("first interactive control of the new
state"), heading/panel as fallback. If the coordinator prefers option (a)
(heading landing after grade), only the `reveal` selector at `:126` changes
(`h3` instead of the reveal button); no structural change.

### 1b. MED-1 — glossary count announcement + empty state

- Count line `:276` is now `role="status" aria-atomic="true"`, persistent from
  mount, reusing the existing wording `{n} z {total} pojmů` (same text as
  before, no copy change).
- Empty state `:277-285`: when the filter matches nothing, a static paragraph
  `Žádný pojem neodpovídá hledání.` (`:278`) replaces the grid.
  Deliberately **not** `EmptyState.tsx`: that component mounts its own
  `role="status"` with the text (`EmptyState.tsx:18`), i.e. the MED-5
  mount-with-text pattern plus a second announcement alongside the count.
- New copy → see Q-COPY-1.

### 1c. MED-2 — timeline track / quiz topic announcements

- Timeline: `count` derived from the filtered groups `:392`; persistent
  sr-only status `:403-405` reads `{track}: {n} událost/události/událostí`
  (track label reused from `TRACK_LABELS`).
- Quiz topic: `topicAnnounce` state `:68`; the existing topic effect `:85-93`
  now announces only when the topic actually changed (`prevTopic` guard
  `:85,89-90`, so mount is silent) and reuses the same due-count computation
  as the topic buttons; persistent span `:186` sits outside the card
  conditional so it survives an empty queue.
- Czech plural helper `czechCount` `:42-44` (1 / 2-4 / 0 and 5+) to avoid
  "1 událostí".

## 2. Q flags (copy decisions)

- **Q-COPY-1** (glossary empty): `Žádný pojem neodpovídá hledání.` (`:278`) is
  new visible copy. Optional clear-search action was left out (no button, no
  extra copy); say if one is wanted.
- **Q-COPY-2** (quiz topic): `Téma {topic}: {n} karta/karty/karet ke
  zopakování.` (`:92`) is new sr-only copy.
- **Q-COPY-3** (timeline): `{track}: {n} událost/události/událostí`
  (`:404`) is new sr-only copy.
- **Q-N19-01** landing target (§1a) and **Q-N19-07** umbrella still apply.

All three strings are isolated one-liners; replacing them needs no
structural change.

## 3. Not in this patch

- MED-3 (MathFormula display region) — primitive ownership, untouched.
- MED-4 disclosure semantics (`aria-expanded`/`aria-controls` on the reset
  trigger) — focus half is covered, semantics are not.
- MED-5 error regions (`:173-174`) and MED-6 announcement wording, LOW-1
  modifier guard, LOW-2 roving tabindex, LOW-3 `type="search"` — out of the
  assigned item list; left for a follow-up node.
- HIGH-1 (`?tab=` whitelist) is already fixed at HEAD via
  `activeTab` fallback (`LearnPage.tsx:437`); no change needed.

## 4. Verification (measured, `nice -n19`)

**Patch applies cleanly** (worktree unchanged):

```
$ git apply --check .ua/swarm-2026-12-07/agents/N19-FIX/patch.diff && echo "APPLY-CHECK OK"
APPLY-CHECK OK
$ git apply --check --stat .ua/swarm-2026-12-07/agents/N19-FIX/patch.diff
 webapp/src/pages/LearnPage.tsx |   72 ++++++++++++++++++++++++++++++----------
 1 file changed, 54 insertions(+), 18 deletions(-)
```

**Lint** (oxlint on the patched file, repo config, scratch copy in the temp
dir so the worktree stays clean):

```
$ npx oxlint -c .oxlintrc.json <scratch>/LearnPage.tsx
exit=0   (no diagnostics)
```

A probe (`debugger;` appended) reported `no-debugger`, proving the scratch
path was actually linted.

**Behavioral vitest** (single file, scratch config rooted in the temp dir,
repo untouched; test imported the patched scratch `LearnPage.tsx` and the
real `@/lib` modules; jsdom + webapp `vitest.setup.ts`). 6 tests: reveal→first
grade button, grade→next reveal button, reset confirm/cancel focus, glossary
status+empty state, timeline announcement, quiz topic announcement.

```
PATCHED:   Test Files  1 passed (1)      Tests  6 passed (6)
ORIGINAL:  Test Files  1 failed (1)      Tests  6 failed (6)
  × reveal moves focus to first grade button
      AssertionError: expected <body>… to be <button …>
  × grade moves focus to next reveal button
  × reset confirm and cancel move focus
  × glossary count is a persistent status and empty state shows
      TestingLibraryElementError: Unable to find an accessible element with the role "status"
  × timeline track change announces count
  × quiz topic change announces count
```

The original-file run is the negative control: every assertion fails before
the patch and passes after it.

**Not run:** full suite, build/tsc, e2e/Playwright or any browser check (node
rules: no server/full gates; browser forbidden). No test file was added to the
repo (read-only node); the vitest evidence lives only in the scratch run.
