# C6-KATEX — exhaustive KaTeX syntax scan

## Result

`patch.diff` only; nothing was applied to the shared checkout. Base HEAD:
`80abab15844da9d5688e4561c76c054695e215a9`, worktree
`.worktrees/pwa-ipad`, branch `pwa-ipad`.

Patch contents:

1. New `webapp/src/lib/learn/__tests__/katex-syntax.test.ts`.
2. Two minimal `webapp/src/pages/SystemsPage.tsx` corrections.

**Current source (RED):** `208` extracted/rendered cases; `failures` contains
exactly two KaTeX `ParseError`s; no test or verification was weakened.
**Patched scratch clone (GREEN):** `208` cases; `failures: []`; `1` test passed;
clean `git apply --check`; targeted type check passed; targeted oxlint passed.
KaTeX `0.18.7`, Node `v24.20.0`, Vitest `v5.1.2`.
No full build, full Vitest, full Playwright, lint suite, server, install,
commit, or push was run.

## Which fields hold TeX

| Source | Field(s) | Rendered by | Coverage in patch test / verification |
|---|---|---|---|
| `webapp/src/components/ui/MathFormula.tsx` | `tex: string` prop | `renderToString(tex, { displayMode, output: "htmlAndMathml", throwOnError: true, strict: "warn", trust: false })`, internally caught/falls back | Component has no own literal TeX. Every extractable caller `tex` / `formula` / `equation` string is checked; dynamic callers are listed below. |
| `webapp/src/components/ui/MathText.tsx` | `text`; inner `$...$` segments | `MathText` splits single-dollar `$...$`, then `MathFormula tex={p.value}` | Scanner checks literal rendered sources; rendered repo sources currently contain no `$...$` in `MathText`. KaTeX inner `E=mc^2`, `\lambda_{\max}=\frac{b}{T}` checked. Arbitrary runtime props cannot be enumerated. |
| `webapp/src/components/lab/CalcCard.tsx` | `formula: string`, rendered as `tex={formula}` | `MathFormula display` | `formula="..."` / `formula={"..."}` call sites in `Calculators`, `WorkbenchCalcs`; `CalcCard` itself receives arbitrary runtime `formula`. |
| `webapp/src/lib/learn/quizbank.ts` | `QuizCard.equation?: string`; `FormulaSeed.equation: string`; `ConceptSeed.equation?: string` | `LearnPage`, `ConceptsTab`, `MathFormula display` | `59` source equations; built `QUIZ_CARDS` has `59` `equation`s out of `208` cards; all `FORMULA_SEEDS` and `CONCEPT_SEEDS`. |
| `webapp/src/lib/learn/timeline.ts` | `TimelineEntry.equation?: string` | `LearnPage`, `MathFormula display` | `16` equations out of `78` `TIMELINE` entries. |
| `webapp/src/lib/learn/glossary.ts` | no `formula`, `equation`, `tex`, `relationTex`, or `$...$` field/content in `GlossaryTerm` | glossary definitions are `MathText`, not separate KaTeX | `GLOSSARY_TERMS` has `117` terms. Actual type fields are `id`, `termEN`, `termCS`, `definitionEN`, `definitionCS`, optional `source`. No glossary formula string exists. Source `glossary.ts` scanned. |
| `webapp/src/lib/learn/particles.ts` + `LearnPage` particle views | generated TeX from `PARTICLES` | `symbolTex`, `massTex`, `chargeTex`, `spinTex`, `particleWidthTex`, `massTex(open)`, `symbolTex(open)`, `\Gamma = ...`, `${chargeTex(open)}\,e`, etc. | `PARTICLES` has `18` entries. `75` generated KaTeX checks: `symbolTex`, `massTex`, `chargeTex(p) + "\,e"`, `spinTex` for all `18`, plus `\Gamma = particleWidthTex(id)` for `particleWidth` on `3` particles. `rowNames` `4`. |
| `webapp/src/pages/SystemsPage.tsx` | `MathFormula tex` literals | `MathFormula` inline | `7`. |
| `webapp/src/pages/LadderPage.tsx` | `relationTex` on `RungShell`, forwarded as `MathFormula tex` | `MathFormula display` | `5`. |
| `webapp/src/pages/GwEventsPage.tsx` | `COLUMNS[].tex?: string`; `MathFormula tex` literals | `MathFormula` inline | `7`, incl. `m_c`, `m_1`, `m_2`, `M`, `D_L`. |
| `webapp/src/pages/LabPage.tsx` | `MathFormula tex` | `MathFormula display` | `1`. |
| `webapp/src/components/lab/BlackbodyChart.tsx` | `MathFormula tex` | `MathFormula` inline | `2`. |
| `webapp/src/components/lab/UnitConverter.tsx` | `MathFormula tex` | `MathFormula` inline | `2`. |
| `webapp/src/components/lab/WorkbenchCalcs.tsx` | `CalcCard formula={...}` | `MathFormula display` | `12`. |
| `webapp/src/components/lab/Calculators.tsx` | `CalcCard formula={...}` | `MathFormula display` | `9`. |
| `webapp/src/components/viz/OrbitPanel.tsx` | `chips[].tex`, conditional branches; `MathFormula tex={chip.tex}` | `MathFormula` inline | `7`, incl. `"a"` / `"|a|"`, `e`, `T`, `r_p`, `r_a`, `v`. |
| `webapp/src/components/viz/OrbitSimulator.tsx` | `MathFormula tex` | `MathFormula` inline | `1`. |
| `webapp/src/components/viz/SpectrumExplorer.tsx` | `MathFormula tex` | `MathFormula` inline | `1`. |
| `webapp/src/components/research/MarkdownPreview.tsx` + `webapp/src/lib/research/markdown.ts` | runtime markdown `$...$`, `$$...$$`; `renderTex(tex)` | `renderMarkdownLite`, KaTeX `renderToString(unescapeHtml(tex), { displayMode, output: "htmlAndMathml", throwOnError: true, strict: "warn", trust: false })`, catch/fallback | Source scan finds no committed rendered `$...$` in `MarkdownPreview`; `renderMarkdownLite` `$...$`, `$$...$$`, regexes. Scratch test `Valid inline $E=mc^2$ and block $$\lambda_{\max}=\frac{b}{T}$$.` passed, `renderMarkdownLite` `$E=mc^2$` checks passed. Runtime content cannot be statically exhausted. Existing `markdown.test.ts` `18` tests passed in scratch. |
| `webapp/src/components/research/NotesTools.tsx` | no `MathText` / `renderMarkdownLite`; literal `$E=mc^2$` instructional copy at line `62` | none at this call site | Inner `E=mc^2` KaTeX render checked. Not claimed rendered at `NotesTools`. |

