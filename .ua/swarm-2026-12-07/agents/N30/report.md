# N30 — Contrast token audit (dark `void.css` hypothesis test)

- Node: N30 "Contrast token audit" (`papers/astrophysics-roadmap.tex` lines 160–161:
  *Measured WCAG contrast in light/dark/high-contrast*; acceptance *normal 4.5;
  large/non-text correctly separated; focus visible; disabled exemptions accurate;
  no rounded pass*; verifier *check-contrast; rendered contrast scan; component states*).
- Worktree: `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`, branch `pwa-ipad`,
  HEAD `139dce9` (verified clean before writing).
- Mode: read-only except this report + `patch.diff` in this directory. No commit/push/
  install/server/full gates. All shell commands `nice -n19`.
- Inputs read in full: `papers/astrophysics-roadmap.tex` (N30 line 161),
  `papers/astrophysics-design-system.tex` (dark token table lines 38–61, light table
  63–82, contrast rules lines 95–100), `webapp/scripts/check-contrast.mjs` (45 lines),
  `webapp/src/styles/void.css`, `tokens.css`, `high-contrast.css`, plus cascade/focus/
  usage lines in `index.css` and `neumorphism.css` cited below.
- Terminal state: **complete (token-level audit)**. Hypothesis confirmed as a script
  blind spot; no dark solid-text failure found; one non-text token-screen failure
  (`--nm-ring`). Rendered verification remains coordinator-side (blocker B-N30-1).

## Verdict on the hypothesis

**Confirmed, with a narrower consequence than feared.** `check-contrast.mjs` never
reads `void.css` and therefore cannot see any effective dark token. When the dark
pairs are measured anyway, **every solid dark text pair passes normal-text AA
(≥ 4.5, unrounded) with wide margin** — the lowest is `--nm-muted` on
`--nm-surface-2` at 6.9482. The only failing token-level pair class is the
translucent focus ring `--nm-ring: rgba(125,211,252,0.38)` as a non-text indicator
(2.52–2.61 vs required 3.0), subject to the rendered-measurement caveat in §5.

## 1. Existing gate — scope and verbatim output

Script structure (`check-contrast.mjs:30–37`): light `--nm-orange/--nm-red/--nm-green`
on light `--nm-surface` and on own 16% soft, plus HC-light orange on white. Nothing
else: no `--nm-text/--nm-muted/--nm-accent/--nm-blue/--nm-violet` in any theme, no
`--nm-surface-2`, no dark, no HC-dark. Its `token()` helper (line 9) takes the
**first** regex match in a file, so it is structurally incapable of reading the dark
block in `tokens.css` (first match = `:root` light values).

```
$ nice -n19 node scripts/check-contrast.mjs     (cwd webapp/)
ok --nm-orange na surface: 5.99 (pozadovano >= 4.50)
ok --nm-orange na vlastnim softu 16%: 4.78 (pozadovano >= 4.50)
ok --nm-red na surface: 5.82 (pozadovano >= 4.50)
ok --nm-red na vlastnim softu 16%: 4.62 (pozadovano >= 4.50)
ok --nm-green na surface: 5.85 (pozadovano >= 4.50)
ok --nm-green na vlastnim softu 16%: 4.67 (pozadovano >= 4.50)
ok HC orange na bile: 6.07 (pozadovano >= 4.50)
EXIT:0
```

No dark pair was measured by that run.

## 2. Which dark values are effective (cascade)

`index.css:9–12` imports in order: `tokens.css` → `neumorphism.css` → `void.css` →
`high-contrast.css`. All `[data-theme="dark"]` blocks have equal specificity, so the
later `void.css` block overrides the `[data-theme="dark"]` block inside
`tokens.css:169–246` for every token it redefines (bg, surfaces, text, muted,
accent family, ring, green/blue/orange/red/violet, glass, btn-face, tone-softs).
Token-dark values such as `--nm-muted:#a5adb6` in `tokens.css:174` are therefore
**shadowed dead values** in dark mode; the live dark values are `void.css:4–53`,
matching `astrophysics-design-system.tex:44–58`. Any gate extension must parse the
`void.css` dark block specifically — reading `tokens.css` by name returns light
`:root` values (first-match), and reading `tokens.css` dark block returns dead ones.

