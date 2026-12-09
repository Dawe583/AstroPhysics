# C8-REVIEW — targeted adversarial review

## Scope and snapshot

- Requested snapshot: **`a83cac7`** (`docs(swarm): add B8 lazy-math report`), worktree `.worktrees/pwa-ipad`, branch `pwa-ipad`.
- The tracked worktree was clean at intake. No source file was changed and no commit or push was made. This report is the only file written by this review.
- **Shared-checkout drift:** HEAD advanced during review. The full suites below ran at observed HEAD **`f9b1df5`**, not at requested `a83cac7`. No checkout, reset, stash, or worktree switch was used.
- `f9b1df5` (`fix(store): restoring a backup must not overwrite its source slot`) appeared after intake. It adds `backup?: boolean`, passes `backup: false` from `restoreBackup`, and adds a repeated-restore test. Findings below say explicitly whether they concern requested snapshot `a83cac7`, observed HEAD `f9b1df5`, or both.
- Concurrent commits continued after testing. Final observed HEAD was **`80abab1`**. `git diff f9b1df5..HEAD` for `useDashboard`, restore tests, `safeWebUrl`, SW, OverviewPage, overlay, conftest, and auth-test paths listed in this review was empty. Full-suite counts are explicitly tied to `f9b1df5`, not silently attributed to final HEAD.
- Target-specific checks were performed against `a83cac7`. The core restore bug was reproduced by loading `git show a83cac7:webapp/src/store/useDashboard.ts` into Vite in memory; no temporary repository test was created.
- Concurrently observed `.ua/swarm-2026-12-07/agents/C1-OVCHARTS/`, `C2-BLACKBODY/`, `C3-RETENTION/`, `C4-GRAZING/`, `C5-TRUNC/`, `C6-KATEX/`, `C7-VERIFY/`, plus other session activity, was left untouched. At a `git status` check, untracked entries included concurrent `C6-KATEX/` + `C7-VERIFY/` and this `C8-REVIEW/`; `C8-REVIEW/report.md` is this review's only written file. Untracked `.ua` artifacts are not part of requested snapshot `a83cac7`.
- All expensive verification used `nice -n19`; no swarm or concurrent test run was started. No edits, builds, commits, pushes, installs, live-server runs, or browser automation were performed.
- CPU note: `nice -n19` lowers scheduling priority; it does not reduce test concurrency. The required Vitest `--maxWorkers=1` and server tests were otherwise left unchanged.

---

## Findings, ranked

### F1 — High — `.pre-restore` source is destroyed on restore; `resetAll` and `restoreBackup` share the same single slot

**Snapshot:** confirmed on `a83cac7`. The observed concurrent `f9b1df5` chooses source preservation (`backup: false`) for `restoreBackup`, but does not change the target finding. This review did not apply a fix.

#### Target code chain

All line references are to `a83cac7`.

1. `PRE_RESTORE_KEY` is one localStorage key: `` `${STORAGE_KEY}.pre-restore` `` = `astrophysics-dashboard-v3.pre-restore`, at `webapp/src/store/useDashboard.ts:1238`. `STORAGE_KEY` is `astrophysics-dashboard-v3` at `:75`; `LEGACY_STORAGE_KEY` is `astrophysics-dashboard-v2` at `:76`.
2. `restoreBackup`, `:1202-1215`:
   - reads the entire backup string `raw` from `PRE_RESTORE_KEY` at `:1205`;
   - checks only that `raw` is nonempty and `JSON.parse(raw)` does not throw at `:1209-1214`;
   - calls `importState(raw, { replace: true })` at `:1215`.
   The already-read `raw` is passed by value, so the first output can still contain the old backup even after localStorage changes.
3. `importState`, `:1173-1189`, accepts only `{ replace?: boolean }`; after `hydratePersisted(parsed)` produces recognized data, **unconditionally** calls `backupBeforeRestore()` at `:1182-1183`, then applies `data` at `:1184`. There is no source-slot exemption, no `backup` option, and no rollback.
4. `backupBeforeRestore`, `:1241-1245`, does:
   ```ts
   const raw = exportState();                 // current state C, not source backup O
   localStorage.setItem(PRE_RESTORE_KEY, raw);
   return localStorage.getItem(PRE_RESTORE_KEY) === raw;
   ```
   It writes **current state** to the same key from which `restoreBackup` read `raw`. Read-back verifies the **newly written current state**, not that source backup `raw` remains available.
5. `resetAll`, `:1293-1326`, separately calls `writeVerifiedPreRestoreBackup`, `:1260-1271`, which writes current state `O`, reads it back, checks exact equality, an FNV-1a hash, and `JSON.parse`, then returns `isRecord(...)`. Its `raw` is computed from `exportState`, `:1263`.
6. `resetAll` clears persisted keys and restores reset state `S`, but `RESET_KEYS`, `:1273-1283`, excludes `PRE_RESTORE_KEY`. Its `writeVerifiedPreRestoreBackup` therefore preserves `O` at reset time. `resetAll` itself does **not** erase `O`; `restoreBackup -> importState -> backupBeforeRestore` does.

#### Consequences

**(a) `resetAll() -> restoreBackup()`.** `resetAll` puts original state `O` in `.pre-restore`, removes `STORAGE_KEY`, and applies reset state `S`. `restoreBackup` reads `O`; `backupBeforeRestore` replaces `.pre-restore` with `S`; `O` is applied in memory. The immediate restore can report `ok:true`, but:

- `.pre-restore` no longer contains original backup `O`; it contains `S`, the state current before restoring;
- a subsequent `restoreBackup()` reads `S`, not `O`, and returns reset state `S`, not original `O`;
- the repeated restore can work only by toggling because each call first snapshots whatever current state preceded it; replay of original `O` is not retained in the single slot.

**(b) B1 / any pre-existing backup.** With pre-existing source backup `O` in `.pre-restore` and current state `C`, `restoreBackup` first reads `O`, but `backupBeforeRestore` replaces `.pre-restore` with `C`. First restore applies `O`; `.pre-restore` now contains `C`, not `O`. Without an external copy, a second restore reads `C`. Pre-existing `O` is clobbered on **every normal restore reaching `backupBeforeRestore`**, not only after `resetAll`.

Actual target-source check with pre-existing `ORIGINAL` + current `CURRENT`, no external copy:

```text
after first output [ 'ORIGINAL' ] slot [ 'CURRENT' ]
after second output [ 'CURRENT' ] slot [ 'ORIGINAL' ]
```
(The slot toggles because each restore snapshots current before replacing it; original source is not stable replay. The second restore restores `CURRENT`, not original `ORIGINAL`.)

**Failure paths are not safe either.** `backupBeforeRestore` has already called `setItem(PRE_RESTORE_KEY, current)` before it checks read-back equality. If read-back mismatches or throws, it returns `false` without restoring the previous contents of `PRE_RESTORE_KEY`. On restoreBackup at `a83cac7`, source `O`, which was read into local `raw`, can still lose its localStorage copy even though current in-memory state was not changed. On `resetAll`, `writeVerifiedPreRestoreBackup` can likewise replace a pre-existing `.pre-restore` value before discovering that the new verified backup cannot be read back; reset then aborts without a rollback of `.pre-restore`. A thrown `setItem`, conversely, may leave the old value intact depending on browser/storage behavior; no protection is implemented.

