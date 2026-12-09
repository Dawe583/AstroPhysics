# N45 — Accessibility e2e expansion: coverage inventory vs N19/N25/N26/N27/N29 (static, read-only)

- Node: N45 per `papers/astrophysics-roadmap.tex:205-206` ("Keyboard and screen
  reader coverage"; inputs Playwright, F22 fixture, per-file, routes, components;
  acceptance: single-process, no shared launch, route names, focus, status,
  reduced motion, no test weakening; stop if stock browser unavailable — report
  blocker). Deps per roadmap: N29, N30, N33.
- Worktree: `.worktrees/pwa-ipad`. Method: full static read of all 17 spec files
  + `fixtures.ts` + `helpers.ts` + `playwright.config.ts`; full read of N19,
  N25, N26, N27, N29 reports; current-code spot greps (HEAD drift vs those
  reports noted where relevant). Only executed command: `nice -n19 npx
  playwright test --list` in `webapp/` (no browser launch). **No test was run,
  no spec written, nothing installed/committed.** All "would fail/pass today"
  statements are code-path reasoning from cited lines, marked where Q-gated.
  Known environment facts (coordinator): stock shared-browser launch broken in
  agent sessions (Mach 141) → per-file single-process runs are the fallback;
  later `page.route` overrides earlier; `getByRole("status")` also matches
  topbar regions.
- Rule honoured throughout: **no proposal below weakens or deletes an existing
  assertion.** Where a proposed pin conflicts with a test that currently pins
  defective behaviour, that is flagged explicitly for a coordinator decision.

## 1. Count reconciliation — 166 tests in 17 files (independently reproduced)

`npx playwright test --list` output ends `Total: 166 tests in 17 files`
(re-measured this node; matches coordinator). Expanded count per file and the
parametrisation structure that produces it:

| File | Expanded | Parametrisation |
|---|---|---|
| `01-routes.spec.ts` | 13 | loop over `ROUTES_13` (`helpers.ts:3-6`), 1 test per route |
| `02-mobile-dock.spec.ts` | 6 | loop over 2 viewports × 3 tests (`:24-30`); internal 4-route loop inside the scroll test does **not** multiply |
| `03-desktop-dock.spec.ts` | 2 | plain |
| `04-a11y.spec.ts` | 4 | plain |
| `05-screenshots.spec.ts` | 41 | triple loop 2 themes × 5 viewports × 4 routes = 40 (`:53-81`) + 1 visual-states test |
| `06-math-layout-install.spec.ts` | 32 | 7 math + `describe("install")` 8 + `describe("layout…matrix")` loop over 13 routes = 13 (7 viewport widths are an **internal loop inside one test**, `:353-361`) + button 1 + spectral 1 + adversarial 2 |
| `07-final-integration.spec.ts` | 8 | plain |
| `08-account-flow.spec.ts` | 16 | plain |
| `09-offline-pwa.spec.ts` | 1 | listed, but `test.skip` without `PWA_PREVIEW_URL` (`:7-10`) → **165 executable by default** |
| `10-systems.spec.ts` | 9 | plain |
| `11-gw.spec.ts` | 3 | plain |
| `12-learn.spec.ts` | 7 | plain |
| `13-keyboard.spec.ts` | 1 | plain |
| `14-paper-catalog.spec.ts` | 1 | plain |
| `15-route-a11y.spec.ts` | 3 | plain (title test visits 3 routes internally) |
| `16-command-palette-a11y.spec.ts` | 9 | plain |
| `17-a11y-names.spec.ts` | 10 | plain |
| **Total** | **166** | 13+6+2+4+41+32+8+16+1+9+3+7+1+1+3+9+10 = 166 ✓ |

Structural notes: only 4 files generate tests by loop (01, 02, 05, 06-layout);
the other 104 expanded tests are literal `test()` calls. Screenshot matrix
(05) is 40 of 166 tests (24%) and asserts **no pixels** — `page.screenshot`
writes files with no golden comparison (`:72-76`), so it pins loadability and
stability, not visual output.

## 2. Per-spec inventory — what each file actually pins

A11y-relevant pins only are detailed; non-a11y pins summarised in one clause.

