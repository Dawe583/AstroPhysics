# N50 gate run: webapp/scripts/overlap-check.mjs

Worktree: /Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad @ cd024ad (48d6049 + 2 docs commits)
Run date: 2026-12-11. Scratch copy: /private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/gate-overlap (git archive of HEAD, dist + node_modules symlinked from the worktree). The worktree copy of the script was never modified.

## Verdict: FAIL (as a gate) — but no real layout overlap found

- The script has **no assertion and no exit code**: it always exits 0 (already reported by N43, Q-N43-ORPHAN). Its implicit pass criterion is `under === 0`; the measured value is **`under: 3` in both light and dark**, so it does not pass that criterion.
- All 3 hits are explained (1 expected modal occlusion, 2 script artifacts) and the script's own `paletteOpen` metric is a false negative. Details below.
- As-is on this machine the script also cannot complete: default `chromium.launch()` fails (Mach 141), and with the forced `--single-process` args the browser SIGTRAPs when a second page is created. Only a per-theme browser relaunch completes both themes.

## Full output

Original script, scratch patch of ONLY the launch line (per instructions), first attempt:

```
preview HTTP 200
light {"under":3,"sheetOpen":true,"paletteOpen":false}
browser.newPage: Target page, context or browser has been closed   (dark theme: single-process browser died after the light page closed)
exit code: 1
```

Final run, instrumented scratch copy (same overlap predicate and selectors as the original; added per-hit detail logging, a `[data-command-palette]` presence check next to the original textContent check, and a fresh browser per theme to survive single-process Chromium):

```
light {
  "under": 3,
  "hits": [
    {
      "text": "Obsahuje ukázkové úkoly — smaž je a přidej vlastní.",
      "tag": "p",
      "rect": { "x": 16, "y": 248.9, "w": 328, "h": 16 },
      "center": { "x": 180, "y": 256.9 },
      "hit": "div",
      "hitLayer": "<div role=\"dialog\" id=\"mobile-menu-sheet\" data-state=\"open\" ..."
    },
    {
      "text": "Nízká",
      "tag": "button",
      "rect": { "x": 33, "y": 795.3, "w": 84.6, "h": 44 },
      "center": { "x": 75.3, "y": 799 },
      "hit": "div#mobile-menu-sheet[data-testid=menu-sheet]",
      "hitLayer": "<div role=\"dialog\" id=\"mobile-menu-sheet\" data-state=\"open\" ..."
    },
    {
      "text": "Střední",
      "tag": "button",
      "rect": { "x": 125.6, "y": 796.3, "w": 100.4, "h": 44 },
      "center": { "x": 175.8, "y": 799 },
      "hit": "div#mobile-menu-sheet[data-testid=menu-sheet]",
      "hitLayer": "<div role=\"dialog\" id=\"mobile-menu-sheet\" data-state=\"open\" ..."
    }
  ],
  "sheetOpen": true,
  "paletteOpenLegacy": false,
  "paletteOpenDialog": true
}
dark { ...identical numbers... "under": 3, "sheetOpen": true, "paletteOpenLegacy": false, "paletteOpenDialog": true }
exit code: 0
```

## Interpretation of each failing pair (360x800 viewport)

1. `p` "Obsahuje ukázkové úkoly — smaž je a přidej vlastní." rect (16, 248.9, 328x16), center (180, 256.9) → `elementFromPoint` is a div inside `#mobile-menu-sheet` (role=dialog, data-state=open). **Real geometric occlusion, but by design**: the script itself opens the dock sheet, so main content under the open modal drawer is expected. Not a layout bug.
2. `button` "Nízká" rect (33, 795.3, 84.6x44), center clamped to (75.3, 799) → hit by `#mobile-menu-sheet`. The button spans y 795.3–839.3, i.e. only ~5 px is inside the 800 px viewport. **Script artifact**: the center is clamped into the viewport for an element that is ~95 % below the fold, then attributed to the sheet.
3. `button` "Střední" rect (125.6, 796.3, 100.4x44), center clamped to (175.8, 799) → same artifact as #2.

Additionally, `paletteOpen` is broken by construction: the script checks `document.body.textContent.includes("Hledat akce")`, but that string only exists in the palette input's `placeholder`/`aria-label` attributes (CommandPalette.tsx:297,309). The palette **does** open — `[data-command-palette]` (role=dialog) is present in both themes.

Cross-check: N43 (lines 30, 64-65) already flags `overlap-check.mjs` as "always exit 0", goto errors swallowed, dock opener silently skipped, console.log only; N20 line 148 calls it a manual helper, not a spec and not in CI.

## Recommended follow-up

- Do not use this script as a gate until it has a real pass criterion and `process.exit(1)` on failure (same class as layout-matrix, Q-N43-ORPHAN).
- Measure overlaps with the sheet/palette closed (or exclude main content while a modal is open) if the intent is to catch unintended overlaps; as written it counts by-design modal occlusion.
- Skip elements whose center had to be clamped into the viewport (or require a minimum visible fraction) to avoid hits #2/#3.
- Replace the palette check with `!!document.querySelector("[data-command-palette]")`.
- Keep the per-theme browser relaunch workaround for this machine (single-process Chromium SIGTRAPs on a second page), or run it in an environment with a working shared browser launch.
