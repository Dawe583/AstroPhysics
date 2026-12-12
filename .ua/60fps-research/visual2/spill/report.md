# Spill + metric flags — Q-LAB-MATH-SPILL / Q-RADAR-METRIC / Q-LAB-METRIC

**Worktree:** `.worktrees/pwa-ipad` @ `e4f8af5` (branch `pwa-ipad`) · **Date:** 2026-12-12
**Patch:** `patch.diff` (2 files, +7/−3): `webapp/src/components/lab/UnitConverter.tsx`, `webapp/src/components/viz/RoadmapRadar.tsx` only.
**Scratch:** `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/vis-spill`

The task referenced HEAD `7d2445c`; when this run started the worktree had already advanced to `e4f8af5`
("radar label containment and lab constants/unit row wrapping"), so the scratch was archived from `e4f8af5`
and every number below is on that tree. `7d2445c` is used only as the "before the followups fix" state.

## Method

- Scratch = `git archive HEAD` of the worktree + symlinked `node_modules`; the worktree was never modified.
- Scratch-only changes, excluded from the patch: `webapp/playwright.config.ts` (single-process Chromium
  `--single-process --no-zygote --no-sandbox --disable-gpu`, port 5318), `webapp/vite.config.ts`
  (`server.fs.allow` for the real font files), and the probe spec `webapp/e2e/99-vis-spill-probe.spec.ts`.
- **Fonts:** the followups scratch ran with fallback fonts (Vite served no font files). This scratch allows them,
  so all numbers below are with production fonts (Sora / KaTeX), except where "fallback" is stated.
- Probe, per width 320/768/1024/1440 (`document.fonts.ready` awaited):
  radar `<text>` `getBBox()` vs the `viewBox` edges (user units, and screen px = user units × rendered/viewBox);
  every `.math-formula`: visible `.katex-html` union vs the card border box, hidden `.katex-mathml` union,
  `scrollWidth`/`clientWidth`, scroller-ancestor, katex box, vertical metrics;
  every flex row: `scrollWidth − clientWidth`, child right vs row/card right; `documentElement.scrollWidth − innerWidth`.
- Three states: **A** = `7d2445c` files (pre-followups), **B** = `e4f8af5`, **C** = B + this patch.
- `nice -n19`, `--workers=1`, dark theme (study verified light == dark for widths).

## Q-LAB-MATH-SPILL — resolved: the 40.4 / 7 px are the hidden MathML, not painted KaTeX

UnitConverter card 3, per `MathFormula` (all px, positive = past the card right edge):

| width | hidden `.katex-mathml` union vs card | visible `.katex-html` union vs card (f1 / f2) |
|---|---|---|
| 320 | **+7.05** | −43.92 / −81.73 |
| 768 | **+40.38** | −45.03 / −48.41 |
| 1024 | −20.95 | −41.45 / −109.73 |

The reported `+7` and `+40.4` reproduce exactly as the MathML union. KaTeX emits a second, accessibility-only
representation: `.katex-mathml` is a 1×1 px `position:absolute` box with `clip: rect(1px,1px,1px,1px)` and
`overflow:hidden` (katex.css), so its children lay out at full formula width but paint nothing. The visible
`.katex-html` wraps at operators with production fonts and stays inside the card at every probed width.
The same basis explains the other lab formula flags (e.g. Černé těleso MathML −159.8 while visible −143.7).

**Fix in the patch:** each inline `MathFormula` in card 3 is wrapped in
`min-w-0 overflow-x-auto overscroll-x-contain py-1` with `::-webkit-scrollbar` thin thumb styling
(visible affordance when it ever overflows). `py-1` is measured, not guessed: after the patch the wrapper
`scrollHeight == clientHeight` at 320/768/1024 (56/56 and 32/32; 80/80 and 32/32; 56/56 and 32/32), i.e. the tall
KaTeX ink is absorbed by the padding and the scroll container clips nothing; horizontal content stays reachable.

## Q-RADAR-METRIC — resolved: true values; the 18/34/88 numbers do not reproduce

Text bbox vs `viewBox` edge (right side), production fonts:

| width | SVG rendered | A (`7d2445c`) uu / px | B (`e4f8af5`) uu / px | C (patch) uu / px |
|---|---|---|---|---|
| 320 | 218.8 | +81.15 / +63.42 | +1.34 / +1.05 | −8.64 / −6.30 |
| 768 | 290 | +81.19 / +84.09 | +1.37 / +1.42 | −8.64 / −8.35 |
| 1024 | 382 | +81.17 / +110.74 | +1.35 / +1.84 | −8.65 / −11.02 |
| 1440 | 590 | +81.18 / +171.05 | +1.35 / +2.85 | −8.64 / −16.98 |

