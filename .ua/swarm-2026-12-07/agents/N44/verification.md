# N44 — coordinator verification (single writer, evidence-first)

Verified by coordinator (`nice -n19`, worktree `pwa-ipad`, HEAD at audit `9494064`):

- `node webapp/scripts/check-docs.mjs` bare → exit 0, 16 `ok` lines. With argv `166` → exit 0, 21 `ok` lines. N44 claim confirmed: 21 checks exist only with argv; bare run checks internal docs consistency only.
- `npx playwright test --list` (webapp) → `Total: 166 tests in 17 files`; 17 spec files in `webapp/e2e/`. N44 claim confirmed. No browser launched for listing.
- **Timeline count CORRECTION to N44 §3:** `webapp/src/lib/learn/timeline.ts` contains 27 entries in TS form (`id: "…"`) + 51 entries in JSON form (`"id": "…"`) = **78 unique ids, 0 duplicates** (regex count + uniqueness check by coordinator). N44's grep counted only the JSON form (51). N01's inventory (78) stands; `papers/astrophysics-roadmap.tex` "78 timeline events" is CORRECT and must not be changed to 51.
- `docs/guides/developer/webapp.md:128` sentence "v `lib/astro/` žádné unit testy nejsou" confirmed present and false: `webapp/src/lib/astro/__tests__/compact.test.ts` and `gwCatalog.test.ts` exist (11 test files total under `webapp/src/**/__tests__/`). Fixed by coordinator in the same wave.
- Typo `perszistují` confirmed at `docs/deployment/pwa.md:78`. Fixed by coordinator.

Not independently re-verified here (agent evidence stands, flagged in report): AST server-test expansion to 80, `vercel.md` URL claim (Q-VERCEL, undecided), merge-blocked wording, workspace-sync-feature stale claims. Those remain open Q/policy items, not blockers for other nodes.
