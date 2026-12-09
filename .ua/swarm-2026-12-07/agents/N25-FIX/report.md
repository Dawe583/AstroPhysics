# N25-FIX — Keyboard-scrollable table regions

- Worktree: `.worktrees/pwa-ipad`, HEAD `6b32c68` (moving during the swarm; N25 audited `cd4e945`).
- Scope: implementation node for N25 **F1** (`N25/report.md:82-94`, `:266-272`). Source tree is
  **read-only** for this node: only this report and `patch.diff` were written. No commit, push,
  install, server, browser or full gate.
- Method: static source reads at HEAD, hand-built patch applied to temp copies under
  `$TMPDIR/opencode/n25fix`, `git apply --check` against this worktree, `oxlint` on the changed
  copies. Rendered keyboard/SR behaviour is **UNVERIFIED** (no browser allowed here).

## 1. Inventory of `ap-table-scroll` containers at HEAD

`grep -rn "ap-table-scroll" webapp/src` finds **9 JSX usages** (plus CSS rules at
`index.css:149,202-229`, `void.css:77,98`). N25's report says "10 wrappers" but its own list
(`N25/report.md:83-86`) names these same 9 locations; counting the CSS rule as a wrapper would
explain the 10. All 9 are accounted for below.

| # | Wrapper file:line | Table inside | Status after patch | Accessible-name source (existing text) |
|---|---|---|---|---|
| 1 | `webapp/src/pages/SystemsPage.tsx:84` | T1 planet params | **fixed** — `tabIndex={0} role="region"` | h2 "Parametry planet" (`:83`) |
| 2 | `webapp/src/pages/GwEventsPage.tsx:57` | T2 GW events | **fixed** | h1 "Gravitační vlny" (`:53`) |
| 3 | `webapp/src/pages/ObservatoryPage.tsx:101` | T3 TRAPPIST-1 b 3-way | **fixed** | caption "Trojsrovnávací pohled na TRAPPIST-1 b" (`:103`, first clause) |
| 4 | `webapp/src/components/viz/MassRadiusPanel.tsx:71` | none — whole panel | **fixed as scope bug** — class replaced `ap-table-scroll` → `obs-panel`; padding kept. This div wrapped heading, caption, SVG, legend, details and source, so `overflow-x:auto` applied to the whole panel, not a table. The real table wrapper is #5. | n/a |
| 5 | `webapp/src/components/viz/MassRadiusPanel.tsx:122` | T5 mass–radius sample | **fixed** | details summary "Vybrané řádky (textová alternativa)" (`:121`) |
| 6 | `webapp/src/components/viz/OrbitPanel.tsx:153` | T6 orbit samples | **fixed** | details summary "Tabulka vzorků dráhy" (`:152`) |
| 7 | `webapp/src/components/viz/TessLightCurvePanel.tsx:117` | T7 transit depths | **fixed** | h3 "Hloubky tranzitů planet" (`:116`) |
| 8 | `webapp/src/components/viz/TessLightCurvePanel.tsx:167` | T8 bin values | **fixed** | details summary "Tabulka hodnot (textová alternativa)" (`:166`) |
| 9 | `webapp/src/components/surge/SpectralLinesPanel.tsx:27` | T9 spectral lines | **fixed** | h2 "Databáze čar + redshift" (`:21`) |

Result: **8 table wrappers get `tabIndex={0} role="region" aria-label="…"`**; the one non-table
wrapper (#4) is un-scoped. Each focused region is natively keyboard-scrollable with arrow keys
(standard behaviour for a focused overflow container) and already inherits the global
`:focus-visible` outline (`index.css:49-52`). No JS key handler was added: N25 leaves the
mechanism open as **Q-TBL-SCROLL** (`N25/report.md:248-250`) and the node instruction specified
`tabindex=0 + role=region + aria-label`; `MathFormula.tsx:21-33` remains the precedent if the
owner later wants explicit ArrowLeft/Right handling.

No shared table component exists (`ap-table-scroll` is used as a raw div everywhere), so there
was nothing to extend; per-wrapper attributes are the minimal change.

## 2. Patch

`patch.diff` (95 lines, 9 hunks across 7 files, unified diff with `a/`+`b/` prefixes):

- 8 × one-line wrapper attribute additions.
- 1 × `MassRadiusPanel.tsx:71` class scope fix.

## 3. Verification

- `git apply --check patch.diff` in the worktree: **OK** (exit 0; nothing written to the tree).
- `oxlint --config .oxlintrc.json` on the 7 patched copies:
  **exit 0, no findings** (empty output).
- Vitest: no component test exists for any of these panels (only lib tests:
  `gwCatalog.test.ts`, `lightcurve.test.ts`, …), so no vitest file meaningfully covers this
  JSX change; none was run.

## 4. Remaining / UNVERIFIED

- Rendered keyboard pass (Tab reaches each region, ArrowRight exposes off-screen columns, last
  column reachable) needs Playwright/SR with a browser — not allowed in this node.
- T2 keeps its inner sort/row buttons as extra tab stops; the region is an additional stop, not
  a replacement.
- N25 F1's other findings (T9 missing caption/scope, T4 bare table, card-mode semantics) are
  outside this node's F1 patch and remain open.
