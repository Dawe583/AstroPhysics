# N21 — Planner components: static audit

Node: N21 `papers/astrophysics-roadmap.tex:133-134` — "Accessible planning controls";
inputs `FocusTimer; StreakHeatmap; tasks; dates; persistence`; acceptance
"timezone-safe dates; keyboard; accurate statuses; no restored stale state";
verifiers "Vitest; e2e; timezone test"; stop rule "stop when persistence schema impacts N41".
This report uses the N36-coordination flag required by the dispatch instead of deciding
persistence semantics here (roadmap N36 is `papers/astrophysics-roadmap.tex:178-179`).

Method: static read-only audit at HEAD `76668ec` (branch `pwa-ipad`), worktree
`.worktrees/pwa-ipad`. No browser, no server, no full gates, no installs, no commits.
Only this report was written. Contract sources: `papers/astrophysics-design-system.tex:26`
(name/role/value/keyboard/focus/error/status are requirements), `:28` (unknown ≠ zero),
`:104` (defined states, status politeness, toasts never replace persistent recovery),
`:119` (chart needs faithful data alternative), `:151` (evidence list).

Commands actually run (all `nice -n19`):
- `npx oxlint src/components/planner src/lib/utils.ts src/pages/TasksPage.tsx src/pages/StudiesPage.tsx`
  → exactly 3 warnings:
  `StreakHeatmap.tsx:22` and `:23` unnecessary dep `tick`; `FocusTimer.tsx:42` set-state-in-effect.
- Node TZ probes against installed `date-fns` (output in §2 and §7).
- Node simulation of the FocusTimer restore math (§7).

Files audited: `webapp/src/components/planner/{FocusTimer,StreakHeatmap,TaskKanban,TodayPanel,MonthlyGoals,WeeklyReview,ProgressRing,ShortcutsHelp,index}.tsx/ts`,
planner pages `webapp/src/pages/{StudiesPage,TasksPage,OverviewPage,RoadmapPage}.tsx`
(planner usages), `webapp/src/lib/utils.ts`, `webapp/src/lib/planner/activity.ts`,
consumed dependency `webapp/src/components/widgets/StudyHeatmap.tsx`,
UI primitives `NeuButton/NeuToggle/NeuInput/NeuProgress/EmptyState` (role reference),
`webapp/src/store/useDashboard.ts` task/goal actions, `webapp/scripts/check-weekly-review.mjs`.
No planner component tests exist (`src/lib/__tests__/` has only `pwaUpdate.test.ts`, `utils.test.ts`; no `planner/__tests__`), and no e2e spec mentions planner strings.

---

## 1. FocusTimer — timer correctness and state derivation

`webapp/src/components/planner/FocusTimer.tsx`

### F1 (behavior) Decrement-per-interval instead of deadline derivation — drift under throttling
The tick is `setInterval(...,1000)` decrementing `left` by 1 (`:55-75`). Remaining time is
counted in delivered intervals, not wall clock. A backgrounded/suspended tab (iPad Safari)
delivers intervals late or not at all, so the displayed remaining time grows slower than real
time; there is no catch-up while the page stays mounted. Catch-up exists only on remount via
`Date.now()-savedAt` (`:38-41`). Fix direction: derive `left` from an `endsAt` timestamp
(sketch A4). The storage-shape part is gated, see Q-N21-4.

### F2 (behavior) Expired-while-closed focus session earns no credit and lands on `00:00`
On restore, if `running` and elapsed ≥ `left`, `l=0` and `setRunning(false)` (`:40-42`).
Simulation (§7): a 25:00 focus saved 26 min ago restores as mode `focus`, `00:00`, stopped.
The completion branch (`:60-69`: `doneToday++`, `logStudyActivity(1)`, mode→break) never runs,
so the pomodoro is silently lost, and the UI sits at `00:00` in the old mode with no
explanation. Pressing Start then triggers `prev<=1` immediately (`:57`), crediting a phantom
completed focus with zero elapsed time. The remote-start listener (`:27-31`, dispatched by
`webapp/src/lib/planner/paletteActions.ts:15` and `CommandPalette.tsx:85`) has the same
`left===0` phantom-completion path.

