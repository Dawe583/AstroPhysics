# C2-BLACKBODY — BlackbodyChart textová alternativa

Výstup: `patch.diff`. Mění jen `webapp/src/components/lab/BlackbodyChart.tsx`. Ve sdíleném checkoutu není zdrojový soubor aplikován. Žádný commit, push, install, server ani browser. `nice -n19`.

## Funkce a jednotky

- **Funkce:** `sampleBlackbody(temp)` z `webapp/src/lib/astro/spectra.ts:36-46`. Vrací `SpectrumPoint[]`, položky `{ wavelengthNm, radiance }`. `BlackbodyChart` mapuje `wavelengthNm → wl`. `sampleBlackbody` volá `planckRadiance(nm * 1e-9, tempK)`.
- **λ:** `SpectrumPoint.wavelengthNm` [nm]; sloupec `λ [nm]`; X osa zůstává `λ [nm] (log)`. Výchozí `sampleBlackbody` má `points = 120`, `minNm = 50`, `maxNm = 5000`, body jsou logaritmicky rozložená.
- **Radiance:** `SpectrumPoint.radiance`. Skutečná JSDoc `planckRadiance` (`spectra.ts:11-19`) uvádí **B_λ [W·sr⁻¹·m⁻³]**; vstupní `wavelengthM` [m], `tempK` [K]. Jde o B_λ(λ,T), hodnota se **nepřepočítává na W·sr⁻¹·m⁻²·nm⁻¹**. Sloupec i nová Y osa `B_λ [W·sr⁻¹·m⁻³]`; Y osa má `(log)`. Poznámka N26 P2 s `[W·sr⁻¹·m⁻²·nm⁻¹]` je v konfliktu; rozhoduje zdrojová JSDoc.
- **Řada:** skutečný graf vykresluje jednu `Line`, název `${temp} K`, ne současně více teplotních řad. Tabulka je per-temperature: `Planckova křivka, řada {temp} K.` pro aktuální `temp`. Series-name v grafu je `{temp} K`.
- **Nulové / neplatné hodnoty:** `planckRadiance` vrací `0`, pokud `exponent > 700`; tabulka zobrazí konečnou nulu. Ne-konečná / NaN hodnota v tabulce jako `—`, ne jako nula. Na logaritmické ose nulové hodnoty nelze vykreslit; rendered kontrola zůstává.
- **Formát:** `formatExponential(v)` = `v.toExponential(3)`, jinak `—`. Formátuje λ i radiance; nemění data.

## Tabulka a vzorkování

- **Summary:** `Tabulka hodnot (textová alternativa)`, `<details className="obs-details">`; collapsible.
- **Caption:** `Planckova křivka, řada {temp} K.` + počet a vzorkování + `Vzorkování se týká jen tabulky.` Full režim: `Všech N bodů.` Sampled režim vypíše `krok`, `tableRows.length`, `data.length`, `TABLE_MAX`.
- **Caption v sampled režimu (aktuální `sampleBlackbody` N=120):** `Vzorkováno: každý 2. bod, 60 z 120 bodů; tabulka omezena na 60 řádků.`
- **Sloupce:** `λ [nm]`, `B_λ [W·sr⁻¹·m⁻³]`; `th scope="col"`. Rows use `key={p.wl}`.
- **Cap:** `TABLE_MAX = 60`.
- **Krok:** `tableStep = max(1, ceil(data.length / TABLE_MAX))`.
- **Rows:** `tableRows = data.filter((_, i) => i % tableStep === 0)`.
- **Vzorkování podle indexu:** s rovnoměrně log-rozloženým vstupem se nevybírají nové fyzikální body, bere se každý `tableStep`. Cap mění jen tabulku, ne `data` předaná do grafu. **Aktuálně N=120 → krok 2 → 60 z 120; každý 2. bod; ne full.** Když `N <= 60`, `tableStep=1`, tabulka je full, caption `Všech N bodů.`
- **Přístupnost:** `.ap-table-scroll`, `tabIndex={0}`, `role="region"`, `aria-label`, `<table className="obs-table">`, `<caption>`; `className="mono"` jen styl. Nepřidává test, neodstraňuje ani neslabí žádný test.

## Ověření

| Kontrola | Výsledek |
|---|---|
| `nice -n19 git apply --check .ua/swarm-2026-12-07/agents/C2-BLACKBODY/patch.diff` | **PASS**, no output, exit 0 |
| Patched temporary copy + `nice -n19 node_modules/.bin/oxlint src/components/lab/BlackbodyChart.tsx` | **PASS**, no findings, exit 0 |
| Patched temporary copy + `nice -n19 node_modules/.bin/vitest run --maxWorkers=1` | **PASS:** `Test Files 17 passed (17)`, `Tests 243 passed (243)`. Nonfatal pre-existing deprecation: `test.poolOptions` removed; config still uses it. |
| Ad-hoc render test in patched temporary copy, `npx vitest run --maxWorkers=1`, `ResponsiveContainer` mocked in test only | **PASS:** 1 test; checks `λ [nm]`, `B_λ [W·sr⁻¹·m⁻³]`, `Planckova křivka, řada 5772 K.`, `60 z 120`, `60`, `tbody tr` length 60. |
| Ad-hoc render test, first attempt | **HARNESS FAILURE**, not patch: `ResizeObserver` mock is not a constructor. Corrected test mock `ResponsiveContainer`; patch unchanged; rerun passed. |
| `cmp` generated patch vs `patch.diff` | **PASS**, identical |
| `git diff -- webapp/src/components/lab/BlackbodyChart.tsx` | **empty**; source file untouched |

Local Vitest binary was used instead of `npx` to avoid any install attempt. Typecheck, browser/SR, rendered axis placement, rendered log-zero output, full repo gates **not run**.

## Remaining Q

- **Q-COPY:** nové české texty `Tabulka hodnot (textová alternativa)`, `Planckova křivka`, `Vzorkováno`, `tabulka omezena`, caption, `Všech`, `Vzorkování`, osa `B_λ`; copy pass.
- **Jednotkový konflikt:** N26 P2 navrhuje `B_λ [W·sr⁻¹·m⁻²·nm⁻¹]`, ale `planckRadiance` + `sampleBlackbody` + test ve zdroji odpovídají `B_λ [W·sr⁻¹·m⁻³]`. Co požaduje a11y kontrakt versus skutečná fyzikální normalizace per-nm? Patch drží zdroj, nezměnil výpočet.
- **N26 S1#1 pokračování:** sdílený `ChartFrame` / `details` pattern není vytažen; patch přidává tabulku jen Blackbody.
- **N26 S2#7:** vnější `role="img"` okolo focusable Recharts SVG zůstává; nebyl odstraněn ani náhrada `title`/`desc`, jen samostatná tabulka pod grafem.
- **N26 S1#2:** SVG pojmenování `title`/`desc`, `:focus-visible`, rendered klávesnice / SR kontrola zůstávají.
- **N26 S2#8:** log-scale zero/underflow; tabulka ukazuje nuly, graf je na log ose nemusí vykreslit; rendered kontrola + rozhodnutí filter/disclosure zůstávají.
- **Rendered check:** nová Y label `insideLeft`, placement při přetečení, `aria` kvalita a responsive `.ap-table-scroll` nejsou ověřené bez browseru.
- **Více teplot:** pokud má budoucí BlackbodyChart vykreslit více `Line` řad, tabulku rozšířit o sloupec/`<details>` per řadu nebo více B_λ sloupců; aktuální komponenta má jednu aktivní teplotu.
