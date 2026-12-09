# N24 — Forms validation and errors (static audit)

- Node: N24 `papers/astrophysics-roadmap.tex:142-143` — "Consistent accessible validation";
  scope settings; auth; planner; science inputs; sync forms. Acceptance: required fields;
  numeric ranges; units; server errors; no silent data loss. Stop rule: stop if validation
  rules conflict with server contract (flagged below as Q-FORM-3/4, not decided here).
- Contract: `papers/astrophysics-design-system.tex:112-113` (Forms): explicit labels;
  required/invalid/hints/errors associated; numeric fields preserve unit, range, precision
  and unknown; invalid input does not silently become zero; submit exposes pending; server
  error does not clear user work; blur/change validation does not prevent correction; iPad
  keyboard/autocapitalization/autocorrection/input-mode appropriate. Plus `:104` (errors
  associated with fields; toasts never replace persistent recovery) and `:125` (iPad targets).
- Method: static read-only audit at HEAD `cd4e945`. No server, browser, install, or gates run.
  All line refs are `file:line` in this worktree. Severity = user-visible wrong data or lost
  work first, association/pending next, attrs last.

## Measured globals (this tree, `webapp/src/**/*.tsx`)

| pattern | count | evidence |
|---|---|---|
| `<form` / `onSubmit` | 0 / 0 | grep over all tsx |
| `inputMode` | 0 | — |
| `autoCapitalize` / `autoCorrect` / `spellCheck` | 0 / 0 / 0 | — |
| `aria-errormessage` / `aria-required` / `required` attr | 0 / 0 / 0 | only `aria-invalid` hit is `NeuInput.tsx:57` |
| `autoComplete=` | 1 | `CommandPalette.tsx:264` (`off`) — the sole hit |
| `loading={` on NeuButton | 0 | `NeuButton.tsx:13,54,78,93-104` implements loading+`aria-busy`+sr-only text; never used |
| `onBlur` in scoped forms | 0 | grep over auth/settings/planner/lab/surge/Ladder/NeuInput |

## What already works (verified positives — reuse these patterns)

- `NeuInput` core wiring is correct when fully used: `htmlFor`+`id` (`NeuInput.tsx:40,49`),
  `aria-invalid` (`:57`), `aria-describedby` hint+error (`:58`), `role="alert"` error (`:65`).
  The one complete usage is the auth password field (`AccountSection.tsx:82-92`).
- Work preservation on auth server error: catch only sets error (`AccountSection.tsx:53-58`);
  mode toggle keeps email+password (`:99-101`). Sync errors state local data unchanged
  (`:210,213,242,245`); failed disconnect keeps the session (`:176-180`).
- Settings import: failure before apply preserves data; a verified backup is written before
  `setState` (`store/useDashboard.ts:1155-1168`, esp. `:1161-1163`); dropped fields are
  reported to the user (`SettingsModal.tsx:172-173`).
- Lab calculators never silently zero inside the lib layer: `parseNum`→NaN (`Calculators.tsx:19`,
  `WorkbenchCalcs.tsx:34`), libs throw Czech range errors (e.g. `lib/astro/orbital.ts:7,55`,
  `cosmology.ts:5,10`, `units.ts:52,99`), caught into `resultText` (`Calculators.tsx:25-32`).
  Value semantics are right; association is missing (H3).
- Best existing unknown-preservation patterns: SNR (`SnrCalculator.tsx:6-7,15-16,34-35` +
  `lib/surge/snr.ts:26` NaN→"—" + verdict), Ephemeris (`EphemerisPanel.tsx:11-14` +
  `lib/surge/ephemeris.ts:21` range guard→"—"), NightPlanner (`NightPlannerPanel.tsx:33`).
- Blackbody slider: implicit label, bounded, `aria-valuetext`, visible bounds
  (`BlackbodyChart.tsx:22-37`). WeeklyReview date validity guard + live summary
  (`WeeklyReview.tsx:24-26,38`). `NumField` wraps the input in its label and shows the unit
  in the visible label text (`CalcCard.tsx:55-56`).

## Per-form evidence

