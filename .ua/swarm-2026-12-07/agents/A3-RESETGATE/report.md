# A3-RESETGATE — verified-backup gate for `resetAll`

- Node: implementation subagent in `.worktrees/pwa-ipad`, spawned by the pwa-ipad coordinator.
- User decision applied: **Q-DEL option (c)** — add a verified-backup gate to `resetAll` now;
  a restore UI stays deferred (Q-RET-2 remains open).
- Inputs: `.ua/swarm-2026-12-07/agents/N37/report.md` (C1, H1, H2, H3, S5, M1, L2) and
  `.ua/swarm-2026-12-07/agents/N36/report.md` §6 (backup interaction, lines 181-203).
- Deliverables: this report + `patch.diff` (237 lines, 4 files, +164/−5). The patch was
  applied only to verify it, then reverted; the coordinator remains the only applier.

## What changed

### 1. `webapp/src/store/useDashboard.ts`

- **Verified pre-reset backup** (`patch.diff:157-177`): new `hashRaw` (FNV-1a 32-bit over
  UTF-16 code units, deterministic and synchronous) and `writeVerifiedPreRestoreBackup`.
  It serializes the current state with the existing `exportState()`
  (`useDashboard.ts:1146-1164`, pretty-printed `JSON.stringify(payload, null, 2)` at
  `:1163`), writes it to `${STORAGE_KEY}.pre-restore` (the existing slot used by
  `backupBeforeRestore`, `:1213-1221`), reads it back and requires: read-back not null,
  read-back === written raw, equal hash, and `JSON.parse` yields an object
  (`isRecord`, `:514`). Any throw (quota, blocked storage) returns false.
- **Reset key set** (`patch.diff:179-190`): `RESET_KEYS` (`useDashboard.ts:1223-1233`) drops
  only `${STORAGE_KEY}.pre-restore`. Everything else is unchanged: v3+v2 primaries,
  `.backup`/`.backup.prev` for both keys, the dead legacy `${LEGACY}.pre-restore`
  (N37 L2 notes it is never written), theme, SRS + `.corrupt`, study activity, focus timer.
- **Aggregate result** (`patch.diff:192-237`): `resetAll(): void` (`:1236-1246`) becomes
  `resetAll(): ResetResult` with `{ ok, removed, failed, error? }`. Gate failure returns
  before touching any key or the persist timer. On removal, each key is recorded in
  `removed` or `failed`; if anything failed, seeds are **not** applied and the result is
  `ok:false` with the failed keys (addresses N37 H3/S5 "seeds applied regardless").
  Only a fully successful reset applies `defaultPersistedState()` as before.

### 2. `webapp/src/store/index.ts`

- Re-exports `type ResetResult` next to `type ImportResult` (`patch.diff:143-148`).

### 3. `webapp/src/components/SettingsModal.tsx`

- `handleReset` (`SettingsModal.tsx:183-186`) now consumes the result and sets a
  `resetStatus` line rendered with `role="status"` under the reset action
  (`patch.diff:13-29`). This mirrors the existing `importStatus` pattern at
  `SettingsModal.tsx:247`.

### 4. `webapp/src/store/__tests__/reset.test.ts` (new, 102 lines)

Uses the shared localStorage mock from `webapp/vitest.setup.ts:40-50`, `vi.spyOn` for
failure injection, and `vi.restoreAllMocks()` afterwards. Four tests:

1. read-back mismatch (setItem appends a trailing space only for the pre-restore key)
   → `ok:false`, error set, `removed:[]`, main key intact, in-memory state unchanged;
2. pre-restore write throws → `ok:false`, main key intact, state unchanged;
3. success → `.pre-restore` equals `exportState()` captured before the reset, parses
   back to the pre-reset notes, all checked RESET keys are null, seeds applied;
4. `removeItem` throws for `astrophysics-theme` → `ok:false`, `failed:["astrophysics-theme"]`,
   `removed` contains `STORAGE_KEY`, restore slot kept, seeds not applied.

## Scenario table

| # | Injection | Expected after patch | Observed |
|---|---|---|---|
| G1 | `setItem` corrupts the `.pre-restore` payload | abort; no key removed; state unchanged | test 1 passed |
| G2 | `setItem` throws for `.pre-restore` (quota/blocked) | abort; no key removed; state unchanged | test 2 passed |
| G3 | no injection, normal reset | `.pre-restore` == pretty `exportState()`; RESET_KEYS cleared; seeds applied | test 3 passed |
| G4 | `removeItem` throws for one key | `ok:false`; key named in `failed`; other keys in `removed`; seeds NOT applied; `.pre-restore` kept | test 4 passed |
| G5 | `.pre-restore` present before reset | overwritten by the gate, then kept (not in RESET_KEYS) | covered by G3 (slot not in `removed`) |

Deletion-set delta vs. base: 13 keys → 12 keys; only the v3 `.pre-restore` slot is retained
(and is now guaranteed to contain a verified export before anything is deleted).

## Verification run

Applied in the worktree, then reverted:

```
$ nice -n19 ./node_modules/.bin/vitest run --maxWorkers=1 src/store/__tests__
 Test Files  2 passed (2)
      Tests  16 passed (16)
   Duration  5.55s
```

(12 existing hydrate tests + 4 new reset tests; run from `webapp/`.)

```
$ nice -n19 ./node_modules/.bin/oxlint src/store/useDashboard.ts src/store/index.ts \
    src/components/SettingsModal.tsx src/store/__tests__/reset.test.ts
src/components/SettingsModal.tsx:67:5: warning react(set-state-in-effect): ...
```

Only the pre-existing warning at `SettingsModal.tsx:67` (not a line touched by this patch);
no new findings.

`git apply --check .ua/swarm-2026-12-07/agents/A3-RESETGATE/patch.diff` → applies cleanly
against the reverted tree.

Not run (outside this node's allowed gates): full `tsc -b`/build, full vitest suite,
Playwright. Consequence: the TS types are hand-checked only, not machine-checked.

## Q-COPY (new user-visible Czech strings, all fall back to Czech in the English UI)

- `"Zálohu dat před resetem se nepodařilo ověřit. Reset byl zrušen."` (`resetAll` gate failure)
- `"Některá data se nepodařilo smazat. Reset není dokončený."` (`resetAll` aggregate failure)
- `"Reset se nezdařil."` (caller fallback, `SettingsModal.tsx`)

No other copy was added; the existing confirm dialog and descriptions are unchanged.

## Limits / open items

- **Restore UI stays deferred (Q-RET-2).** The gate proves the slot holds readable JSON
  identical to the export and hash-matches it; it does not prove `hydratePersisted` can
  restore it. N37 C2 remains open until a restore surface or an accepted manual-recovery
  contract exists.
- The gate backs up in-memory state (`exportState`), matching `backupBeforeRestore`; the
  N37 M1 divergence (debounce window, corrupt boot = seeds) still applies.
- On partial removal failure the main state may already be gone from disk while the
  in-memory state is kept; the user is told the reset is incomplete and can retry.
- FNV-1a is an integrity check, not cryptographic (no sync WebCrypto digest exists in the
  browser main thread).
- The v2 legacy `.pre-restore` key is still deleted (dead entry, N37 L2); only the v3 slot
  is kept.
- Preference keys outside `RESET_KEYS` are untouched (Q-DEL-3), and `astrophysics-theme`
  can be rewritten by mounted effects after reset (N37 L3).
- Shared worktree note: unrelated uncommitted changes from a concurrent A4 session
  (`StudioCharts.tsx`, `compact.ts`, `presets.ts`, astro tests) were present during the run;
  they were neither included in `patch.diff` nor reverted.
