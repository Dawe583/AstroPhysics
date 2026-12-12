# chart-a11y: adapt ChartAccessibility.test.tsx to the merged viz DOM

Scope: only `webapp/src/components/viz/__tests__/ChartAccessibility.test.tsx`.
No source file was changed. At HEAD fef12c9, 3 of 6 tests failed; after adaptation 6/6 pass.

## Why the DOM changed

The merge redesigned the viz charts around shared `TraceReader` / `SampleLedger`
(`webapp/src/components/viz/TraceReader.tsx`, `SampleLedger.tsx`) and reworked the
HR stellar plate (`HrDiagram.tsx`):

- Chart `role="img"` names now come from TraceReader, not the desk title:
  `Syntetické spektrum` for the spectrum, `Syntetická světelná křivka` for the light curve.
- The numeric table is now `SampleLedger`: a `<details>` with summary
  `Tabulka vzorků · <count>`, whose region `Tabulka vzorků` and full-sample table are
  rendered only after the details is opened. Header rows are `Vlnová délka` /
  `Rel. intenzita` (spectrum) and `Časový krok` / `Rel. tok` / `Detekce` (light curve).
- HR filter buttons are now `Všechny hvězdy`, `Hlavní posloupnost`, `Červení obři`,
  `Bílí trpaslíci` (each carrying a count), not `Vše`.

## Per-test old -> new assertion

### 1. mass-radius (unchanged, already green)
`img` name `/Diagram hmotnost–poloměr/` and region `Vybrané řádky (textová alternativa)`
still match.

### 2. orbit (unchanged, already green)
`img` name `/Země v ohnisku/` and region `Tabulka vzorků dráhy` still match.

### 3. TESS (unchanged, already green)
`img` name `/Světelná křivka L 98-59/` and region `Tabulka hodnot (textová alternativa)`
still match.

### 4. spectrum

```diff
-    expect(screen.getByRole("img", { name: "Průzkumník spektra (Planck + čáry)" })).toBeInTheDocument();
+    expect(screen.getByRole("img", { name: "Syntetické spektrum" })).toBeInTheDocument();
```

The rest is unchanged: the desk's own sampled table
`Tabulka hodnot: Průzkumník spektra (Planck + čáry)` still exists in
`SpectrumExplorer.tsx` with headers `["λ [nm]", "intenzita"]` and 61 rows
(60 samples + header). Intent preserved: named chart + text data-table alternative.

### 5. light curve analyzer

```diff
-  it("names the light curve analyzer chart and exposes a sampled data table", () => {
+  it("names the light curve analyzer chart and exposes a sampled data table", async () => {
     render(<LightCurveAnalyzer />);
-    expect(screen.getByRole("img", { name: "Analyzér světelných křivek (tranzit exoplanety)" })).toBeInTheDocument();
-    const region = screen.getByRole("region", { name: "Tabulka hodnot: Analyzér světelných křivek (tranzit exoplanety)" });
-    expect(within(region).getAllByRole("columnheader").map((c) => c.textContent)).toEqual(["čas", "tok"]);
-    expect(within(region).getAllByRole("row")).toHaveLength(61);
+    expect(screen.getByRole("img", { name: "Syntetická světelná křivka" })).toBeInTheDocument();
+    fireEvent.click(screen.getByText(/Tabulka vzorků/));
+    const region = await screen.findByRole("region", { name: "Tabulka vzorků" });
+    expect(within(region).getAllByRole("columnheader").map((c) => c.textContent)).toEqual(["Časový krok", "Rel. tok", "Detekce"]);
+    expect(within(region).getAllByRole("row")).toHaveLength(301);
```

Intent preserved and strengthened: named chart; the table alternative is still
asserted with exact headers and now all 300 samples (301 rows incl. header)
instead of the old 60-row sample. `findByRole` is required because jsdom fires
the `<details>` `toggle` event asynchronously; React's `onToggle` expands the
ledger on the next tick. Nothing was deleted or skipped.

### 6. HR diagram

```diff
-  it("names the HR diagram, exposes filter state and legends every class", () => {
+  it("names the HR diagram, exposes filter state and legends every class", async () => {
     render(<HrDiagram />);
     expect(screen.getByRole("img", { name: /HR diagram/ })).toBeInTheDocument();
-    const all = screen.getByRole("button", { name: "Vše" });
+    const all = screen.getByRole("button", { name: /Všechny hvězdy/ });
     expect(all).toHaveAttribute("aria-pressed", "true");
-    fireEvent.click(screen.getByRole("button", { name: "Červení obři" }));
-    expect(screen.getByRole("button", { name: "Červení obři" })).toHaveAttribute("aria-pressed", "true");
+    fireEvent.click(screen.getByRole("button", { name: /Červení obři/ }));
+    expect(screen.getByRole("button", { name: /Červení obři/ })).toHaveAttribute("aria-pressed", "true");
     expect(all).toHaveAttribute("aria-pressed", "false");
     expect(screen.getAllByText("Hlavní posloupnost").length).toBeGreaterThan(0);
     expect(screen.getAllByText("Bílí trpaslíci").length).toBeGreaterThan(0);
-    const region = screen.getByRole("region", { name: "Tabulka hodnot HR diagramu" });
+    fireEvent.click(screen.getByText(/Tabulka vzorků/));
+    const region = await screen.findByRole("region", { name: "Tabulka vzorků" });
     expect(within(region).getAllByRole("row").length).toBeGreaterThan(1);
```

The regexes are needed because each filter button's accessible name includes its
star count (`Všechny hvězdy182`). Intent preserved: named chart, `aria-pressed`
filter state toggles exclusively, each class is legended in text, and the data
table alternative exists.

## Pre-existing failure outside this file's ownership

`src/components/viz/__tests__/motion-reduced.test.tsx` fails 2/4 at HEAD fef12c9
(reproduced in a pristine archive of HEAD with only ChartAccessibility modified):

```
FAIL motion-reduced.test.tsx > HrDiagram disables chart series animation
AssertionError: expected +0 to be 3   (motion-reduced.test.tsx:63, scatterProps.length)

FAIL motion-reduced.test.tsx > HrDiagram keeps filters interactive
TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Bílí trpaslíci"
```

Cause: HrDiagram was redesigned from Recharts scatters to the CSS stellar plate,
and the filter button names now carry counts. This needs its own test-adaptation
task; it was not touched here (strict file ownership).

## Evidence (scratch, nice -n19, --maxWorkers=1, Vitest 5.1.2)

- `npx vitest run --maxWorkers=1 src/components/viz/__tests__/ChartAccessibility.test.tsx`:
  `Test Files 1 passed (1)` / `Tests 6 passed (6)` (repeated twice, green both times)
- `npx vitest run --maxWorkers=1 src/components/viz`:
  `Test Files 1 failed | 3 passed (4)` / `Tests 2 failed | 15 passed (17)` -
  the only failures are the pre-existing motion-reduced HrDiagram ones above.
- `npx oxlint -c .oxlintrc.json src/components/viz/__tests__/ChartAccessibility.test.tsx`: exit 0

Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/mt-charta11y`
(archive of HEAD fef12c9, node_modules symlinked from the worktree).
