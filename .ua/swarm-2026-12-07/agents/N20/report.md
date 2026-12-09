# N20 audit — CommandPalette dialog/combobox robustness (residual, post-F09/F19)

Worktree `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `cd4e945` at audit end.
Scope: `papers/astrophysics-roadmap.tex:130-131` (N20: "Robust dialog combobox … all commands named; combobox
pattern; focus returns; no shortcut conflicts; offline commands work"; stop if shortcut contract conflicts),
`papers/astrophysics-design-system.tex:106-107` ("dialog + combobox + listbox; active option exposed;
arrow/Home/End/Enter/Escape and typeahead tested; shortcuts do not conflict; mobile sheets preserve safe
area and keyboard viewport"), FINDINGS AX6/AX14/AX15/DS2/BU3/TC6, W5-P07, W7-F09/F19 (`GRAPH-W7.md:107-110,149`).

Method: **static read-only only**. No build/server/browser/e2e run (strict node rules). The pre-existing
`webapp/dist/` (timestamps 2026-12-09 01:10, not produced by this node) was read as chunk evidence.
Write scope: this report + `patch.diff` sketch only. No decision taken on any `Q-*` below — all flagged
for the integrator/user.

Important framing: the first AX14/AX15/AX6 wave is **already applied** (commit `ed941ba` "palette
dialog/combobox…", e2e spec 16 has 9 tests). This audit therefore reports the *residual* gap surface
against the roadmap/design-system contract, not the old FINDINGS lines verbatim.

## Verdict

| Axis | Result |
|---|---|
| Dialog semantics | **PASS (basic)** — `role=dialog aria-modal=true aria-label="Hledat"` (`CommandPalette.tsx:244-246`); z token `--z-palette:60` matches contract (`tokens.css:148`) |
| Combobox/listbox wiring | **PASS (basic)** — combobox input, `aria-controls`, `aria-activedescendant`, `role=listbox/group/option`, `aria-selected` (258-304) |
| ArrowUp/ArrowDown/Enter/Escape | **PASS with edges** — Down clamps (no wrap), Up clamps; handler lives only on the input (204-216); Escape is global-while-open (170-178) |
| Home/End | **FAIL** — no handler anywhere (0 matches `Home\|End` in component and spec); design-system:107 explicitly requires them |
| Active option visibility | **FAIL** — no `scrollIntoView` (0 matches in file); list is `max-h-72 overflow-y-auto` (286) with 26 items, keyboard-active option scrolls out of view |
| Typeahead/filter | **PARTIAL** — substring filter on label only (137-141); **no diacritics folding** — `zebri` does not match `Žebříček` (test must type `žebří`, spec 16:95) |
| Focus trap | **PASS (trivially)** — window Tab handler (179-189); only the input is tabbable (options `tabIndex={-1}`), so trap = wrap to input. No inert background, no scroll lock |
| Focus return | **PASS (tested)** — captured at open (150-155), restored in effect cleanup (193); e2e covers Escape, scrim-click, Ctrl+K paths (spec 16:32-42,101-112) |
| Scroll lock / scroll restoration | **FAIL** — no `body.style.overflow` handling (contrast `NeuModal.tsx:56-58` in same codebase); background scrolls under the scrim |
| Result status (live region) | **FAIL** — 0 matches `aria-live\|role="status"` in file; roadmap output expects "status". Empty state is a plain div *inside* `role=listbox` (331-335) |
| `aria-expanded` honesty | **PARTIAL** — bound to `filtered.length > 0` (260), not to openness; with 0 results the listbox is still rendered but claims collapsed. Locked in by spec 16:85 |
| Shortcut conflicts | **PARTIAL** — Ctrl/Cmd+K in Shell (114-123) has no editable-target guard, no `e.repeat`, no `isComposing`; re-press while open **resets the query** instead of toggling; `useKeyboardShortcut` (AX39-fixed pattern, `hooks/useKeyboardShortcut.ts:30`) already shows the house guard that Shell lacks |
| Command inventory | **FAIL** — 26 labels but duplicates: `Laboratoř` ×2 (:64,:70), `Úkoly` ×2 (:67,:76), `Zdroje` ×2 (:68,:77), plus alias `Viz lab` → `/viz` (:71). Missing routes vs `App.tsx:48-65`: `/systems`, `/gw`, `/prehled` |
| Action honesty | **FAIL (1)** — `Začít fokus (25 min)` dispatches `planner-focus-start` (:85) but the only listener is `FocusTimer` (`components/planner/FocusTimer.tsx:29-31`), mounted only on `/studies` (`StudiesPage.tsx:104`) and `/prehled` via `TodayPanel` (`OverviewPage.tsx:143`). From the other 14 routes the command silently no-ops. `Exportovat/Importovat/Resetovat` all merely `navigate("/settings")` (:88-104) |
| Offline commands | **PARTIAL** — route/theme commands are client-side (work offline); the 4 `Zdroje` items `window.open` external URLs (:105-132) inherently need network, with no failure feedback |
| Mobile / iPad | **PARTIAL** — top-anchored panel `pt-[14vh]`, width subtracts `--sal/--sar` (:239,:252) but no `--sat/--sab`, `vh` not `dvh`; input `text-[15px]` (:272) < 16px → iOS Safari zoom-on-focus; option height ≈40px (`py-2.5` + `text-sm`, :310) < the 44px used by Topbar/MenuSheet; ESC `kbd` always rendered (:274-276). Not a sheet; keyboard-viewport behaviour unhandled |
| Reduced motion | **PASS (global)** — `MotionConfig reducedMotion="user"` (`main.tsx:33`); palette transforms (247-249) are covered by it, no local handling |
| Lazy chunk (build warning) | **FAIL — ineffective dynamic import, code-proven** — see §Chunk evidence. `CommandPalette-*.js` is a 66 B stub re-exporting from the always-loaded `LayoutPage` chunk |
| e2e coverage | **PARTIAL** — spec 16 (9 tests) covers the applied AX wave; Home/End, ArrowUp, wrap/clamp ends, scroll-into-view, diacritics-less query, status, mobile viewport, offline, action items, Ctrl+K edges: all untested. **No unit test** for the component anywhere |

## Keyboard matrix (actual, from code)

| Key | Contract (design-system:107 / APG combobox) | Actual | Evidence |
|---|---|---|---|
| ArrowDown | move active, option stays visible | moves, clamps at last, **no scroll-into-view**, no wrap | :205-207; no `scrollIntoView` in file |
| ArrowUp | move active | moves, clamps at 0; untested (spec tests Down only, 16:75) | :208-210 |
| Home | first option | **text caret to start** (no handler) | absent — grep `Home` = 0 |
| End | last option | **text caret to end** (no handler) | absent — grep `End` = 0 |
| Enter | run active | runs `filtered[activeIndex]`; no-op when empty (tested 16:81-91) | :211-215 |
| Escape | close, return focus | global window handler while open, `stopPropagation`, works blurred (tested 16:25-30) | :172-178 |
| Tab / Shift+Tab | trapped in dialog | wraps to the sole tabbable (input) | :179-189, options `tabIndex={-1}` :305 |
| Typing (typeahead) | filter list | substring on label, resets active to 0; no diacritics fold, no ranking | :137-141, :266-269 |
| Mouse hover | sync active | `onMouseEnter → setActiveIndex` ✓ | :307 |
| Ctrl/Cmd+K | open palette | opens; while open resets query+index; no toggle-off | `Shell.tsx:114-123`, `CommandPalette.tsx:150-159` |

Handler placement edge: Arrow/Enter handling is bound to the **input's** `onKeyDown` only (:270).
DOM focus normally stays in the input (activedescendant), so this works; but if focus ever lands on an
option button (mouse press focuses buttons in Chromium/Firefox; Safari does not) or on the panel
(`tabIndex={-1}`, :243), Arrow keys are dead until Tab pulls focus back to the input. Moving the handler
to the panel (events bubble) removes the edge. Severity LOW.

## Focus trap / return / scroll — detail

- Trap is a window keydown Tab handler (170-195) over `getFocusable(panel)` filtered to `tabIndex >= 0`
  (:181) — in practice only the input. It handles the `!inList` case by forcing first/last (:187-188),
  so focus cannot Tab out. It does **not** set `inert`/`aria-hidden` on background content: with
  `aria-modal=true` most SRs contain browsing, but DOM browse/virtual-cursor can still reach the page
  behind. (Same gap exists in `NeuModal` — cross-node, see Q-N20-8.)
- Return: `restoreRef` captured from `document.activeElement` at open-event time (:152-154), restored in
  the `[open]` effect cleanup (:193) with `isConnected` guard. Enter-navigation races Shell's route-focus
  (`Shell.tsx:136-140` focuses `#main-content`); spec 16:93-99 asserts main wins — static order risk
  noted, runtime pass unverifiable in this node. Cleanup also fires on unmount.