### F3 (behavior, N36-gated) `doneToday` never resets — stale "dnes" counter
`Persisted` (`:10`) stores `{mode,left,running,savedAt,doneToday}` with **no date field**.
The pill renders `dnes {doneToday}×` (`:87`), but a count saved yesterday is restored verbatim
forever. This directly violates N21 acceptance "no restored stale state"
(`astrophysics-roadmap.tex:134`). Any fix (store the day key, reset on mismatch) is a
persistence-semantics change → **Q-N21-4 / N36 coordination flag; not decided here.**

### F4 (behavior) Persisted payload is never validated — garbage restores as `NaN:NaN`
`load()` casts `JSON.parse` output to `Persisted` (`:12-18`). Simulation (§7): a payload with
`mode:"garbage"`, string `left`/`savedAt` restores to `left=NaN`, displayed literally as
`NaN:NaN` (`:79-80,89`), and `p.doneToday ?? 0` (`:42`) accepts strings too. Storage errors
(denied/quota) are swallowed (`:17`, `:50`): the timer looks functional but persists nothing,
with no visible hint — unknown state rendered as working state (cf. design-system `:28`).

### F5 (behavior) Side effects inside the `setLeft` updater
Completion effects — `setRunning`, `setDoneToday`, `logStudyActivity`, notification/alert,
`setMode` — all run inside the `setLeft` updater (`:56-74`). Updaters must be pure; React may
invoke them more than once (dev StrictMode double-invocation), so the activity log and the
alert are not idempotent by construction. Extract completion into the tick body/effect with a
once-guard (sketch A4).

### F6 (behavior) Completion feedback is inconsistent and partly dead code
- Focus completion: `new AudioContext().close()` (`:63`) creates and immediately closes a
  context — no oscillator, no sound is ever played. Dead code presented as a beep.
- Grant­ed Notification → browser notification; otherwise `window.alert` (`:64-68`) — a blocking
  modal that steals interaction/focus context (see §5).
- Break completion (`:71`) flips back to focus with **no** notification, log, or sound at all.
- After focus completes, mode becomes break at `05:00` but `running` was set false (`:59,69`):
  the break does not auto-start and nothing says "připraveno" — the timer just sits stopped.

### F7 (lint + render) Restore-in-effect: flash, overwrite race, lint warning
Initial state is always fresh defaults (`:21-24`); the load effect (`:33-44`, lint warning at
`:42`) then overwrites. Consequences: first paint shows `25:00` focus even when a break was
saved; the persist effect (`:46-51`) runs on the same first commit and writes the *defaults*
over storage before the restore re-render writes the restored values back — a fragile
ordering, harmless only because the second write wins. Lazy state initializers remove the
warning and the flash (sketch B1); final restored values stay identical.

### F8 (a11y) Running state and remaining time are not programmatically exposed
- The time display (`:89`) is a plain `div` — no `role="timer"`, no label naming mode+remaining.
  A per-second live region would spam, but a labelled, non-live timer (or minute-granularity
  announcement) is missing entirely.
- The Start/Pause button (`:91-98`) is a toggle that does not pass `aria-pressed`
  (supported by `NeuButton.tsx:23,80`); its accessible name flip Start↔Pozastavit is the only
  signal, and the icon swap (`Play`/`Pause`) is decorative.
- Mode is a bold `span`, not a heading (`:86`); in `TodayPanel` compact mode (`TodayPanel.tsx:48`)
  the region has no heading at all for heading-navigation users.
- Buttons themselves are native `<button>` via `NeuButton.tsx:72` — keyboard-operable, good.
  Mode-switch (`:102`) and Reset (`:99`) read the stale-closure `mode` consistently with the
  functional `setMode`, so they work, but only by accident of both reads happening in one handler.

### F9 (behavior, latent) Multiple mounted instances share one key unsafely
Each instance owns intervals and writes the same `FOCUS_KEY` (`:6,49`); today only one instance
mounts per page (`StudiesPage.tsx:104`, `TodayPanel.tsx:48` on Overview), but nothing prevents
duplication, and the `planner-focus-start` event would start all of them, double-logging activity.

---

## 2. Overdue badges and date honesty