### 1. Auth — `AccountSection.tsx:26-110` (`AuthSection`), `lib/sync/client.ts`, `server/routes.py`

| aspect | evidence | verdict |
|---|---|---|
| Form semantics | root is `<div>` (`AccountSection.tsx:62`); no `<form>`/`onSubmit`/`type=submit` anywhere | Enter submits only from password via `onEnter` (`:87`); email Enter (`:73-81`) does nothing. iPad return key + password-manager autofill have no form to attach to |
| Labels | visible labels via NeuInput `label` (`:74,83`) → `htmlFor` ok | association ok for both fields |
| Required/invalid | no `required`/`aria-required` (NeuInput has no such prop, `NeuInput.tsx:8-24`); submit button silently `disabled={busy \|\| !email \|\| !password}` (`:94`) | empty form = disabled button, no reason announced |
| Client rules vs server contract | server: email regex+≤255 (`routes.py:29-39`), register password 8–128 (`:44`), login 1–128 (`:51`). Client: no format/length/maxLength checks at all; only `!email`/`!password` truthiness (`:94`) — `" "` passes, sends raw (server trims/lowercases at `:36`) | mismatch surfaces only as server 422 (see next row) |
| Server-error mapping | **every** error is attached to the password field only (`error={error}` at `:88`); `client.ts:93-99` `messageOf` returns string `detail` else `"Chyba {status}"` | 422 array detail → generic "Chyba 422"; 409 "Email already registered" (`routes.py:96`) shown on password; 401 "Invalid credentials" (`:147`) plausibly on password; 403/429 English strings shown raw to Czech UI. `Retry-After` (`routes.py:72-77`) is dropped — `client.ts:56-64` discards headers, so 429 gives no wait time and the button re-enables instantly |
| Hint | register hint "Nejméně 8 znaků." (`:89`) | hint is suppressed exactly when an error exists (`NeuInput.tsx:64`), and its id stays in `aria-describedby` (`:58`) → dangling reference (H2) |
| Pending | `busy` disables inputs+button (`:80,91,94`) but NeuButton `loading` never passed | no spinner/`aria-busy`; disabled focused input may drop focus on error return (static risk, unmeasured) |
| Correction | error cleared only on submit/mode-toggle (`:43,101`) | while retyping the password, `aria-invalid`+alert text persist (M6) |
| iPad attrs | no `autoComplete` (email / `current-password` / `new-password`), no `autoCapitalize="off"`, no `autoCorrect="off"`, no `spellCheck` — NeuInputProps (`NeuInput.tsx:8-24`) cannot pass any of them | email/password are the two fields where this matters most |
| Good | fields preserved on error (`:53-58`); mode toggle preserves both fields (`:99-101`) | meets "server error does not clear user work" |

### 2. Settings + sync — `SettingsModal.tsx` (`SettingsBody`, mounted as page `SettingsPage.tsx:9`), `AccountSection.tsx:112-350`, `NeuToggle.tsx`

