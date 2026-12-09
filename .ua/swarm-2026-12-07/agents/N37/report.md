# N37 — Backup restore (static audit)

- Node: N37 `papers/astrophysics-roadmap.tex:181-182` — "Verified recoverable backups";
  scope rotating backups; verified backup; reset; corrupt input; retention.
  Acceptance: backup verified before destructive replacement; oldest-first retention;
  corrupt backup preserved; no data loss. Verification named: Vitest; failure injection;
  restore test; retention test. Stop rule: stop if recovery cannot be proven.
- Contract: `papers/astrophysics-provenance.tex:64` — "Migrations are versioned. Fail
  closed on unknown shapes, corrupt data, partial writes and verified-backup failure.
  Rotation must retain recoverable previous versions." Plus `:61` atomic writes.
- Method: static read-only audit at HEAD `64bb245` (worktree `.worktrees/pwa-ipad`).
  No server, browser, install, or gates run. All line refs are `file:line` in this
  worktree. Scenarios below are code-path traces, not observed incidents.
- Destructive semantics are **not decided here**: every product choice is a `Q-DEL-*` /
  `Q-RET-*` flag for the user/coordinator.

## N36 boundary (cross-check)

- N36 owns (`roadmap.tex:179`): `SCHEMA_VERSION`, hydration, fail-closed shape
  validation, unknown-shape rejection, dropped-field report, v2→v3 migration/rollback.
  In code: `hydrateList`/`hydratePersisted` (`useDashboard.ts:760-795`), `SCHEMA_VERSION`
  (`:797`), `droppedFields` (`:802-816`), legacy merge (`:859-862`), import pre-checks
  (`:1154-1160`).
- N37 owns (`roadmap.tex:182`): backup slots, rotation order, verified-backup gate,
  corrupt-payload preservation, reset, retention/quota, restore atomicity. In code:
  `rotateRawBackup`/`readKey` (`:818-856`), `backupBeforeRestore` (`:1192-1200`),
  `resetAll`/`RESET_KEYS` (`:1202-1225`), persist path (`:1004-1060`).
- Joint surface (single writer, sequenced N36→N37 per `roadmap.tex:225`):
  `importState` (`:1152-1169`) — validation order and dropped-field reporting are N36;
  backup-before-apply ordering and post-apply durability are N37.
- Dependency state at audit time: `.ua/swarm-2026-12-07/agents/N36/` does not exist in
  this worktree, so N36 correctness (e.g. whether `droppedFields` is complete) is
  **unverified here**, not assumed. This audit only checks that whatever N36 validates,
  N37 backs up before applying and persists durably after.
- Consumers, not owners: sync pull gate (`syncStore.ts:64-71`) is the N38 consumer of
  the `backupBeforeRestore(): boolean` contract; server snapshot retention is N41 and
  must not be conflated with local slots below.

## Already fixed since W4 FINDINGS (re-verified, dropped as findings)

- Write-once backup (old SC3/PE3): now depth-2 rotation, `useDashboard.ts:820-827`.
- Import without backup (old PE2/SC7) and unreported drops: gate at `:1161-1163`,
  `dropped` reported `:1164-1165`, surfaced `SettingsModal.tsx:172-173`.
- Unverified pre-restore backup on sync pull (old SY1): `backupBeforeRestore` returns
  read-back equality (`:1196`); pull aborts on false (`syncStore.ts:64-70`).
- `resetAll` keeping backups (old PE7/SC5): `RESET_KEYS` now includes both `.backup`
  slots, `.prev` slots and `.pre-restore` (`:1204-1206`); seeds are not re-persisted
  because `applyingExternal` suppresses the subscriber during `setState` (`:1222`,
  `:1055`). Applied in `2505345`.
- SRS corrupt silently discarded (old LN7): `backupCorruptSrs` exists (`srs.ts:64-71`),
  covered by `srs.test.ts:34-44`. Residual gaps are finding M2 below.

## Backup inventory (all mechanisms)