### D1 (behavior, proven) `isOverdue` flags the due day itself as overdue in every timezone
`webapp/src/lib/utils.ts:21-28` compares `parseISO(iso).getTime() < Date.now()`.
Measured with installed date-fns (`parseISO` date-only = **local** midnight):

| TZ | local time | `isOverdue('2026-12-09')` | calendar compare `'2026-12-09' < today` |
|---|---|---|---|
| Europe/Prague | 2026-12-09 00:30 | **true** | false |
| Europe/Prague | 2026-12-09 23:30 | **true** | false |
| Europe/Prague | 2026-12-10 00:30 | true | true |

So the util is wrong for the whole due day. It is currently **unused by any UI** (grep: only
`utils.ts:21` and `utils.test.ts:3,18-23`); the planner pages inline the correct calendar-day
string comparison instead — `TodayPanel.tsx:15-17`, `TasksPage.tsx:95,98,105,315` —
but the exported, tested util disagrees with the UI, and its test covers only year-2000,
`undefined`, and tomorrow (`utils.test.ts:18-23`), never "today". Invalid input also fails
quietly: `parseISO('garbage').getTime()` is `NaN`, `NaN < now` is false, the `try/catch`
never fires (`utils.ts:23-27`) — invalid silently means "not overdue".
Fix: calendar-day semantics in the util + "due today is not overdue" tests under two TZs (sketch A1).

### D2 (behavior, proven west of UTC) `new Date(dateOnly)` displays the previous day
`TasksPage.tsx:366` and `TaskKanban.tsx:45` render `format(new Date(t.due), …)` where `due`
is a `yyyy-MM-dd` string from `<input type="date">` (`TasksPage.tsx:235-241`). `new Date('2026-12-09')`
is UTC midnight; measured in `America/New_York` it formats as `2026-12-08`, in
`Europe/Prague`/`Asia/Tokyo` as `2026-12-09` (input 01:00/09:00). Czech-locale users are
spared by geography, travellers west of UTC see the wrong day. The correct local-noon pattern
already exists in `WeeklyReview.tsx:8` (`new Date(\`${date}T12:00:00\`)`) — reuse it (sketch A2).
Note `formatCzechDate` (`utils.ts:13-19`) is *not* affected: `parseISO` date-only is local midnight.

### D3 (behavior) Overdue is shown inconsistently across the three task surfaces
- `TodayPanel.tsx:40` — honest text badge `PO TERMÍNU` (good); banner count ` :27-31` covers
  **all** overdue tasks while the list is sliced to 5 open ones (`:16`), so badge/count can
  exceed visible rows; the banner is a plain `<p>`, not a link/action.
- `TasksPage.tsx:324,360-367` — overdue = red ring + red date text. The words "po termínu"
  never appear on the card; a screen reader gets a date with no overdue status (text exists
  only in the filter pill `:40` and the stats card `:170`). Color + a colored date is the
  only carrier on the card itself.
- `TaskKanban.tsx:45` — due date shown muted with **no overdue marking at all**, unlike both
  other surfaces. Same data, three honesty levels.

### D4 (behavior) Kanban ignores the search query
`TasksPage.tsx:101-110` filters the list by `query`, but kanban receives only week/project
filters (`:304-306`). Typing in search while in kanban view changes nothing on screen — an
accurate-status violation by omission. Parity is a Q (Q-N21-7), fix sketch A6.

---

## 3. Heatmap semantics

### H1 (behavior/a11y) 84-day heatmap has no accessible equivalent
`StreakHeatmap.tsx:33-36`: each day is a plain `<div>` whose only data carrier is the `title`
attribute (`"2026-…: 2×"`). `title` on a non-focusable `div` is unreachable by keyboard,
unreliable for screen readers, and invisible on touch (iPad target). Count is additionally
encoded only by background opacity (`level()`, `:13-18`) — color/alpha is the sole channel
for sighted users without hover, and there is no channel at all for SR/keyboard users beyond
the streak pill (`:31`, which itself is honest text, pluralization `:31` correct for CS).
Design-system `:119` requires a faithful data alternative for charts; `:151` lists
"table/chart alternative" as required evidence. A non-focusable text alternative —
summary sentence + list/table of nonzero days — is sketched in A5; exact format is **Q-N21-2**
(coordinate N25 tables / N26 charts).