| aspect | evidence | verdict |
|---|---|---|
| Text/numeric inputs | none — toggles (`SettingsModal.tsx:202`, notifications `:127-132`), language buttons (`LanguageSelector.tsx:24-45`), hidden file input (`SettingsModal.tsx:248-258`) | label/required/invalid mostly N/A; association gaps below |
| Toggle hints | descriptions are plain divs (`SettingsModal.tsx:117-125`); `NeuToggle` supports `describedBy` (`NeuToggle.tsx:12,23`) but no callsite passes it (`:127-132`, `:202`) | hint not programmatically associated with the switch |
| Pending | notifications `disabled={...busy}` (`SettingsModal.tsx:130`), NeuToggle has no busy prop; sync buttons `disabled={busy}` only (`AccountSection.tsx:327,333,336,341`); "Připojit k serveru" has no pending/disable at all (`:306-308`) and `handleConnect` swallows errors (`.catch(()=>{})`, `SettingsModal.tsx:151-156`) → double-click fires duplicate `fetchSession`; network failure is indistinguishable from logged-out | pending invisible (M1); silent session-check failure |
| Status vs alert | all sync outcomes — including network/conflict/too-large/unauthorized errors (`AccountSection.tsx:202-215,241-247`) — render in one `role="status"` muted paragraph (`:283-288`); import errors likewise (`SettingsModal.tsx:247`); notification errors (`:134-138`) | errors are polite, muted, and unassociated with the triggering control; success/error share one style (M4) |
| Destructive confirms | `window.confirm` for pull-overwrite (`AccountSection.tsx:224`), overwrite (`:261`), reset-all (`SettingsModal.tsx:184`); cancel paths preserve data and say so (`AccountSection.tsx:226-228,264-266`) | work-safe, but native dialogs; reset has no undo/backup offer (import does back up first) |
| File import | `handleImportFile` (`SettingsModal.tsx:168-181`): no `reader.onerror`, no pending, no size check beyond `accept`; applied via `importState(String(...))` with no options (`:171`) → default **merge**, while the row copy says only "Nahraje data z předchozího exportu" (`:244`) | merge-vs-replace undisclosed (Q-FORM-7) |
| Modal contract (latent) | settings is currently a page, not a `NeuModal`. If mounted in one: Escape closes unconditionally (`NeuModal.tsx:40-45`), backdrop click closes (`:70`), no unsaved-work guard — typed auth password would be lost silently | latent only; Q-FORM-8 |
| Good | cancel/preserve wording (`AccountSection.tsx:210,213,176-180`); import backup-before-apply (above) | server/IO error does not clear work here |

### 3. Planner task forms — `TasksPage.tsx:174-245`, `MonthlyGoals.tsx:30-60`, `WeeklyReview.tsx:19-29`

| aspect | evidence | verdict |
|---|---|---|
| Task form semantics | no `<form>`; `handleAdd` (`TasksPage.tsx:115-129`) + Enter on title (`:180`); button always enabled (`:242-244`) | opposite pattern to auth (disabled-when-empty) — one of them must be the contract (Q-FORM-2) |
| Required title | `if (!title.trim()) return;` (`:116`) — silent no-op on click and Enter; NeuInput has only `ariaLabel` (`:175-181`), no visible label, no `error`/`required`/hint | violates "required associated"; user gets zero feedback (M3) |
| Other controls | week/project selects `aria-label`+`title` only (`:198-234`), date `aria-label` only (`:235-241`) | names exist; no visible labels, no hints; `title` duplicates the aria-label |
| Post-add state | title+due cleared, priority/week/project retained (`:127-128`) | retained week/project is unexplained (minor; Q in patch sketch) |
| Goal target (numeric) | `<input type="number" min={1}>` (`MonthlyGoals.tsx:32`) consumed as `Math.max(1, Number(gTarget) \|\| 1)` at both submit sites (`:31,33`) | **empty/0/negative/NaN silently becomes target=1; fractional values pass through; field state keeps showing `""`** (C2). No max/step/inputMode |
| Goal/habit titles | silent `if (!title.trim()) return` (`MonthlyGoals.tsx:31,33,58-59`), aria-label only | same M3 pattern |
| Task import | `alert("Neplatný formát…")` / `alert("Import se nezdařil…")` (`TasksPage.tsx:139,144`); items failing the shape filter are dropped silently (`:140-143`), duplicates dropped in store (`useDashboard.ts:958-966`) | no dropped count, native alert instead of status region (M5) — contrast settings import |
| WeeklyReview date | invalid/empty changes ignored, controlled value snaps back (`WeeklyReview.tsx:24-26`); wrapping `<label>` (`:19`) | prevents garbage but silently fights typing; no message (L1) |
| Good | WeeklyReview live summary (`:38`); task checkbox/selects have per-task aria-labels (`TasksPage.tsx:330,380`) | — |

### 4. Lab numeric inputs — `CalcCard.tsx` (`NumField:50-68`, used 51×), `Calculators.tsx`, `WorkbenchCalcs.tsx`, `UnitConverter.tsx`, `BlackbodyChart.tsx`, `ConstantsPanel.tsx`