Repo-wide discovery used `git grep` + TypeScript AST scan. Repo-wide KaTeX
render sites are `MathFormula` (`renderToString`) and `renderMarkdownLite`
(`renderToString`); `MathFormula` has no usage outside `webapp`. `renderToString`
calls in `webapp/e2e`, `webapp/src/**/*.test.*`, `.ua`, `docs`, `papers`, and
other frameworks are not app-source rendered equations. `renderMarkdownLite`
supports `$$...$$`; `MathText` handles only single-dollar `$...$`.

## Method

New test uses `katex.renderToString` (`renderToString`) in Node/Vitest, **not**
rendered DOM checks. Options match `MathFormula`: `throwOnError: true`,
`strict: "warn"`, `trust: false`, `output: "htmlAndMathml"`, plus `displayMode`.
`throwOnError: true` is never lowered. KaTeX strict warnings are printed but are
not thrown; `throwOnError` failures are collected per case.

Scanning `webapp/src`, recursive `.ts` / `.tsx`, excluding `__tests__`,
`*.test.*`, `*.spec.*`, `.d.ts`, `node_modules`, `dist`. Skips generated scan
over `.ua`, docs, e2e, `.md`, Swift, server, tests, snapshots, runtime user data.

TypeScript AST extraction:

- Object `equation`, `tex`, `relationTex`; JSX `equation`, `formula`, `tex`,
  `relationTex`. JSX `formula` matches `CalcCard`; object `formula` is not
  scanned indiscriminately, avoiding non-TeX keys such as `KIND_LABEL.formula`.
- `StringLiteral`, `NoSubstitutionTemplateLiteral`, parenthesized expressions,
  conditional-expression branches. JSX string attrs + JSX-expression attrs.
- `rowNames[ri]`, all `PARTICLES`, generated particle strings.
- Deterministic recursive order; failure lines are `file:line field [id]: error` +
  original TeX.