### H2 (behavior) `tick` is a manual external-store invalidation hack — and is incomplete
`StreakHeatmap.tsx:21-24` forces `useMemo` recomputation via a `tick` counter that exists
only as a dependency (`void tick`, `:24`; oxlint warnings `:22,:23`). `logStudyActivity`
(`activity.ts:21-28`) writes `localStorage` non-reactively, so activity logged elsewhere
(FocusTimer completion `FocusTimer.tsx:62`; Studies week-done `StudiesPage.tsx:212`; task
toggle `TasksPage.tsx:338`) does **not** refresh a mounted `StreakHeatmap` on the same page —
the heatmap can sit stale while its sibling just logged. The lint-only cleanup (B2) must not
simply delete the dep: that would also break the manual button's refresh (`:39`, the one path
that correctly bumps `tick`).

### H3 (behavior) Corrupt activity storage renders as maximum activity, not unknown
`readActivity()` casts parsed JSON without value validation (`activity.ts:13-14`). A stored
string value makes `level()` fall through to the darkest class (`StreakHeatmap.tsx:17`
default branch) — corruption looks like heavy activity. A parse failure returns `{}` (`:16-18`),
indistinguishable from "no activity ever": unknown rendered as zero (design-system `:28`).

### H4 (behavior/a11y) Weeks sub-heatmap: name and affordance are dishonest
`StudyHeatmap.tsx:31-64` renders native `<button>`s (keyboard-operable, good) but the
accessible name is computed from contents — week number plus `běží`/`—` (`:55-61`); the real
title/status live only in `title` (`:45`). Screen readers hear e.g. "3 běží, button".
There is no `aria-label`, no pressed/checked state. The click handler forwards via
`StudiesPage.tsx:113` to `moveWeek(id, 1)`, which the store clamps at `done`
(`useDashboard.ts:924-935`): clicking a done week is a focused, enabled button that does
nothing — an inaccurate affordance. `weeks=[]` renders an empty grid with no empty text
(`StreakHeatmap.tsx:43-46`).

### H5 (honesty question) Unlimited self-logging button
"Zapsat dnešní aktivitu" (`StreakHeatmap.tsx:39-41`) increments today's count without limit
or undo, and gives no live-region confirmation that the streak changed. Whether manual
logging is intended at all is **Q-N21-5**; if kept, it needs an announced result.

### H6 (minor) Streak semantics vs pill copy
`currentStreak()` (`activity.ts:31-41`) grants a yesterday-grace streak (today empty still
counts). The pill (`StreakHeatmap.tsx:31`) says "N dní v řadě" without noting today is still
pending. Also the 84-day grid (`grid-cols-12`, `:33`) starts on a weekday-dependent offset,
not week-aligned — cosmetic, listed for completeness. A page left open across midnight never
recomputes `days` (memo only re-runs on `tick`, `:22`).

---

## 4. Keyboard, switch and toggle roles

No `role="switch"` exists anywhere in `components/planner/*` (grep). The one proper switch in
the codebase, `NeuToggle` (`ui/NeuToggle.tsx:18-26`: `role="switch"`, `aria-checked`, label),
is not used by planner. Planner toggles are native buttons with `aria-pressed` — the pattern
itself is acceptable, but its application is inconsistent:

### K1 (a11y) `aria-pressed` combined with a flipping accessible name
Goal toggle (`MonthlyGoals.tsx:40`), habit toggle (`:68`), task toggle
(`TasksPage.tsx:339`, `StudiesPage.tsx:169`) all change `aria-label` between
"Splnit…"/"Znovu otevřít…" **and** set `aria-pressed`. APG toggle-button guidance is one
signal or the other: stable name + pressed state, or action name without pressed. Redundant
double signalling means SR users hear both a renamed button and a state. Which convention
wins is a cross-cutting **Q-N21-3** (coordinate N29, roadmap `:157-158`); per-component
choice is not made here.

### K2 (a11y) TodayPanel toggle is always `aria-pressed=false`
`TodayPanel.tsx:38`: the list is filtered to `!t.done` (`:16`), so the pressed state can never
be true; it is a one-way "Splnit" action wearing toggle semantics, in a 20×20px box (`h-5 w-5`),
empty because it can never render a check. Clicking it removes the focused row from the DOM
(focus falls to `<body>` — see §5).