| mechanism | slots / keys | written by | verified how | read back for restore? |
|---|---|---|---|---|
| corrupt/lossy-read rotation | `${key}.backup` + `${key}.backup.prev`, per key (v3 `:74`, v2 `:75`) → ≤4 payloads | `rotateRawBackup` `:820-835`, called from `readKey` `:849,853` | only `.backup` read-back (`:827`); `.prev` write unverified (`:824` catch-swallowed) | **never** — no reader anywhere (grep: only writer `:822-827`, verify `:827`, reset delete `:1204-1205`) |
| pre-restore backup | `${STORAGE_KEY}.pre-restore` single slot (`:1195`); legacy twin listed in reset (`:1206`) but never written | `backupBeforeRestore` `:1192-1200` | read-back string equality (`:1196`) | **never** — no reader; exports are `store/index.ts:7-10` (`exportState` = live state) |
| SRS corrupt backup | `astrophysics.srs.v1.corrupt` single slot (`srs.ts:26,67`) | `loadSrsStore` `:81,92` | none (write failure swallowed `:68-70`) | **never** |
| manual file export | user-downloaded JSON (`SettingsModal.tsx:158-166`) | `exportState` `:1125-1143` | n/a | yes, via file import `:168-181` — the only working restore path |

## Rotation count and order

- Depth is exactly 2 per source key for corrupt rotation (`.backup` newest, `.prev`
  previous), 1 for `.pre-restore`, 1 for SRS corrupt. No named constant, no timestamps,
  no index — order exists only as slot position.
- Shift order in `rotateRawBackup`: read current `.backup` (`:822`); if distinct and
  non-null, overwrite `.prev` with it (`:824`) — this is the implicit oldest-first
  prune (the old `.prev` content is evicted at this moment); then overwrite `.backup`
  with the new raw (`:826`); then verify `.backup` (`:827`). Dedupe: identical raw
  skips the shift (`:823`), so repeated boots over the same corrupt main key do not
  evict `.prev` with duplicates — verified positive.
- Prune trigger is only the next distinct corrupt/lossy read. Nothing prunes by age or
  bytes; `.pre-restore` and SRS `.corrupt` are overwritten in place, never aged out.
- Order defect: the `.prev` shift is written **before** the new `.backup` is verified,
  and its failure is swallowed (`:824`). Return `true` therefore does not prove the
  previous version was retained — see finding H1.

## Findings by severity

### Critical

- **C1 `resetAll` has no verified-backup gate and deletes the backups.** `resetAll`
  (`:1215-1225`) clears the persist timer/pending state (`:1216-1218`), removes every
  `RESET_KEYS` entry including `.backup`, `.backup.prev`, `.pre-restore` for both
  schema keys (`:1202-1206`), then unconditionally `setState(defaultPersistedState())`
  (`:1223`). No `backupBeforeRestore()` call exists on this path (sole caller
  `SettingsModal.tsx:183-186` is only `window.confirm`). This is the one destructive
  op roadmap `:182` ("backup verified before destructive replacement") most clearly
  covers, and it is the only one without the gate: manual import (`:1161`) and sync
  pull (`syncStore.ts:64` + `:1161`) both gate. Whether reset should retain a verified
  pre-reset backup or erase backups too is a privacy/product choice → **Q-DEL-1**, but
  the current code silently chooses erase-everything-including-recovery.
- **C2 Backups are write-only; recovery cannot be proven (roadmap stop rule).**
  No code reads `.backup`, `.backup.prev`, `.pre-restore`, or SRS `.corrupt` contents
  to restore them (inventory table; `store/index.ts:7-10` exports no restore-from-slot
  function). "Verified" currently means read-back equality at write time (`:827`,
  `:1196`), not demonstrated restorability. Recovery today requires manual
  localStorage extraction. Per `roadmap.tex:182` stop rule this node cannot claim
  acceptance until a restore path exists and is tested → **Q-RET-2** (expose restore
  UI/API or accept manual recovery as the contract).

### High

- **H1 Rotation can report success while losing the previous backup.** `.prev` write
  failure is caught and ignored (`:824`); the return value checks only `.backup`
  (`:827`). Quota failure during the shift therefore still returns `true` after the
  main slot overwrites the sole previous copy. Compounding: both callers ignore the
  boolean entirely (`:849`, `:853`), proceeding with seed/partial state regardless;
  the corrupt raw's only remaining copy is then the main key, which the next
  successful persist overwrites (`:1021`) with no rotation on the write path.
- **H2 Restore durability: `importState` returns `ok:true` before anything is
  persisted.** Sequence: backup gate (`:1161`) → in-memory `setState` (`:1163`) →
  `dropped` computed (`:1164`) → return (`:1165`). Disk writes are debounced 150 ms
  via the persist subscriber (`:1054-1060`, `:1039-1052`); reload/crash inside that
  window (pagehide flush `:1084` is best-effort, its result ignored) loses the import
  while disk still holds the pre-import state. If the eventual `persistNow` fails
  (quota — see H5), retries cap at 5 (`:1048`) and the in-memory import still showed
  as successful. Provenance `:61`/`:64` atomicity is therefore in-memory only.
