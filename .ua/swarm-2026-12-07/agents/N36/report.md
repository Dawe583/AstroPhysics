# N36 — Persistence schema migration (static audit)

- Worktree: `.worktrees/pwa-ipad`, HEAD `64bb245` (2026-12-09). Read-only audit; no code
  changed, no tests/server/gates run (dispatch constraint). Evidence = file:line + deterministic
  `nice -n19` greps/counts below. Patch sketch in §10 / `patch.diff` — **not applied**.
- Roadmap node: `papers/astrophysics-roadmap.tex:178-179` — inputs `useDashboard;
  SCHEMA_VERSION; import/export; dropped fields; backups`, dep `N02`, outputs "migration;
  fail-closed validation; unknown shape rejection; dropped-field report; tests", acceptance
  "existing data preserved or explicitly rejected; no silent field loss; version increments;
  rollback", verifiers "Vitest; round-trip; invalid cases; backup restore", stop rule "stop if
  migration would destroy user data or require user backup choice". Joins: N36 precedes N37/N38
  (`astrophysics-roadmap.tex:225`).
- Provenance contract (persistence-relevant): "Migrations are versioned. Fail closed on unknown
  shapes, corrupt data, partial writes and verified-backup failure. Rotation must retain
  recoverable previous versions." (`papers/astrophysics-provenance.tex:64`); lifecycle field
  includes "migration from previous schema" and "Immutable source snapshots are preferred over
  silently rewriting a published claim" (`:52`).
- Prior state: commit `2505345` ("verified backups, loss detection, retry…") and `e0f4e98`
  ("harden persistence") already landed partial N36/N37 work. This audit re-measures HEAD;
  several `:2505345` commit-message claims do not hold on all paths (§2/§5).
- Dependent open item: **Q-N21-4** (N21 report §6) — FocusTimer persistence semantics
  (`endsAt`, day-stamped `doneToday`) gated on N36. Audited in §7, **not decided here**.

## 1. SCHEMA_VERSION and migration chain

| Fact | Evidence |
|---|---|
| `SCHEMA_VERSION = 3` | `webapp/src/store/useDashboard.ts:797` |
| Current key `astrophysics-dashboard-v3`, legacy `-v2` | `useDashboard.ts:74-75` (independent string literals; no code ties key suffix to `SCHEMA_VERSION` — drift possible in either direction) |
| `schemaVersion?: number` optional in `PersistedState` | `useDashboard.ts:510` |
| Stamped on every persist and export | `useDashboard.ts:1019` (persistNow), `:1140` (exportState) |
| No migration/transform functions exist | `grep -rn "migrat" webapp/src/store/useDashboard.ts webapp/src/lib/sync/*.ts` → 0 hits in code (the only "migration" text is the comment at `:858`) |
| Migration = per-top-level-key merge legacy→current | `useDashboard.ts:858-862` `readPersisted()` = `{...readKey(LEGACY), ...readKey(STORAGE_KEY)}`; comment `:858` "Migrace v2 -> v3: …nova data maji prednost" |
| Legacy key deleted on first successful persist | `useDashboard.ts:1022` |

Findings:

- **No version-step chain.** There is no v1→v2 or v2→v3 transform; a v2 payload is hydrated
  with exactly the v3 field expectations and merged per collection. Absent collections in a v2
  payload are not "migrated" — they fall through the spread to seed state (§2). A cleanly
  parsing legacy payload never gets a raw backup: `rotateRawBackup` only fires on corrupt/dropped
  content (§2), so collections present in v2 but superseded by a v3 array of the same key are
  discarded by the spread and the legacy raw is deleted at `:1022` with no copy. → **Q-N36-9**.