### K3 (a11y) Single-select groups use toggle buttons without exclusivity semantics
Priority (`TasksPage.tsx:182-196`), status filter (`:248-261`, `StudiesPage.tsx:116-129`),
list/kanban view (`TasksPage.tsx:272-275`) are `role="group"` + `aria-pressed` sets where
exactly one is on. This is a defensible pattern, but SR users get no "one of these is
selected" contract; radiogroup or tablist would. Folded into **Q-N21-3**, not decided here.

### K4 (a11y) Unlabelled and undersized controls
- Goal "+1" (`MonthlyGoals.tsx:45`) has text `+1` and **no** `aria-label` — SR announces
  "plus one, button" with no object. Delete buttons next to it are correctly labelled (`:46,73`).
- Toggle targets are 24px (`h-6 w-6`: `MonthlyGoals.tsx:40,68`; `TasksPage.tsx:340`) and
  TodayPanel's 20px (`TodayPanel.tsx:38`) — below the 44px comfort target the design system
  sets for iPad (`design-system.tex:125`). Not measured here against a rendered target, flagged statically.
- Per-row project `<select>` is `hidden md:block` (`TasksPage.tsx:376-384`): on small screens
  the function (assign project) is entirely unavailable; display-none also removes it from tab order.
- Kanban move buttons (`TaskKanban.tsx:48-49`) are the good example: native buttons, explicit
  `aria-label`, disabled at the ends.

### K5 (keyboard) Global shortcuts are guarded; the help disclosure is not wired
`useKeyboardShortcut` refuses editable targets (`useKeyboardShortcut.ts:30`), so Studies
Alt+←/→ (`StudiesPage.tsx:58-65`) and Tasks `n` (`TasksPage.tsx:88-93`) won't fire while typing.
The `n` handler still locates the input by placeholder text (`TasksPage.tsx:91`) — brittle but
functional. The `?` help button (`TasksPage.tsx:300`) toggles `ShortcutsHelp` (`:302`) with no
`aria-expanded`/`aria-controls` and no live announcement; the help content itself
(`ShortcutsHelp.tsx:14-24`) is a static list of `<kbd>` — fine once reached.

---

## 5. Empty/error states and focus order (per component)

| Component | Empty state | Error state | Focus-order notes |
|---|---|---|---|
| FocusTimer | n/a | none: storage failures swallowed (`:17,50`); garbage → `NaN:NaN` (F4) | completion `alert()` (`:67`) hijacks context; buttons native |
| StreakHeatmap | weeks `[]` → blank grid card (`:43-46`) | corrupt storage → max-level or zeros (H3) | 84 cells correctly non-focusable (must stay so; alternative must be text, H1) |
| TaskKanban | per-column "Prázdné" (`:39`) good; all-filtered shows 3× "Prázdné" with no cause | none needed | DOM order = visual order; move buttons labelled (`:48-49`) |
| TodayPanel | good (`:32-33`) | none | completing a row removes focused button → focus to body (`:38` + `:16` filter) |
| MonthlyGoals | good (`:36,62`) | **silent**: empty title submit no-ops (`:31-33`); target `0`/empty silently coerced to 1 via `Math.max(1, Number(gTarget)\|\|1)` while the input still shows what the user typed (`:32`) | delete via `window.confirm` (`:46,73`); after deletion focused button is gone → focus lost |
| WeeklyReview | exemplary: `EmptyState role="status"` + live wrapper (`:38-40`), honest scope copy (`:34-37`) | date input guarded by `validity.valid` (`:25`) | native `<details>` disclosure (`:57-64`); implicit label wraps input (`:19-29`); nested live regions (wrapper `aria-live` `:38` around `EmptyState role="status"` `EmptyState.tsx:18`) may double-announce |
| ProgressRing | n/a | `NaN` value → `aria-valuenow={NaN}`, dashoffset `NaN` (`:8,12,14`); guard exists in `NeuProgress.tsx:30` but not here | non-interactive progressbar, correctly unfocusable |
| TasksPage (planner host) | list empty text per filter (`:43-48,308-310`) good; kanban view has **no** collective empty explanation | import errors only via blocking `alert()` (`:139,144`) — no persistent inline recovery (design-system `:104`); empty-title add silently no-ops (`:116`) | bulk-action bar appears/disappears (`:286-294`); delete buttons (`:391-400`) remove focus on confirm; `?` help not expanded-wired (K5) |

