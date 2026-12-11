# N25-FIX rebase status

- Worktree: `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `48d6049` (latest main).
- Inputs: `N25/report.md` (F1, P0-1 sketch), old `N25-FIX/patch.diff` (built against `6b32c68`).
- **Status: ALREADY-DONE.** No new patch produced (`patch.rebased.diff` would be empty, so it is not written).

## Intended behavior (from N25 F1 / P0-1)

Every `ap-table-scroll` table wrapper must be a keyboard-focusable scroll region:
`<div className="ap-table-scroll" tabIndex={0} role="region" aria-label="…">` so a
keyboard-only user can Tab into the container and arrow-key scroll to off-screen columns
(WCAG 2.1.1). The whole-panel wrapper in `MassRadiusPanel.tsx` (which wrapped heading,
SVG, legend and details, not a table) must not carry the scroll class; it should be a
plain panel while the real table wrapper gets the region attributes.

## Why ALREADY-DONE

Upstream commit `8a2b655007b34f39914aee0b103f6b80e3b21c39 fix(a11y): keyboard-scrollable table wrappers with region names`
contains exactly the old patch's 9 hunks across the same 7 files:

```
$ git show --stat --oneline 8a2b655
8a2b655 fix(a11y): keyboard-scrollable table wrappers with region names
 webapp/src/components/surge/SpectralLinesPanel.tsx | 2 +-
 webapp/src/components/viz/MassRadiusPanel.tsx      | 4 ++--
 webapp/src/components/viz/OrbitPanel.tsx            | 2 +-
 webapp/src/components/viz/TessLightCurvePanel.tsx   | 4 ++--
 webapp/src/pages/GwEventsPage.tsx                   | 2 +-
 webapp/src/pages/ObservatoryPage.tsx                | 2 +-
 webapp/src/pages/SystemsPage.tsx                    | 2 +-
 7 files changed, 9 insertions(+), 9 deletions(-)
```

Current HEAD state (all 9 table wrappers carry `tabIndex={0} role="region" aria-label=…`):

```
$ grep -rn "ap-table-scroll" webapp/src --include=*.tsx
webapp/src/pages/SystemsPage.tsx:113:        <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={t("Parametry planet")}>
webapp/src/pages/GwEventsPage.tsx:83:      <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={t("Gravitační vlny")}>
webapp/src/pages/ObservatoryPage.tsx:121:      <div className="ap-table-scroll" style={{ marginTop: 12 }} tabIndex={0} role="region" aria-label={t("Srovnání hloubek tranzitu TRAPPIST-1 b")}>
webapp/src/components/viz/MassRadiusPanel.tsx:125:        <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={t("Vybrané řádky (textová alternativa)")}>
webapp/src/components/viz/OrbitPanel.tsx:158:        <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={t("Tabulka vzorků dráhy")}>
webapp/src/components/viz/TessLightCurvePanel.tsx:124:      <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={t("Hloubky tranzitů planet")}>
webapp/src/components/viz/TessLightCurvePanel.tsx:169:        <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={t("Tabulka hodnot (textová alternativa)")}>
webapp/src/components/surge/SpectralLinesPanel.tsx:36:      <div className="ap-table-scroll ap-table-cards mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label={t("Databáze čar + redshift")}>
```

(Other files also gained the pattern later: BlackbodyChart, StudioCharts, CosmologyGraph,
HrDiagram, OverviewCharts.)

The MassRadiusPanel whole-panel scope bug is also fixed:

```
$ grep -n "ap-table-scroll\|obs-panel" webapp/src/components/viz/MassRadiusPanel.tsx
76:    <div className="obs-panel" style={{ padding: 16 }}>
125:        <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={t("Vybrané řádky (textová alternativa)")}>
```

## What changed vs the old patch

- Same fix, but labels are now i18n-wrapped via `t()` (later i18n waves) instead of raw Czech literals.
- Observatory label wording changed upstream: `"Srovnání hloubek tranzitu TRAPPIST-1 b"` (old patch proposed `"Trojsrovnávací pohled na TRAPPIST-1 b"`); caption copy drifted too.
- Line numbers shifted in every file (MassRadiusPanel deferred-loading PR #22, Systems uncertainty PR #23, i18n waves).
- No upstream change was reverted; nothing from the old patch remains to apply.

## Scratch reproduction (old patch no longer applies)

```
$ SCRATCH=.../opencode/fix-N25   # git archive HEAD + git init + base commit
$ git -C "$SCRATCH" apply -p1 --check .../N25-FIX/patch.diff; echo "exit=$?"
error: patch failed: webapp/src/pages/SystemsPage.tsx:81
error: webapp/src/pages/SystemsPage.tsx: patch does not apply
error: patch failed: webapp/src/pages/GwEventsPage.tsx:54
error: webapp/src/pages/GwEventsPage.tsx: patch does not apply
error: patch failed: webapp/src/pages/ObservatoryPage.tsx:98
error: webapp/src/pages/ObservatoryPage.tsx: patch does not apply
error: patch failed: webapp/src/components/viz/MassRadiusPanel.tsx:68
error: webapp/src/components/viz/MassRadiusPanel.tsx: patch does not apply
error: patch failed: webapp/src/components/viz/OrbitPanel.tsx:150
error: webapp/src/components/viz/OrbitPanel.tsx: patch does not apply
error: patch failed: webapp/src/components/viz/TessLightCurvePanel.tsx:114
error: webapp/src/components/viz/TessLightCurvePanel.tsx: patch does not apply
error: patch failed: webapp/src/components/surge/SpectralLinesPanel.tsx:24
error: webapp/src/components/surge/SpectralLinesPanel.tsx: patch does not apply
exit=1
```

All hunks fail because the target lines already contain the fix. Manual adaptation is
not applicable: re-adding the attributes would duplicate them.

## Verification at HEAD (scratch copy of HEAD, deps symlinked)

Lint (config is `webapp/.oxlintrc.json`, not repo root):

```
$ cd "$SCRATCH/webapp" && nice -n19 npx oxlint -c .oxlintrc.json src/pages/SystemsPage.tsx src/pages/GwEventsPage.tsx src/pages/ObservatoryPage.tsx src/components/viz/MassRadiusPanel.tsx src/components/viz/OrbitPanel.tsx src/components/viz/TessLightCurvePanel.tsx src/components/surge/SpectralLinesPanel.tsx; echo "exit=$?"
src/pages/GwEventsPage.tsx:56:13: warning react(preserve-manual-memoization): Existing memoization could not be preserved ...
exit=0
```

The single warning is pre-existing React-Compiler memoization advice at line 56,
unrelated to the region attributes; exit 0 (project convention: warnings ok).

Relevant existing tests:

```
$ cd "$SCRATCH/webapp" && nice -n19 npx vitest run src/pages/__tests__/GwEventsPage.test.tsx src/components/surge/__tests__/SpectralLinesPanel.test.tsx
 Test Files  2 passed (2)
      Tests  5 passed (5)
exit=0
```

No component test exists for MassRadiusPanel / OrbitPanel / TessLightCurvePanel /
ObservatoryPage / SystemsPage (none in `__tests__`), so nothing more could meaningfully run;
full suite/build was intentionally not run.

## Q flags

- **Q-TBL-SCROLL** remains open as an owner decision: the shipped mechanism is
  `tabIndex=0 + role=region`; an explicit ArrowLeft/Right handler (MathFormula precedent)
  or the sticky-header variant (Q-TBL-STICKY) are still undecided. Nothing decided here.
- Rendered keyboard/SR pass (Tab into region, ArrowRight reaches last column) is still
  UNVERIFIED — no browser in this node.