**Other `importState` callers.** `importState` always makes a current-state backup by default. `webapp/src/lib/sync/syncStore.ts:50-79` (`pullLatest`) calls `backupBeforeRestore` at `:64-70` and then `importState(..., { replace: true })` at `:71`; in `a83cac7`, the second internal `backupBeforeRestore` also targets `PRE_RESTORE_KEY`. Its input comes from remote, not from reading `PRE_RESTORE_KEY`, but any pre-existing backup in that slot is not preserved. `syncStore` also performs a first verified backup and then `importState` repeats it. (At observed HEAD `f9b1df5`, `backup:false` applies only when `restoreBackup` itself passes it; ordinary `importState`, `pullLatest`, and `resetAll` paths are unaffected by that flag.)

#### UI semantics

`webapp/src/components/SettingsModal.tsx`, target lines `194-205`, `handleRestore` says current state “will first be backed up” and renders “Vrátí data ze zálohy vytvořené před posledním importem nebo resetem.” At `a83cac7`, `restoreBackup` does call `backupBeforeRestore`, but that cannot back up current state **and** preserve source `O` because both use one key. The current-state backup attempted by `backupBeforeRestore` replaces the source backup. This is not merely wording; it is the F1 collision. `resetAll` / `handleReset` at `SettingsModal.tsx:187-192` uses the same `.pre-restore` slot created by `resetAll`.

#### Actual reproduction evidence at `a83cac7`

The following was executed in-memory against the target source. `ORIGINAL` was the only user note; `resetAll()` preserved it in `.pre-restore`, then `restoreBackup()` restored it. A reset persisted output snapshot was taken before restore. No test or source file was written.

```text
restoreBackup source backupBeforeRestore runs
source contains ORIGINAL before restore true
first true current has ORIGINAL true slot byte-identical false slot has ORIGINAL false
second true current has ORIGINAL false
```

A separate reset check at `a83cac7` printed:

```text
synchronous resetAll -> restoreBackup; disk has original false current true
```
(That last line concerns F2, not only F1.)

A failed read-back injection at `a83cac7`, starting with `.pre-restore = PRE-EXISTING BACKUP`, produced:

```text
{"ok":false,"originalRestored":false,"slotPrefix":"{\n  \"weeks\": [\n    {\n      \"id\": 1,..."}
```
The reset aborted, but its original `.pre-restore` content was not restored.

At observed HEAD `f9b1df5`, an independent check of the concurrent source-preservation change printed:

```json
{"first":true,"slotByteIdenticalAfterFirst":true,"second":true,"originalCountAfterSecond":1,"slotByteIdenticalAfterSecond":true}
```
This verifies only the narrower current-HEAD fix: source `.pre-restore` remains byte-identical. It does not preserve a separate current-state backup in the same slot. The `f9b1df5` test `webapp/src/store/__tests__/restore.test.ts`, “keeps the source backup intact so restore can run again,” checks source byte identity and a second restore; it does not test preservation of current state `C`, failure-path rollback, or persisted disk output.

#### Minimal reproduction sketch (no files)

```ts
const KEY = `${STORAGE_KEY}.pre-restore`;

// B1: pre-existing source backup O + current state C
const noteO = { id: 'n1', title: 'ORIGINAL', content: 'x', date: '2026-12-09', tags: [], pinned: false };
const source = JSON.stringify({ schemaVersion: 3, notes: [noteO] });
localStorage.setItem(KEY, source);
const sourceBefore = localStorage.getItem(KEY);

restoreBackup();                         // first restore applies source O
const sourceAfter = localStorage.getItem(KEY);
console.log(sourceAfter === sourceBefore); // target: false; KEY now holds C

// Reset scenario
resetAll();                              // KEY holds pre-reset O; S is current reset state
await Promise.resolve();                 // allow resetAll scheduled microtask
restoreBackup();                         // applies O; KEY holds S on target
restoreBackup();                         // reads S, not O, on target
```

Use `source` containing a valid note for an executable check; `'{}'` in the B1 sketch only marks shape. Required target assertions are `sourceAfter !== sourceBefore`, source no longer equals `source`, slot no longer equals `sourceBefore`, and second restore does not replay original `O`; desired assertions are `sourceAfter === sourceBefore`, replay succeeds, and any current-state backup uses a **separate** slot or explicitly replaces source-preservation semantics.

#### What would need resolution (not applied)

Preserve source `.pre-restore` and backup current state in a **separate** slot, or change contract so restore replaces rather than augments the single backup. For restore-from-own-source, bypass `backupBeforeRestore`, as concurrent `f9b1df5` does, but that alone sacrifices current-state backup. Failure rollback requires saving old slot bytes before `setItem`, restoring them on verification failure, and verifying rollback. Tests must assert slot contents after first/second restore, source byte identity, current-state backup behavior, failed read-back, failed `setItem`, pre-existing backup, resetAll->restoreBackup, and actual persisted `STORAGE_KEY`, not only in-memory state.

---

### F2 — Medium-High — synchronous `resetAll(); restoreBackup();` restores memory but does not persist the restored state

**Snapshot:** reproduced on `a83cac7`; rechecked on observed HEAD `f9b1df5`. Independent of whether F1's source slot is preserved.

#### Code chain

- `applyingExternal`, `webapp/src/store/useDashboard.ts`, target `:1046`.
- `persist`, `:1064-1070`, immediately returns when `applyingExternal` is true; otherwise it sets `pendingState`, and schedules `schedulePersist(150)`.
- `schedulePersist`, `:1049-1063`, eventually calls `persistNow`, which writes `STORAGE_KEY`, `:1014-1041`.
- `resetAll`, `:1302-1325`:
  ```ts
  persistRetryAttempt = 0;
  if (persistTimer) { clearTimeout(persistTimer); persistTimer = null; }
  pendingState = null;
  // remove keys, including STORAGE_KEY
  applyingExternal = true;
  useDashboard.setState(defaultPersistedState());  // persist sees applyingExternal=true
  queueMicrotask(() => { applyingExternal = false; });
  ```
  `resetAll` cancels prior pending writes and removes `STORAGE_KEY`, but schedules **no reset persist**. Applying reset is expected to leave disk cleared.
- `restoreBackup -> importState`, `:1184`, calls `useDashboard.setState(...restored...)`.
- If `restoreBackup()` runs **synchronously after `resetAll()`**, resetAll's already-scheduled microtask has not run. `applyingExternal` is still true. `persist` returns, no `pendingState` is created, and `persistTimer` remains null. The microtask only sets `applyingExternal=false`; it does not call `schedulePersist` or `persistNow`.
- `restoreBackup` returns `{ok:true}` even though in-memory restoration occurred. Its `ok` does not mean disk persistence occurred.

#### Actual reproduction