Cross-cutting: deletes use `window.confirm` throughout (`MonthlyGoals.tsx:46,73`;
`TasksPage.tsx:153,291,394`). Platform confirms are keyboard-trappable by the OS, but after
confirming, the focused control is unmounted and focus drops to `<body>`. Focus return on
removal belongs to N27 (`astrophysics-roadmap.tex:151-152`) — flagged, not fixed here.

### ProgressRing specifics
`ProgressRing.tsx:14` puts `role="progressbar"` on the wrapper div but the inner `<svg>`
(text `42 %` at `:29-31`) is not `aria-hidden`: SRs may announce both the progressbar value
and the SVG text, and there is no `aria-valuetext`. Gradient `id="plannerRing"` (`:24`) is a
constant — duplicate IDs (and first-match `url(#plannerRing)`) as soon as two rings mount;
only one usage today (`StudiesPage.tsx:102`). Stops are hard-coded `#4f46e5/#818cf8` (`:25-26`),
not tokens (design-system token contract `:29`; contrast ∈ N30). Inline `transition` (`:21`)
ignores reduced motion, unlike `NeuProgress` which checks `useReducedMotion`
(`NeuProgress.tsx:31,50`) — design-system `:131`.

### WeeklyReview is orphaned
Not exported from `index.ts:1-7` (no `WeeklyReview` line), used by no page (grep: only
`scripts/check-weekly-review.mjs:12`), yet it is the best calendar-date implementation in
planner (local-noon parse `:8`, string range compare `:12`, SSR check asserts boundaries).
Wire it or remove it — **Q-N21-6**. Its check script is also the only planner verification
anywhere, and it renders markup only (no keyboard/focus evidence).

### MonthlyGoals scope honesty
Only the current month's goals are rendered (`:21-23`); earlier months' goals exist in the
store but are unreachable from this UI — the empty text is at least scoped ("pro tento měsíc",
`:36`). Habit counter variable is named `weekCount` (`:65`) but counts all-time; the visible
label "× celkem" (`:72`) is correct — naming only. Headings are `<h3>` (`:28,55`) inside
RoadmapPage sections; heading-level sanity is host-page territory, noted not judged.

---

## 6. Open questions (flagged, never decided)

- **Q-N21-1** FocusTimer completion policy: auto-start the break? Credit a focus that expired
  while the page was closed (F2)? Announce break completion like focus (F6)? Alert vs
  notification vs inline status (focus impact, §5)?
- **Q-N21-2** Heatmap text alternative format (H1): visually-hidden table, `<details>` list of
  nonzero days, or summary + last-7-days list? Coordinate N25 (tables, roadmap `:145-146`)
  and N26 (charts, `:148-149`).
- **Q-N21-3** Toggle convention (K1/K3): stable name + `aria-pressed`, radiogroup for
  single-select groups, or keep action-renaming buttons? Coordinate N29 (`:157-158`).
- **Q-N21-4 ⚠ N36 COORDINATION FLAG** FocusTimer persistence semantics (F1/F3/F4): moving to
  `endsAt` + day-stamped `doneToday`, validating restored shape, and resetting stale counters
  changes what is stored under `astrophysics-focus-timer-v1`. **Do not implement without N36**
  (schema/migration owner, roadmap `:178-179`) and a check against N41 stop rule in
  `astrophysics-roadmap.tex:134`. Sketched in A4 only.
- **Q-N21-5** Keep the unlimited manual "Zapsat dnešní aktivitu" self-log (H5)? If yes, cap
  and/or undo and live announcement?
- **Q-N21-6** WeeklyReview: wire into a page (and export from `index.ts`) or delete component
  + check script?
- **Q-N21-7** Kanban/search parity (D4): should kanban honour `query` like the list?
- **Q-N24 (hand-off)** Silent form failures: MonthlyGoals empty title / coerced target
  (§5 table), TasksPage empty add `:116`, alert-only import errors — validation patterns
  belong to N24 (`astrophysics-roadmap.tex:142-143`); planner instances listed here only.