Rendering `renderToString` is called once per extracted case. `renderToString`
throws `ParseError`, `ParseError`/KaTeX error details preserved in `failures`;
test asserts `failures.join("\n\n") === ""`. Additional assertions require cases,
glossary presence, quizbank, timeline, MathFormula-rendered component cases.

## Per-source counts

From `KATEX_REPORT=1` patched scratch run. `total = 208`. Counts are number of
extracted + generated cases, not unique TeX strings. `failures = []`.

| Source | Count |
|---|---:|
| `webapp/src/components/lab/BlackbodyChart.tsx` | 2 |
| `webapp/src/components/lab/Calculators.tsx` | 9 |
| `webapp/src/components/lab/UnitConverter.tsx` | 2 |
| `webapp/src/components/lab/WorkbenchCalcs.tsx` | 12 |
| `webapp/src/components/viz/OrbitPanel.tsx` | 7 |
| `webapp/src/components/viz/OrbitSimulator.tsx` | 1 |
| `webapp/src/components/viz/SpectrumExplorer.tsx` | 1 |
| `webapp/src/lib/learn/particles.ts` | 75 |
| `webapp/src/lib/learn/quizbank.ts` | 59 |
| `webapp/src/lib/learn/timeline.ts` | 16 |
| `webapp/src/pages/GwEventsPage.tsx` | 7 |
| `webapp/src/pages/LabPage.tsx` | 1 |
| `webapp/src/pages/LadderPage.tsx` | 5 |
| `webapp/src/pages/LearnPage.tsx` | 4 |
| `webapp/src/pages/SystemsPage.tsx` | 7 |
| `webapp/src/lib/learn/glossary.ts` | 0 rendered TeX; `117` terms; no formula field |

Checks beyond per-source printed counts: `QUIZ_CARDS` `208`, `GLOSSARY_TERMS`
`117`, `TIMELINE` `78`, built `QUIZ_CARDS.equation` `59`, `TIMELINE.equation`
`16`; runtime no-`$` scan over `QUIZ_CARDS`, `TIMELINE`, `GLOSSARY_TERMS`,
`PARTICLES`; `renderMarkdownLite` `$...$` + `$$...$$` scratch test; rendered
`PARTICLES` generated checks `75`.

## Actual KaTeX errors found

**Two** `throwOnError` KaTeX parse errors in current `HEAD`, both in
`webapp/src/pages/SystemsPage.tsx`, field `tex`. No other extractable app-source
KaTeX strings failed. These are rendering-syntax errors, not merely rendered
layout, strict warnings, or scientific-content disagreements.

### `webapp/src/pages/SystemsPage.tsx:93`

- Field: `tex`
- Error: `KaTeX parse error: Got function '\' with no arguments as subscript at position 10`
- KaTeX position marker points at the second backslash of `R_\\oplus`.
- Original source attr: `R_p\\,[R_\\oplus]`
- Patched source attr: `R_p\\,[R_{\oplus}]`
- Minimal fix: `R_\\oplus` -> `R_{\oplus}` (single `\oplus`, grouped subscript `{}`).

### `webapp/src/pages/SystemsPage.tsx:94`

- Field: `tex`
- Error: `KaTeX parse error: Got function '\' with no arguments as subscript at position 10`
- KaTeX position marker points at the second backslash of `M_\\oplus`.
- Original source attr: `M_p\\,[M_\\oplus]`
- Patched source attr: `M_p\\,[M_{\oplus}]`
- Minimal fix: `M_\\oplus` -> `M_{\oplus}` (single `\oplus`, grouped subscript `{}`).

## Pasted output

### RED current source

```text
webapp/src/pages/SystemsPage.tsx:93 tex: KaTeX parse error: Got function '\' with no arguments as subscript at position 10: R_p\̲\̲oplus
TeX: R_p\,[R_\\oplus]

webapp/src/pages/SystemsPage.tsx:94 tex: KaTeX parse error: Got function '\' with no arguments as subscript at position 10: M_p\̲\̲oplus
TeX: M_p\,[M_\\oplus]
```

The `KATEX_REPORT` JSON `failures` prints the same two entries; every other case
has rendered. The original failure count `failures.length = 2`, `total = 208`.

### GREEN patched scratch clone