Actual `initStore`, `resetAll`, `restoreBackup`, `persist`, and `PRE_RESTORE_KEY` were exercised; no mocks were injected. A valid `ORIGINAL` note was installed and an earlier persist was allowed to finish. After synchronous `resetAll(); restoreBackup();`, both microtasks and a **250 ms** persistence window elapsed:

```text
immediately current true
after microtask disk has original false
after persist window disk has original false disk len 0 current 1 preSlot preserved true
```
The final `preSlot preserved true` is about `.pre-restore`, not `STORAGE_KEY`. `disk len 0` is localStorage `STORAGE_KEY.notes`, while `current 1` includes restored in-memory `ORIGINAL`. Output labels vary slightly between target/current runs; target output was:

```text
synchronous resetAll -> restoreBackup; disk has original false current true
```

A control with `resetAll(); await Promise.resolve(); restoreBackup();`, then 250 ms, printed:

```text
after microtask + persist window disk has original true disk len 1
```
because `applyingExternal` has already been cleared and `restoreBackup`'s `setState` schedules persistence. The failure is specifically the synchronous resetAll->restoreBackup API sequence, not the separate reset/restore button sequence in `SettingsModal`, whose separate user events allow resetAll's microtask to run. This does not prove a real user cannot hit the bug; it proves the exported operation sequence is not safe.

The existing `restore.test.ts`, target `:50-59`, “restores what reset preserved: full state round-trip after resetAll,” calls `resetAll(); restoreBackup();`, checks only in-memory notes, and does not await the reset microtask or inspect `STORAGE_KEY`. At `a83cac7`, it cannot detect F1 or F2. Even after F1 source preservation, F2 remains unless persistence is tested separately.

#### Reproduction sketch

```ts
initStore();
seedValidCurrentState();
m.resetAll();       // shown explicitly as resetAll for clarity
restoreBackup();    // no await between calls
await Promise.resolve();          // resetAll microtask
await new Promise((r) => setTimeout(r, 250)); // allow scheduled persist if any

const disk = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
// target observation: restored in-memory ORIGINAL exists; disk does not
// control with `await Promise.resolve()` between resetAll and restoreBackup persists
```

#### What would need resolution (not applied)

Define synchronous semantics explicitly. For example, avoid blanket `applyingExternal=true` around resetAll+restore, make `resetAll` schedule a verified reset/restore transaction, or explicitly schedule persistence when restoreBackup runs before resetAll's scheduled microtask. Keep external-storage event suppression separate from suppressing persistence caused by a local restore. Add a test that checks both in-memory state and `STORAGE_KEY` after `resetAll(); restoreBackup();`, not just after separate event turns. `flushPendingPersist()` would only help if `persist` had actually queued `pendingState`; on target it returns `true` with nothing queued.

---

### F3 — Medium — `safeWebUrl`'s `startsWith('/')` admits cross-origin scheme-relative / backslash URLs; tests do not exercise them

**Snapshot:** confirmed on `a83cac7`; `f9b1df5` does not change these files. This finding does **not** claim ordinary absolute `http://...` URLs are accepted: they are rejected. It concerns strings that take the early “path-only” return without verifying they are actually path-only or same-origin.

#### Code

`webapp/src/lib/utils.ts`, target `:30-39`:

```ts
export function safeWebUrl(u: string | undefined | null): string | null {
  if (!u) return null;
  const trimmed = u.trim();
  if (trimmed.startsWith("/")) return trimmed;   // returns before URL/protocol checks
  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" ? url.href : null;
  } catch { return null; }
}
```

The https-only check applies only to **absolute URLs**. It is bypassed by any slash-leading string. The duplicated serverless copy is `webapp/api/research-radar.js`, `safeWebUrl`, `:4-13`, with `if (trimmed.startsWith("/")) return trimmed;` at `:7`; it returns `url.href` only for `url.protocol === "https:"` at `:10` for absolute URLs, but has the same early return.

Target commit `844300f` changes absolute external URLs from `https: || http:` to `https:` in both copies and converts the single absolute `http://example.com` test to rejected. It leaves the `/` shortcut untouched.

#### Consumers

- `webapp/src/components/research/ResearchRadarPanel.tsx:69-81`, rendered `<a href={safeUrl} target="_blank" rel="noopener noreferrer">`; `rel="noopener noreferrer"` does not require the destination origin to be same-origin and does not force https.
- `webapp/src/store/useDashboard.ts`:
  - `hydrateLink`, `:543-550`, project links;
  - `hydrateResource`, `:625-642`, resource URLs;
  - `hydrateLibrary`, `:711-739`, library URLs;
- serverless `research-radar.js`, `:38-40`, maps external `item.url` through `safeWebUrl`.
- `ResearchRadarPanel` can receive untrusted upstream radar data; hydration can receive imported/localStorage/pushed data.

#### Measured output

Actual `safeWebUrl`, then rendered-anchor/URL resolution against base `https://app.example`, printed:

```text
"//evil.example/x" => "//evil.example/x" resolves https://evil.example/x
"/\\evil.example/x" => "/\\evil.example/x" resolves https://evil.example/x
"/\t/evil" => "/\t/evil" resolves https://evil/
"/\n/evil" => "/\n/evil" resolves https://evil/
"/%5cevil.example/x" => "/%5cevil.example/x" resolves https://app.example/%5cevil.example/x
"/%2fevil.example/x" => "/%2fevil.example/x" resolves https://app.example/%2fevil.example/x
"/local/path" => "/local/path" resolves https://app.example/local/path
"http://example.com" => null resolves null
"HTTP://example.com" => null resolves null
"javascript:alert(1)" => null resolves null
```

A separate jsdom rendered-anchor check printed:

```text
"//evil.example/x"  https://evil.example/x
"/\\evil.example/x" https://evil.example/x
"/\t/evil"          https://evil/
"/local/path"       https://app.example/local/path
```

Browser URL parsing treats `\` like `/` for http(s), after URL-parser removal of embedded tab/newline. In JavaScript source, `/\\evil` contains one backslash; `/\evil` would **not** contain one (unrecognized `\e` escape evaluates as `e`). Output strings are `JSON.stringify`d; backslash prints as `\\`, tab as `\t`, and newline as `\n`. `%5c` and `%2f`, shown literally, remain same-origin encoded paths in this test and are not claimed cross-origin.

#### Contract distinction

- **Confirmed:** `//evil.example/x`, `/\evil.example/x`, `/\t/evil`, `/\n/evil` are not “path-only `/...`”; they are scheme-relative or backslash/control-character cross-origin URL forms, yet `safeWebUrl` returns them. Browser URL resolution escapes the current origin. On an http origin, scheme-relative `//host` would inherit http rather than https; on an https origin it inherits https but still escapes origin. The strict reading “path-only slash URLs allowed; external URLs require explicit https” rejects these forms.
- **Not claimed:** a literal same-origin `/local/path` is unaffected; explicit absolute `http://` is rejected; explicit absolute `https://` is accepted; `javascript:`, mixed-case `JaVaScRiPt:`, `data:`, invalid strings, null, and undefined are rejected. Whether the application is only ever served over https would reduce but not eliminate the contract problem; it would still permit cross-origin scheme-relative external URLs.
- No claim is made that percent-encoded `%2f` / `%5c` escape origin at this sink in the measured rendered-anchor check.