- **H3 `resetAll` failure paths are silent and partial by construction.** Per-key
  `removeItem` errors are swallowed (`:1219-1221`), failures are not aggregated, the
  function returns `void` (`:1215`), and seeds are applied regardless (`:1223`).
  A removal that throws leaves that key on disk (dashboard keys resurrect on reload;
  backup keys linger indefinitely) with no user signal; caller shows no status
  (`SettingsModal.tsx:185`). Contrast the codebase's own better pattern:
  `resetSrs(): {ok}` (`srs.ts:190-197`) consumed as keep-old-state-on-failure
  (`LearnPage.tsx:120-124`, status `:149`).
- **H4 Cross-tab destructive paths bypass the gate and rotation.** (a) External
  deletion of `STORAGE_KEY` makes this tab `setState(defaultPersistedState())`
  seeds (`:1092-1095`) with no backup — guarded only by `pendingState` (`:1093`).
  (b) External corrupt value: JSON/hydration failure is silently ignored (`:1113-1115`),
  no `rotateRawBackup`, and this tab's next persist overwrites it (`:1021`).
  (c) Tab with `pendingState` ignores the reset event (`:1093`) and later persists its
  pending state over the other tab's reset — resurrection race. All code-traced.
- **H5 Retention has no byte budget; backups compete with the writes they protect.**
  Worst case holds up to ~7 full dashboard payloads: v3 main + v2 legacy (until first
  successful persist removes it, `:1022`) + `.backup`/`.prev` ×2 keys + `.pre-restore`.
  `.pre-restore` stores pretty-printed export (`:1142`, `JSON.stringify(payload, null, 2)`)
  vs compact main write (`:1021`), so backup copies are the larger form. No
  `navigator.storage.estimate()` call exists in `webapp/src` (grep: 0 hits for
  `storage.estimate`/`QuotaExceeded`); the only byte cap is the remote-push
  `MAX_REMOTE_BYTES = 512 KiB` (`syncStore.ts:7,93`), which does not bound local
  persist/backup size. Failure ordering is perverse: a succeeding
  `backupBeforeRestore` can itself exhaust quota so the following debounced
  `persistNow` fails (H2), and a failing backup blocks import/pull fail-closed
  (`:1161-1162`, `syncStore.ts:64-70`) exactly when data is largest. Slot counts/byte
  caps are a product decision → **Q-RET-1**.

### Medium

- **M1 `backupBeforeRestore` backs up in-memory state, not disk state.** It exports
  `useDashboard.getState()` (`:1194` via `:1126`), which can diverge from the main key
  in the debounce window, after capped persist retries (`:1048` leaves `pendingState`
  set), or after a corrupt boot — where in-memory is seeds (`:1070-1075`), so the
  gate overwrites a previously good `.pre-restore` with a seed backup before an
  import. For the setState-replacement it precedes, in-memory is arguably the right
  source; the seed-overwrite trace is the harmful case. Verification is string
  equality only (`:1196`) — proves write round-trip, not parse/hydrate equivalence.
- **M2 SRS corrupt handling is depth-1, unverified, silent.** `backupCorruptSrs`
  overwrites the single `.corrupt` slot (`srs.ts:67`), swallows write failure
  (`:68-70`), shows no toast; load returns empty store (`:81-82`, `:92-93`) and the
  next progress save overwrites the main key (`:99`). A second distinct corruption
  evicts the first. Also asymmetric with dashboard reset: `resetSrs` alone keeps the
  `.corrupt` slot (`:192` removes only main) while `resetAll` deletes it
  (`useDashboard.ts:1209`) → **Q-DEL-2**.
- **M3 Silent corrupt-adjacent paths in `readKey`.** `getItem` throwing returns `{}`
  with no backup attempt and no toast (`:841-843`); empty-string raw is treated as
  missing (`:844`). Both fall through to seeds at init (`:1072-1075`) indistinguishable
  from a genuinely empty store.
- **M4 Pull gates twice, harmlessly.** `syncStore.ts:64` checks, then `importState`
  re-checks (`:1161`) and rewrites the same `.pre-restore` slot with the same
  in-memory export synchronously (no `await` between, `syncStore.ts:71`). Fail-closed
  both times; noted so N38 does not "fix" it into a single gate on the wrong side of
  validation. Test exists for the syncStore half only, mocked store
  (`syncStore.test.ts:119-132`); there is no direct `useDashboard` backup test file
  in `webapp/src` (find: no `useDashboard` test), and no rotation/`resetAll` test.

