# Gate: seed generator

- Tree: `pwa-ipad` worktree at HEAD `fef12c9` (merged tree, read-only)
- Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/gate-seed`
  (`git archive HEAD` extracted, `git init` + base commit `9305c56`)
- Python: `.worktrees/pwa-ipad/.venv/bin/python`, all runs under `nice -n19`

## Commands and results

1. `nice -n19 <py> scripts/seed_content.py --check` -> exit 0
   - `papers with neither arxiv nor doi (fallback key): 0`
   - `deck rebuilt: 208 cards (glossary 117, formulas 47, concepts 44)`
   - `seed check ok: .../gate-seed/supabase/seed.sql matches regenerated SQL (432549 B)`
2. `nice -n19 node webapp/scripts/generate-sw-precache.mjs --check` -> SKIPPED
   - `dist/sw.js` is absent in the HEAD archive (build output is not committed);
     the build agent covers this check.

## Artifact

- `supabase/seed.sql`: 432549 bytes
- sha256: `f0b06ed70c231646b25f84d19298e54f0a3969ed0a7ccf5859b2a41a0470de9e`

## Verdict

PASS for the seed generator gate. SW precache check not run (no dist in tree).