#### Test strength at `a83cac7`

`webapp/src/lib/__tests__/utils.test.ts`, `safeWebUrl`, `:29-40`, currently checks:

- positive `https://example.com/x`;
- rejected `http://example.com`, uppercase/mixed-case `javascript`, padded `javascript`, `data`, invalid, `undefined`, `null`, `''`;
- positive `/local/path`;
- rejected `javascript:alert(1)`.

Missing cases include explicit `http://` variants with case/padding (although code would reject explicit absolute http), **scheme-relative `//host`, leading backslash `/\host`, `/\t/`, `/\n/`, `/\r/`, `/\f/`, protocol-relative external URLs, `/\evil`, `/\t/evil`, `/\n/evil`, `https://` query/hash positives, and protocol-relative `http(s)` rendering.** The test replacement in commit `844300f` changes an http-positive into an http-rejection; it does not strengthen the early `/` branch. The single test name `safeWebUrl allows https and paths, blocks http and script schemes` overstates what is proved: explicit absolute http is blocked, but not every URL beginning with `/` is path-only.

The serverless `webapp/api/research-radar.js` copy has no matching test in the target. Full Vitest runs do not prove serverless `safeWebUrl`, production serving scheme, or live untrusted Apify content.

#### Reproduction sketch

```ts
for (const value of [
  '/local/path',
  '//evil.example/x',
  '/\\evil.example/x', // JavaScript source escaping produces one backslash in value
  '/\t/evil',
  '/\n/evil',
]) {
  const out = safeWebUrl(value);
  if (out) console.log(value, out, new URL(out, 'https://app.example').href);
}
// `/local/path` stays same-origin.
// `//evil.example/x`, `/\evil...`, `/\t/...`, `/\n/...` can resolve cross-origin.
```

#### What would need resolution (not applied)

Treat only verified path-only URLs as allowed. Reject leading `//`, leading `/\`, embedded tab/newline/carriage-return/feed normalization tricks, or better: for slash-leading inputs resolve `new URL(trimmed, knownSafeOrigin)` and require `url.origin === knownSafeOrigin`, then return only canonical safe output. Keep explicit absolute URLs restricted to `https:`. Apply the same helper/logic and tests to `webapp/src/lib/utils.ts` and `webapp/api/research-radar.js`. Add rendered-anchor tests proving cross-origin output is not produced, not only `safeWebUrl(...) === input`. Preserve intended `/local/path`. No fix was applied in this review.

---

### F4 — Medium — `lockBodyScroll` restoration requires LIFO; nested arbitrary unmount order can leave body scroll blocked or prematurely restored

**Snapshot:** `a83cac7`; `f9b1df5` does not change overlay code. The patch that introduced this helper is `491cee0`.

#### Code

`webapp/src/lib/overlayStack.ts`, entire target file `:1-22`:

```ts
const stack: symbol[] = [];                         // overlay stack is separate
export function pushOverlay(id: symbol): void { stack.push(id); }
export function popOverlay(id: symbol): void { /* removes id, including non-top */ }
export function isTopOverlay(id: symbol): boolean { /* top check */ }

export function lockBodyScroll(): () => void {
  const previous = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  return () => { document.body.style.overflow = previous; };
}
```

There is **no reference count, lock stack, token, active-lock check, or `previous` restoration based on which lock is closing**. Only inline `document.body.style.overflow` is saved/restored. There is no `scrollTop`, `scrollLeft`, scroll-position snapshot, or restoration in this helper. Scroll-lock acquisition order and release order are independent of `pushOverlay` / `popOverlay`.

Consumers:

- `webapp/src/components/ui/NeuModal.tsx`, target `:35-68`: on `open`, `pushOverlay(overlayId); lockBodyScroll();`; cleanup `unlock(); popOverlay(overlayId);`. `popOverlay` removes by id, not only top. Cleanup order is `unlock()` **before** `popOverlay`, but no check asks whether other locks remain.
- `webapp/src/components/layout/CommandPalette.tsx`, target `:194-224`: registers `PALETTE_OVERLAY`, `pushOverlay`, `lockBodyScroll`; cleanup `unlock(); popOverlay`. Its `onOpen`, `:155-179`, refuses to open when `isTopOverlay(PALETTE_OVERLAY)` is false; target app does not prove arbitrary nested palette usage.
- Current repo inspection found `NeuModal` used by `webapp/src/pages/LearnPage.tsx`, `:366-387`, not currently nested inside another `NeuModal`; `CommandPalette` is separately rendered. **App-level exposure is therefore conditional; library correctness for nested modals is not.** CommandPalette's own guard reduces accidental palette-over-modal creation but does not repair direct nested `lockBodyScroll` consumers.

#### Nested modals: what passes

With `document.body.style.overflow = 'scroll'`, two nested locks acquired outer then inner, released **LIFO**, actual source execution printed:

```text
nested hidden hidden
inner closed, outer active hidden
all closed LIFO scroll
```

Sequence tested:

```text
unlockInner(); pop inner;  // body hidden (outer active)
unlockOuter(); pop outer;  // body scroll (all closed)
```

Initial value is restored when nested locks release innermost first. LIFO nested modal close is correctly preserved.

#### Nested modals: actual failure

Same nested locks, released **out of order** (outer first while inner remains active, inner last), printed:

```text
nested hidden hidden
outer closed, inner active scroll
all closed out-of-order hidden
```

Counterexample:

```ts
document.body.style.overflow = 'scroll';
const unlockOuter = lockBodyScroll(); // saves scroll, sets hidden
const unlockInner = lockBodyScroll(); // saves hidden, sets hidden

unlockOuter();                        // restores scroll while inner active
// inner still open; body scroll not locked
unlockInner();                        // restores hidden after inner closes
// no locks remain; body remains hidden
```

Even when final restoration eventually occurs, out-of-order release can prematurely restore `overflow` while another lock is active. Final all-closed state can be `hidden`, or final `hidden` while inner active then hidden after inner close, depending close sequence. The correct invariant is:

```text
if any locks remain active -> hidden
if no locks remain active -> restore the value captured before the first lock
```

The current implementation only happens to satisfy that invariant for perfectly nested LIFO release.

#### Related failure modes

- If an outer lock's `previous='scroll'`, inner's `previous='hidden'`, closing outer first temporarily restores scroll; inner cleanup later restores hidden. This matches measured output.
- If app CSS had `document.body.style.overflow=''` or `'auto'`, first-lock previous value would be that string and would only be restored if release order remains LIFO.
- `popOverlay` can remove non-top overlays independently; scroll locks have no matching arbitrary-order support.
- No test covers nested `lockBodyScroll`, non-empty previous value + nested restore, out-of-order release, exception safety, or scroll-position preservation. React effect cleanup order for a particular nested modal tree would need a runtime test; this review proves the helper's contract limitation, not that current LearnPage produces out-of-order close.