- Exit-animation window: cleanup removes the Trap handler as soon as `open=false`, while the exit
  animation (~200ms, `transitionOpen`) still shows the panel with a naturally-tabbable input. Short
  LOW edge.
- Initial focus via `requestAnimationFrame` (:164-168) — not animation-*end*-dependent, acceptable per
  design-system:107. Input has `outline-none` with no replacement focus ring on the input itself (:272);
  focus visibility relies on container styling + active-option class. Contrast/visibility verdict belongs
  to N29/N30 — flagged, not re-measured here.
- **Scroll lock absent**: no overflow save/restore (NeuModal pattern at `NeuModal.tsx:56-58` is the
  in-repo precedent). Wheel/touch over the scrim scrolls the page behind; scroll position itself is
  preserved trivially since nothing moves it.

## `aria-expanded` / listbox-children defect (concrete)

With a query matching nothing: listbox still renders (278-336) containing one plain `<div>Nic
nenalezeno</div>` (:331-335) — a non-option/non-group child of `role=listbox` — while the combobox
reports `aria-expanded="false"` (:260). Spec 16:85 locks the `false` in. Either the popup is shown
(expanded=true, empty message outside the listbox) or it is not rendered; current state contradicts both.
Patch sketch: render listbox only when `filtered.length > 0`, empty message as sibling, `aria-expanded`
bound to openness, add sr-only `role=status` with result count/empty text (wording = Q-N20-5). The e2e
assertion at 16:85 must change with it.