- **Version gate is one-sided and path-dependent.** `schemaVersion > 3` (number only) is
  rejected in `importState` (`:1156-1157`) and ignored in the cross-tab storage listener
  (`:1104`), but **not gated on initial load**: `readKey` (`:837-856`) has no version check;
  `droppedFields` merely lists `"schemaVersion"` (`:814`), which triggers a raw backup
  (`:848-850`) while the hydrated (newer-schema) data is still applied and then re-persisted
  stamped `3` (`:1019`) — a silent downgrade of a future payload, contradicting the `2505345`
  message "no silent downgrade". `schemaVersion` missing / `< 3` / non-integer / string are
  accepted identically everywhere (no normalization step, no report). → **Q-N36-1**.
- **Version increments (roadmap acceptance) are manual and unpinned.** Bumping the schema
  requires editing three unlinked literals (`:74` key, `:797` number, `:75` legacy) and no test
  asserts their relationship (§8). Whether adding the missing `contested` field (§4) requires a
  bump to 4 is a decision → **Q-N36-4**.

## 2. Load path: corrupt/unknown shapes — seed fallback, not fail-closed

`readKey` (`useDashboard.ts:837-856`):

- `localStorage.getItem` throws → `return {}` silently, no backup attempt, no toast (`:839-843`).
- Missing key → `{}` (`:844`).
- `JSON.parse` throws → `rotateRawBackup(key, raw)` then `return {}` (`:852-855`).
- Parses but hydrates to `{}` or `droppedFields(...)` non-empty → raw rotated to backup, but the
  (partial) hydrated result is **still returned** (`:848-851`).
- `initStore` spreads the result over seed state: `useDashboard.setState({...persisted, …})`
  (`:1070-1075`) on a store created with `...seedState` (`:873-874`). Net effect per collection:
  absent/invalid/non-array/all-invalid → **seed collection reappears** (12 weeks, 5 projects,
  3 notes, 6 tasks, 8 resources, 3 roadmap stages, seed library — `useDashboard.ts:77-404`);
  partially valid → surviving items kept, invalid items gone.
- The rotated raw (`${key}.backup`, previous generation `${key}.backup.prev`, verified by
  read-back equality `:820-835`, esp. `:827`) is the only recovery copy. There is **no UI or API
  to restore it** (`grep -rn "pre-restore\|\.backup" webapp/src` → hits only inside
  `useDashboard.ts`). The next persist (150 ms debounce `:1039-1060`, `pagehide` flush
  `:1086`) overwrites the primary key with seed+survivors. Successful rotation is silent — a
  toast fires only when the backup *write itself* throws (`:829-832`) — and that toast races
  mount: `initStore()` runs at module scope `webapp/src/App.tsx:28`, `<Toaster>` mounts at
  `App.tsx:71` (same observation as N22 §3, still true at HEAD).
- Cross-tab: removal event resets the tab to `defaultPersistedState()` (seeds) (`:1092-1099`);
  corrupt JSON from another tab is silently ignored (`:1113-1115`); a pending local edit wins
  over incoming state (`:1106`).