#### Reproduction sketch

Use the counterexample above. No repository test was written. To test actual React nested modals, render two nested `NeuModal`s sharing `document.body`, close outer while inner remains mounted/open and then close inner, inspect `document.body.style.overflow`, and also test inner-first LIFO as a control. Check actual scroll position separately only if “scroll restore” means `scrollTop`, because `lockBodyScroll` does not attempt it.

#### What would need resolution (not applied)

Replace independent previous-value closures with shared lock counting/token tracking: first lock saves original overflow; nested locks only increment depth; only final release restores original. Release by lock id in arbitrary order must not restore until all remaining locks are released. Add LIFO and out-of-order nested tests, non-empty previous overflow, exception cleanup, and (if required) scroll-position restoration. Actual app exposure should be verified before severity is upgraded.

---

### F5 — Medium / process — B5 conftest commit accidentally swept B4 foreign tests; confirmed in committed history, currently repaired in snapshot

**Snapshot:** incident exists in committed history; requested `a83cac7` already contains the corrective B4 implementation. No currently committed source defect from this incident was found at `a83cac7`. No commit was altered or reverted.

#### Conftest commit contents

Commit `3150b9d` (`refactor(tests): shared server conftest with canonical client builder`) is supposedly pure structural dedup. Its commit message says **“No assertion or coverage change; server suite exit 0.”** But `git show 3150b9d -- server/tests/test_auth.py` shows it also adds, outside the conftest change:

1. `test_attempt_limiter_prunes_expired_keys_before_eviction`
2. `test_attempt_limiter_capacity_evicts_least_recently_used`
3. `test_attempt_limiter_victim_counter_survives_while_attempted`

At `a83cac7`, these are at `server/tests/test_auth.py:320-356`. They reference APIs not part of B5:

- `AttemptLimiter.evictions`
- `_prune_all` behavior through public `try_record`
- LRU instead of FIFO
- expired-before-evicted
- victim protection while attempted

Only `server/tests/conftest.py` belongs to B5's stated conftest/client-builder scope; `server/tests/test_auth.py`, `test_contract.py`, `test_request_guard.py`, and `test_workspace.py` were modified to consume shared `make_client`, but B5 should not add B4's test half. B5's actual stat is **5 files, 67 insertions, 79 deletions**, including three B4 test additions.

#### B4 incident evidence

`.ua/swarm-2026-12-07/agents/B4-LIMITER/report.md`, `:101-129`, “Collision with a concurrent node (needs coordinator action),” documents:

- B4 temporarily applied its patch for permitted testing;
- B4 reverted `server/auth.py`;
- concurrent B5 committed `3150b9d`, sweeping B4's temporarily applied **test half** into HEAD;
- current HEAD at that moment had B4's three tests but no `evictions` / `_prune_all`;
- measured failures at that intermediate commit: `3 failed, 24 passed`, all `AttributeError: 'AttemptLimiter' object has no attribute 'evictions'`;
- test selection `git log -S prunes_expired_keys_before_eviction` identifies `3150b9d`;
- B4 remained uncommitted itself.

B4 commit `e6af6ff`, which follows B5 in history, is `fix(auth): prune expired buckets and LRU-evict with visible counter`. Its commit message explicitly says **“my B5 commit 3150b9d accidentally swept B4's temporarily applied tests into HEAD while its auth.py half had already been reverted, leaving 3 failing tests.”** It applies only `server/auth.py`; measured result `27 passed (was 24 passed, 3 failed)`. B4 source at `a83cac7` includes `evictions`, `_prune_all`, `_bucket`, and insertion-order refresh; see `server/auth.py:73-108`, `:117-129`. Thus `a83cac7` as a whole passes because later corrective work landed, but **B5's own commit did contain foreign work**, contrary to its commit message.

Required B4 tests must not be “made harmless” by removing assertions. They test real intended B4 behavior. Correct process is commit-partition discipline: never sweep shared-worktree temporary edits; check `git diff` immediately before commit; commit only owned paths; require `git show --stat` + `git show <file>` inspection; run the named test subset at the **individual commit**, not only after later repairs; coordinate one writer per shared path; revert only your own temporary edits, never another session's work; restore shared files byte-identically; and verify commit message claims against actual `git show`.

#### Reproduction sketch (read-only)

```sh
nice -n19 git show --stat 3150b9d
nice -n19 git show 3150b9d -- server/tests/test_auth.py | grep -n 'AttemptLimiter\|evictions\|prunes_expired\|capacity_evicts\|victim_counter'
nice -n19 git log -S prunes_expired_keys_before_eviction --oneline -- server/tests/test_auth.py
nice -n19 git show e6af6ff --stat
# Executed read-only output above confirms B4 test half in B5 + separate B4 impl commit.
# To verify B5 in isolation, test `3150b9d` in a separately authorized disposable checkout;
# no checkout or source write was performed for this review.
```

#### Foreign work at current observation

At intake, tracked worktree was clean at `a83cac7`; after concurrent session activity, observed tracked HEADs `f9b1df5` and final `80abab1`. Currently observed concurrent session directories include `C1-OVCHARTS`, `C2-BLACKBODY`, `C3-RETENTION`, `C4-GRAZING`, `C5-TRUNC`, `C6-KATEX`, `C7-VERIFY`, and `C8-REVIEW`. At a `git status` check, untracked entries included concurrent `C6-KATEX/` + `C7-VERIFY/` + `C8-REVIEW/`. No foreign untracked work was committed by B5. Nothing except this C8 report was written by this review.

---

## Condition-by-condition verification

### (a) `resetAll -> restoreBackup` backup-slot interaction — **BUG F1 + F2; reset preservation itself correct at `resetAll`**

Target code read in full:

```text
restoreBackup
  -> localStorage.getItem(PRE_RESTORE_KEY)
  -> JSON.parse(raw) [syntax check]
  -> importState(raw, { replace: true })
      -> JSON.parse(json)
      -> hydratePersisted(parsed)
      -> backupBeforeRestore()
          -> rawCurrent = exportState()
          -> localStorage.setItem(PRE_RESTORE_KEY, rawCurrent)
          -> readback === rawCurrent
      -> useDashboard.setState(...restored...)
```
- `resetAll`
  ```text
  writeVerifiedPreRestoreBackup()
    -> rawOriginal = exportState()
    -> localStorage.setItem(PRE_RESTORE_KEY, rawOriginal)
    -> readback exact + hash + JSON record checks
  -> cancel persist
  -> remove RESET_KEYS, not PRE_RESTORE_KEY
  -> apply reset
  ```