| aspect | evidence | verdict |
|---|---|---|
| Label association | wrapping `<label>` + visible unit text (`CalcCard.tsx:55-56`); input has no `id`/`htmlFor` (implicit ok) | names include unit — good |
| Invalid association | `NumField` has no `error`/`hint`/`aria-invalid`/`aria-describedby` (props `:50-53`); calc errors land in the shared result line `aria-live="polite"` with success styling (`CalcCard.tsx:39-41`) | error is announced but never associated with the offending field; error vs success indistinguishable except by text (H3) |
| Save-note while invalid | save button always enabled (`CalcCard.tsx:42-45`); `save()` persists `formula + resultText + noteText` unconditionally (`:20-31`) — when resultText is an error message, the error is stored as a lab note and "Uloženo do poznámek" still shows | **invalid work is persisted as if it were a result** (C3) |
| Parsing | `parseFloat` prefix-parse (`Calculators.tsx:19`, `WorkbenchCalcs.tsx:34`, `UnitConverter.tsx:26-28`): full-string consumption never verified; trailing characters/comma forms parse partially or to NaN→lib error | Czech decimal comma is only handled in surge parsers (`SnrCalculator.tsx:6`), not here (Q-FORM-6) |
| Ranges | `NumField` forwards `min`/`step` only — no `max` prop exists (`CalcCard.tsx:52,60`). Eccentricity `[0,1)` stated in prose (`Calculators.tsx:186`) but field is `min={0}` only (`:189`); β fields `min={0}` only (`WorkbenchCalcs.tsx:183,265`; lib enforces (0,1) `rockets.ts:70`); H₀ "60–80" in explanation (`Calculators.tsx:79`) but field `min={1}` (`:82`) and lib checks only >0 (`cosmology.ts:5`) | stated ranges are prose; enforcement lives only in thrown result text |
| Continuous recompute | every keystroke recomputes; clearing a field mid-retype flashes the error in the live region (inputs themselves are never blocked — correction is possible) | does not prevent correction, but announces intermediate error/success states while typing (H3) |
| Precision/unknown | `step="any"` default (`CalcCard.tsx:61`); empty→NaN→lib error (not zero) in Calculators/Workbench | unknown preserved semantically — the one lab invariant that holds |
| iPad attrs | `type="number"` fields have no `inputMode` (0 in tree); `UnitConverter` inputs likewise number+`step=any` (`:37,47,58`) | relies entirely on UA behavior; contract asks for explicit input mode (M2) |
| UnitConverter specifics | outputs are plain `<p>` without live region (`:43,53,60`); `safe()` returns the error message as the "result", rendered after a literal `=` (`:12-15,43`) e.g. "= Hodnota musí být konečné číslo. ly"; the two unit selects in each group share identical aria-labels "Z jednotky"/"Na jednotku" (`:39-41,49-51`) | error masquerades as a value (L2) |
| ConstantsPanel | wrapping label + aria-label ok (`ConstantsPanel.tsx:21-29`); copy feedback is visual-only icon swap (`:36-42`), clipboard failure swallowed (`:16`); empty-result text not live (`:49`) | L6 |
| Blackbody | bounded slider, `aria-valuetext`, visible min/max (`BlackbodyChart.tsx:27-37`) | compliant; range input is the right control here |
| Good | libs throw, never coerce to 0 (above); results region is live (`CalcCard.tsx:40`) | — |

### 5. Science inputs adjacent (roadmap scope "science inputs"; same patterns, included for completeness)