### Low

- **L1 Misleading recovery hint on corrupt backup failure.** Toast says export data in
  Settings (`:831`), but `exportState` exports live in-memory state (`:1126`) — after a
  corrupt boot that is seeds, not the backup slot. Same pattern in persist-failure
  toast (`:1027`), where export of in-memory pending state is at least the newest data.
- **L2 Dead legacy slot + incomplete reset scope.** `${LEGACY}.pre-restore` is in
  `RESET_KEYS` (`:1206`) but never written (only v3 at `:1195`) — harmless dead entry.
  `RESET_KEYS` (`:1202-1212`) omits other localStorage keys (language
  `lib/i18n/store.ts:10`, high-contrast `HighContrastToggle.tsx:15,26`, tour-done
  `onboarding.ts:33`, push subscription `push.ts:4`, dock usage/picks `DockBar.tsx:33-34`),
  while Settings copy promises "Smaže všechna data" (`SettingsModal.tsx:262`). Whether
  preference keys count as "data" for reset is **Q-DEL-3** (copy vs scope).
- **L3 Latent re-write after reset.** Mounted writers with their own effects can
  recreate removed keys after `resetAll` (e.g. `FocusTimer` persists on every
  state change, `FocusTimer.tsx:46-51`; theme effect `Shell.tsx:105` rewrites
  `astrophysics-theme` when `dark` flips to the seed default). `resetAll`'s callsite
  is Settings, where FocusTimer is not mounted, so this is a latent cross-store risk,
  not a traced user path.

## Verified positives (reuse these patterns)

- Gate ordering: import validates (parse, record check, newer-schema check, non-empty
  hydration) **before** backup (`:1154-1160` before `:1161`), so rejected files never
  clobber `.pre-restore`; backup verified **before** `setState` (`:1161-1163`); abort
  returns a Czech error with state untouched (`:1162`).
- Read-back verification on both dashboard mechanisms (`:827`, `:1196`); catch-all
  returns `false` fail-closed for the gate (`:1197-1199`).
- Dedupe in rotation (`:823`) prevents duplicate-shift eviction on repeated boots.
- Partial-loss detection triggers rotation while still returning the valid partial
  hydration (`:848-851`); corrupt JSON rotates then returns `{}` without throwing
  (`:852-855`); newer-schema fields trigger rotation on boot (`:813-814` via `:848`).
- `resetSrs` ok-flag + keep-old-state consumer (`srs.ts:190-197`, `LearnPage.tsx:120-131`)
  is the model `resetAll` lacks (H3).
- Persist retry with capped exponential backoff and pagehide/visibility flush
  (`:1048-1051`, `:1079-1089`) — bounds the H2 window in the common case, does not close it.

## Failure-scenario table (code-path traces, no invented incidents)

