# N46 byte-budget measurement - raw numbers

Date: 2026-12-12. Owner: q-budget subagent. Deliverable: `docs/reports/bundle-budget.md` (see `patch.diff`).

## Provenance

- Worktree `.worktrees/pwa-ipad`. Brief said HEAD `7d2445c`; actual HEAD at start `e4f8af5`
  (`7d2445c` is an ancestor 2 commits back; 1 webapp/src commit in between). HEAD kept moving
  during the run due to parallel sessions (`619733a`, `4317083`, `6a98cad`, `cb87a36`).
  The scratch snapshot was hash-verified to be exactly `e4f8af5` (NeuBadge.tsx and index.css
  digests match the object DB at `e4f8af5`, not `619733a`).
- Scratch: `/private/var/folders/.../opencode/q-budget`, from `git archive HEAD`; node_modules symlinked.
- Build: `nice -n19 npm run build` (tsc -b && vite build && strip-font-fallbacks && generate-sw-precache).
  node v24.20.0, npm 11.14.1, vite 8.2.2 (rolldown), 3970 modules, no warnings
  (no INEFFECTIVE_DYNAMIC_IMPORT, no chunk-size warning). Two builds = identical measurements.
- Method: raw = file size; gzip = `gzip -9` per file (N46 method). No wire measurement, no timing claims.

## Totals at e4f8af5

| Class | Files | Raw B | gzip-9 B |
|---|---:|---:|---:|
| JS | 62 | 2702347 | 821641 |
| CSS | 2 | 128493 | 26438 |
| Initial preload (index.html refs, incl CSS) | 6 | 733457 | 204291 |
| Initial preload JS only | 5 | 633464 | 185508 |
| SW precache SHELL | 14 | 752845 | ~207074 (js/css/html/manifest) |
| Fonts in dist (39 woff2 + 40 woff, 0 ttf) | 79 | 1098792 | - |
| Whole dist | 154 | 3969311 | - |

## Top 10 JS chunks (raw / gzip)

1. vendor-recharts 417074 / 115370
2. index (entry) 269273 / 68490
3. exo-mass-radius 262269 / 57115
4. katex 259133 / 76182
5. vendor-react 221416 / 69982
6. CatalogPanel 209218 / 72081
7. LearnPage 133689 / 50321
8. vendor-motion 133578 / 43324
9. TessLightCurvePanel 95798 / 24063
10. LabPage 73092 / 22419

CSS: index 99993 / 18783, katex 28500 / 7655.

Precache by class: JS 5 / 633464, CSS 1 / 99993, HTML 3 / 5611, PNG 4 / 12882, manifest 1 / 895.
Cache name `astrolab-099e82fcfe`.

## Delta vs N46 baseline (d29f96e, 2026-12-09)

| Metric | Baseline | Now | Delta |
|---|---:|---:|---:|
| JS chunks | 48 | 62 | +14 |
| JS raw | 2354647 | 2702347 | +347700 (+14.8%) |
| JS gzip | 720787 | 821641 | +100854 (+14.0%) |
| CSS raw/gzip | 119130/24660 | 128493/26438 | +9363/+1778 |
| Entry raw/gzip | 63770/19457 | 269273/68490 | +205503/+49033 |
| Initial preload raw/gzip | 509195/150426 | 733457/204291 | +224262/+53865 |
| Precache entries/B | 100/2998605 | 14/752845 | -86/-2245760 (-74.9%) |

Feature explanation (110 commits touched webapp/src since d29f96e): entry sourcemap
attribution = i18n dicts 170991 raw / ~43000 gzip (63.5% of entry), sonner 33498/~9177,
useDashboard store 21635/~7503, date-fns locales 16779/~4198, other src 11040/~4180.
Also new: StudiesPage 62607/18290 + ExoplanetPcaLab 10442/3984 (studies labs), research
panel split (+14073 raw over the old single ResearchPage chunk), data chunks extracted
(exo-mass-radius 262269 as its own chunk; paper-catalog inside CatalogPanel), motion waves
(vendor-motion +8099), LearnPage +12535. Precache shrank by policy (CORE shell only,
rest runtime-cached), not by feature loss. ttf fallbacks stripped (-20 files / -513664 B).

## Budget proposal (hard caps, ~5-10% headroom)

JS total gzip <= 900000; entry gzip <= 75000; initial preload JS gzip <= 200000;
vendor-react <= 73000; vendor-motion <= 46000; vendor-recharts <= 120000;
katex <= 79000; any single chunk raw <= 430000; CSS total gzip <= 28000;
precache <= 16 entries / <= 800000 B; woff2 <= 500000; ttf = 0.

Top 5 reductions: (1) per-route i18n split ~35-40 kB gzip; (2) lazy sonner Toaster ~9 kB;
(3) framer-motion out of entry path up to ~43 kB; (4) lazy MathFormula on Systems/Lab
~76 kB on those routes; (5) exo-mass-radius/paper-catalog as fetched JSON ~57 kB JS.

## Reproduction

Scratch kept at the path above: `build.log`, `build-final.log`, `measure.json`,
`measure-final.json`, `measure.py`, `attribute.py`, sourcemap run in `build-srcmap.log`.
Patch: `git add -N docs/reports/bundle-budget.md && git diff` -> `patch.diff`
(1 file, +265 lines / 271 diff lines; sha1 5c773c1e249c2079d21d7d09f6687f4e017f1b06).