---

## 7. Evidence (verbatim)

OxLint (narrow run, `nice -n19`):

```
src/components/planner/StreakHeatmap.tsx:22:45: warning react-hooks(exhaustive-deps): React Hook useMemo has unnecessary dependency: tick
src/components/planner/StreakHeatmap.tsx:23:49: warning react-hooks(exhaustive-deps): React Hook useMemo has unnecessary dependency: tick
src/components/planner/FocusTimer.tsx:42:7: warning react(set-state-in-effect): Calling setState synchronously within an effect can trigger cascading renders
```

Timezone probe (installed date-fns, `TZ` per run):

```
Europe/Prague    parseISO= 2026-12-08T23:00:00.000Z local= 2026-12-09 00:00  newDate= 2026-12-09T00:00:00.000Z 2026-12-09
America/New_York parseISO= 2026-12-09T05:00:00.000Z local= 2026-12-09 00:00  newDate= 2026-12-09T00:00:00.000Z 2026-12-08
```

`isOverdue` simulation: `2026-12-09T00:30 local → true` (due day!), `2026-12-09T23:30 → true`,
`2026-12-10T00:30 → true`; string compare false/false/true. Invalid: `parseISO('garbage').getTime() = NaN → false`.

FocusTimer restore simulation:

```
"focus" restoredLeft= 0   running= false  display= 00:00     (saved running, closed 26 min > 25:00 left)
"garbage" restoredLeft= NaN running= false display= NaN:NaN  (unvalidated cast, FocusTimer.tsx:16)
```

---

## 8. Patch sketch A — behavior fixes (apply after Q decisions; A4 gated by Q-N21-4)

### A1 Calendar-day `isOverdue` (`webapp/src/lib/utils.ts:21-28`) + tests
```ts
export function isOverdue(iso?: string, today = format(new Date(), "yyyy-MM-dd")): boolean {
  if (!iso) return false;
  const day = iso.includes("T") ? format(parseISO(iso), "yyyy-MM-dd") : iso.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) && day < today;
}
```
Tests: due yesterday → true; **due today → false** (regression for D1); tomorrow → false;
`undefined`/garbage → false; run under `TZ=Europe/Prague` and `TZ=America/New_York`.
Then optionally replace inline compares (`TodayPanel.tsx:17`), keeping string-compare there
if preferred — one owner for the semantics either way.

### A2 Local-noon parse for display (`TasksPage.tsx:366`, `TaskKanban.tsx:45`)
```ts
// reuse WeeklyReview.tsx:8 pattern via a shared parseDateOnly in lib/utils.ts
{format(new Date(`${task.due}T12:00:00`), "d. M. yyyy")}
```

### A3 Overdue text parity
- `TaskKanban.tsx:45`: render the same red `PO TERMÍNU` label as `TodayPanel.tsx:40`
  when `due < today && !done`.
- `TasksPage.tsx:360-368`: add `<span className="sr-only">po termínu</span>` inside the
  date span so the card's status is textual, not ring-only.

### A4 FocusTimer deadline derivation — ⚠ GATED by Q-N21-4 (N36)
Sketch only: persist `{mode, endsAt, running, day, doneToday}`; each tick computes
`left = max(0, ceil((endsAt-now)/1000))`; completion side effects move out of the updater
into the tick with a ref-guarded once-flag; restore validates every field, resets
`doneToday` when `day !== today`, and treats an expired-while-closed focus per Q-N21-1.
Do not land until N36 accepts the schema change.

### A5 Heatmap alternatives (format per Q-N21-2)
- `StreakHeatmap.tsx:33-38`: keep the visual grid `aria-hidden="true"`; add a text block:
  summary ("Aktivní dny za posledních 84 dní: N; dnešní aktivita: X") plus a list/table of
  nonzero days. No focusable per-cell controls.
- `StudyHeatmap.tsx:31-47`: give each button
  `aria-label={\`Týden ${week.number} ${week.title}, ${statusLabels[week.status]}\`}` and
  render `done`/no-handler weeks as non-button content (H4) — exact affordance per Q-N21-2/3.
- Empty `weeks` → render the existing `EmptyState` text instead of a blank grid.