| # | trigger (code path) | path through code | outcome | evidence |
|---|---|---|---|---|
| S1 | quota throws on `.prev` shift only | inner catch swallowed → `.backup` overwritten → verify passes | previous backup lost; rotation returns `true`; oldest-first retention silently broken | `:824,826-827` |
| S2 | quota throws on `.backup` write after shift succeeded | outer catch → toast, `false`; caller ignores (`:853`) → seeds; next persist overwrites main | both previous `.prev` content and new corrupt raw lost; slots hold duplicates of old backup | `:826-834,853,1021` |
| S3 | crash after `setState` in import, before 150 ms debounce | disk = old state; `.pre-restore` = old state; import was reported ok | import lost on reload; no partial data, but success was false | `:1163-1165,1059` |
| S4 | import succeeds in-memory, `persistNow` quota-fails past retries | toast + retries cap `:1048`; `pendingState` retained | reload loses import; UI had shown success | `:1021-1030,1048-1051` |
| S5 | `removeItem` throws for one `RESET_KEYS` entry during reset | per-key catch → loop continues → seeds applied; return `void` | partial reset: surviving keys resurrect on reload or linger; user sees clean reset | `:1219-1223` |
| S6 | reset in tab A while tab B has `pendingState` | B ignores null storage event (`:1093`), later persists pending | pre-reset state resurrects in v3 main from tab B | `:1092-1099,1021` |
| S7 | corrupt boot, then user imports a file | readKey rotated corrupt raw to `.backup`; live state = seeds; gate exports seeds → `.pre-restore` overwritten | corrupt raw survives only in `.backup` (unreadable in-app); prior good `.pre-restore` lost | `:852-855,1072,1194-1195` |
| S8 | external tab corrupts main key | storage handler catch → ignore (`:1113-1115`); next local edit persists | corrupt external value overwritten without rotation; asymmetry vs boot path | `:1102-1115,1021` |
| S9 | second distinct SRS corruption | single `.corrupt` slot overwritten (`srs.ts:67`) | first corrupt payload unrecoverable; no signal | `srs.ts:64-71,81-92` |
| S10 | payload grows until backup+main exceed quota | backup gate fails → import/pull abort; or backup succeeds, persist fails (S4) | recovery blocked precisely at largest data; fail-closed but dead-ended, no prune/estimate path | `:1195-1199,1161-1162,1021` |
| S11 | legacy v2 removal fails after v3 write | inner catch (`:1022`) returns `true`; next boot merges v2 under v3 per-key (`:860-862`) | keys absent in v3 resurrect from stale v2 (N36 merge semantics, N37 trigger) | `:1021-1023,859-862` |
| S12 | `getItem` throws at boot (storage blocked) | `readKey` returns `{}` silently (`:841-843`) → seeds | unreadable existing data indistinguishable from empty; later persist may overwrite it | `:841-844,1072` |

## Open questions (flagged, never decided here)

- **Q-DEL-1** Reset semantics: (a) verified pre-reset backup retained (gate like
  import, backups survive reset), (b) erase everything incl. backups (current code,
  copy at `SettingsModal.tsx:262` matches), or (c) erase after explicit
  export-offer/checkbox? Determines whether C1 is a bug or a copy problem.
- **Q-DEL-2** Should SRS reset delete/retain `astrophysics.srs.v1.corrupt`
  (`srs.ts:192` retains; `useDashboard.ts:1209` deletes)? One semantics for both resets?
- **Q-DEL-3** `RESET_KEYS` scope: are preference keys (language, high-contrast, tour,
  push subscription, dock usage/picks — L2) inside "resetovat vše", or is the copy
  narrowed to dashboard data?
- **Q-RET-1** Retention budget: keep depth-2 corrupt + depth-1 pre-restore, or named
  constants with byte cap (e.g. prune `.prev` on quota error, `storage.estimate()`
  pre-check)? Values are user/product decisions.
- **Q-RET-2** Restore surface: in-app "restore last backup" (from `.pre-restore` /
  `.backup`) vs manual localStorage recovery as accepted contract? Roadmap stop rule
  ("recovery cannot be proven") makes C2 blocking until answered.
- **Q-RET-3** Corrupt-boot availability tradeoff: when rotation fails (S2), block with
  an error state preserving the corrupt main key, or proceed with seeds (current)?
  Preservation vs availability is a user choice, not an engineering default.

## Patch sketch by severity (not applied; shapes only)

```ts
// P0 — rotation must not overwrite .backup until .prev shift is VERIFIED (H1/S1,S2)
// useDashboard.ts:820-835 rotateRawBackup
const rotateRawBackup = (key: string, raw: string): boolean => {
  try {
    const prev = localStorage.getItem(backupKey(key));
    if (prev !== null && prev !== raw) {
      localStorage.setItem(`${backupKey(key)}.prev`, prev);
      if (localStorage.getItem(`${backupKey(key)}.prev`) !== prev) return false; // abort: .backup untouched
    }
    localStorage.setItem(backupKey(key), raw);
    return localStorage.getItem(backupKey(key)) === raw;
  } catch { toast.error(/* existing copy */); return false; }
};
// + readKey (:849,853): surface false — at minimum keep toast; blocking behavior per Q-RET-3.

// P0 — transactional restore: persist synchronously, roll back on failure (H2/S3,S4)
// useDashboard.ts:1152-1169 importState, after gate (:1161) and before ok:true
- useDashboard.setState(...); const dropped = droppedFields(...); return { ok: true };
+ const backupRaw = localStorage.getItem(`${STORAGE_KEY}.pre-restore`); // read before setState
+ useDashboard.setState(options?.replace ? { ...emptyPersistedState(), ...data } : data);
+ if (!persistNow(useDashboard.getState())) {
+   useDashboard.setState(hydratePersisted(JSON.parse(backupRaw))); // roll back in-memory
+   persistNow(useDashboard.getState());
+   return { ok: false, error: "Import se nepodařilo uložit do úložiště; stav byl vrácen." };
+ }
+ return { ok: true, dropped };
```
Note: because all steps are synchronous within one JS turn, no other tab code runs
mid-transaction in this tab; cross-tab races remain H4/storage-event territory.

