# Backup and fail-closed policy (Q-N36-1..9, aligned with Q-DEL)

- Date: 2026-12-12 · Work item: Night Q-N36 (owner delegated decisions 2026-12-11)
- HEAD measured: `44ab6ba` (worktree `.worktrees/pwa-ipad`)
- Sources: `.ua/swarm-2026-12-07/agents/N36/report.md`, `N37/report.md`, `N41/report.md`,
  `N50/q-decision-sheet.md`; code in `webapp/src/store/useDashboard.ts`,
  `webapp/src/lib/sync/syncStore.ts`, `webapp/src/lib/learn/srs.ts`,
  `webapp/src/components/planner/FocusTimer.tsx`; contract in
  `papers/astrophysics-provenance.tex:64`.
- Status legend: **DECIDED** = policy decided here from evidence (engineering
  invariant). **RESOLVED** = already decided by a landed implementation.
  **OPEN** = owner-level product/privacy choice; only a recommendation is given.

Scope: the dashboard persistence slice, its backup slots, and the adjacent
stores that the reset/backup policy touches. Account deletion is out of scope
and remains the standing `Q-DEL`.

## Terms

- **fail-closed**: the operation is refused (or the app refuses to overwrite)
  until the user/owner makes an explicit choice; current state stays intact.
- **seed fallback**: the app boots with demo seed collections instead of the
  stored data, while the stored raw payload is preserved in a backup slot.
- **verified backup**: written, read back and byte-equal (and parseable where
  the slot is meant to be restorable).
- **destructive replacement**: import, sync pull, reset, or any write that
  replaces the primary key with different data.

## Decided principles (apply to every path below)

- **P1 - Never destroy unbacked-up data.** A destructive replacement may proceed
  only after a verified backup (Q-DEL alignment: `Q-DEL-1(a)`, implemented in
  `resetAll` at `useDashboard.ts:1297-1305`). If the backup cannot be verified,
  the operation aborts and the state is unchanged.
- **P2 - Seed fallback is allowed only while the raw is preserved.** On load, the
  app may boot into seed state (availability) only if the unreadable payload sits
  in a verified slot; if rotation fails, the primary key must not be overwritten
  by the next persist.
- **P3 - Never silently downgrade a future schema.** A payload with
  `schemaVersion > SCHEMA_VERSION` is never applied and never re-stamped with the
  current version. It is preserved and reported.
- **P4 - The user must be able to tell seeds from real data.** A fallback boot
  (corrupt, future schema, partial hydration, unreadable storage) needs a
  non-blocking notice and a restore affordance; today it is silent.
- **P5 - Every backup slot needs a reader, or the policy must say it doesn't.**
  Write-only slots are not recovery (N37 C2). Restoring from `.backup`/`.prev` is
  `Q-RET-2` (OPEN); until it exists, the policy explicitly accepts manual
  localStorage recovery only for those slots.
- **P6 - Import is fail-closed on file-level invalidity, tolerant on partial
  files with an explicit dropped report.** Reject only: unparseable JSON,
  non-record root, future schema, zero recognized data, backup failure.
- **P7 - Success means durable.** An operation that reports success must have
  persisted synchronously and verified the write; otherwise report failure and
  roll back in-memory state (closes N37 H2).

## Path inventory

Columns: PATH | TODAY (at `44ab6ba`) | POLICY | WHY | TEST.
Line references are `webapp/src/store/useDashboard.ts` unless stated.