Method: WCAG relative luminance, `C=(L1+0.05)/(L2+0.05)`, same 0.03928 knee as the
existing script; verdicts on the **unrounded** ratio (display rounds to 2dp,
4dp given for the lowest/failing pairs); alpha compositing rounds channels exactly
like the script's `over()` helper.

## 3. Dark solid-text matrix (all PASS, normal ≥ 4.5 and large ≥ 3)

Foregrounds are the distinct solid text colours in `void.css`.
`--nm-accent-2`, `--nm-blue`, `--nm-violet` are all `#7dd3fc`, identical to
`--nm-accent` (deduplicated; same ratios). `--nm-btn-face` is `#0b1018` =
`--nm-surface`, so its column equals the surface column.

| fg \ bg | `--nm-bg` #05080f | `--nm-surface` #0b1018 | `--nm-surface-2` #111823 |
|---|---|---|---|
| `--nm-text` #e8eef7 | 17.18 | 16.34 | 15.27 |
| `--nm-muted` #94a3b8 | 7.81 | 7.44 | **6.95** (6.9482, lowest text pair) |
| `--nm-accent` #7dd3fc | 12.02 | 11.43 | 10.69 |
| `--nm-accent-strong` #bae6fd | 15.10 | 14.37 | 13.43 |
| `--nm-green` #6ee7b7 | 13.15 | 12.51 | 11.69 |
| `--nm-orange` #fbbf24 | 12.00 | 11.42 | 10.67 |
| `--nm-red` #fda4af | 10.60 | 10.08 | 9.42 |

All 21 pairs (28 incl. btn-face) pass normal-text 4.5 unrounded; minimum margin is
`--nm-muted` on `--nm-surface-2` at +2.45 over threshold — no borderline/rounded-pass
case exists in dark solid text.

Supplementary dark backgrounds (all pass ≥ 4.5):

- `--nm-glass` composited over bg = rgb(10,14,22): text 16.5584, muted 7.5326,
  accent 11.5840, accent-strong 14.5542, green 12.6709, orange 11.5695, red 10.2140.
- Body radial overlay `rgba(56,189,248,0.07)` over bg = rgb(9,21,31):
  muted 7.1928.
- `::selection` (`index.css:46`): text on accent-soft rgb(25,39,51) = 13.0526;
  muted on same = 5.9377 (lowest selection pair, still pass).
- Own-soft 12% over surface (void `--nm-*-soft` / `--nm-tone-*-soft`), i.e. the
  badge pattern the light gate checks at 16%: accent 9.1314, green 9.8233,
  orange 9.1897, red 8.2115 — all pass.

Rendered-pair spot checks from component CSS (token arithmetic, reversed pairs are
the same ratios): dark `.nm-btn-primary` = `--nm-bg` text on `--nm-accent` = 12.0175;
dark `.nm-btn-danger` = `--nm-bg` text on gradient `color-mix(--nm-red 88%, white)`
light end rgb(253,175,185) = 11.4581, solid red end = 10.5962
(`neumorphism.css:159–164`); dark `.nm-gradient-text` is overridden to solid
`--nm-text` (`void.css:63–67`) = 16.34 on surface. All pass.

## 4. Failing pairs

### 4.1 `--nm-ring` (non-text, required ≥ 3) — FAIL at token level

`rgba(125,211,252,0.38)` composited over each dark surface, ratio vs that surface:

| adjacent surface | composite | ratio (4dp) | verdict |
|---|---|---|---|
| `--nm-bg` #05080f | rgb(51,85,105) | 2.5228 | FAIL < 3 |
| `--nm-surface` #0b1018 | rgb(54,90,111) | 2.5863 | FAIL < 3 |
| `--nm-surface-2` #111823 | rgb(58,95,117) | 2.6075 | FAIL < 3 |