| form | evidence | verdict |
|---|---|---|
| SpectralLinesPanel | `Number(z.replace(",", ".")) \|\| 0` and same for observed (`SpectralLinesPanel.tsx:13-14`) | **invalid/empty z silently becomes z=0 and the whole DB is presented at lab wavelengths; empty observed → z = −1.0000 readout** (C1) |
| WeatherScoringWidget | `Number(cloud) \|\| 0` ×4, `Number(seeing) \|\| 3` (`DashboardSurgeWidgets.tsx:12`); text inputs via NeuInput (`:18-22`) | **cleared/invalid fields score as perfect calm/clear weather; grade+advice presented as real** (C1) |
| UnitsQuickBar | `Number(val.replace(",", ".")) \|\| Number.NaN` (`UnitsQuickBar.tsx:16`) | inverse bug: legitimate `0` becomes NaN/unknown (C1-adjacent; whole-line parse otherwise) |
| JournalExportPanel | `Number(year) \|\| currentYear` (`JournalExportPanel.tsx:17`) | invalid year silently becomes this year in the export |
| LadderPage | own `NumField` via NeuInput `type="number"`, no min/step/inputMode/error (`LadderPage.tsx:45-51`); `Number("")=0`→lib NaN→"—" (`:110-114,133,145,169,185`) | unknown preserved, no field-level invalid message (L3) |
| Snr / Ephemeris / NightPlanner | NaN→"—" + explanatory verdict/note (`SnrCalculator.tsx:6-7,34-35`; `EphemerisPanel.tsx:11-14`; `NightPlannerPanel.tsx:33`) | best pattern in tree; still no per-field association |
| Institute of labels | surge text numeric fields are NeuInput default `type="text"` (`DashboardSurgeWidgets.tsx:18-22`, `SpectralLinesPanel.tsx:21,23`) | full iPad keyboard + autocorrect on numeric values (M2) |

## Findings by severity

### Critical — invalid input silently becomes a different valid value, or error is persisted

- **C1 Silent zero/default substitution in science inputs.**
  `SpectralLinesPanel.tsx:13-14` (`|| 0`), `DashboardSurgeWidgets.tsx:12` (`|| 0`, seeing `|| 3`),
  `MonthlyGoals.tsx:31,33` (`Number(gTarget) || 1` → `Math.max(1, …)`), inverse case
  `UnitsQuickBar.tsx:16` (`0 || NaN`), `JournalExportPanel.tsx:17` (`||` current year).
  Directly violates design `:113` "invalid input does not silently become zero".
- **C2 Goal target coercion** — see table §3: shown field `""`, created goal target 1, no signal.
- **C3 Lab note saves error text as a result** — `CalcCard.tsx:20-31,42-45`: no validity guard
  on "Uložit do poznámky"; persisted note contains the error string where a value belongs.

### High — errors unassociated, misassociated, or unparsed

- **H1 Auth error channel.** All server errors → password field (`AccountSection.tsx:88`);
  422 detail-array → "Chyba 422" (`client.ts:93-99`); raw English server strings
  (`routes.py:89,96,147`, `:72-77`); `Retry-After` dropped (`client.ts:56-64`); no client-side
  mirror of server rules (`routes.py:35-44,51`). Stop-condition territory → Q-FORM-3/4.
- **H2 NeuInput dangling describedby + hint suppression.** `hintId` is computed from `hint`
  alone (`NeuInput.tsx:32`) and always included in `aria-describedby` (`:58`), but the hint
  node renders only when there is no error (`:64`). Register-mode auth (hint+error,
  `AccountSection.tsx:88-89`) therefore references a nonexistent id, and the "≥8 chars"
  hint disappears precisely while an error is shown. No `aria-errormessage` anywhere (0 hits).
- **H3 Lab errors unassociated + prefix parsing.** No per-field invalid/hint wiring
  (`CalcCard.tsx:50-68`); shared success-styled live region (`:39-41`); `parseFloat` partial
  consumption (`Calculators.tsx:19`, `WorkbenchCalcs.tsx:34`, `UnitConverter.tsx:26-28`);
  `max` not even expressible (`CalcCard.tsx:52`); prose-only ranges (`Calculators.tsx:79,82,186,189`).
- **H4 No form/submit semantics anywhere (measured 0/0).** Enter behavior is accidental
  per-field (`AccountSection.tsx:87` password yes, `:73-81` email no; `TasksPage.tsx:180`,
  `MonthlyGoals.tsx:31,58` yes). No native validation, no autofill completable fields,
  no implicit submission for iPad hardware-keyboard Enter.

### Medium — pending invisible, iPad attrs absent, silent no-ops, status conflation