| PATH | TODAY | POLICY | WHY | TEST |
|---|---|---|---|---|
| Load: corrupt JSON in primary key | `readKey` catches parse error, rotates raw to verified `.backup` (`.prev` shift best-effort), returns `{}` → seeds; silent; next persist overwrites primary (`:827-842, :844-867, :1090-1095`) | DECIDED: seed fallback + verified `.backup` + notice; if rotation fails, fail closed (disable overwrite of primary) (**P2/P4**). Residual UX: `Q-N36-2` (OPEN, blocking screen vs notice) | Raw is recoverable; blocking the whole app on a corrupt boot hurts availability with no user choice; silence is the actual defect | `hydrate.test.ts` pins rotation; add: rotation failure (quota) → primary untouched after an edit; notice rendered |
| Load: future `schemaVersion` | Gated in `readKey`: rotate + return `{}` → seeds (`:854-857`); raw kept in primary and `.backup`; next edit overwrites primary with v3 | DECIDED: never apply/stamp (**P3**), keep verified backup, show "newer version" notice; whether to block the app is `Q-N36-1` (OPEN) | Silent downgrade is data corruption; blocking vs seeds is a product choice because only a notice/upgrade path makes seeds honest | `hydrate.test.ts` future-schema case; add: no v3 re-stamp of the future payload, notice |
| Load: parses but partial/all-invalid hydration | Rotates raw, still applies surviving items over seeds (`:858-862`); silent; `droppedFields` only used to trigger rotation (`:809-823`) | DECIDED: seed/partial fallback + verified backup + notice listing dropped fields; all-invalid is equivalent to corrupt | Same as corrupt JSON; partial data is better than seeds but must be reported | add: partial payload → survivors applied, notice lists keys, `.backup` byte-equal |
| Load: missing key / empty string | `{}` → seeds (`:851`); empty string treated as missing | DECIDED: missing key = first run, no notice; empty string = ambiguous, keep seeds, no rotation possible | First run must be seamless; nothing to preserve on empty | add: empty-string primary does not throw, seeds shown |
| Load: `getItem` throws (storage blocked) | Silent `{}` → seeds; later persist may overwrite unreadable data (`:846-850`) | DECIDED: do not persist over data that could not be read (**P1/P2**); disable writes for the session and show notice | Writing over unreadable storage is the one silent loss with no backup possible | add: `getItem` throws → no `setItem` on the primary key during the session |
| Load: legacy v2 key | Merged per key, then removed on first persist without a copy (`:870-873, :1031`) | DECIDED: rotate legacy raw to `${LEGACY}.backup` (verified) before removal; keep legacy if the copy fails. Answers `Q-N36-9` | Collections superseded by v3 are discarded by the spread and the only copy is deleted | add: v2+v3 payload → legacy raw preserved in backup, removal only after verify |
| Cross-tab: primary key deleted | Tab resets to `defaultPersistedState()` seeds, no backup (`:1112-1119`) | DECIDED: same as boot - preserve raw before any overwrite; reset event semantics stay (it is an intentional external reset) | A deletion event is intentional, but a pending edit must not resurrect silently (already guarded) | add: storage event deletion with no pending state → seeds, no primary write |
| Cross-tab: corrupt value | Ignored; next local persist overwrites without rotation (`:1121-1135`) | DECIDED: rotate before ignore/overwrite (**P1/P2**) | Same payload as a corrupt boot, but no backup is taken today | add: corrupt storage event → `.backup` gets the raw |
| Cross-tab: future schema | Ignored; next local persist overwrites without rotation (`:1124`) | DECIDED: rotate + notice, never overwrite silently (**P3**) | Symmetry with boot gate | add: future-schema storage event → raw preserved |
| Import: invalid JSON / non-record root / future schema / zero recognized data | Rejected, state unchanged (`:1172-1189`) | DECIDED: fail closed (**P6**) | Nothing to apply; keeps the stored state intact | `hydrate.test.ts` shape cases |
| Import: valid partial file | Merged (or replaced), dropped collections reported in Settings (`:1183-1185`; `SettingsModal.tsx:172-173`) | DECIDED: keep tolerance; unknown top-level keys are ignored, not rejected; extra item fields are stripped today and should be reported. Answers `Q-N36-3` (reporting part is a TODO) | Rejecting partial files breaks the documented tolerance and e2e seeding; strictness belongs to per-item validation | `hydrate.test.ts` empty-array/valid-array cases; add: unknown key accepted, extra item field reported |
| Import: backup failure | Aborted with error, state unchanged (`:1181-1182`) | DECIDED: fail closed (**P1**) | Matches Q-DEL | `reset.test.ts` gate analogue; add import variant |
| Import: success but debounced persist fails | Returns `ok` before the 150 ms persist; crash/quota can lose the import (`:1183-1188`, `:1042-1069`) | DECIDED: success only after synchronous verified persist, roll back otherwise (**P7**) | "Import proběhl" must be true on disk, not only in memory | add: forced persist failure → `ok:false`, in-memory rolled back |
| Restore: pre-restore slot | `hasRestoreBackup`/`restoreBackup` validate via import, keep the source (`:1192-1220`); only `.pre-restore` is readable | DECIDED: keep; extend reader to `.backup`/`.prev` per `Q-RET-2` (OPEN) | Recovery must be provable (roadmap stop rule) | `restore.test.ts` (8 cases) |
| Sync pull: partial remote (dropped) | Applied with `replace:true`; `dropped` discarded (`syncStore.ts:71-79`) | OPEN `Q-N36-6`: recommendation - never silent; either fail the pull or apply + surface with restore hint | Remote snapshots are own exports, so drops indicate corruption/version skew; local backup exists | add syncStore test: dropped → decided behavior |
| Sync pull: backup failure | Pull aborted (`syncStore.ts:64-70`) | DECIDED: fail closed (**P1**) | Matches import | `syncStore.test.ts:119-132` |
| Reset (`resetAll`) | Verified `.pre-restore` gate, aggregate result, backups deleted, pre-restore kept (`:1264-1331`) | RESOLVED: `Q-DEL-1(a)` implemented. Copy vs remaining keys (language, contrast, dock, tour, push) is `Q-N36-8` (OPEN, recommendation: narrow the copy) | Backup before destructive reset was the owner decision; reset must remain fully destructive by design | `reset.test.ts` (4 cases) |
| Persist: quota/denied | Toast, capped retries, pending state kept (`:1013-1069`) | DECIDED: keep; never silently drop | Only path with a real user hint today | add: retry cap reached → toast once, pending state retained |
| Rotation: `.prev` shift failure | Swallowed; rotation still returns `true` (`:827-842`) | DECIDED: rotation succeeds only if every written slot is read-back verified; otherwise abort and keep the old `.backup` | A "verified" backup that lost the previous generation is not verified | add: `.prev` write throws → `false`, `.backup` unchanged |
| SRS corrupt store | Single `.corrupt` slot, write unverified, silent, depth 1 (`srs.ts:64-71`) | DECIDED: apply P1 rotation invariant (verify + rotate); depth/budget is `Q-RET-1` (OPEN). `.corrupt` retention across the two resets is `Q-DEL-2` (OPEN) | Same class of data (learning progress), same invariant | `srs.test.ts`; add rotation/verify cases |
| Focus timer load | Unchecked cast of parsed JSON (`FocusTimer.tsx:12-19`); not in export scope | OPEN `Q-N36-7` / `Q-N21-4`: validate like other stores and decide whether it is part of "backup" | A backup that silently excludes a store is a false promise | add: invalid timer payload falls back without throw |