```text
{
  "total": 208,
  "counts": {
    "webapp/src/components/lab/BlackbodyChart.tsx": 2,
    "webapp/src/components/lab/Calculators.tsx": 9,
    "webapp/src/components/lab/UnitConverter.tsx": 2,
    "webapp/src/components/lab/WorkbenchCalcs.tsx": 12,
    "webapp/src/components/viz/OrbitPanel.tsx": 7,
    "webapp/src/components/viz/OrbitSimulator.tsx": 1,
    "webapp/src/components/viz/SpectrumExplorer.tsx": 1,
    "webapp/src/lib/learn/particles.ts": 75,
    "webapp/src/lib/learn/quizbank.ts": 59,
    "webapp/src/lib/learn/timeline.ts": 16,
    "webapp/src/pages/GwEventsPage.tsx": 7,
    "webapp/src/pages/LabPage.tsx": 1,
    "webapp/src/pages/LadderPage.tsx": 5,
    "webapp/src/pages/LearnPage.tsx": 4,
    "webapp/src/pages/SystemsPage.tsx": 7
  },
  "failures": []
}

RUN v5.1.2
✓ src/lib/learn/__tests__/katex-syntax.test.ts (1 test)
Test Files 1 passed (1)
Tests 1 passed (1)
```

`tsc` targeted check output: `(no output, exit code 0)`.
`oxlint` targeted check output: `(no output, exit code 0)`.
`git diff --check`: `(no output, exit code 0)`.
`git apply --check .ua/swarm-2026-12-07/agents/C6-KATEX/patch.diff`:
`(no output, exit code 0)`.

### Strict warnings (non-throwing)

Matching `strict: "warn"` emits console warnings on some valid `throwOnError`
renders, incl. `unicodeTextInMathMode`, `newLineInDisplayMode`, `commentAtEnd`.
They are not counted as KaTeX `throwOnError` errors. No rendered-output check
was performed; no claim is made that those strict warnings are harmless rendering
or that output matches LaTeX byte-for-byte. They are separate from the two
actual `throwOnError` failures above.

### Existing rendered-markdown test

```text
✓ src/lib/research/__tests__/markdown.test.ts (18 tests)
Test Files 1 passed (1)
Tests 18 passed (18)
```

## What is not machine-extractable

1. **Dynamic passthrough:** `MathFormula tex={formula}`; caller `formula`
   literals are scanned where extractable; arbitrary runtime `formula` cannot be
   known. `CalcCard` itself is a renderer, not an equation source.
2. **Dynamic passthrough:** `tex={relationTex}`; `relationTex="..."` call sites
   are scanned. Arbitrary `relationTex` runtime values cannot be inferred.
3. **Dynamic passthrough:** `tex={chip.tex}`; static `chips[].tex`, conditional
   `"|a|"` / `"a"`, and other literal branches are scanned; generated values not
   in source cannot be enumerated. `chip.value` is rendered outside KaTeX.
4. **Dynamic passthrough:** `tex={col.tex}`; `COLUMNS[].tex` literals are
   scanned; optional runtime `col.tex` cannot be inferred.
5. **Runtime fields:** `tex={current.equation}`, `tex={e.equation}`,
   `tex={c.equation}`; committed `QUIZ_CARDS`, `TIMELINE`, `CONCEPT_SEEDS`
   sources are scanned, built `QUIZ_CARDS` + `TIMELINE` verified in scratch;
   arbitrary runtime injection cannot be enumerated.
6. **Generated strings tested explicitly:** `symbolTex`, `massTex`, `chargeTex`
   + `\,e`, `spinTex`, `particleWidthTex`, `\Gamma`, `massTex(open)`,
   `symbolTex(open)`, `chargeTex(open)`, `spinTex(open)`, `massTex(p)`, etc.
   All `PARTICLES` outputs checked. Not machine-extractable as raw literals are
   the runtime outputs themselves; known app-generated outputs are tested.
7. **`MathText`:** `tex={p.value}` receives `$...$` inner segments; `MathText`
   props can be runtime. No committed `$...$` found in currently rendered
   `GLOSSARY_TERMS`, `QUIZ_CARDS`, `TIMELINE`, `PARTICLES`, `MathText` source.
   `$E=mc^2$`, `[a](https://example.com)`, `E=mc^2`, `\lambda_{\max}=\frac{b}{T}`
   checked. `$` handling cannot prove arbitrary runtime strings. `$$` is not a
   `MathText` construct.