- **M1 Pending states exist in the primitive, used nowhere.** `NeuButton` loading
  (`NeuButton.tsx:13,54,78,93-104`) has 0 callsites. Affected: auth submit
  (`AccountSection.tsx:94`), all sync buttons (`:327,333,336,341`), connect button
  (`:306-308`, also double-fires — `SettingsModal.tsx:151-156`), notifications toggle
  (`SettingsModal.tsx:130`; NeuToggle has no busy state), both file imports
  (`SettingsModal.tsx:168-181,248-258`; `TasksPage.tsx:133-147,299` — no `onerror`, no `busy`).
- **M2 iPad attributes impossible to express.** `NeuInputProps` (`NeuInput.tsx:8-24`) has no
  `required`, `autoComplete`, `inputMode`, `autoCapitalize`, `autoCorrect`, `spellCheck`,
  `maxLength`, `min/max/step` passthrough; `NumField` likewise (`CalcCard.tsx:50-53`).
  Measured tree-wide: inputMode 0, autoCapitalize 0, autoComplete 1 (palette only).
  Text-typed numeric fields (surge widgets) get full keyboard + autocorrection.
- **M3 Silent required no-ops vs silent disabled buttons.** Planner: empty title → nothing
  happens, no error (`TasksPage.tsx:115-116`; `MonthlyGoals.tsx:31,33,58-59`). Auth: empty →
  disabled button, no reason (`AccountSection.tsx:94`). Two opposite invisible-failure styles.
- **M4 Errors rendered as polite muted status, unassociated.** `AccountSection.tsx:283-288`
  (all sync errors), `SettingsModal.tsx:247` (import), `:134-138` (notifications);
  `NeuToggle.describedBy` exists (`NeuToggle.tsx:12,23`) but unused at callsites.
- **M5 Tasks import reports via `alert()` and drops items silently**
  (`TasksPage.tsx:139,144,140-143`; store dedupe `useDashboard.ts:958-966`) — worse than the
  settings-import pattern in the same codebase (§2 positives).
- **M6 Sticky auth error while correcting** — cleared only on submit/mode-toggle
  (`AccountSection.tsx:43,101`); `aria-invalid` remains on the password while retyping.
  (Lab continuous recompute has the mirror-image issue: announces while typing, H3.)

### Low — polish / latent

- **L1** WeeklyReview date snap-back without message (`WeeklyReview.tsx:24-26`).
- **L2** UnitConverter: non-live outputs, error rendered as "= … {unit}", duplicate select
  labels across groups (`UnitConverter.tsx:12-15,39-60`).
- **L3** Ladder fields: unknown preserved as "—" but no invalid explanation (`LadderPage.tsx:45-51,110-114`).
- **L4** `NeuModal` Escape/backdrop close has no unsaved-work guard (`NeuModal.tsx:40-45,70`) —
  latent while settings is a page (`SettingsPage.tsx:9`); matters if auth/sync mount in a modal.
- **L5** Small form touch targets vs design `:125`: mode-toggle text button
  (`AccountSection.tsx:97-106`), goal number input `text-xs py-2` (`MonthlyGoals.tsx:32`),
  planner selects `text-xs` (`TasksPage.tsx:201,221`). Static estimate only.
- **L6** ConstantsPanel copy feedback visual-only, failure silent (`ConstantsPanel.tsx:16,36-42,49`).

## Open questions (flagged, never decided here)

- **Q-FORM-1** Adopt real `<form onSubmit>` + `type="submit"` for auth/planner (gains Enter,
  iPad return, autofill, native constraint validation) vs keep button+`onEnter` pattern?
  Touches every form and the N27 focus contract.
- **Q-FORM-2** One required-field contract: (a) enabled submit + error on attempt (planner
  today, but silently), or (b) disabled submit (auth today, silently), or (c) enabled +
  `aria-describedby` reason? Also: marker style — asterisk, "(povinné)" text, or both?
- **Q-FORM-3** Server-error copy: map statuses client-side to Czech strings, localize server
  messages, or both? Includes 429 + `Retry-After` handling (countdown vs single message).
  Roadmap stop rule ("stop if validation rules conflict with server contract") applies here.
- **Q-FORM-4** 422 field mapping: parse FastAPI detail array (`loc` → field) client-side, or
  change server error shape? Needed to attach email errors to the email field (H1).