Alpha scan (same compositing): 0.44 → 3.0114 / 3.0775 / 3.0615 (bare pass, no
margin — rejected); **0.52 → 3.8285 / 3.8143 / 3.7717** (proposed, §7);
0.60 → 4.7663 / 4.7226 / 4.6012.

### 4.2 Supplementary non-text observations (not counted as failures)

- `--nm-glass-border: rgba(148,163,184,0.18)` over surface = rgb(36,42,53) → 1.3233.
- Input error halo `color-mix(--nm-red 25%, transparent)` (`neumorphism.css:203`)
  over surface → 1.6834.
Whether these violate WCAG 1.4.11 depends on whether the border/halo is the *sole*
means of identifying the component/state in the rendered page — a component-level
question for N27/N29, not decidable from tokens. Recorded here so the extended gate
does not silently bless them; they are deliberately **not** in `patch.diff`.

## 5. Why §4.1 is a token-screen fail, not yet a proven rendered WCAG failure

Ring usages found: `.nm-glow-card` border (`neumorphism.css:85`), `[data-depth="2"]`
border (`tokens.css:274`), `.nm-input:focus-within` border + 3px halo
(`neumorphism.css:199–202`). But the primary keyboard focus indicator is a **solid**
`--nm-accent` outline — global `:focus-visible` (`index.css:49–52`, later cascade
than `.nm-input{outline:none}`) and `.nm-btn:focus-visible`
(`neumorphism.css:140`) — at 10.69–12.02 against the dark surfaces, comfortably
≥ 3. WCAG 2.4.11 (Focus Appearance, AA in 2.2) measures focused-vs-unfocused change
and indicator area, which a token composite only approximates. So: the ring token
fails a 3:1 screen and should be fixed (cheap, §7), but N30 does **not** claim a
proven rendered focus failure; that verdict needs the rendered scan (B-N30-1).

## 6. Disabled / opacity classification (roadmap: "disabled exemptions accurate")

- `.nm-btn:disabled { opacity: 0.5 }` (`neumorphism.css:139`): effective ratios over
  surface ≈ text 4.7377, muted 2.7266, accent 3.6492. Genuinely disabled controls are
  exempt from 1.4.3; the exemption is accurate here **provided** disabled buttons are
  native `disabled` (not `aria-disabled`-only) — component-side check for N29. The
  extended gate must not flag the disabled state as a normal-text failure; `patch.diff`
  therefore contains no opacity pairs.
- Hover-dim `.nm-card-hover:not(:hover) { opacity: 0.72 }` on hover-capable devices
  (`neumorphism.css:100`): effective muted ≈ 4.3754 (fails 4.5, passes 3), text
  8.7332, accent 6.3066. Temporary de-emphasis of sibling cards; classification as
  incidental/essential is a product decision → Q-N30-3.

## 7. Proposed fix (`patch.diff`, not applied)

1. `webapp/scripts/check-contrast.mjs`: read `void.css`, extract the
   `[data-theme="dark"]` block (block-scoped, immune to the first-match trap),
   add dark pairs — 7 foregrounds × 3 surfaces ≥ 4.5, 4 own-soft (alpha parsed from
   the soft token itself, 0.12 in void) ≥ 4.5, ring composite ≥ 3.0 labelled
   `(netext)`. Existing light/HC pairs unchanged (required threshold becomes a
   per-pair third tuple element).
2. `webapp/src/styles/void.css:15`: `--nm-ring` alpha 0.38 → **0.52**
   (predicted 3.8285 / 3.8143 / 3.7717; hue unchanged, halo visibly stronger —
   coordinator visual acceptance, Q-N30-1).

Evidence the extended logic works (inline replica of the patch logic, read-only,
run by N30 — the file itself was not modified): with current tokens it prints all
21 dark text pairs `ok`, own-soft pairs `ok` (9.13 / 9.82 / 9.19 / 8.21), and
`FAIL --nm-ring dark 0.38 na …: 2.52 / 2.59 / 2.61 (pozadovano >= 3.00)`, `failed=3`,
exit 1 — i.e. the new gate **can fail** (mutation sensitivity). With simulated
`SIM_RING=0.52` the three ring lines print `ok … 3.83 / 3.81 / 3.77`, exit 0.
Coordinator must still run the real patched script after applying (B-N30-1);
`git apply --check` on `patch.diff` was run by N30 (result in §11).