```ts
// P1 — reset aggregate result + optional gate (H3/C1; gate shape per Q-DEL-1)
// useDashboard.ts:1215 resetAll(): void  ->  resetAll(): { ok: boolean; failedKeys: string[] }
- for (const key of RESET_KEYS) { try { localStorage.removeItem(key); } catch { /* ignore */ } }
+ const failedKeys: string[] = [];
+ for (const key of RESET_KEYS) { try { localStorage.removeItem(key); } catch { failedKeys.push(key); } }
+ if (failedKeys.length) { /* do NOT setState seeds; return { ok:false, failedKeys } */ }
// SettingsModal.tsx:183-186 consume result -> status line (mirror LearnPage.tsx:120-131 pattern).
// If Q-DEL-1=(a): first line is `if (!backupBeforeRestore()) return { ok:false, failedKeys:[] }`
// and RESET_KEYS must then exclude the pre-restore slot it just wrote.

// P1 — named retention + quota-aware prune (H5/S10; budgets per Q-RET-1)
const BACKUP_SLOTS = 2; // corrupt rotation depth, today implicit in .backup/.prev pair
// backupBeforeRestore: write compact JSON (drop pretty indent for the slot copy),
// and on QuotaExceededError remove `${key}.backup.prev` (oldest) once and retry.
// Optionally pre-check navigator.storage.estimate() when available; absence = proceed.

// P1 — restore-from-slot reader (C2; surface per Q-RET-2)
// export function restoreLatestBackup(): ImportResult {
//   const raw = localStorage.getItem(`${STORAGE_KEY}.pre-restore`); // capture BEFORE importState gate re-backs-up
//   if (!raw) return { ok: false, error: "…" };
//   return importState(raw, { replace: true }); // gate re-writes .pre-restore with current state — intended
// }

// P2 — SRS alignment (M2; semantics per Q-DEL-2)
// srs.ts backupCorruptSrs: add .corrupt.prev shift + read-back verify like rotateRawBackup;
// surface failure via console/toast-free status consistent with saveFailed pattern (LearnPage.tsx:148).
```

## Verification plan for the implementer (roadmap: Vitest; failure injection; restore; retention)

1. Rotation injection (mock `setItem` throws per key): `.prev`-only throw → `.backup`
   unchanged and result `false`; `.backup`-only throw → `.prev` holds former backup,
   corrupt raw not claimed stored; distinct-then-duplicate corrupt boots → dedupe
   keeps `.prev` (existing `:823` behavior regression).
2. Gate injection: `.pre-restore` write throws or read-back mismatches → import and
   pull abort with state byte-identical (`syncStore.test.ts:119` extended from mock to
   real store; add the missing direct `useDashboard` backup test file).
3. Restore transaction: `persistNow` forced false after import → in-memory rolled back
   to pre-import state, `ok:false`; forced true → main key equals imported payload
   synchronously on return (no 150 ms wait).
4. Reset: `removeItem` throws for one key → result names it, seeds not applied,
   Settings status shown; success path asserts every `RESET_KEYS` entry absent and no
   re-persist within 200 ms (extends F02-era expectation, `W7-F02.md` P4 tests).
5. Retention/quota: seed payloads sized to force quota on the K-th copy → oldest
   (`.prev`) pruned first, newest verified backup intact; assert slot count and that
   `.pre-restore` copy is compact.
6. Restore-from-slot round-trip (if Q-RET-2 = in-app): corrupt main → boot → restore →
   state equals backup-slot content; restore when slot absent → explicit error, no seeds.
7. Cross-tab (e2e or unit with synthetic `StorageEvent`): deletion event seeds only
   per decided semantics; corrupt event rotates instead of overwriting (H4/S6,S8 —
   semantics may need Q decision first).

## Limits of this audit

Static only: localStorage atomicity per `setItem` and typical per-origin quota are
platform assumptions, not measured in this repo (no in-repo quota evidence found).
H4/L3 cross-tab and mounted-writer races are code-traced inferences. Hydration
completeness, dropped-field correctness, and v2→v3 merge semantics are N36's scope
(report absent at audit time) and are treated as black boxes here.