| File | Pins (a11y-relevant) | Explicitly does NOT pin |
|---|---|---|
| `01-routes` | `#main-content` visible, no loading skeleton, zero console/page errors on all 13 routes. Mocks `**/api/auth/me` → 200 in `beforeEach` (`:8-10`). | Any name/role/state/focus semantics. |
| `02-mobile-dock` | Exactly 5 visible dock controls; opener `aria-expanded` false→true; sheet opens with all 13 hrefs each named; no horizontal page scroll on `/, /viz, /lab, /learn` (:69-75). | Initial focus inside sheet, focus return — that is 04's job (see below). |
| `03-desktop-dock` | 13 left-dock icons each with non-empty accessible name; Topbar/dock/content non-overlap; no horizontal overflow. | Keyboard order, focus visibility. |
| `04-a11y` (4) | **Sheet trap**: Tab ×(count+2) from pre-focused first item stays in `role=dialog` (`:20-29`); Esc closes sheet (`:31-35`); homepage buttons all named (`:40-46`); *some* `:focus-visible` rule exists in CSSOM text (`:47-57`); skip-link attached (`:58`); main-text/background contrast ratio > 3 (single pair, `:59-73`); reduced-motion context loads with no pageerrors (`:76-85`). | Initial focus *entry* (test manually `.focus()`es first item at `:24` — masks N27 MenuSheet finding); focus return to opener; contrast beyond one pair; reduced-motion beyond "loads". |
| `05-screenshots` | Presence/stability only; `/learn` screenshot path clicks reveal and shows KaTeX (`:64-69`); visual-states: mobile table + `td[data-label]`, dock safe-area `bottom: 36px`, fixture button focused/pressed shadow+transform change. | Any a11y semantics of charts/tables; screenshots are never compared. |
| `06-math-layout-install` | KaTeX HTML+MathML present with exact counts (ladder 5, lab 9); install live feedback: `role=status` testid + exact text after accepted **and** dismissed prompt, and after clearing (`:192-216`) — the repo's best live-region pin; single-h1 heading order on /install; **layout matrix**: zero page-escape, ≥43.5px targets, zero nested interactives across 13 routes × 7 widths — but `.ap-table-scroll`, `.math-formula--display`, `.ap-charts`, `[data-local-scroll]` are *approved-scroller exemptions* (`:285`), i.e. tables/equations are deliberately not required to fit, only to be inside an approved scroller; neu-button fixture: focus outline non-none, `disabled`+`aria-disabled`, loading `aria-busy`, reduced-motion transitionDuration 0 (`:365-439`); spectral table: `role=table` exists, `thead` attached/visible, `td[data-label]` visible, desktop `display:table` (`:441-454`). | Caption/`scope`/scrollability of any table (N25 F1/F2); tab-stop counts of equations; chart names. |
| `07-final-integration` | Markdown escaping (hostile TeX/HTML inert); install prompt lifecycle incl. rejected-prompt status text (`:57-64`); **equation keyboard scroll**: `role=region`, non-empty label, `tabindex=0`, `scrollWidth > clientWidth+20`, Tab-entry from an injected real button, ArrowRight increases `scrollLeft`, ArrowLeft decreases (`:78-104`) — on /lab core equation and populated research markdown. | Non-overflowing equations (whether they are tab stops — N19 MED-3); table scroll containers. |
| `08-account-flow` | Status *texts* after save/conflict/restore/logout (`getByRole("status").last()` ×18, §5), offline `role=alert`, native `window.confirm` dialog flows, localStorage persistence untouched on cancel. Labels exercised via `getByLabel`. | Focus anywhere (after login/logout/dialog nothing asserts `activeElement`); status region identity is positional (§5). |
| `09-offline-pwa` | SW controls page on preview build; SPA deep routes render offline. Skipped by default. | — |
| `10-systems` | Systems table: 6 rows, `rowheader` names, `nevydáno` never 0, `(odhad)`, `m sin i`; MassRadius caption counts (drawn, medians, `Transit: 792`); Tess chart `role=img` with `/3579/` name containing `10`/`BTJD` (`:48-55`); **details table alternative opens by keyboard** (focus summary + Enter), caption states sampling, ≥300 rows (`:57-67`); depths table values; heading outline no-skip. | MassRadius `<details>` table never opened; Tess table horizontal scroll; systems-table scroll region; the English heading `Mass–radius diagram` is *pinned as-is* (`:31`, cf. N26 §3.9 defect 2 / Q-COPY — a copy fix must update this expectation deliberately, not silently). |
| `11-gw` | 17 rows; sort via button named `/Řadit podle m1/` reorders first mass (mouse-style click, `:13-15`); row select shows detail heading; `(nejistá)` marker + explainer; GW170817 `nevydáno`, FAR `yr⁻¹`. | `aria-sort` values, keyboard-only sort, caption truth (N25 F4: caption promises q column + universal sorting), uncertainties (F3), detail `aria-live` (N26 §3.10 positive, unpinned). Heading/detail assertions are visibility-only. |
| `12-learn` (7) | Single h1, no h5; **all tabs wired** (`aria-controls` → `role=tabpanel` → `aria-labelledby` ≈ tab id, loop `:21-29`); ArrowRight changes selected tab + Home/End select first/last (`:32-43`); no nested `a>button`; no KaTeX fallback across all tabs (click-walk); some `aria-pressed` true and some false exist (`:63-71`); graviton no fabricated zero. | Focus following arrows (selected ≠ focused is not distinguished), roving tabindex values, ArrowLeft/wrap, invalid `?tab=`, reveal/grade/reset focus, any live region, glossary empty state, equation tab stops (N19 HIGH-1/HIGH-2/MED-1/2/5/6, MED-3). |
| `13-keyboard` | `n` guard: typing `nana` into /tasks input works; after blur, `n` refocuses input (shortcut fires outside fields) (`:3-12`). | Every other shortcut (see N29 MED-5 phantom `g`/`?`/`t`; Learn 1–4 grader; Ctrl+K inside inputs). |
| `14-paper-catalog` | Status count **scoped to `#main-content`** (`role=status` contains `281 z 281 publikací`, `:7-8` — the correct scoping pattern); search changes count text; topic chip `aria-pressed` flips both ways; add-to-library → button becomes disabled `V knihovně` (`:24-26`); title appears in Library tab. | Focus after the clicked button disables itself (N27 §8 / N18 mechanism — the exact unpinned moment); announcement (only text change asserted); per-card distinct names (N25 F8: every source link is just "Zdroj"). |
| `15-route-a11y` | 404 inside layout with named h1; `document.title` follows route (3 routes, one test); **route change focuses `#main-content`** after link click (`:19-23`). | Palette/sheet navigation races (16 covers palette only); focus after browser back/forward. |
| `16-command-palette-a11y` (9) | Strongest focus spec in repo: input accessible name; `role=dialog` + `aria-modal`; Esc closes even with focus blurred out; **focus returns to opener** on both Esc and outside-mouse-click paths; Tab/Shift+Tab stay in dialog; combobox/listbox wiring, `aria-activedescendant` first→second on ArrowDown, focus stays on input; empty result: no descendant, Enter is no-op, `aria-expanded=false`; Enter navigates **and focus lands on main** (`:93-99`); Ctrl+K opens and returns focus. | Home/End (absent — N20/N29 HIGH, would fail today), scroll-into-view, `aria-expanded` honesty (test pins expanded=true whenever results exist), stale-restore (N27 §2). |
| `17-a11y-names` (10) | Projects ± names + pressed-group switch on click; heading outline projects/tasks/studies; tasks groups' default pressed states; individually named progressbars; **Viz tablist**: 6 tabs, first tab `tabIndex=0` + `aria-controls`, inactive panel hidden, ArrowRight **focus follows**, End focuses studio tab (`:67-85`); orbit canvas `role=img` naming + text; inline `MathFormula` `role=img` label (`Moment hybnosti L`); lab/research tablists (first-tab wiring + catalog tab labelledby only); tooltip `aria-describedby` target text; **Topbar overflow pinned as disclosure-not-menu**: expanded/controls, zero `role=menu/menuitem`, Esc hides + trigger focused (`:124-136`); AX45 reduced-motion starfield hidden (conditional guard). | Studio shared-panel labelling behaviour per tab (N29 §1 MED-1 — test only asserts `#studio-panel` visible after End); Topbar arrow-key behaviour (deliberately pinned to *current* classification — see Q-N29-1 conflict note §4); display-equation regions; clock/slider values. |

