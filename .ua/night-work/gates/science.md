# Science/content gates — HEAD fef12c9

Read-only verification on a scratch archive of HEAD (fef12c9), node_modules symlinked from the worktree, `nice -n19`.
Scratch: /private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/gate-science
Python: /Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad/.venv/bin/python

## Measured e2e count

`cd webapp && npx playwright test --list | tail -1` →
`Total: 274 tests in 35 files`

## Gate results

### 1. check-science.mjs — EXIT 0
```
Science regressions passed (21 assertions).
```
21 assertions.

### 2. check-contrast.mjs — EXIT 0
113 `ok` lines; tail:
```
ok orange graphite on tint 0.16: 6.67 (pozadovano >= 4.50)
ok red graphite on tint 0.12: 6.78 (pozadovano >= 4.50)
ok red graphite on tint 0.16: 6.22 (pozadovano >= 4.50)
ok blue graphite on tint 0.12: 7.27 (pozadovano >= 4.50)
ok blue graphite on tint 0.16: 6.65 (pozadovano >= 4.50)
ok violet graphite on tint 0.12: 6.83 (pozadovano >= 4.50)
ok violet graphite on tint 0.16: 6.27 (pozadovano >= 4.50)
ok HC orange on white: 6.07 (pozadovano >= 4.50)
```

### 3. check-exo-mass-radius.py — EXIT 0
```
check ok: .../webapp/src/data/exo-mass-radius.json (6402 planets, canonical bytes, ordering ok)
```
6402 planets as expected.

### 4. check-docs.mjs 274 — EXIT 0
21 `ok` lines; relevant:
```
ok kazdy count doc uvadi pocet e2e testu
ok docs se shoduji na poctu e2e testu (274)
ok guides/developer/webapp.md obsahuje ocekavany pocet e2e testu (274)
ok workspace-sync-feature.md obsahuje ocekavany pocet e2e testu (274)
ok stale '106 testů' chybi ve vsech dokumentech
ok stale '1515 stránek' chybi ve vsech dokumentech
ok pwa.md background_color odpovida manifestu (#0e151d)
ok vercel.md oznacuje produkcni URL za spornou
ok deployment docs netvrdi 'Ověřená adresa'
```

## Docs count mismatch

None. All count docs state 274 e2e tests and check-docs.mjs enforces it (exit 0).

## Verdict

PASS — all four gates exit 0; e2e count 274 (35 files); no docs count mismatch.