## 8. Out-of-scope supplementary findings (script blindness is wider than dark)

- Light `--nm-blue` #4b6ea9: on surface 4.6105 (pass), on `--nm-surface-2` 3.8970
  and on `--nm-bg` 4.1345 (**fail normal 4.5**, pass large 3).
  Light `--nm-violet` #805ad5: on surface 4.3570, surface-2 3.6827, bg 3.9072
  (**fail normal 4.5** everywhere, pass large 3). Usage class (normal text vs
  large/icon) is unverified — do not add these to the gate until a usage audit
  (N19) classifies them → Q-N30-2. Not a dark verdict.
- HC-dark (`high-contrast.css:64–111`) is likewise unchecked by the script
  (first-match grabs HC-light orange). Token screen passes: ring solid `#a5b4fc`
  10.5340 on #000000 / 8.7304 on #1a1a1a; muted `#cccccc` 10.8375 on #1a1a1a;
  red `#ff7686` 6.7857 on #1a1a1a. Optional future gate extension; excluded from
  `patch.diff` to keep it minimal and dark-scoped.

## 9. Blockers and open questions

- **B-N30-1 (blocker for "complete" in roadmap sense):** rendered verification not
  performed — this node's constraints forbid servers/browser gates. Coordinator
  must, after applying `patch.diff`: run patched `check-contrast.mjs`, plus a
  rendered dark-mode scan (focus appearance on `.nm-input`, glow-card/depth-2
  borders, placeholder text — no `::placeholder` rule exists in `src/`, so UA
  placeholder colour under `color-scheme: dark` is unverified rendered behaviour).
- **B-N30-2:** exact WCAG 2.4.11 focused-vs-unfocused metric cannot be settled
  from tokens (§5); needs the rendered focus check (N27).
- **Q-N30-1:** accept ring alpha 0.52 (stronger cyan halo/border), or prefer solid
  `--nm-accent` ring, or accept token-screen fail with rendered evidence that the
  solid `:focus-visible` outline carries focus? Visual decision — coordinator.
- **Q-N30-2:** light blue/violet usage audit (N19): if used as normal text on
  surface-2/bg they currently fail 4.5 (§8); classify before extending the gate.
- **Q-N30-3:** hover-dim opacity 0.72 (effective muted 4.3754): accept incidental
  classification or raise dim opacity / exclude muted text while dimmed?
- Q-COPY stop rule (roadmap): **not triggered** — no colour depends on copy policy;
  no Q-* decision made by this node.

## 10. Commands run (evidence index)

```
nice -n19 node scripts/check-contrast.mjs            # §1 verbatim, exit 0
nice -n19 python3 -c '<WCAG matrix replicating script lum/over>'   # §3–§6 numbers
nice -n19 node --input-type=module -e '<extended-gate replica>'    # §7, failed=3 exit 1
SIM_RING=0.52 nice -n19 node --input-type=module -e '<ring sim>'   # §7, exit 0
nice -n19 git apply --check patch.diff               # §11 result
```

## 11. Verification of this report's patch

```
$ nice -n19 git apply --check --verbose .ua/swarm-2026-12-07/agents/N30/patch.diff
Checking patch webapp/scripts/check-contrast.mjs...
Checking patch webapp/src/styles/void.css...
RC:0
```

Process note (evidence, not a product claim): the first draft of hunk A ended with
the `+const voidCss = …` line and this git build (Apple Git 2.54.0) rejected it
("patch failed …:1", search block byte-identical to the file — reproduced with
minimal stdin patches: plus-at-hunk-end fails, plus-in-middle passes). The patch
was restructured so every hunk ends with context lines; it then applies cleanly.
Coordinator on a different git build does not need the restructure, but it is
harmless. Final `git status` shows only `?? .ua/` (this node's `report.md` +
`patch.diff`); no source file was modified by N30.