- `resetAll` uses `writeVerifiedPreRestoreBackup`, `:1260-1271`, not `backupBeforeRestore`; both write the same key.
- `PRE_RESTORE_KEY` = `${STORAGE_KEY}.pre-restore`; legacy key = `${LEGACY_STORAGE_KEY}.pre-restore`.
- `importState` receives `raw` by value; first restore can apply original data while the persistent source slot is overwritten. Immediate restore success does not imply source-slot preservation.
- Actual target reproduction printed `first true current has ORIGINAL true slot byte-identical false slot has ORIGINAL false`, then `second true current has ORIGINAL false`.
- Concurrent observed `f9b1df5` source-preservation check passed on current source. Target finding remains confirmed at requested `a83cac7`.

### (b) B1 `restoreBackup` pre-existing backup + `importState backupBeforeRestore` — **BUG F1**

- Source slot `.pre-restore`, current state, restored source, reset snapshot, and `backupBeforeRestore` output all contend for one key.
- `backupBeforeRestore` writes current state to `PRE_RESTORE_KEY`; `restoreBackup` read pre-existing source from `PRE_RESTORE_KEY`; `importState` has no exclusion.
- Source is not overwritten **before `importState` receives it**; it is overwritten **inside `importState`, after `restoreBackup` reads it**. First in-memory output can succeed; persistent source backup is lost.
- Failed `backupBeforeRestore` does not imply source `.pre-restore` unchanged. Failed verification can leave newly written current data, a trailing/mismatched value, or other storage-dependent contents; no old-slot rollback exists.
- Valid corrupt JSON returns before `backupBeforeRestore`; invalid recognized-data shape returns before `backupBeforeRestore`; future schema returns before `backupBeforeRestore`. F1 requires valid restorable source reaching `importState`. Corrupt source itself need not clobber current state, matching existing tests, but preservation of corrupt `.pre-restore` on invalid input is not relevant; corrupt source test does not inspect slot.
- `droppedFields` can return `ok:true` with dropped fields after `backupBeforeRestore`; source slot has still been replaced.
- Concurrent `f9b1df5` implements `backup:false` for restore-from-own-source. It preserves source but cannot also store current state in `PRE_RESTORE_KEY`; separate slot or revised contract remains necessary for stronger semantics.

### (c) A3 reset `.pre-restore` vs legacy `.pre-restore` deletion list — **CORRECT AT RESET TIME**

`RESET_KEYS`, target `webapp/src/store/useDashboard.ts:1273-1283`, currently contains:

```ts
STORAGE_KEY,                                  // astrophysics-dashboard-v3
LEGACY_STORAGE_KEY,                           // astrophysics-dashboard-v2
backupKey(STORAGE_KEY),                       // v3.backup
backupKey(LEGACY_STORAGE_KEY),                // v2.backup
`${backupKey(STORAGE_KEY)}.prev`,             // v3.backup.prev
`${backupKey(LEGACY_STORAGE_KEY)}.prev`,      // v2.backup.prev
`${LEGACY_STORAGE_KEY}.pre-restore`,          // v2.pre-restore only
"astrophysics-theme",
"astrophysics.srs.v1",
"astrophysics.srs.v1.corrupt",
"astrophysics-study-activity-v1",
"astrophysics-focus-timer-v1",
```

- **Present:** `${LEGACY_STORAGE_KEY}.pre-restore` = `astrophysics-dashboard-v2.pre-restore`.
- **Absent / preserved:** `${STORAGE_KEY}.pre-restore` = `astrophysics-dashboard-v3.pre-restore` = `PRE_RESTORE_KEY`.
- `PRE_RESTORE_KEY` is preserved because `writeVerifiedPreRestoreBackup`, `:1260-1271`, has just verified current pre-reset state in it.
- Commit `2ac6f2f` shows baseline entries `` `${STORAGE_KEY}.pre-restore`, `${LEGACY_STORAGE_KEY}.pre-restore`, `` replaced by only `` `${LEGACY_STORAGE_KEY}.pre-restore`, ``.
- `.ua/swarm-2026-12-07/agents/A3-RESETGATE/report.md`, `:23-26`, `:68-69`, `:119-120`, records “drop only `${STORAGE_KEY}.pre-restore`” / “retain v3 slot, legacy v2 slot still deleted.”
- `removed` records `removeItem` calls, not proof a key existed before reset. `removeItem` for an absent legacy key normally does not throw. Failed removals are named in `failed`.
- Condition (c) itself passes. F1/F2 concern what happens after reset, not an error in this deletion list.

### (d) `OverviewPage` toast removal; Sonner still used — **CORRECT; no orphaned package removal**

Target commit `4bab5e2`, `webapp/src/pages/OverviewPage.tsx`:

- removes `import { toast } from "sonner";`;
- adds `useNavigate`, `const navigate = useNavigate()`;
- **Exportovat**, `:251-258`, changes `toast.info("Export dat najdeš v Nastavení")` to `navigate("/settings")`;
- **Importovat**, `:259-266`, changes `toast.info("Import dat najdeš v Nastavení")` to `navigate("/settings")`;
- no `toast` reference remains in `OverviewPage`.

Sonner remains actively used in `a83cac7`; do **not** remove `"sonner": "^2.0.8"` from `webapp/package.json`, target `:35`, or its lock entry:

- `webapp/src/App.tsx`, `:6`, `import { Toaster } from "sonner"`; `:71-77`, rendered `<Toaster position="top-center" theme={...} closeButton richColors ... />`;
- `webapp/src/components/AccountSection.tsx`, `:2`, `toast`; `toast.success`, `:52`; `toast.info`, `:167`, `:173`;
- `webapp/src/lib/pwaUpdate.ts`, `:1`, `toast`; `toast(...)`, `:61-80`, `toast.dismiss(UPDATE_TOAST_ID)`, `:97`;
- `webapp/src/store/useDashboard.ts`, `:2`, `toast`; `toast.error`, `:835`, `:1035`;
- `webapp/src/lib/__tests__/pwaUpdate.test.ts`, `:4`, mocks Sonner for those paths.
- Full Vitest run includes Sonner consumers.

### (e) Conftest sweep / foreign work — **INCIDENT CONFIRMED; current snapshot repaired; process risk remains**

See F5. Condition (e) is not a currently failing test at `a83cac7`. It **is** a confirmed committed-history violation: B5 commit `3150b9d` added B4 tests in `server/tests/test_auth.py` while B4's `server/auth.py` implementation was absent; B5's “no assertion or coverage change” claim was false; B4 `e6af6ff` later added the implementation and corrected HEAD. B4 report and B4 commit message provide matching evidence. Later currently observed concurrent `f9b1df5` commit message itself says a “foreign B5 sweep” occurred, reinforcing the shared-worktree risk. The B4 incident lesson is verified, not inferred from name.

B5's shared conftest itself is small: `server/tests/conftest.py`, target `:10-18`, `make_client(env)` merges `DATABASE_URL`, caller env, then forces `COOKIE_SECURE=false`; `client`, `:21-24`, registration-enabled fixture. The condition checked was commit partition, not re-litigation of B5 test equivalence.

### (f) Service-worker patch correctness — `/api` decode loop — **CHECKS OUT; bounded semantics preserved**

Target `webapp/public/sw.js`, `:39-52`; patch commit `84f15d4`. The relevant algorithm is reproduced accurately:

