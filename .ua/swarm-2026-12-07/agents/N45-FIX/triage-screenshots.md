# N45-FIX - triage: `05-screenshots.spec.ts` (learn 320x740 light/dark, visual states)

Verdicts (all three): **STALE-BASELINE** - real, intentional UI/content changes shipped after
the committed baselines were generated. Not environment noise, not a layout regression.

| # | Test | Baseline | HEAD render | Verdict |
|---|------|----------|-------------|---------|
| 1 | `visual matrix: learn 320x740 light` | 320x2703 | 320x2677 (-26 px) | STALE-BASELINE |
| 2 | `visual matrix: learn 320x740 dark` | 320x2703 | 320x2677 (-26 px) | STALE-BASELINE |
| 3 | `visual states: ... mobile safe area` (`state-table-mobile.png`) | 320x6679 | 320x6769 (+90 px) | STALE-BASELINE |

Reproduction is deterministic and matches the worktree `test-results/` PNGs.

## Environment

- Worktree `pwa-ipad` @ `48d6049` (+2 local docs commits `a2095af`, `cd024ad`), read-only.
- Scratch copy of HEAD: `/private/var/.../opencode/triage-shots`; scratch copy of the baseline
  commit `91e1486`: `/private/var/.../opencode/triage-shots-old`.
- Scratch `webapp/playwright.config.ts` only: ports 5303/5304, `launchOptions: { args:
  ["--single-process", "--no-zygote", "--no-sandbox", "--disable-gpu"] }`.
- Scratch `webapp/vite.config.ts` only: `server.fs.allow` extended with the worktree path.
  Reason: `node_modules` is symlinked out of the scratch root, so Vite first served every
  `@fontsource`/KaTeX `woff2` with 403 -> all 40 font faces `status: "error"` and the page
  rendered with fallback fonts (2499 px instead of 2677 px). This is an artifact of the
  symlinked scratch setup, not of the worktree. With `fs.allow` fixed: 16/40 faces loaded
  (the rest are unused subsets), 0 errors, `document.fonts.check("16px Sora") === true`.
- Commands: `nice -n19 npx playwright test e2e/05-screenshots.spec.ts -g "<title>" --workers=1`.

## Evidence

### 1. Baselines are older than the code

```
$ git -C <wt> log --oneline -3 -- webapp/e2e/05-screenshots.spec.ts-snapshots/
91e1486 fix(pwa): wave-5 i18n bundle + wave-6 page bodies, honesty, visual tokens
59665db fix(pwa): wave-4 i18n, precache split, baselines, server quota

$ git rev-list --count 91e1486..HEAD -- webapp/src
34
$ git rev-list --count 91e1486..HEAD -- webapp/e2e/05-screenshots.spec.ts-snapshots/
0
```