## Shortcut-conflict inventory (all global handlers in `webapp/src`)

| Handler | Combo | Editable guard | Notes |
|---|---|---|---|
| `Shell.tsx:114-123` | Ctrl/Cmd+K → open palette | **none** | no `isComposing`, no `e.repeat`; steals the combo from every text field incl. the palette input itself (re-open resets query, :156-158); hijacks browser Ctrl+K (Chrome address bar) by design — common palette convention, but unstated anywhere |
| `useKeyboardShortcut.ts:24-33` (Tasks `n`, Studies `alt+←/→`) | various | **yes** (:30, AX39-fixed) | house pattern Shell does not follow |
| `LearnPage.tsx:108-117` | `1-4` grade when revealed | yes (:111) | no overlap with palette |
| `Topbar.tsx:44-46` | Escape closes overflow menu | n/a | coexists with palette Escape (:175 `stopPropagation` does not stop other window listeners); both-open is barely reachable |
| Palette itself (:172-189) | Escape, Tab | n/a | — |

No direct combo collision with Ctrl/Cmd+K exists in-app (roadmap stop-condition "shortcut contract
conflicts" is **not** triggered). The residual issues are the missing guards/repeat/toggle semantics.

## Chunk evidence — ineffective dynamic import (the build warning)

Import chain (static, all verified by grep):

1. `webapp/src/pages/LayoutPage.tsx:1` — `import { Shell } from "@/components/layout"` (barrel).
2. `webapp/src/components/layout/index.ts:3` — `export { default as CommandPalette } from "./CommandPalette"`
   (**static** re-export; the barrel also exports Shell/Topbar/DockBar :1-5).
3. `webapp/src/components/layout/Shell.tsx:18` — `const CommandPalette = lazy(() => import("./CommandPalette"))`
   (dynamic), gated by `paletteMounted` (:88,108-112) and `PaletteMountReplay` (:20-25).
4. No other consumer of the barrel's `CommandPalette` exists (grep over `webapp/src`: only index.ts:3
   and Shell's lazy). `LayoutPage` is the layout-route element wrapping **all** routes (`App.tsx:48`).
5. `vite.config.ts:9-16` `manualChunks` touches only `node_modules` — not a cause.

Dist evidence (pre-existing build, read-only):

- `webapp/dist/assets/CommandPalette-DtCAum-E.js` = **66 bytes**, entire content:
  `import{i as e}from"./LayoutPage-D2oJ3c-y.js";export{e as default};`
- All palette code strings (`cmdk-opt` ×2, `Hledat akce, stránky a zdroje`, `planner-focus-start`,
  `Nic nenalezeno`) are inside **`LayoutPage-D2oJ3c-y.js` (19,969 B)** — the chunk loaded on every route.
- `dist/sw.js` even precaches the 66 B stub filename.

Conclusion: Rollup kept one copy in the static chunk and emitted a stub for the dynamic import — exactly
the warned behaviour. The F19 "lazy palette" commit (`5639ba2`, BU3) therefore saves **0 bytes** from the
initial load (FINDINGS' BU3 estimate −5.0 kB raw / −1.7 kB gz is now stale/unrealised), while still
paying a chunk fetch on first open. Contrast `MenuSheet`: not exported from the barrel, lazy in
`Shell.tsx:17`, so its split is real. Smallest fix: delete `layout/index.ts:3` (no barrel consumer per
grep above). Whether the barrel export is a deliberate public API is **Q-N20-4** — not decided here.
Secondary race (pre-existing, independent of the fix): first Ctrl+K dispatches `open-command-palette`
before the lazy module mounts; `PaletteMountReplay` (:20-24) re-dispatches after mount to rescue it.
With a real split chunk this still works but shows nothing until load; an Escape pressed during load
cannot cancel the pending open. LOW.

## e2e coverage inventory (palette-relevant)

| Spec | Palette coverage |
|---|---|
| `e2e/16-command-palette-a11y.spec.ts` (9 tests) | input aria-label (13-16); dialog role+aria-modal (18-23); Escape while blurred (25-30); focus return via Escape **and** scrim click (32-42); Tab/Shift+Tab stay inside (44-52); combobox/listbox/option/activedescendant + ArrowDown + focus-stays-in-input (54-79); empty → expanded=false, Enter no-op (81-91); Enter navigates + focus to `#main-content` (93-99); Ctrl+K open + return (101-112) |
| `e2e/17-a11y-names.spec.ts:110-122` | AX42 only: trigger button `aria-describedby` = "Hledat (Ctrl+K)" tooltip text |
| `e2e/13-keyboard.spec.ts` | not palette (AX39 `n` key on /tasks) — but proves the guarded-shortcut pattern |
| `webapp/scripts/overlap-check.mjs:13,29` | manual script opens palette, asserts text present; not a spec, not in CI path |
| `09-offline-pwa.spec.ts`, `05-screenshots.spec.ts` | **no palette mention** (grep = 0) — offline-commands and screenshot axes uncovered |
| Unit tests | **none** for CommandPalette (no `*.test.*` reference; vitest runner itself absent per FINDINGS TC2) |

Gaps to add (integrator selects): Home/End/ArrowUp; clamp-vs-wrap at both ends; active option
scroll-into-view after ≥8×ArrowDown; diacritics-less query (`zebri`, `lab`); status/count announcement;
0-result rendering outside listbox; Ctrl+K while typing in an unrelated input and while palette open
(reset vs toggle = Q-N20-3); option click runs action; theme-toggle and focus-start actions (focus-start
from a route without FocusTimer = current silent no-op regression test); mobile viewport (390×844 and/or
iPad) palette geometry + 16px input; background scroll-lock assertion; chunk regression (build warning /
stub check belongs to build verification, not Playwright).

## Patch sketch by severity (in `patch.diff`, NOT applied)

Order = integrator apply order. Hunks are minimal and do not decide any Q below except where marked.
(The sketch was verified with `git apply --check` against HEAD — applies cleanly, was **not** applied.)

**S1 — chunk (one line).** Remove `layout/index.ts:3`. (Q-N20-4: confirm no external barrel consumer;
grep says none in `webapp/src`.) Verifier for integrator: rebuild, warning gone, `CommandPalette-*.js`
contains `cmdk-opt`, `LayoutPage-*.js` no longer does, byte delta recorded (measure, don't estimate).

**S2 — keyboard contract (HIGH).** Home/End set first/last active with `preventDefault`; Arrow wrap
*sketched as clamp retained pending Q-N20-1* — actually sketch wraps (`(i+1) % len`), flagged: integrator
must confirm wrap-vs-clamp (Q-N20-1) before applying that line. Add `scrollIntoView({block:"nearest"})`
effect on `activeIndex`. Move the key handler to the panel so arrows work regardless of which element
holds DOM focus.

**S3 — dialog hygiene (MED).** Scroll lock (NeuModal prevOverflow pattern, restored in the same cleanup
that restores focus). `aria-expanded={open}`; listbox rendered only with results; empty message as
sibling; sr-only `role=status` result count (wording Q-N20-5). Update spec 16:85 expectation accordingly.

**S4 — filter (MED).** Diacritics fold (`normalize("NFD")` + strip combining marks) in the filter only;
labels unchanged.

**S5 — inventory (MED, partial).** Remove the three exact-duplicate entries (`Laboratoř` :70, `Úkoly`
:76, `Zdroje` :77). Missing routes `/systems,/gw,/prehled` and the `Viz lab` alias are **not** in the
patch — Q-N20-2. Focus-start routing fix is **not** in the patch — Q-N20-6 (needs product choice:
navigate-then-dispatch vs lift timer vs disable off-route).

**S6 — trigger (LOW).** `aria-haspopup="dialog"` on Topbar search button. Mobile geometry (dvh, `--sat`,
16px input, 44px options) deliberately **not** sketched — overlaps N33 responsive scope (Q-N20-7).

Explicitly untouched: focus trap/return mechanics (working, tested), dialog/combobox roles (working),
Escape semantics, motion tokens.

## Open questions (flagged, never decided here)

- **Q-N20-1** Home/End: select first/last option (design-system:107 reading) overrides text-caret
  behaviour in the combobox input — intended? And Arrow wrap-around vs clamp at ends?
- **Q-N20-2** Are `/systems`, `/gw`, `/prehled` intentionally absent from palette (and from Shell nav,
  `Shell.tsx:29-43`, which lacks the same three)? If not, add with which icons/labels? Is `Viz lab`
  an intentional synonym alias or a duplicate to drop?
- **Q-N20-3** Ctrl/Cmd+K while palette is open: reset query (current), toggle-close, or no-op? And
  should it fire while any editable field is focused (house AX39 guard says no; palette convention
  often says yes)?
- **Q-N20-4** Is the barrel export `layout/index.ts:3` a used public API anywhere outside
  `webapp/src` (docs/tests import it)? If yes, alternative fix = direct-import Shell in `LayoutPage.tsx:1`
  instead of deleting the export.
- **Q-N20-5** Status wording/pluralisation for the live region (`1 výsledek / 2 výsledky / 5 výsledků`
  vs invariant phrasing) — Czech copy decision (cf. F21/CP policy items).
- **Q-N20-6** `Začít fokus` from routes without `FocusTimer`: navigate to `/prehled` (or `/studies`)
  then start, lift timer state globally, or hide/disable the command off-route? Also: should
  Export/Import/Reset labels say they open Settings?
- **Q-N20-7** Mobile form factor: keep top dialog (fix dvh/safe-area/16px/44px) or become a bottom
  sheet on small/coarse viewports? Overlaps N33 — palette-specific decision needed.
- **Q-N20-8** `inert` background for modal dialogs: palette-only or shared with `NeuModal` (N27 focus
  contract)? Sketch assumes palette-only scroll lock; inert is out of this node's patch.

## Limitations

Static audit only: no runtime, screen-reader, or touch verification; combobox/trap/focus-return
"PASS" verdicts rest on code inspection plus the existing spec 16 assertions (not re-run — no
server/browser in this node). Dist chunk evidence comes from a pre-existing build by another session;
only the integrator's rebuild after S1 can prove the split and measure the delta. Contrast ratios,
focus-visible rendering, and iPad keyboard behaviour were not measured (N30/N33 territory).