```js
let apiPath = url.pathname;
for (let i = 0; i < 3; i++) {
  let decoded;
  try { decoded = decodeURIComponent(apiPath); } catch { break; }
  if (decoded === apiPath) break;
  apiPath = decoded;
}
apiPath = apiPath.toLowerCase();
if (url.origin === self.location.origin &&
    (apiPath === '/api' || apiPath.startsWith('/api/'))) return;
```

#### Line-by-line correctness

- Runs only for `GET`; non-GET requests are returned at `:41`.
- `new URL(request.url)` produces parsed `url.pathname`; query/hash are not part of pathname.
- `decodeURIComponent(apiPath)`, not `decodeURI`, is used. `%2F`, `%2f`, `%61`, `%41`, `%50`, `%49`, `%25`, etc. can decode; decoding is case-insensitive inside percent escapes because `decodeURIComponent` accepts both hex cases.
- `try/catch { break; }` catches malformed percent escapes such as `%`, `%2`, `%zz`, invalid UTF-8 sequences, and other `URIError`s. On failure, `apiPath` retains the last successfully assigned value; `catch break` exits before reading `decoded`; no exception escapes `fetch`.
- `if (decoded === apiPath) break` terminates stable/fixed-point input.
- `decoded` cannot be read uninitialized: `decodeURIComponent` either returns a string assigned to `decoded` or throws; `catch` breaks rather than falling through.
- Hard bound `i < 3` means at most three decode passes; no infinite loop. Fourth-pass encodings remain encoded. The V-SW-1 report, `:108-112`, explicitly records triple-plus encodings beyond three passes as residual; this review verified `/api%252fauth`, `/api%25252fauth` match, `/api%2525252fauth` does not. Whether four passes should be supported is a contract question, not a correctness flaw in the implemented max-3 loop.
- Assignment `apiPath = decoded` uses the newly decoded string. Final `apiPath.toLowerCase()`, not locale-sensitive `toLocaleLowerCase`, is safe. It can only broaden matching; it cannot hide an API request behind lowercase; over-bypassing cache is safe.
- API matching is exact `/api` or prefix `/api/`, not `/apix`, `/api-auth`, `/api%...` after decode unless it actually decodes to `/api` or `/api/`. `startsWith('/api/')` correctly includes `/api/`. 
- Same-origin `url.origin === self.location.origin` remains required. Cross-origin `/api`, `//api`, `//evil`, etc. cannot match merely because decoded path starts `/api`; protocol/host changes caused by URL-parser treatment of backslash happen before this check. Cross-origin `/api` would not poison this cache.
- Bypass only skips Service Worker `respondWith`; it does not rewrite the request URL sent to network. Overmatching sends more requests to network; it does not make `/api%zz` match `/api`.
- For `/api%3f...`, `/api%23...`, `/api%5c...`, `/api%2f...`, printed checks distinguish which actually decode into `/api` / `/api/`; no claim that every encoded separator matches. `/api%2fauth%2fme` does match `/api/auth/me`. Encoded backslash `%5c` is not assumed to be `/`.
- No `decodeURIComponent` exception can reach `e.respondWith`, cache, or network code from this loop. `new URL(request.url)`, which in valid Service Worker `FetchEvent`s is already a valid absolute URL, is outside this loop.
- Memory/CPU is bounded by at most three scans; input URL length is supplied by browser. No persistent state is mutated.

#### Actual instrumented output (subset)

```text
/api API bypass
/api/ API bypass
/api/auth/me API bypass
/api%2fauth%2fme API bypass
/%61pi/auth/me API bypass
/API/auth/me API bypass
/api%252fauth API bypass
/api%25252fauth API bypass
/api%2F API bypass
/api%zz cache/network handled (not API bypass)
/api%2 cache/network handled (not API bypass)
/api% cache/network handled (not API bypass)
/apix cache/network handled (not API bypass)
/api-auth cache/network handled (not API bypass)
/api%3fx cache/network handled (not API bypass)
/api%23x cache/network handled (not API bypass)
/api%5cx cache/network handled (not API bypass)
```
Separate output confirms `/api%3fx` is not mistaken for query syntax after percent decoding; literal `?` / `#` formed after decoding `%3f` / `%23` are still inside `url.pathname`, and `/api%3fx` does not equal `/api` or start `/api/`. (A literal `?x` or `#x` appended to `/api` in a URL would be query/fragment and would match `/api`, as URL parsing normally provides.)

#### Service-worker conditions checked around decode loop

- `CACHE`, `SHELL`, `RUNTIME_MAX`, cache-first branch, navigation branch, fonts branch are not reached for matching API requests because matching API returns early.
- API comments match behavior; no cache API response is stored.
- `notificationclick`, `:108-123`, separately rejects cross-origin and non-http(s); emits canonical `pathname + search + hash`; rejects `//evil`, `/\evil`, `javascript:`, `data:`, `https://evil`, `http(s)` cross-origin, malformed URLs. Target V-SW-1 report `:67-96` records measured tables. No defect in the requested decode-loop correctness was found.
- `push`, `:91-106`, uses weaker preliminary filtering (`startsWith('/')`, `!startsWith('//')`, no backslash rejection), but matching `notificationclick` rejects `/\evil`, `/\t/evil`, `//evil`, etc. before `client.navigate` / `clients.openWindow`. It may store harmless data that is rejected at the actual sink. Condition (f) did not require patching push.
- **Full browser Service Worker runtime was not exercised in this read-only review.** Correctness above is source proof + Node/jsdom URL measurements + Node simulation of actual `sw.js` `fetch` listener + Node syntax verification performed by repository history; repo V-SW-1 history records `node --check`. The full Vitest run does not prove a real browser Service Worker.
- No repo test in target names `api%2f`, `%61pi`, `API`, malformed `%`, `notificationclick`, or these decode cases. Condition (g) separately covers test strength; condition (f) finds implementation correctness, not automatically regression-test completeness.

### (g) Https-only conversion test strength — **INSUFFICIENT; plus actual slash-prefix classification hole F3**

Requested target commit `844300f`, `webapp/src/store/__tests__/utils.test.ts`, `safeWebUrl`, `:29-40`. Conversion sites are `webapp/src/lib/utils.ts`, target `:30-39`, and `webapp/api/research-radar.js`, `:4-13`. The A2 report `.ua/swarm-2026-12-07/agents/A2-URLSCHEME/report.md` says absolute external URLs are https-only and `/...` path-only stays allowed; it lists checks performed then, but current target test does not cover all bypass shapes.

#### What current test does prove

- `https://example.com/x` passes unchanged.
- explicit absolute `http://example.com` returns `null`.
- `/local/path` passes unchanged.
- `javascript:alert(1)`, mixed-case `JaVaScRiPt:alert(1)`, leading-whitespace `javascript`, `data:`, invalid `not a url`, `undefined`, `null`, `''` rejected.
- It changed an old explicit `http://example.com -> 'http://example.com/'` positive to `http://example.com -> null`; it removed no test. But the test title alone does not make it strong.
- Full Vitest at observed HEAD passes; that only shows current expectations, not rejection of untested shapes.