8. **`renderMarkdownLite`:** `$...$`, `$$...$$`, `unescapeHtml`, links, escaped
   `\$`, dynamic `source` cannot be exhausted from source. Scratch checks for
   committed `$E=mc^2$`, `$...$`, `$$...$$`, XSS trust cases. No static app
   rendered `$...$` source string found. **Invalid** `$` / `$$` KaTeX inputs are
   not considered valid equation strings; `renderMarkdownLite` catches them and
   falls back, and this test does not invent them. Its `renderToString`
   `throwOnError` checks apply to extracted rendered equation strings, not
   arbitrary invalid runtime markdown. Existing e2e `renderMarkdownLite` invalid
   `\frac{1}{$` case is not run; unit scan excludes e2e.
9. **Template expressions with `${}`:** raw template literal `TemplateExpression`
   values are not extractable; known app-generated `${...}` `MathFormula` /
   `CalcCard` outputs are tested (`chargeTex`, `particleWidthTex`, `mass`,
   `Gamma`, `rowNames`, `relationTex`, `formula`, etc.). Unknown dynamic template
   expressions cannot be evaluated statically.
10. **Other JS/TS expression forms:** `AsExpression`, `SatisfiesExpression`,
    `NonNull`, `Binary`, member/call outputs, variables, arrays, object values,
    runtime concatenation, `formatter` output, server data, user content are not
    evaluated. Conditional + paren + no-substitution-template literal forms are
    extracted. `renderMarkdownLite` output at `MarkdownPreview` is runtime.
11. **`GlossaryTerm`.** No formula-like field. Unicode symbols in prose are not
    KaTeX unless in `$...$`. `source` is provenance, not rendered. `definitionEN`
    / `definitionCS` are `MathText`, no current `$...$`. No `$` expansion for
    Unicode shorthand in prose.
12. **Repo scope.** Only rendered app source in `webapp/src` is scanned by patch
    test. `docs`, `papers`, `.md`, `.ua`, Swift `GlossaryData.swift`,
    `FormulaCatalog`, server, `dashboard`, `projects`, generated `node_modules`,
    external KaTeX inputs, saved/user notes, tests, e2e are not rendered repo
    equation sources. Repo-wide KaTeX render discovery found no other app KaTeX
    render sites. Other non-KaTeX `formula`, `equation`, `tex` names outside
    rendered KaTeX fields are not treated as TeX. **No machine check can prove
    arbitrary runtime strings**, only committed rendered strings + generated
    strings enumerated above.
13. **Rendering vs syntax.** `renderToString` `throwOnError` success means KaTeX
    parser/renderer accepted syntax; it does not validate scientific truth,
    accessibility labels, CSS layout, `rendered` output, `renderMarkdownLite`
    fallback replacement, Unicode readability, or browser rendering. `strict`
    warnings remain visible. No rendered check was performed. No scientific
    content was changed. No KaTeX error strings inside intentionally invalid
    tests/e2e are counted against valid app equations.

## Actual KaTeX errors vs non-extractable

- `RED` actual errors: `SystemsPage.tsx:93`, `SystemsPage.tsx:94`, both `tex`,
  `KaTeX ParseError`, original TeX shown in patch. `failures.length = 2`.
- `GREEN` actual KaTeX errors: `[]`.
- Non-fatal `strict: "warn"` output: separate list above; not `throwOnError`.
- Non-extractable: dynamic/runtime/regex/template expressions, non-rendered
  docs, external content, tests, and intentionally invalid test fixtures. They
  are not silently treated as passed source equations. Current `HEAD` has exactly
  two extracted KaTeX errors in valid app source; patched scratch has `[]`.

## Workspace state

No actual repo source was edited by this node. Only this `report.md`,
`patch.diff`, scratch files outside repo, and verification in a scratch clone
outside repo. `nice -n19` used. Shared checkout has concurrent unrelated work;
final checks show shared `git diff` / `git status` containing changes in other
agents' docs, source, tests, and output dirs. `git diff` for `SystemsPage`,
`katex-syntax`, `MathFormula`, `quizbank`, `timeline`, and `glossary` paths made
by this node is empty; patch applies only to `SystemsPage` + `katex-syntax`.
`git apply --check`, `git diff --check`, output scope, and patch contents
verified. `patch.diff` does not touch `OverviewCharts`, `restore.test`,
`useDashboard`, docs, `C1`, `C7`, `C8`, `Q-*`, or any foreign node.
No `katex-print`, temp test, cache output, report, or patch content is included
in `patch.diff`. Nothing committed or pushed.