The branch was later fast-forwarded to `origin/main` (`48d6049`, PRs #4/#5/#6/#7/#8/#9/#13/#14/#15/#22/#23/#27/#28...).
`91e1486` is still an ancestor of HEAD, but 34 commits touched `webapp/src` and none touched the
snapshot directory.

### 2. The committed baselines are valid for `91e1486` on this machine

Same scratch environment, old code checked out:

```
✓  1 [chromium] › e2e/05-screenshots.spec.ts:55:7 › visual matrix: learn 320x740 light (3.6s)   -> 1 passed
✓  1 [chromium] › e2e/05-screenshots.spec.ts:80:1 › visual states: table, focus, pressed control,
   install guidance and mobile safe area (7.3s)                                                -> 1 passed
```

So the 3 failures are not font/AA/environment noise; the identical environment passes at the
baseline commit.

### 3. At HEAD the failures reproduce exactly

```
Expected an image 320px by 2703px, received 320px by 2677px. 10884 pixels (ratio 0.02 ...) are different.  (learn light)
Expected an image 320px by 2703px, received 320px by 2677px. 16535 pixels (ratio 0.02 ...) are different.  (learn dark)
Expected an image 320px by 6679px, received 320px by 6769px. 11986 pixels (ratio 0.01 ...) are different. (state-table-mobile)
```

Determinism: the worktree `-actual.png` and my scratch `-actual.png` for learn light are both
320x2677 and differ by only **47 pixels** (one small KaTeX glyph region, y 1449..1486) out of
856,640.

### 4. Row alignment localizes the change to one block

Pure-node PNG decoder in scratch (zlib only, no new deps), longest matching prefix/suffix with
a 1% per-row tolerance:

```
learn:  A(expected) 320x2703  B(actual) 320x2677
        matching prefix rows: 1776
        matching suffix rows: 513
        expected middle: y 1776..2189 (414 rows)
        actual   middle: y 1776..2163 (388 rows)      <- one block, 26 rows shorter

state:  A(expected) 320x6679  B(actual) 320x6769
        matching prefix rows: 5801
        matching suffix rows: 144
        expected middle: y 5801..6534 (734 rows)
        actual   middle: y 5801..6624 (824 rows)      <- one block, 90 rows taller
```

Everything above and below each block is pixel-identical.

### 5. What the changed blocks are

Learn 320x740 (DOM measured at HEAD and at `91e1486`, same flow):
the quiz answer card. Only the answer paragraph changed height - by exactly one line:

```
91e1486: p.answer top=1733 h=143 (inner span 125) | formula h=52 | grade grid h=140 | reset row h=70
HEAD:    p.answer top=1733 h=117 (inner span  99) | formula h=52 | grade grid h=140 | reset row h=70
```

`26 px` = one `leading-relaxed` line at 16 px. Cause: `webapp/src/lib/learn/quizbank.ts` text was
rewritten (nbsp removal, math moved to `$...$`/`\(...\)`) and `MathText.tsx` now uses
`mathTextParser.ts` - both in `239c0b1` "Merge PR #4 LaTeX rendering", after the baseline.
No content is missing; the paragraph simply wraps one line less at 320 px.

Visual states / `state-table-mobile` (DOM at HEAD, `/lab` -> "Analýza dat"):
the changed block starts exactly at y=5801, the first row of the LightcurveLab card:

```
div nm-raised ... top=5716 h=941 | FITS-LITE · SVĚTELNÉ KŘIVKY...
  div mt-3 flex flex-wrap gap-2        top=5801 h=178 | Nahrát CSV / Vzorová data / Stáhnout podklady k reprodukci
  div mt-3 grid ... top=6035 h=465 | chart + stats (Bodů, Průměr, Medián, sigma, Min-max, Amplituda)
  textarea ... top=6513 h=112 | time,mag ...
```

`LightcurveLab.tsx` gained the CSV upload/sample/export buttons, the stats list and the CSV
textarea in `2d0a88f` (PR #6 lightcurve export), `462ea7a` and `51f6b39` (accessible labels) -
all merged after `91e1486`. That is the +90 px; the spectral-lines table itself is unchanged.

## Fix

Regenerate the three baselines after the merged content/feature changes - no app or spec change
is needed:

```
cd webapp && nice -n19 npx playwright test e2e/05-screenshots.spec.ts --update-snapshots --workers=1 \
  -c playwright.local.config.ts   # or the working local workaround config
```

Then review the regenerated PNGs (`learn-320x740-light/dark.png`, `state-table-mobile.png`) and
commit them. Regenerating on a machine where the webfonts load is required - with fallback fonts
the page height changes by ~178 px and the new baselines would be wrong for everyone else.

Optional follow-up: the remaining 47-pixel difference in the KaTeX region between two runs on
this machine suggests a minor sub-pixel/AA nondeterminism in math rendering; it is far below
`maxDiffPixelRatio: 0.005` and does not need action.

No baseline was regenerated and no tracked file was modified during this triage.