#### What current test does not prove

- explicit absolute `http://` vs `https://`, case, leading/trailing whitespace, query/hash, credentials, invalid host, mixed `http` + dangerous scheme confusion;
- `http://evil`, `HTTP://evil`, `http://evil/@https`, `https://evil`, `https://evil@...`, `https://@...`, `https://evil` + dangerous scheme; explicit `https` positives are only `https://example.com/x`;
- scheme-relative `//evil`, `//evil/x`, `//https://evil`, `/\evil`, `/\t/evil`, `/\n/evil`, `/\r/evil`, `/\f/evil`, `/%5cevil`, `/%2fevil`, `/\evil@app`, `/\app@evil`; only `/local/path`;
- `javascript`, `JaVaScRiPt`, `data`, `vbscript`, `file`, `blob`, `about`, `mailto`, `ftp`, `ws`, `wss`, `http`, `https` scheme confusion beyond current checks;
- `trimmed` padded absolute `http://`, not only padded `javascript`;
- rendered `<a href>` resolution / actual destination origin, rather than only `safeWebUrl` return;
- path-only negative cases `'/\evil'`, `'//evil'`, `'/\t/evil'`, `'/\n/evil'`;
- serverless `api/research-radar.js` has no test;
- live rendered target scheme + origin for protocol-relative URLs;
- `http` rejection at **both** duplicated conversions independently.

Some listed scheme names (`vbscript`, `file`, `blob`, `mailto`, `ftp`, `ws`, `wss`, `about`, `http`, `https`) are **not separately tested**; they are not separately claimed to be exploitable. Only F3's actual outputs listed there are claimed. No claim is made that currently explicit `http://` or `https://` protocol checking is inverted. **Confirmed bug in F3:** early `trimmed.startsWith('/')` short-circuits URL classification and permits actual measured cross-origin forms. **Confirmed test-strength gap:** tests check absolute http rejection + one safe `/` positive, but not this bypass. This finding does not require `safeWebUrl('http://...')` to be accepted or any absolute `http` test to fail at present; it shows current tests would not catch F3.

---

## Verification

### Full read-only test runs at observed checked-out HEAD `f9b1df5`

Target-specific reproduction separately checked `a83cac7`. Because concurrent HEAD advanced, no claim is made that these full-suite counts were run at requested `a83cac7`. No source checkout was changed. Test output caches were suppressed for these checks where supported (`PYTHONDONTWRITEBYTECODE=1`, `-p no:cacheprovider`; read-only source constraint).

#### Frontend

Command, run in `webapp/`:

```sh
nice -n19 npx vitest run --maxWorkers=1
```

Actual output:

```text
DEPRECATED  `test.poolOptions` was removed in Vitest 4. All previous `poolOptions` are now top-level options. Please, refer to the migration guide: https://v4.vitest.dev/guide/migration#pool-rework

 RUN  v5.1.2 /Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad/webapp


 Test Files  17 passed (17)
      Tests  243 passed (243)
   Start at  20:12:29
   Duration  13.75s (import 42%, environment 35%, tests 13%, setup 7%, transform 1%)

     Import  56 modules were evaluated 87 times · 5.23s total, 45% of tracked time
       ~1.86s faster with isolate: false — shared modules are evaluated once per worker instead of once per file
       learn more: https://vitest.dev/guide/improving-performance#test-isolation
```
Actual output says import time **5.23s** in this run; the percentage breakdown includes import/environment/tests/setup/transform. No test failed.

The requested `npx vitest run --maxWorkers=1` form was run with `nice -n19`. Source edits were not made.

#### Server

Core requested test selection, run at repository root:

```sh
pytest server/tests -q
```

Actual read-only verification command used:

```sh
nice -n19 env PYTHONDONTWRITEBYTECODE=1 \
  /Users/dawe/Developer/AstroPhysics/.venv/bin/python \
  -m pytest server/tests -q -p no:cacheprovider -o addopts=""
```

`-o addopts=""` removes project `-q` duplication only to expose the final count; `-p no:cacheprovider` + `PYTHONDONTWRITEBYTECODE=1` prevent cache writes; `nice -n19` is CPU discipline. The test selection and `-q` are unchanged.

Actual output (a separate verification rerun; time differs between runs, no test failed):

```text
........................................................................ [ 75%]
.......................                                                  [100%]
=============================== warnings summary ===============================
../../.venv/lib/python3.14/site-packages/fastapi/testclient.py:1
  /Users/dawe/Developer/AstroPhysics/.venv/lib/python3.14/site-packages/fastapi/testclient.py:1: StarletteDeprecationWarning: Using `httpx` with `starlette.testclient` is deprecated; install `httpx2` instead.
    from starlette.testclient import TestClient as TestClient  # noqa

../../.venv/lib/python3.14/site-packages/starlette/testclient.py:53
  /Users/dawe/Developer/AstroPhysics/.venv/lib/python3.14/site-packages/starlette/testclient.py:53: DeprecationWarning: The anyio.abc.BlockingPortal alias is deprecated, use anyio.from_thread.BlockingPortal instead.
    _PortalFactoryType = Callable[[], AbstractContextManager[anyio.abc.BlockingPortal]]

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
95 passed, 2 warnings in 4.06s
```

Measured counts: **95 passed**, **2 unrelated dependency deprecation warnings**, **4.06 s** for this run. An earlier identical full run reported `95 passed, 2 warnings in 8.44s`. The shorter requested `nice -n19 ... -m pytest server/tests -q -p no:cacheprovider` run (without `-o addopts=""`) also passed; project `addopts=-q` suppresses the final count in that form. Both actual runs at observed HEAD had no failures. Earlier target-specific in-memory checks at `a83cac7` are separate from these full-suite outputs.

### Git state checks

- `git diff --exit-code` + `git diff --cached --exit-code`: no tracked source modifications.
- `git status --porcelain=v1`: tracked tree clean; untracked concurrent `C6-KATEX/` + `C7-VERIFY/` + this `C8-REVIEW/`; no temporary test or reproduction file.
- Only permitted new file written by this review: `.ua/swarm-2026-12-07/agents/C8-REVIEW/report.md`.
- No commit, push, checkout, reset, clean, stash, install, generated-source update, test snapshot update, or temporary test file.

---

## Final disposition

**Not safe to claim F1/F2/F3/F4 are absent at requested snapshot `a83cac7`.** Core verified findings are F1 High, F2 Medium-High, F3 Medium, F4 Medium. F5 records a confirmed committed-worktree process incident, currently repaired. Conditions (c), (d), and Service Worker `/api` decode-loop correctness are verified negative findings. Condition (g) test strength is insufficient; F3 is an actual implementation flaw, not merely missing coverage. **Full-suite green at observed concurrent HEAD `f9b1df5` does not disprove reproduced target-snapshot findings.** Concurrent `f9b1df5` appears to fix F1's source-slot loss on `restoreBackup`, but F2 and F3 remain reproduced at that HEAD; no reviewer action beyond flagging was taken.