Verdict vs. roadmap/provenance: load is **fail-open to seed**, explicitly not the
"fail closed on corrupt data" of `provenance.tex:64`. N22 H3/M3 ("corrupt storage falls back to
seed", "seed/empty/corrupt indistinguishable") remain accurate at HEAD; `2505345` mitigated
data loss (raw rotation) but not the indistinguishability. Changing this to a blocking error
state requires a user backup/restore choice → roadmap stop rule → **Q-N36-2** (coordinate
Q-N22-1/Q-N22-2 in N22 report §8).

## 3. Import validation depth (per item)

`importState` (`useDashboard.ts:1152-1169`) fail-closed gates, in order: JSON parse (`:1166-1168`
catch), non-record root (`:1155`; note `isRecord` at `:513-514` is `typeof === "object"`, so an
array root passes this check and is rejected only later by the empty-hydration gate), future
`schemaVersion` (`:1156-1157`), empty hydration (`:1159-1160`), verified pre-import backup
(`:1161-1162`, §6). After the gates, validation is **shallow per item** via 12 hydrators
(`hydrateWeek:526, hydrateLink:542, hydrateProject:549, hydrateNote:582, hydrateTask:599,
hydrateResource:622, hydrateStage:641, hydrateGoal:657, hydrateHabit:665, hydrateDiary:682,
hydrateLibrary:707, hydrateObs:736`) assembled by `hydrateList:760-766` (invalid items filtered
out; a non-empty list hydrating to zero items makes the whole collection `undefined`, `:764`)
and `hydratePersisted:768-795`.

Per-collection depth (required = item rejected if violated; optional = silently omitted/
filtered if wrong type):

| Collection (key) | Required checks | Silent repairs / omissions | Not checked |
|---|---|---|---|
| weeks | id number, number/title/topic/goal string, status enum (`:529-538`) | — | id uniqueness, finiteness |
| projects | id/number/name/description string, status+priority enum, progress number, tags string[], links array (`:552-565`) | progress clamped 0–100 (`:576`); invalid links filtered (`:566-568`) | duplicate ids, extra link fields dropped |
| notes | id/title/content/date string, tags string[], pinned boolean (`:585-596`) | — | date format, empty id |
| tasks | id/title string, done boolean, priority enum (`:602-609`) | `weekId`/`due`/`status`/`projectId` wrong-type silently omitted (`:615-618`) | referential integrity of weekId/projectId |
| resources | id/title string, kind enum (`:625-631`) | `url`/`note` wrong-type omitted (`:636-637`) | URL scheme |
| roadmap | id/title/period string, topics string[], done boolean (`:644-654`) | — | — |
| monthlyGoals | id/title/month string, target+progress number, done boolean (`:660-662`) | none (no clamp) | negative/Infinity target & progress, month format |
| habits | id/title/createdAt string (`:668`) | `days`: only `true` values kept, `false`/other dropped (`:670-673`) | day-key format |
| diary | id/date/text string, mood/focus number, taskIds/weekIds arrays (`:685-695`) | mood/focus clamped 1–5 (`:700-701`); non-string taskIds / non-number weekIds filtered (`:702-703`) | date format, referential integrity |
| library | id/title/authors/year string, kind paper\|book, rating number, status enum (`:710-720`) | rating clamped 0–5 (`:728`); `doi`/`arxiv`/`url`/`note` wrong-type omitted (`:729-732`); **`contested` not read at all (§4)** | year format, duplicate ids |
| observations | id/date/object/telescope/conditions string, result ∈ {úspěch, částečně, neúspěch} (`:739-748`) | `note` wrong-type omitted (`:756`) | date format |
| dark | boolean if present (`:793`) | wrong-type → key dropped (reported, §5) | — |

Cross-cutting gaps (all deterministic from the code above):

- **Unknown top-level keys are accepted and ignored** (`hydratePersisted:768-795` reads only the
  12 known keys); combined with any one valid array (even empty — `hydrateList` returns `[]` for
  `[]`, `:765`) the import succeeds. This matches project memory ("accepts empty arrays/unknown
  keys with any valid array") and e2e seeds rely on partial payloads
  (`webapp/e2e/08-account-flow.spec.ts:64-75` seeds only `notes`).
- **No id uniqueness, non-emptiness, or referential checks** in the `importState` path (the
  separate planner `importTasks` action *does* dedupe by id and normalize, `:953-969` — the two
  import paths have different contracts).
- **No finiteness/range checks** beyond the clamps noted: `typeof === "number"` passes
  `Infinity` (reachable via JSON `1e999`); goals keep `Infinity`/negative values; week `id`
  Infinity passes.
- **Extra item fields are stripped** by every hydrator's whitelist destructuring — unreported
  (§5). Whether unknown shapes should fail closed per `provenance.tex:64` or be tolerated is a
  product decision → **Q-N36-3**, **Q-N36-5**.

Merge vs. replace: default import merges (`setState(data)`, `:1163` — collections absent from
the file keep current values); `{replace:true}` (sync pull) starts from `emptyPersistedState()`
(`:1171-1174`, all-empty + `dark:true`), so absent collections become empty, not seed. Export
always writes all keys (§4), so own-export round-trips are full-shape; partial files are
accepted by design (above).

## 4. Export fidelity / round-trip

`exportState` (`useDashboard.ts:1125-1143`) and `persistNow` (`:1004-1031`) serialize the
identical 13-key shape: the 11 `PERSISTED_ARRAY_KEYS` (`:799-800`) + `dark` + `schemaVersion`.
All other `DashboardState` members are actions (not persisted, by design). Field-level
round-trip within items is lossless **except**:

- **`LibraryItem.contested` (`webapp/src/lib/research/types.ts:23`) is lost on every reload and
  import.** Proof chain: catalog entries carry it (`webapp/src/lib/research/catalog.ts:14`),
  `toLibraryItem` copies it (`catalog.ts:70`), `CatalogPanel` adds such items to the store
  (`CatalogPanel.tsx:93`), persist/export write the full in-memory object (`useDashboard.ts:
  1006-1020, 1127-1141`), the badge reads it (`LibraryPanel.tsx:104`) — but `hydrateLibrary`
  (`useDashboard.ts:707-734`) destructures 11 fields and never `contested`, so after reload the
  "sporné" badge disappears. Item count is unchanged, so `droppedFields` does not report it
  (§5). This is the single typed-field loss; all other 10 item types hydrate every typed field
  (verified against `webapp/src/lib/types.ts:6-81` and `research/types.ts:4-39`).
- Wrong-typed optional fields inside surviving items are silently dropped (§3 table) — e.g. a
  task keeps its place but loses a non-number `weekId`; a project keeps its place but loses
  invalid links. These are "repairs" the dropped-field report cannot see (§5).
- Keys outside the dashboard store are **not exported at all** (§7): a backup file restores the
  dashboard slice only.

## 5. Dropped-field reporting — where it works, where it is silent

`droppedFields` (`useDashboard.ts:802-816`) reports a collection name only when: the key is
present but non-array (`:808`), all items invalid (`:810` first branch), or surviving count ≠
input count (`:810` second branch); plus `dark` wrong-type (`:812`) and future `schemaVersion`
(`:814`). It does **not** iterate unknown top-level keys, extra item fields, intra-item field
repairs (§3/§4), duplicate ids, or absent keys. Callers:

| Path | Dropped surfaced? |
|---|---|
| Settings file import | Yes — `result.dropped` shown in status line (`webapp/src/components/SettingsModal.tsx:168-181`, esp. `:172-173`) |
| Sync pull (`pullLatest`) | **No** — checks `result.ok` only (`webapp/src/lib/sync/syncStore.ts:71-79`); `dropped` discarded, partial remote data applied silently → **Q-N36-6** (N38 territory) |
| Initial load (`readKey`) | No — used only to trigger raw backup (`useDashboard.ts:848-850`); user sees seed/partial state with no notice (§2) |
| Cross-tab storage event | No — hydration applied/ignored silently (`:1102-1115`) |

## 6. Backup interaction (N37 boundary — audited, not designed here)

Existing mechanisms in `useDashboard.ts`:

- `rotateRawBackup` (`:820-835`): corrupt/dropped load raw → `${key}.backup`; previous backup →
  `${key}.backup.prev` only if different (`:823-825`); read-back verified (`:827`); toast on
  write failure (`:829-832`). Two generations per key, single slot each, overwritten in place.
  Return value ignored by both callers (`:849, :853`).
- `backupBeforeRestore` (`:1192-1200`): current `exportState()` → `${STORAGE_KEY}.pre-restore`,
  read-back verified (`:1196`); fail-closed gate in `importState` (`:1161-1162`) and pre-checked
  again in sync pull (`syncStore.ts:64-70`; the double backup is idempotent — state unchanged
  between the two calls). Single slot, overwritten by every import/pull.
- `resetAll` (`:1215-1225`) clears `RESET_KEYS` (`:1202-1212`): v2+v3 primaries, `.backup` +
  `.backup.prev` for both keys, `.pre-restore` for both keys (legacy pre-restore is never
  written — harmless), theme, SRS (+corrupt), study-activity, focus-timer.

Boundary to N37 (roadmap `:181-182`): rotation beyond 2 generations, retention caps, a restore
UI for `.backup`/`.backup.prev`/`.pre-restore`, and verified-restore flows do not exist here
and are N37's contract. Two N36-side facts N37 must inherit: (a) no restore affordance exists
for the raw backups §2 creates — recovery today requires hand-copying localStorage; (b) the
Settings reset confirmation says "Opravdu resetovat VŠECHNA data?"
(`SettingsModal.tsx:183-185`) while `RESET_KEYS` leaves language, high-contrast, dock
usage/picks, tour-done, and push-subscription keys in place (§7) → **Q-N36-8**.

## 7. Persistence keys outside `exportState` scope

Deterministic inventory (`grep -rn localStorage webapp/src`, non-test: 37 hits in 12 files).
Keys NOT covered by dashboard export/import/backupBeforeRestore:

| Key | Owner | Notes |
|---|---|---|
| `astrophysics-focus-timer-v1` | `webapp/src/components/planner/FocusTimer.tsx:6` | **Q-N21-4 dependent.** `load()` casts parsed JSON unchecked (`:12-19` — `as Persisted` at `:17`); restore uses `p.mode/left/running/savedAt/doneToday` unvalidated (`:39-42`); `doneToday` has no day stamp/reset (N21 F3). In `RESET_KEYS:1211` but never exported/backed up. Any schema change here is independent of `SCHEMA_VERSION` (separate key) but interacts with §6 backup completeness → **Q-N36-7** |
| `astrophysics-study-activity-v1` | `webapp/src/lib/planner/activity.ts:3` | In `RESET_KEYS:1210`; not exported |
| `astrophysics.srs.v1` (+`.corrupt`) | `webapp/src/lib/learn/srs.ts:25-26` | Own corrupt-backup handling (`:67`); in `RESET_KEYS:1208-1209`; not exported |
| `astrophysics-theme`, `astrophysics-language`, `astrophysics-high-contrast`, `nm-show-depth`, `astrophysics-dock-usage`, `astrophysics-dock-picks`, `surge-tour-done-v1`, `astrolab-push-subscription` | various (`Shell.tsx:97,105`, `i18n/store.ts:10,15`, `HighContrastToggle.tsx:15,26`, `DockBar.tsx:33-34`, `onboarding.ts:33`, `push.ts:4`) | None in `RESET_KEYS` except theme; none exported |

Whether a "backup" must cover these keys is a product-scope decision → **Q-N36-7**.

## 8. Test inventory (deterministic counts)

- Dedicated store/persistence unit tests: **0** — `webapp/src/store/__tests__/` does not exist;
  `find webapp/src -name "*.test.*"` = 12 files, none for `useDashboard`/`importState`/
  `exportState`/`droppedFields` (grep → only `syncStore.test.ts`, which **mocks** `@/store`
  entirely: `webapp/src/lib/sync/__tests__/syncStore.test.ts:24-30`, 31 `it/test` cases, none
  exercising real hydration).
- E2E: `grep -rn "importState\|exportState" webapp/e2e` → **0 hits**. Dashboard-key usage in
  `webapp/e2e/08-account-flow.spec.ts` (seeds at `:64-75, :111` and read-backs at
  `:213, :302, :354, :414`) covers seed→connect→save flows, not import/export round-trip,
  corruption, migration, or `schemaVersion > 3`.
- Runner exists but is unused for this module: `webapp/package.json:10` `"test": "vitest run"`,
  `webapp/vitest.config.ts` (jsdom, `src/**/*.test.{ts,tsx}`), `webapp/vitest.setup.ts` present.
  Vitest was **not run** in this audit (dispatch: static only, no gates).
- Roadmap verifiers for N36 ("Vitest; round-trip; invalid cases; backup restore") are therefore
  currently unmet for the persistence module itself — the test list in §10 is the gap, not a
  formality.

## 9. Flagged questions (never decided here)

- **Q-N36-1** Initial-load `schemaVersion > 3`: fail-closed (block, preserve raw, no overwrite —
  needs blocked-state UX) or keep current silent downgrade? (§1)
- **Q-N36-2** Corrupt/partial load: keep seed-fallback + silent raw rotation, or fail-closed
  error state requiring user restore/reset choice? (Roadmap stop rule; coordinate Q-N22-1/2.) (§2)
- **Q-N36-3** Unknown top-level keys / extra item fields on import: preserve verbatim, report as
  dropped, or reject? (`provenance.tex:64` fail-closed vs. current tolerance.) (§3, §5)
- **Q-N36-4** Fixing `contested` hydration: additive within v3, or bump `SCHEMA_VERSION` 3→4
  (+ key) per "version increments"? (§1, §4)
- **Q-N36-5** Import strictness: duplicate/empty ids, non-finite numbers, out-of-range goals —
  reject whole import, drop+report items, or dedupe (first-wins)? (§3)
- **Q-N36-6** Sync pull must surface `dropped` (extend `PullResult`) or fail the pull on partial
  data? (N38 boundary.) (§5)
- **Q-N36-7** Backup/export scope: dashboard-only, or include focus-timer / SRS / activity /
  preferences? Directly gates **Q-N21-4** timer schema. (§7)
- **Q-N36-8** `resetAll` scope vs. "VŠECHNA data" copy: extend `RESET_KEYS` or correct copy? (§6, §7)
- **Q-N36-9** Legacy v2 raw: rotate to `.backup` before first-persist deletion, including
  collections superseded by v3? (§1)

Stop-rule assessment: applying fixes for Q-N36-1/Q-N36-2/Q-N36-9 changes what happens to
existing user data and (for Q-N36-2) requires a user backup choice — per roadmap `:179` this
audit stops at flagging. The `contested` fix (§4/§10) is the only loss that is unambiguously
repairable without a user decision, subject to Q-N36-4.

## 10. Patch sketch (not applied; see `patch.diff`)

Scope-limited to the two unambiguous defects; everything else waits on §9:

1. `hydrateLibrary`: pass through `contested` when boolean (issue §4). Additive optional field;
   version-bump question is Q-N36-4 — sketch keeps v3.
2. `readKey`: mirror the existing `>3` gates (`:1104`, `:1156`) on initial load — rotate raw to
   backup and return `{}` instead of applying (issue §1). Note: this still lands on seed state
   (§2); true fail-closed blocking is Q-N36-1/Q-N36-2, not sketched.

Verification tests to write with any applied patch (new
`webapp/src/store/__tests__/useDashboard.persistence.test.ts`, jsdom env already configured):

- round-trip: `exportState()` → `importState(..., {replace:true})` preserves all 11 collections
  incl. a `contested:true` library item and task optional fields;
- invalid corpus: `{garbage:true}` → `ok:false`; `{notes:[]}` → `ok:true` (documented
  tolerance); non-array collection → reported in `dropped`; all-invalid collection → `dropped`
  contains the key; unknown top-level key → behavior per Q-N36-3;
- `schemaVersion: 4` → import rejected; load path per Q-N36-1;
- corrupt primary in localStorage → `.backup` raw preserved verbatim, `.backup.prev` rotation on
  second corruption;
- backup gate: `backupBeforeRestore` failure aborts import with state unchanged;
- v2-only payload under legacy key → merged per key, then deleted after first persist.