- **Q-FORM-5** Lab invalid UX: per-field errors + disable save-note while any input invalid
  (CalcCard needs an `ok` flag — some callsites already compute one, e.g.
  `Calculators.tsx:31,182,209`; most return plain strings), or keep result-line errors and
  only block the save? Czech decimal-comma acceptance belongs to this decision.
- **Q-FORM-6** One numeric parser for all science inputs: full-string decimal parser
  (comma/dot, reject trailing junk, `0` valid, empty = unknown≠zero) replacing
  `parseFloat`/`Number(...)||x` sites in C1/H3? Which fields legitimately allow empty=unknown
  vs required?
- **Q-FORM-7** Settings import: disclose merge (current default, `SettingsModal.tsx:171`) in
  copy, or switch to replace-with-backup? Copy decision.
- **Q-FORM-8** If settings/auth ever mount in `NeuModal`: confirm-on-close with unsaved
  password/work, or keep unconditional Escape/backdrop close? (`NeuModal.tsx:40-45,70`)
- **Q-FORM-9** Client normalization of email (trim/lowercase like `routes.py:36`) before send,
  or send raw and let server normalize? Affects what the user sees vs account identity.
- **Q-FORM-10** Tasks import: replace `alert()` with status region + dropped/duplicate count
  (mirror settings import)? And keep-or-drop retained priority/week/project after task add
  (`TasksPage.tsx:127-128`)?

## Patch sketch by severity (not applied; shapes only)

### P0 — stop silent substitution (C1–C3)

```ts
// shared full-string parser (new lib, used by lab+surge+planner numeric fields)
parseDecimal(s: string): number  // trim; "" -> NaN (unknown); /^-?\d+([.,]\d+)?([eE][+-]?\d+)?$/ else NaN; "0" -> 0

// SpectralLinesPanel.tsx:13-14 / DashboardSurgeWidgets.tsx:12 / MonthlyGoals.tsx:31,33 / UnitsQuickBar.tsx:16
- const zNum = Number(z.replace(",", ".")) || 0;
+ const zNum = parseDecimal(z);  // invalid -> render "—"/help text, never 0; goal target: block add with field error instead of || 1

// CalcCard.tsx:16-31 — add validity to props; disable save while invalid
- <button onClick={save} ...>Uložit do poznámky</button>
+ <button onClick={save} disabled={!valid} aria-describedby={saveHintId}>…</button>
+ {valid ? null : <p id={saveHintId}>Oprav hodnoty — výsledek teď není platný.</p>}
```

### P1 — association + parsing + auth error channel (H1–H4)

```tsx
// NeuInput.tsx:8-24 — extend props (all forwarded to motion.input at :46-62)
+ required?: boolean; autoComplete?: string; inputMode?: InputHTMLAttributes["inputMode"];
+ autoCapitalize?: string; autoCorrect?: string; spellCheck?: boolean;
+ maxLength?: number; minLength?: number; min?: string|number; max?: string|number; step?: string|number;
// NeuInput.tsx:57-65 — fix dangling describedby; add errormessage
- aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
+ aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}  // with hint always rendered (drop `&& !error` at :64) *or* hintId only when rendered
+ aria-errormessage={error ? errorId : undefined}
// required marker must be decided (Q-FORM-2) before rendering "*" / aria-required

// AccountSection.tsx:61-107 (after Q-FORM-1/3/4) — real form
- <div className="space-y-4"> … <NeuButton onClick={submit} disabled={busy || !email || !password}>
+ <form onSubmit={(e) => { e.preventDefault(); void submit(); }}>
+   <NeuInput label="E-mail" type="email" autoComplete="email" autoCapitalize="off" autoCorrect="off" spellCheck={false} required error={fieldErrors.email} … />
+   <NeuInput label="Heslo" type="password" autoComplete={mode === "register" ? "new-password" : "current-password"} … error={fieldErrors.password} hint={…} />
+   <NeuButton type="submit" loading={busy}>…</NeuButton>
+   {/* form-level error (429/403/network) in role="alert", not on a field */}

// client.ts:93-99 — parse 422 array loc[] (Q-FORM-4) and surface Retry-After (Q-FORM-3)
- if (typeof detail === "string") return detail; return `Chyba ${err.status}`;
+ map status -> { field?: "email"|"password"|"form", message, retryAfterSec? }

// CalcCard.tsx:50-68 NumField — id, error, range both ends, decimal keyboard
- <input type="number" value min step placeholder onChange />
+ <input id={id} type="number" inputMode="decimal" min max step value
+   aria-invalid={error ? true : undefined} aria-describedby={errorId} onChange />
+ {error && <p id={errorId} role="alert">{error}</p>}
```