### A6 Kanban/search parity (`TasksPage.tsx:304-306`, pending Q-N21-7)
Pass `query` into `TaskKanban` and apply the same `title.toLowerCase().includes(q)` filter
as `:108`; add a collective empty message when all columns are filtered out.

### A7 Small honest labels
- `MonthlyGoals.tsx:45`: `aria-label={\`Přidat bod k cíli ${g.title}\`}` on "+1".
- `TasksPage.tsx:300,302`: `aria-expanded={showHelp}` + `aria-controls` pointing at a
  wrapper `id` around `<ShortcutsHelp />`.
- `FocusTimer.tsx:89,91-98`: wrap time in `role="timer"` with an `aria-label`
  (`${modeLabel}, zbývá ${mm}:${ss}`) and pass `aria-pressed={running}` to the toggle button.

---

## 9. Patch sketch B — lint-only cleanups (no behavior change)

### B1 FocusTimer restore via lazy initializers (removes `set-state-in-effect` at `:42`)
```tsx
const restored = useMemo(loadRestored, []); // or a module-scope lazy read
const [mode, setMode] = useState(restored?.mode ?? "focus");
const [left, setLeft] = useState(restored?.left ?? FOCUS_LEN);
const [running, setRunning] = useState(restored?.running ?? false);
const [doneToday, setDoneToday] = useState(restored?.doneToday ?? 0);
```
Delete the load effect (`:33-44`). Final restored values identical to today; side benefits
(no default-flash, no persist-overwrite race, F7) are render-ordering only — field
validation/reset semantics stay in gated A4.

### B2 StreakHeatmap without the fake dependency (removes both `tick` warnings)
```tsx
const [, setTick] = useState(0);
const days = lastNDays(84);        // recomputed on every render the manual button triggers
const streak = currentStreak();
```
Delete `useMemo` deps and `void tick` (`:22-24`). Behavior preserved exactly: the manual
button (`:39`) still forces a recompute; external logs still don't refresh (H2) — that part
is a behavior/architecture change (subscribe to a `study-activity` event in
`logStudyActivity`, `activity.ts:21-28`) and belongs in sketch A territory per Q-N21-2,
not in this lint cleanup.

### B3 ProgressRing gradient id uniqueness (`ProgressRing.tsx:24`)
`const gid = useId()` and `id={gid}` / `` url(#${gid}) `` — removes duplicate-ID collision
for multiple mounts; single-mount rendering unchanged.

### B4 WeeklyReview export (`index.ts`)
Add `export * from "./WeeklyReview";` — no runtime change while unused; prerequisite for
Q-N21-6 either way.

No `patch.diff` file is attached: A1–A7 are sketches pending Q-N21-1…7 decisions, and a
diff pretending otherwise would invite unreviewed application. B1–B4 are small enough to
apply directly from §9 when the orchestrator schedules them.

---

## 10. Verification plan (not executed in this node — static audit only)

Per roadmap `:134` ("Vitest; e2e; timezone test") and design-system `:151`:
1. Vitest: `utils.test.ts` today-case + invalid cases under `TZ=Europe/Prague` and
   `TZ=America/New_York` (A1); FocusTimer fake-timer tests — background-throttle catch-up,
   expired-while-closed credit decision (Q-N21-1), stale-day counter reset (gated A4);
   heatmap alternative present in DOM (A5) via testing-library.
2. Existing `scripts/check-weekly-review.mjs` SSR assertions (boundaries, empty, label) —
   keep green if WeeklyReview is wired (Q-N21-6).
3. Keyboard-only pass: tab order through Tasks/Studies planner regions, toggle naming (Q-N21-3),
   focus after row completion/deletion (§5) — N27 evidence.
4. No claim is made here about rendered contrast (N30), screen-reader announcement (no SR
   available in this session), or iPad Safari interval throttling magnitude (F1 is code-derived).

## 11. Limitations

Static audit only: no browser, server, full gate, or assistive technology was run.
Persistence findings (F3/F4, H3) are flagged for N36 and not redesigned. Contrast values
were not measured (N30); `StudyHeatmap` is a `widgets/` dependency audited only as consumed
by `StreakHeatmap`. Foreign untracked `agents/N15/` in the worktree was left untouched.