## 3. Coverage vs findings, by theme

### 3.1 Focus loss (N27; N19 HIGH-2; N18 via 14)

Pinned: palette initial focus/trap/return/route-landing (16, complete);
route→main (15, 16:93-99); sheet trap + Esc (04) **but initial entry is seeded
by the test itself** (`04:24` `.focus()`es the first item — N27 §3 predicts
focus never enters MenuSheet on real open because Vaul `autoFocus=false`
default and `MenuSheet.tsx` sets neither `autoFocus` nor `onOpenAutoFocus`
(current code grep confirms only `onCloseAutoFocus` at `:33`)); Topbar Esc
return (17:133-135); Viz tab focus-follow (17:79,82); equation Tab-entry (07).

Zero coverage: NeuModal (Learn zoo particle dialog — no trap/return/Esc/initial
test anywhere); Learn reveal/grade/reset swaps (N19 HIGH-2 — 05/06 click
"Ukázat odpověď" with no focus assertion); MenuSheet open-by-keyboard,
return-to-opener, navigation-close race (N27 §3, Q-N27-3/4), hidden-trigger
return at `lg`; stacking Ctrl+K-over-modal (N27 §6, Q-N27-6); toast
unmount/expiry focus loss (N27 §7); settings busy-disable toggle (N27 §5);
catalog add-to-library disable (14 pins the disabled state, not focus);
Topbar breakpoint-hide loss (N27 §4). N27's own grep stands: `toHaveFocus`
exists only in 05/06/15/16/17(+13 blur helper) — no NeuModal/MenuSheet/Topbar/
toast/stacking focus test exists.

### 3.2 Tab scroll (N25 F1; N19 MED-3; N29 §8 MathFormula)

Pinned: overflowing **equations** only (07 helper, both surfaces) — including
`tabindex=0` asserted unconditionally *within that overflowing fixture*.
Not pinned anywhere: any `.ap-table-scroll` wrapper (current code: zero
`tabIndex`/`role=region` on the 10 wrappers, grep-confirmed — N25 F1 still
open); 06's layout audit explicitly *exempts* `.ap-table-scroll` from
page-escape (`:284-290`), and 06:441 spectral test pins table presence/
card labels, not scrollability or caption/scope (N25 F2); 10 opens Tess
`<details>` by keyboard but never scrolls it horizontally. Equation side:
no test counts region tab stops on Learn timeline (N19: up to 16 simultaneous
under "Vše") or pins conditional-vs-always behaviour (Q-N19-02/Q-N29-8);
current `MathFormula.tsx:21-24` hardcodes `tabIndex:0` + `role=region`
regardless of overflow, and the markdown twin (`markdown.ts:20`) has
`tabindex=0` with no arrow handler — neither pinned as a pair.

### 3.3 Chart alternatives (N26)