### P2 — pending, status, planner, iPad polish (M1–M6, L1–L6)

```tsx
// pending: pass the already-built loading state (per-action busy needed — Q-FORM-3 adjacent)
AccountSection.tsx:94            <NeuButton loading={busy} …>
AccountSection.tsx:327,333,336,341  loading on the clicked action only (split shared busy)
SettingsModal.tsx:168-181,248-258   importBusy + reader.onerror -> status; disable import row while reading
TasksPage.tsx:133-147,299           same; replace alert() (:139,144) with role="status"/"alert" region + dropped count (mirror SettingsModal.tsx:172-173)

// status conflation (M4): error variant
AccountSection.tsx:283-288 / SettingsModal.tsx:247,134-138
- <p role="status" className="…text-[var(--nm-muted)]">{status}</p>
+ error ? <p role="alert" className="…text-[var(--nm-red)]"> : <p role="status" …>
+ NeuToggle describedBy={hintId} at SettingsModal.tsx:127-132 (hint div gets that id)

// planner required (pattern per Q-FORM-2)
TasksPage.tsx:115-116,175-181  -> titleError state; NeuInput error={titleError} required; focus field on failed add
MonthlyGoals.tsx:31-33,58-59   -> same for goal/habit titles; gTarget via parseDecimal + integer>=1 check (P0)

// sticky auth error (M6): clear field error onChange
AccountSection.tsx:77,86  onChange={(v) => { setEmail(v); setError(null); }} (split email/password errors per P1)

// iPad attrs per field (M2, after NeuInput/NumField extension): email/password as P1;
// numeric text fields (surge DashboardSurgeWidgets.tsx:18-22, SpectralLinesPanel.tsx:23-34): inputMode="decimal" via NeuInput
// WeeklyReview.tsx:24-26 (L1): keep validity guard, add hint text "Vyber platné datum" instead of silent snap-back
// UnitConverter.tsx:43,53,60 (L2): aria-live="polite" on outputs; error branch renders without "=" prefix
```

## Verification plan for the implementer (roadmap: testing-library; contract tests; keyboard)

1. Parser battery (unit): `""`→unknown, `"0"`→0, `"1,5"`/`"1.5"`→1.5, `"12abc"`/`"1e"`/`"-"`→invalid,
   `"-5"`/over-max→range error per field; assert no `||0`/`||1` substitution remains (grep).
2. Component tests: hint+error together → every `aria-describedby` token resolves to an existing
   id; `aria-invalid`+`aria-errormessage` track errors; required fields expose name+required state.
3. Auth contract tests: stub 401/403/409/422(array)/429(+Retry-After)/network → correct field or
   form-level message, Czech copy, inputs preserved, pending visible then cleared.
4. Lab: invalid input blocks note-save with explained reason; error region distinct from result
   region; intermediate typing does not announce... per Q-FORM-5 outcome.
5. Keyboard/iPad (manual + e2e): Enter submits auth from both fields; planner required error on
   empty submit; `inputMode`/`autoComplete` attributes present per field table in P1/P2.
6. Regression: server gates + existing e2e account flow (`webapp/e2e/08-account-flow.spec.ts:243`
   expects `getByRole("alert")` "Server je nedostupný…") stay green.

## Limits of this audit

Static only: no rendered/screen-reader/iPad verification; focus-loss on disabled inputs (M1/M6)
and live-region chatter while typing (H3) are code-traced inferences, not measured. Counts in the
globals table are grep-measured on this tree. Findings in §5 are roadmap-scope ("science inputs")
but lower priority than the five groups named in the task.