Left edge: A +21.93 uu, B −2.86, C −12.86. Worst A label: `Elektromagnetismus`, x 246.28, bbox width 114.88.

With fallback fonts (the followups basis) A is +72.76/+72.80/+72.78/+72.78 uu = 56.85/75.40/99.29/153.37 px
(exactly their 72.8 and 75/99/153) and B is −2.34…−2.43 uu (their −2.3…−2.4). So their "after" number was a
fallback-font artifact: with production fonts `e4f8af5` still clipped **+1.35 uu (1.4–2.9 px)**.
The work report's 18/34/88 px matches neither basis (nor uu vs px at any of the three widths); it is not
reproducible with this probe.

**Fix in the patch:** `SIZE` 280 → 300 (viewBox grows, drawing geometry unchanged) → labels fit with
−8.64 uu margin (−6.3 … −17.0 px) at every width, both font states included.

## Q-LAB-METRIC — resolved: the study's 52/295 are `overRight` (inside the viewport), not spill

The study probe logs `overRight = Math.round(r.right − innerWidth)` inside brackets and classifies by
`overflowX > 1` separately (`vis-study/probe3.mjs`). Negative therefore means "this far inside the right
viewport edge". Reproduced from my probe on state A:

| logged | element | my measured right | viewport − right |
|---|---|---|---|
| `[-52]` | Konstanty header row @320 | 268.0 | 52.0 |
| `[-295]` | Převodník mass select row @768 | 473.33 | 294.67 |
| `[-278]` | parent card of that row @768 | 490.33 | 277.67 |

True content overflow (`scrollWidth − clientWidth`) of the mass select row before the followups fix:
**+27** with fallback fonts, **+39** with production fonts at 768; **+6** (Sora) at 320; 0 after the fix in both
font states. The Konstanty header row measures 0 in all my runs (the followups' +6 for it did not reproduce,
but that fix is in HEAD and the row is 0). The 52/295 in the study report were containment margins that got
read as spill amounts.

## Q-RADAR-SCALING (still open; CSS proposal only — `index.css` not edited)

`max-w-[280px]` loses to the unlayered `svg { max-width: 100% }` in `webapp/src/index.css`, so the radar renders
290/382/590 px at 768/1024/1440 (font 11 uu renders 11.4/15.0/23.2 px). Exact proposal:

```css
@layer base {
  svg { max-width: 100%; }
}
```

i.e. move the existing rule (selector `svg`, value `max-width: 100%`) into the base layer; Tailwind utilities then
win and `max-w-[280px]` applies. Whether the radar should stay responsive after that is the still-open taste call.

Optional affordance proposal for the display formulas (they are the ones that actually scroll):
remove `scrollbar-width: thin` from `.math-formula--display` and add

```css
.math-formula--display::-webkit-scrollbar { height: 6px; }
.math-formula--display::-webkit-scrollbar-thumb { border-radius: 3px; background: var(--nm-muted); }
```

(`scrollbar-width` takes precedence over `::-webkit-scrollbar` in current Chromium, hence the removal.)

## Gates (final tree, `nice -n19`, `--workers=1`)

```
$ npx oxlint -c .oxlintrc.json src/components/lab/UnitConverter.tsx src/components/viz/RoadmapRadar.tsx
oxlint exit=0

$ npx tsc -p tsconfig.app.json --noEmit
tsc exit=0

$ npx vitest run --maxWorkers=1 src/components/lab/__tests__
 Test Files  2 passed (2)
      Tests  3 passed (3)

$ git apply --check patch.diff   # against a clean archive of HEAD e4f8af5
apply --check: OK
```

## Deliverables

- `patch.diff` (2 files, +7/−3) — only owned paths; scratch configs and probe spec excluded.
- Probe records in scratch: `probe-A-fallback.json`, `probe-A-fonts.json`, `probe-B2-fonts.json`,
  `probe-C5-fonts.json`, `probe-C6-fonts.json`.

## Q flags

- **Q-LAB-MATH-SPILL** — resolved; the 40.4/7 px were clipped MathML boxes (containment added anyway).
- **Q-RADAR-METRIC** — resolved; true overflow was +81.2 uu (Sora) / +72.8 uu (fallback), now −8.6 uu.
- **Q-LAB-METRIC** — resolved; 52/295 were `overRight` margins, real overflow +6…+39, now 0.
- **Q-RADAR-SCALING** — still open (CSS proposal above).
- **Q-COPY** — unchanged; no copy, behavior, ARIA or comments touched.