Pinned: only the two hand-SVG exemplars — Tess `role=img` name (10:48-55) and
its keyboard-opened details table (10:57-67); Orbit canvas name (17:87-93);
MassRadius caption *text* (10:29-36).
Zero coverage for all 8 Recharts surfaces (StudioCharts, SpectrumExplorer,
LightCurveAnalyzer, HrDiagram, CosmologyGraph, BlackbodyChart, LightcurveLab,
OverviewCharts): no test asserts an accessible name on any chart SVG (N26 §1:
library gives every SVG `tabIndex=0 role=application`, unnamed), no
details/data-table alternative, no axis-unit text, no keyboard tooltip
stepping, no HR legend/pressed state (N26 S1#3/#5; current `HrDiagram.tsx`
grep: no `aria-pressed`, no `Legend`), Blackbody `role=img` wrapper swallowing
the focusable SVG (N26 S2#7) unvisited, reduced-motion chart animation
(`isAnimationActive` absent on Spectrum/Blackbody/LightcurveLab — N26 S2#11)
unasserted: 04/17 reduced-motion tests pin page-loads/starfield only.
Screenshot matrix does not include `/viz` charts beyond loader presence.

### 3.4 Invalid tab param (N19 HIGH-1; N29 §1 LOW-1)

Code today: `LearnPage.tsx:428,437` — raw `tab` is whitelisted via
`activeTab = panels.some(...) ? tab : "quiz"`, so the zero-tab-stop bricking
is mitigated at the call site (N29 §1 LOW-1 agrees; component itself still
unguarded). **E2E pin: none.** 12-learn only ever loads bare `/learn`;
17 covers viz/lab/research tablists which read no URL param. `?tab=garbage`,
`?tab=` (empty) and valid deep links (`?tab=timeline`) are all untested.
This is the cheapest HIGH-severity gap: code already behaves, nothing guards
against regression.

### 3.5 Live regions (N19 MED-1/2/5/6, LOW-5; N25 F2; N27 §7; N29 §9)

Pinned: install-prompt status persists after prompt clears (06:192-216, 07:57-64
via `getByTestId` — gold pattern); account status texts (08, positional
`.last()`); catalog count is `role=status` scoped to main (14:7).
Zero coverage on Learn: glossary result count is a plain `<p>` with no live
region and no empty state (MED-1); timeline-track and quiz-topic changes
silent (MED-2); error regions mount-with-text, double-announce possible
(MED-5 — current `LearnPage.tsx:148-149` still conditional mounts; the
persistent sr-only spans at `:169-170` are the correct pattern already in
the same file); grade announcement omits next card + remaining (MED-6);
dual status spans double-read (LOW-5). 12-learn contains **zero** status/live
assertions. Also unpinned: SpectralLines empty-result announcement (N25 F2 —
result `<p>` outside table, no live region); GW detail `aria-live=polite`
(N26 §3.10 — 11 asserts heading visibility only); Sonner toast region +
English default names (N27 §7); Tasks help disclosure state (N29 §2 MED-1 —
17:55 asserts only the help *button* is visible).

### 3.6 Other N29 contracts with no pin (for completeness)

Studio shared tabpanel (`aria-controls="studio-panel"` on all tabs, panel
`aria-labelledby` swaps — N29 §1 MED-1/Q-N29-6): 17 asserts visibility only.
GW `aria-sort` narrowing + `<tr aria-selected>` removal (N29 §5 MED-4/§6,
N25 F4): 11 clicks sort but asserts neither. Slider `aria-valuetext` MED
files (Spectrum, LightCurveAnalyzer, StudioPanel params — N29 §4 MED-1):
no test (OrbitPanel/Blackbody patterns exist in code, also untested rendered).
HighContrastToggle switch named by state (N29 §5 MED-1), TodayPanel done
name/state mismatch (§5 MED-2), HR filter pressed (§5 MED-3 = N26 S1#5),
LanguageSelector unassociated group label (§5 LOW): no pins. Phantom
shortcuts `g`-seq/`?`/`t` advertised but unimplemented (N29 §8 MED-5/
Q-N29-9): 13 pins only `n`. Palette Home/End (N20/N29 HIGH): absent from 16.

## 4. Gap map (finding → pin status)

| Finding | Status in e2e | Where |
|---|---|---|
| N19 HIGH-1 invalid `?tab=` | **gap** (code mitigated `LearnPage.tsx:437`) | none; 12-learn loads bare `/learn` only |
| N19 HIGH-2 focus-to-body reveal/grade/reset | **gap** | 05/06 click reveal, assert nothing about focus |
| N19 MED-1 glossary silent + no empty state | **gap** | 12-learn zero live-region asserts |
| N19 MED-2 topic/track silent | **gap** | same |
| N19 MED-3 equation tab stops/landmarks | **partial/tension**: 07 pins `tabindex=0` on an *overflowing* equation; stop-count on non-overflowing unpinned | 07:78-93 vs Q-N19-02/Q-N29-8 |
| N19 MED-4 reset-confirm disclosure | **gap** | none |
| N19 MED-5 mount-with-text error regions | **gap** | none (invariant pin possible now, §6 P7) |
| N19 MED-6 grade announce omits next/remaining | **gap** | none |
| N19 LOW-1 grader modifier guard / digits | **gap** | 13 pins only Tasks `n` |
| N19 LOW-2 roving toggle groups | **gap, Q-N19-03-blocked** | 12 pins pressed presence only |
| N25 F1 table keyboard scroll | **gap** (code still open) | 06 exempts `.ap-table-scroll`; no scroll assert anywhere |
| N25 F2 SpectralLines bare table/z→0 | **partial**: presence + card labels only | 06:441-454 |
| N25 F3 GW uncertainties dropped | **gap** | 11 asserts central values only |
| N25 F4 GW caption/sort contract | **gap** | 11 clicks sort, no `aria-sort`/caption assert |
| N25 F5 sticky/frozen | **gap** | no `/systems`/`/gw` screenshot or layout pin |
| N25 F8 catalog generic names | **gap** | 14 uses first card only |
| N26 S1#1 no data-table alternative (Recharts) | **gap ×8 surfaces** | exemplars only, 10 (Tess) |
| N26 S1#2 unnamed `role=application` SVG | **gap ×8** | none |
| N26 S1#3 color-only meaning | **gap** | HR/Spectrum/LightCurve/Overview pie unvisited |
| N26 S1#4 axis units missing | **gap** | none |
| N26 S1#5 HR pressed state absent | **gap** (code confirmed still absent) | none |
| N26 S2#7 Blackbody wrapper conflict | **gap** | none |
| N26 S2#11 animation determinism | **gap** | 04/17 reduced tests assert load/starfield only |
| N27 §1 NeuModal trap/return | **gap** | zero tests for the primitive's only call site (Learn zoo) |
| N27 §3 MenuSheet initial focus + nav race | **gap, masked** | 04:24 seeds focus manually; 02 taps, never keys |
| N27 §6 stacking | **gap** | none |
| N27 §7 toasts tab stops/names/unmount | **gap** | none |
| N27 §8 disable/unmount loss (catalog/settings) | **partial**: 14 pins disabled, not focus | 14:24-26 |
| N29 §1 Studio tabpanel labelling | **gap** | 17:83-84 visibility only |
| N29 §2 Tasks help state-blind | **gap** | 17:55 button visible only |
| N29 §3 Topbar classification | **pinned to current disclosure behaviour** | 17:124-136 — ⚠ if Q-N29-1 rules "menu", this test must be rewritten by decision (flagged, Q-N29-1) |
| N29 §4 slider valuetext (3 files) | **gap** | none |
| N29 §5 HighContrast/TodayPanel names | **gap** | none |
| N29 §6 GW aria-sort noise | **gap** | 11 |
| N29 §8 phantom shortcuts | **gap** | 13 pins `n` only |
| N20 palette Home/End | **gap (known fail)** | 16 has ArrowDown only |

## 5. Fixture isolation review (F22) — static only

Architecture: `fixtures.ts` overrides `isolatedBrowser` (per-test `playwright
[browserName].launch()`, default test scope) and `context` (fresh context per
test, options forwarded field-by-field). All 17 specs import from `./fixtures`
(grep-verified; no stock `@playwright/test` test). Config: single `chromium`
project, `fullyParallel: true`, no `workers` cap, `reuseExistingServer: true`
on vite :5173 (`playwright.config.ts:7-20`). Risks, severity-ordered:

1. **Parallelism vs operating reality (high).** `fullyParallel` + default
   worker count means a stock full run launches many browsers at once —
   exactly what the agent-session fallback forbids (Mach 141; per-file
   single-process). Isolation is per-test *process*, so the config trades
   CPU/boot storms for storage isolation. Static fact; whether to cap
   `workers: 1` in config or keep the per-file invocation discipline is a
   coordinator call (**Q-N45-1**). Note: with per-test browser launch, even a
   single-process per-file run launches one browser per test (41 in 05).
2. **Service-worker inconsistency (medium).** `serviceWorkers: "block"` only
   in 08/10/11; `"allow"` in 09; unset (Playwright default) elsewhere —
   including 01 which mocks `/api/auth/me`. Per project memory, the app SW
   is cache-first on same-origin GET `/api/**`; contexts are per-test so
   cache cannot leak *across* tests, but within a multi-goto test an SW can
   replay a mocked/cached API response. The three blocked files suggest the
   hazard was known locally, not applied globally. Proposal in §6 P12.
3. **`page.route` LIFO reliance (medium).** 08 `beforeEach` aborts `**/api/**`
   (`:5-7`), then `mockApi` registers specifics — works only because later
   registration wins. Most mid-test re-routes correctly `unroute` first
   (`:183,226,271,342,379,402,441`); two rely on silent override instead
   (`:236` duplicate abort — harmless; `:296` abort of `latest` without
   unroute — works by LIFO, fragile if order ever flips). 01 registers only
   `auth/me`; other `/api` calls during route smoke hit the vite dev server.
4. **Unscoped `getByRole("status").last()` (medium).** 18 uses in 08 depend
   on DOM order among *all* live regions (topbar included — coordinator
   gotcha). Any new status region/toast mounted after the account status
   silently retargets these. Correct patterns already in repo: scope to
   `#main-content` (14:7) or use testid (06/07 install status).
5. **Manual contexts bypass the fixture's context options (low-medium,
   UNVERIFIED).** 04:77, 05:57, 17:139 call `isolatedBrowser.newContext(...)`
   directly with only viewport/reducedMotion — no `baseURL`,
   `serviceWorkers`, or other forwarded options, and `context.close()` is not
   in a `finally` (leak-on-throw until browser teardown in 04:84/05:77/17:146).
   Whether config `use.baseURL` propagates to manual contexts in this
   Playwright version could not be confirmed statically and no browser run
   was permitted — flagged as **Q-N45-2** for the coordinator's next rendered
   run, not asserted as a defect (these specs are reported passing per-file).
6. **`test.use` inside a loop (low, UNVERIFIED).** 02:29-30 calls `test.use`
   per viewport inside the `MOBILE` loop. `--list` shows both viewport names
   but cannot show effective options; static reading cannot confirm the
   first 3 tests really run at 360×740 rather than the last-registered
   options. Same verification vehicle as Q-N45-2 (one rendered run of 02).
7. **Shared mutable environment (low).** Single vite server (`reuseExisting`
   — a stale dev server on :5173 means tests silently run old code);
   shared FS outputs: 05 writes deterministic PNG paths under
   `test-results/visual-matrix/` (unique per test, retry overwrites),
   HTML reporter `e2e/report/`. App data files are an implicit shared
   fixture: hardcoded counts (14: `281`, 06: `5`/`9` formulas, 10: `6` rows/
   `1050`/`2,45`, 11: `17` rows) couple 6 files to data snapshots.
8. **Positive findings.** No `describe.serial`, no shared `storageState`, no
   cross-test localStorage (seeds are per-page `addInitScript`: 05, 06, 08);
   08's mock state (`MockState`) is per-test closure state — the cleanest
   fixture pattern in the suite. Minor: `helpers.setTheme` (`helpers.ts:24`)
   has zero callers (05 uses its own `installStableState`); 06's
   unsupported-browser test registers two `addInitScript`s on one page
   (`:168-190`) so both run on the second navigation — order-dependent,
   static risk only. 05's dock-picks seed uses today's date (`:28`) —
   midnight-boundary flake surface, negligible.

## 6. Proposed new/expanded specs (ranked; route, steps, assertions — no code)

Ranking: HIGH findings first; within a tier, invariant pins that need no
Q-decision before Q-gated exact-target pins. **Every proposal adds coverage;
none deletes or weakens an existing assertion.** ⚠ marks a direct conflict
with an existing pin that needs a coordinator decision first.

**P1 — Learn invalid/deep-link tab param (N19 HIGH-1; smallest HIGH gap).**
Route `/learn?tab=…`, expand `12-learn.spec.ts`.
Steps per param value (`garbage`, ``(empty), `timeline`, `glossary`): goto;
press Tab until tablist reached (bounded cycle); ArrowRight once.
Assertions: exactly one tab has `tabindex=0`; exactly one `aria-selected=true`;
selected panel visible with content (not header-only); keyboard path works
end-to-end (no pointer rescue). For `garbage` assert fallback == `quiz` —
⚠ **Q-N19-06** (existing empty-param default); the invariant form ("a valid
tab selected + tablist Tab-reachable") is decidable today, the exact target
is not. Valid params assert their own tab selected.

**P2 — Learn quiz focus-loss invariants (N19 HIGH-2/MED-6; Q-N19-01).**
Route `/learn` (quiz default), expand `12-learn.spec.ts`, keyboard-only.
Steps: Tab to "Ukázat odpověď", Enter; then activate first grade button;
then open reset confirm and cancel.
Assertions (invariant tier, decidable now): after each swap,
`document.activeElement !== body` and is inside the quiz card region;
focus never requires restarting Tab from document top. Exact landing
(heading `tabIndex=-1` vs first grade button vs next reveal button) and
grade-announcement content (next front + remaining count) are ⚠ Q-N19-01 +
Q-COPY C3 — the spec should be written against the invariant first and
tightened only when the coordinator decides.

**P3 — Table keyboard scroll (N25 F1; Q-TBL-SCROLL).**
Routes `/systems`, `/gw`, `/lab` (Analýza dat tab), `/systems` MassRadius
details. New spec or expand 06/10/11.
Steps: Tab to the table's scroll region (identified by caption-derived
accessible name); ArrowRight ×3 (and Tab if that's the chosen mechanism).
Assertions: region is in tab order exactly once; `scrollLeft` increases;
last column's header cell becomes visible in viewport; page itself does not
horizontally scroll. Assert the *outcome*, not the mechanism (tabindex-region
vs arrow-handler is Q-TBL-SCROLL/N29's call). Include T4 (Observatory epoch
samples, bare table) to force the scope decision into the open.

**P4 — MenuSheet initial focus + navigation race (N27 §3; Q-N27-3/4).**
Route `/`, mobile viewport 390×844, expand `04-a11y.spec.ts` (keyboard path —
the existing tests tap/click).
Steps: Tab to dock opener, Enter; enumerate Tab cycle; activate a nav link
inside the sheet; reopen, Esc close.
Assertions: on open, focus is *inside* the dialog without any manual
`.focus()` (kills the 04:24 masking pattern for this new test only — existing
test untouched); Tab/Shift+Tab cycle stays inside; after link activation
focus is on `#main-content`, **not** the dock opener; after Esc focus returns
to opener. Exact initial target (close button vs first link vs panel) is
⚠ Q-N27-3; navigation landing confirm is ⚠ Q-N27-4 (Shell precedent says main).

**P5 — NeuModal particle dialog (N27 §1).** Route `/learn?tab=zoo` (or tab
click), new test in `12-learn.spec.ts` or `17-a11y-names.spec.ts`.
Steps: focus a particle cell button, Enter; Tab through; Esc; reopen with
mouse click and close via backdrop.
Assertions: focus inside dialog on open; Tab wraps (close button is both
ends); Esc closes; focus returns to the originating cell button in both
keyboard and mouse paths; body scroll restored after close. Current content
is static text, so no work-loss guard assertion (Q-N27-2 untouched).

**P6 — Chart accessible names + data alternatives (N26 S1#1/#2/#4).**
Routes `/viz` (Studio preset tabs, Spektrum, HR diagram, Kosmologie tabs),
`/lab` (Černé těleso, Analýza dat), `/` (Overview). New `18-charts-a11y.spec.ts`
parametrised per surface: (route, tab steps, expected chart name fragment,
expected axis-unit strings, expected table caption fragment).
Steps per surface: navigate by keyboard tabs; Tab to chart; ArrowRight steps.
Assertions: chart surface has a non-empty accessible name (title/desc wiring,
not unnamed `role=application`); axis labels/units present as exposed text;
a "Data (tabulka)" `<details>` opens by keyboard to a real `<table>` with
`<caption>` stating sampling honestly; tooltip/status text changes on arrow
stepping while focus stays on the chart. String fragments are ⚠ Q-COPY
(N26 P2 drafts) — names/units/table-existence assertions are decidable now,
exact Czech wording after the copy pass. Sub-split P6a (HR diagram only:
legend text per class + filter buttons expose pressed state on toggle —
N26 S1#3/#5, mechanical, unblocked) can land first.

**P7 — Learn live-region persistence (N19 MED-1/2/5; mechanism tier).**
Route `/learn`, expand `12-learn.spec.ts`.
Steps/assertions: (a) glossary tab — assert a `role=status` count region is
**attached before typing** (persistence invariant), type nonsense query →
region text updates and an empty-state element with a clear-search action
appears (wording ⚠ Q-COPY C1; existence decidable now); (b) timeline tab —
change track → a status region announces the filtered count (C2 ⚠ wording);
(c) quiz — force save/reset failure paths if reachable via seeded storage
failure → error region was attached *empty before* the failure, text set after
(MED-5 mechanism; strings already exist verbatim in code). No SR needed:
Playwright asserts DOM persistence + text mutation, which is the deterministic
half of the fix.

**P8 — GW sort semantics (N25 F4, N29 §6/§5 MED-4).** Route `/gw`, expand
`11-gw.spec.ts`.
Steps: keyboard-focus the m1 sort button, Space; again for direction flip.
Assertions: `<th>` carries `aria-sort=ascending` then `descending` **only on
the active column** (others absent — target state per N29 P-1; today they
carry `"none"`, so this pin fails until the one-line fix, by design);
row `<tr>` carries no `aria-selected`; button accessible name includes the
unit; detail panel heading is inside an `aria-live` region. Caption-truth
(q column promise) and uncertainty rendering are ⚠ Q-GW-UNC/Q-COPY — spec
rows for those stay out until decided.

**P9 — Equation tab-stop census (N19 MED-3; Q-N19-02/Q-N29-8).** ⚠ conflicts
with 07's unconditional `tabindex=0` assert *only if* option (b) wins.
Route `/learn?tab=timeline` track "Vše" at 320px + `/research` populated
note (07's surface). Steps: count `role=region` display equations, count how
many actually overflow (`scrollWidth > clientWidth`). Assertions per option:
(a) conditional: tab stops == overflowing regions, each arrow-scrollable
(07's helper reused); (b) always-img: zero region tab stops, names exposed
via `role=img`. Decision required before writing (Q-N19-02); census test
itself (counts printed/asserted as a pair) is writable now.

**P10 — Slider value text + switch/task names (N29 §4 MED-1, §5 MED-1/2).**
Routes `/viz` (Spektrum, LightCurveAnalyzer, Studio params), `/settings`,
`/studies`. Steps: focus slider, ArrowRight; toggle switches/buttons.
Assertions: `aria-valuetext` contains the UI-formatted unit string (K, %)
and the accessible *name* is unchanged across steps; HighContrast switch
name == setting name in both states (checked flips, name doesn't);
TodayPanel done-button name flips verb between states. All mechanical
(N29 P-1/P-2), no Q blocking except Q-N29-4 if done-state becomes checkbox —
name-flip assertion written against the *decided* pattern only.

**P11 — Disclosure/labelling one-liners (N29 §2 MED-1, §1 MED-1; N25 F2).**
Routes `/tasks`, `/viz` (Studio tab), `/lab` (spectral). Assertions: Tasks
help button `aria-expanded`/`aria-controls` flip and panel id resolves
(today: no state exposure); each Studio tab's `aria-controls` resolves to a
panel labelled by that tab (⚠ Q-N29-6 if single-panel variant is accepted
instead — then assert the documented variant); spectral table has `<caption>`,
`th scope=col/row`, and entering invalid redshift does **not** present as
"z=0" (header qualifier absent/flagged + status announces result count —
wording ⚠ Q-COPY).

**P12 — Palette Home/End + fixture hygiene (N20 HIGH; F22).**
Route `/`, expand `16-command-palette-a11y.spec.ts`: fill query with ≥3
results, ArrowDown ×2, Home → first option descendant; End → last;
`aria-activedescendant`+`aria-selected` follow; active option scrolled into
view. (Fails today — intended red pin for the N20 fix, added only when the
fix lands or by coordinator decision.) Fixture tier (no route): make
`serviceWorkers:"block"` the `fixtures.ts` context default (09 already
overrides to allow), scope 08's status locators to the settings panel or a
testid (pattern exists in 14/06), add `finally`-close for manual contexts in
04/05/17. ⚠ Q-N45-3 (default-SW change touches every spec's environment).

**P13 — Stacking / toast / busy-disable focus (N27 §6/§7/§8; Q-N27-5/6/7/8).**
Routes `/learn` (zoo modal), `/settings`, `/research` (catalog add).
Invariant tier now: after catalog add (extend 14) and after settings
busy-toggle completes, focus is not `<body>`; a focused toast's close button
dismissing does not drop focus to body. Exact landings and Ctrl+K-over-modal
behaviour (ignore vs stack vs close-underlying) are ⚠ Q-N27-6/7/5 — write
only the invariant asserts until decided.

**P14 — Pressed-group pattern matrix (N19 LOW-2; Q-N19-03/Q-N29-2).**
⚠ fully Q-blocked; listed so the matrix exists when decided. Surfaces:
Learn topics/tracks/language, HR filters, catalog topics, library filters,
tasks priority/view, studies/research groups (N29 §5.2 list). Per group,
route steps Tab-in + arrows; assertions in two variants — radiogroup:
one Tab stop, arrows move+select, `aria-checked`; toggle-retained: every
option is a stop, `aria-pressed` correct per option (12-learn's presence
test is the weak ancestor of this). Do not write variant assertions before
the decision.

**P15 — Phantom shortcuts (N29 MED-5; Q-N29-9).** Route `/tasks`.
Either celebrate: pressing `?` opens help / `g o` navigates (if implemented),
or assert help rows for unimplemented keys are absent (if removed). ⚠
copy/behaviour decision first; the test is a truth-table over whichever
outcome is chosen. Low rank: documentation defect, no lost functionality.

## 7. Open questions flagged (never decided here)

- **Q-N19-01** Learn focus landing after reveal/grade/reset (+ announcement
  breadth) — gates P2 exact asserts, P7(c) wording.
- **Q-N19-02 / Q-N29-8** MathFormula display tab-stop policy (conditional vs
  always-img vs always-region) — gates P9; ⚠ vs 07's current pin.
- **Q-N19-03 / Q-N29-2** pressed-group cluster pattern — gates P14.
- **Q-N19-06** invalid `?tab=` fallback target (assumed `quiz`, the existing
  empty-param default) — gates one P1 assert.
- **Q-N27-3/4/5/6/7/8** MenuSheet initial target + nav landing, universal
  restore fallback, stacking rule, shared disable/unmount policy, Sonner
  defaults — gate P4/P13 exact asserts.
- **Q-N29-1** Topbar menu-vs-disclosure — existing 17 pin asserts disclosure;
  a "menu" ruling requires rewriting that test by decision (never by
  weakening to green). **Q-N29-4** task-done semantics; **Q-N29-6** Studio
  single-panel; **Q-N29-9** phantom shortcuts.
- **Q-TBL-SCROLL** table scroll mechanism (owner N29) — P3 asserts outcome.
  **Q-GW-UNC**, **Q-TBL-STICKY**, **Q-TBL-CARDS**, **Q-COPY** (chart/table/
  status strings) — gate P6 wording, P8 caption rows, P11 spectral wording.
- **Q-N45-1** cap Playwright `workers` in config vs keep per-file invocation
  discipline (CPU/Mach-141 tradeoff). **Q-N45-2** verify manual-context
  `baseURL`/options propagation + 02 loop `test.use` segmentation on the
  next rendered run (static reading inconclusive). **Q-N45-3** make
  `serviceWorkers:"block"` the fixture default.

## 8. Verification performed / not performed

Performed: `nice -n19 npx playwright test --list` → `Total: 166 tests in 17
files` (counts reconciled §1); full reads of all 17 specs, `fixtures.ts`,
`helpers.ts`, `playwright.config.ts`, N19/N25/N26/N27/N29 reports, roadmap
N45 line; greps over `webapp/e2e` (imports, route/unroute, status locators,
focus asserts, `test.use`, init scripts) and targeted current-code greps
(`LearnPage` tab whitelist + status regions, table wrappers, `HrDiagram`
pressed/legend, `MathFormula` props, GW `aria-sort`/`aria-selected`,
`aria-valuetext` sites, MenuSheet autofocus surface).
Not performed (node rules): any browser run, any test execution, build/lint,
server. Every coverage claim above is a static reading of assertion code —
"no test pins X" means no assertion text exists in the specs read, verified
by grep; "would fail today" pins (P8 `aria-sort` narrowing, P12 Home/End)
are inferred from current source lines cited, not observed failures.

## 9. Verdict

The suite's a11y centre of gravity is real but narrow: palette focus (16),
route focus (15), tab wiring (12/17), install live status (06/07), and one
table alternative (10) are genuinely pinned. Everything the five source
nodes found *outside* those surfaces is unpinned: two HIGHs with code already
mitigated/fixable (invalid tab param, table keyboard scroll), the focus-loss
class N27 documents in six surfaces (only palette is tested; the sheet test
actively masks the MenuSheet defect by seeding focus), all eight Recharts
chart alternatives, and every Learn live region. The fixture layer (F22) is
isolation-strong per test but parallelism-unbounded per config, SW-inconsistent,
and carries one positional `getByRole("status").last()` habit (18 uses in 08)
that the suite itself already shows how to avoid (14 scoped, 06 testid).
Proposals P1–P15 (route/steps/assertions, no code) close the gaps in
finding-severity order, asserting Q-free invariants immediately and
Q-gated exact behaviour only behind the flagged decisions — with two
⚠ conflicts (P9 vs 07's equation pin, Topbar classification in 17) that
must be resolved by coordinator decision, never by weakening a test to green.
