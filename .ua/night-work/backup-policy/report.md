# Night Q-N36 - backup/fail-closed policy

Work item: Q-N36-1..9 - decide and document the fail-closed vs seed-fallback policy
from evidence (owner delegated decisions 2026-12-11).

- Worktree: `.worktrees/pwa-ipad`, HEAD `44ab6ba` (READ-ONLY; verified clean of my changes).
- Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/night-backup`
  (archive of HEAD, `git init` base commit).
- Deliverable: `docs/decisions/backup-policy.md` (new file, 123 lines) as `patch.diff`
  (`git apply --check` OK against the worktree HEAD). No tracked file was modified here.

## What was done

1. Re-inventoried every persistence error path at the current HEAD (not the older
   `64bb245` audited by N36/N37): corrupt JSON, future schema, partial hydration,
   missing key, unreadable storage, cross-tab events, legacy v2 deletion, import,
   restore, sync pull, reset, persist quota, rotation, SRS, focus timer.
2. Extracted evidence-supported invariants (P1-P7) and a per-path table
   PATH | TODAY | POLICY | WHY | TEST, marking owner-level residuals OPEN.
3. Recorded the Q register: which Q-N36 items are DECIDED, RESOLVED by landed code,
   or OPEN, plus the Q-DEL family alignment.

## Key findings at HEAD (deltas vs the N36/N37 audits)

- Fixed since the audits: future-schema gate on boot (`readKey`), `contested`
  hydration, verified pre-reset backup gate + aggregate `ResetResult`, in-app
  restore from `.pre-restore`, store tests (29 tests / 3 files now pass).
- Still open data-loss paths: cross-tab corrupt/future payloads are overwritten
  without rotation; legacy v2 raw is deleted on first persist with no copy;
  `.prev` shift failure is swallowed while rotation reports success; import
  returns ok before the debounced persist; `.backup`/`.prev` have no in-app
  reader; focus timer is loaded with an unchecked cast and is outside the export.
- Import is already fail-closed at file level (parse, root, future schema, zero
  data, backup failure) and tolerant on partial files with a dropped report.

## Decisions vs open items

- DECIDED here (engineering invariants): preserve-before-overwrite, never apply or
  re-stamp a future payload, fail closed when a backup cannot be verified,
  rotation success means every written slot was read back, import success only
  after synchronous verified persist, tolerate unknown top-level keys, preserve
  legacy v2 raw (`Q-N36-9`).
- RESOLVED by implementation: `Q-N36-4` (contested additive within v3),
  `Q-DEL-1(a)` (verified backup before destructive reset).
- OPEN (owner-level, recommendation only): `Q-N36-1`, `Q-N36-2` (block vs
  seed+notice), `Q-N36-5` (item strictness), `Q-N36-6` (sync pull dropped),
  `Q-N36-7` (backup scope), `Q-N36-8` + `Q-DEL-2/3` (reset scope/copy), and the
  standing `Q-DEL` (account deletion endpoint).

## Verification (measured)

```
$ nice -n19 node webapp/scripts/check-docs.mjs 230   -> 21 checks ok, exit 0
  (docs/decisions/backup-policy.md is not among the documents check-docs reads)
$ nice -n19 npx vitest run src/store/__tests__        -> Test Files 3 passed, Tests 29 passed
$ git apply --check patch.diff (in worktree)          -> OK
```

## Files

- `.ua/night-work/backup-policy/patch.diff` - the new decision document.
- Scratch copy of the applied doc: `SCRATCH/docs/decisions/backup-policy.md`.
