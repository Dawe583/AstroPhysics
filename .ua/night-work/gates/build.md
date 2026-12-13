# Gate: production build

- Tree: HEAD fef12c9 (merge origin/main into pwa-ipad), scratch snapshot of `git archive HEAD` in
  /private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/gate-build, node_modules symlinked.
- Command: `nice -n19 npm run build` in scratch `webapp/` (tsc -b && vite build && strip-font-fallbacks && generate-sw-precache)
- Date: 2026-12-13

## Result

- Exit code: **0**
- Vite: v8.2.2, 4005 modules transformed, built in 2.90s
- SW precache: **14 files, cache `astrolab-3623049638`** (cap 16 entries: PASS)
- Font strip: `20 ttf ref odstraneno, 20 ttf souboru smazano`; ttf in dist = 0 (must stay 0: PASS)
- Warnings: **none** (no chunk-size, no INEFFECTIVE_DYNAMIC_IMPORT, no deprecation lines in the log)

## Byte budget (gzip-9 per file, same method as docs/reports/bundle-budget.md §0)

| Item | Measured | Hard cap | Verdict |
|---|---:|---:|---|
| Entry chunk `index-CNtQDeA1.js` gzip-9 | 26,230 | 75,000 | PASS |
| Entry chunk raw | 87,558 | 296,000 | PASS |
| Total JS all chunks gzip-9 (87 files) | 851,144 | 900,000 | PASS |
| Total JS all chunks raw | 2,672,134 | 2,900,000 | PASS |
| `vendor-react` gzip-9 | 70,007 | 73,000 | PASS |
| `vendor-motion` gzip-9 | 43,350 | 46,000 | PASS |
| `vendor-recharts` gzip-9 | 112,283 | 120,000 | PASS |
| `katex` JS gzip-9 | 76,200 | 79,000 | PASS |
| Any single chunk raw (vendor-recharts) | 402,365 | 430,000 | PASS |
| SW precache bytes (SHELL, 14 entries) | 617,430 | 800,000 | PASS |
| SW precache entries | 14 | 16 | PASS |
| CSS total gzip-9 (18 files) | 59,023 | 28,000 | **EXCEEDED** |
| CSS total raw | 236,620 | 135,000 | **EXCEEDED** |
| woff2 in dist (37 files) | 687,300 | 500,000 | **EXCEEDED** |

The CSS/woff2 caps were measured at e4f8af5 when dist had 2 CSS files; the merged tree emits 18
per-route CSS chunks and more woff2 font files. These are outside the gate items assigned to this
run (build + JS budget + precache), but per the doc a cap exceed "requires explicit coordinator
acknowledgement in the change description, never silence" - flagged here for that decision.

## Build log tail

```
dist/assets/SystemsPage-ChNZrhDz.js                                  12.88 kB │ gzip:   4.64 kB
dist/assets/format-lLac5nf1.js                                       13.05 kB │ gzip:   3.68 kB
dist/assets/planner-CqB02szZ.js                                      16.48 kB │ gzip:   5.98 kB
dist/assets/NicerPanel-BMijxnEs.js                                   16.80 kB │ gzip:   7.65 kB
dist/assets/icons-C7lxsttJ.js                                        18.25 kB │ gzip:   6.48 kB
dist/assets/LadderPage-z1lOGG_V.js                                   19.87 kB │ gzip:   7.37 kB
dist/assets/OverviewPage-CTuQidah.js                                 20.38 kB │ gzip:   7.12 kB
dist/assets/ResearchPage-D7YBXk6D.js                                 22.27 kB │ gzip:   7.73 kB
dist/assets/GwEventsPage-CyxgKyYM.js                                 22.40 kB │ gzip:   7.85 kB
dist/assets/SettingsPage-DLCzfRWV.js                                 24.58 kB │ gzip:   7.94 kB
dist/assets/VizPage-SAqKqc10.js                                      25.58 kB │ gzip:  10.84 kB
dist/assets/ui-42qhUk9s.js                                           28.07 kB │ gzip:   9.52 kB
dist/assets/ObservatoryPage-Wv95AxTh.js                              61.83 kB │ gzip:  21.63 kB
dist/assets/StudiesPage-DYDvlxm0.js                                  64.28 kB │ gzip:  19.44 kB
dist/assets/MenuSheet-DqH_bD2U.js                                    69.41 kB │ gzip:  21.74 kB
dist/assets/LabPage-BVaf_jzM.js                                      74.08 kB │ gzip:  23.15 kB
dist/assets/index-CNtQDeA1.js                                        87.55 kB │ gzip:  26.55 kB
dist/assets/translations-en-cgZMYqYv.js                              90.24 kB │ gzip:  34.81 kB
dist/assets/TessLightCurvePanel-CawP8PI0.js                          98.48 kB │ gzip:  26.87 kB
dist/assets/vendor-motion-scO-jYXS.js                               133.57 kB │ gzip:  43.91 kB
dist/assets/LearnPage-H0tIw3Q9.js                                   136.47 kB │ gzip:  51.86 kB
dist/assets/CatalogPanel-F4rZ6cTf.js                                209.72 kB │ gzip:  72.83 kB
dist/assets/vendor-react-1xrS1myb.js                                221.41 kB │ gzip:  70.90 kB
dist/assets/katex-DfgTfVzX.js                                       259.13 kB │ gzip:  77.72 kB
dist/assets/exo-mass-radius-kY8rqJvl.js                             262.26 kB │ gzip:  59.35 kB
dist/assets/vendor-recharts-Ddf79zEP.js                             402.36 kB │ gzip: 113.90 kB

✓ built in 2.90s
strip font fallbacks: 20 ttf ref odstraneno, 20 ttf souboru smazano
sw precache: 14 souboru, cache astrolab-3623049638
```

## Verdict

**PASS** for the assigned gate items: build exit 0, entry gzip 26,230 <= 75,000, total JS gzip
851,144 <= 900,000, precache 14 entries / `astrolab-3623049638`, zero warnings.
Follow-up (not this gate): CSS total and woff2 exceed their documented hard caps - needs
coordinator acknowledgement or a budget update.