## Q register

| Q | Status | What remains |
|---|---|---|
| `Q-N36-1` initial-load future schema | **OPEN** | Block the app vs seed fallback + notice. Invariants P2/P3 already decided. Recommendation: notice + restore path, block only when no backup can be made. |
| `Q-N36-2` corrupt/partial load | **OPEN** | Blocking error state vs seed fallback + notice (coord. `Q-N22-1/2`). Same recommendation; rotation-failure must fail closed regardless. |
| `Q-N36-3` unknown keys/extra fields | **DECIDED** | Tolerate unknown top-level keys, ignore them; keep per-item filtering with dropped report; report stripped extra item fields (TODO). |
| `Q-N36-4` contested fix + version bump | **RESOLVED** | Landed additively in v3 (`:714, :738`; `hydrate.test.ts`). Policy: bump `SCHEMA_VERSION` only for incompatible changes; add a test tying the `-v3` key suffix to `SCHEMA_VERSION`. |
| `Q-N36-5` import strictness | **OPEN** | Duplicate/empty ids, non-finite numbers, range checks. Recommendation: drop + report non-finite items, report duplicate ids; do not reject whole files for item-level issues. |
| `Q-N36-6` sync pull dropped | **OPEN** (N38) | Fail pull vs apply + surface. Recommendation: apply + explicit warning + restore hint; never silent. |
| `Q-N36-7` backup/export scope | **OPEN** | Dashboard only vs focus timer/SRS/activity/preferences. Gates `Q-N21-4`. Recommendation: include timer and SRS at least, or state the limit in the UI copy. |
| `Q-N36-8` reset scope vs copy | **OPEN** | Extend `RESET_KEYS` or narrow "VŠECHNA data". Recommendation: narrow the copy to dashboard data + explicitly listed stores. |
| `Q-N36-9` legacy v2 raw | **DECIDED** | Preserve verified legacy raw before first-persist deletion (implementation TODO). |
| `Q-DEL-1` reset backup | **RESOLVED** | Verified pre-reset backup, gate on read-back (`reset.test.ts`). |
| `Q-DEL-2` SRS corrupt slot | **OPEN** | One semantics for `resetSrs` (keeps) and `resetAll` (deletes). |
| `Q-DEL-3` preference keys | **OPEN** | Same family as `Q-N36-8`. |
| `Q-DEL` account deletion | **OPEN** (standing, owner) | Endpoint, password re-confirmation, session revocation, e-mail reuse. Schema cascade is ready; no endpoint exists. |

## Implementation tasks declared by this policy (not done here)

1. Notice + restore affordance for `.backup`/`.prev` (P4/P5; depends on `Q-RET-2`).
2. Fail closed when rotation fails; never overwrite an unreadable/unbacked primary (P1/P2).
3. Cross-tab rotation before ignore/overwrite; rotate legacy v2 raw before deletion.
4. Synchronous verified persist for import with rollback (P7).
5. Read-back verification of `.prev` (and SRS `.corrupt`) or abort.
6. Report stripped extra item fields.
7. Tests listed in the TEST column (new `webapp/src/store/__tests__/persistence.test.ts`).

## Evidence (measured at `44ab6ba`, this work item)

```
$ nice -n19 node webapp/scripts/check-docs.mjs 230
... 21 checks ok, exit=0
(this file is not among check-docs's checked documents)

$ nice -n19 npx vitest run src/store/__tests__
Test Files  3 passed (3)
     Tests  29 passed (29)
```
