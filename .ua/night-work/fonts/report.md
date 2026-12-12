# Font subsetting + face selection verification (Q-N31-2 / Q-N31-1..8)

- Work item: Q-N31-2 (diacritics rendered truth) + Q-N31-1..8 supporting facts, static only.
- Worktree read-only: `.worktrees/pwa-ipad` at HEAD `44ab6ba` (`fix(ui): install card reveal is opacity-only under reduced motion`).
  Worktrunk inventory only (`wt list`: pwa-ipad assigned, dirty, ahead 87); no worktree switch, no writes except this report.
- Scratch (writable): `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/night-fonts`
  (`git archive HEAD | tar -x`, `git init`, node_modules symlinked). All commands `nice -n19`.
- No rendered check (per brief). No browser, no build gate; `webapp/dist` in the worktree was read only as a pre-existing artifact.

## Verdict

The subsetting claim is **factually confirmed**: 20 Fontsource imports, each `@font-face` has
**no `unicode-range`**, and the latin / latin-ext files are **disjoint for Czech letters** -
acute letters (`áéíúýó`) only in latin, caron/ring letters (`ěščřžůďťň`) only in latin-ext.
The union per family/weight covers **every** Czech letter, so no diacritic is missing from the
delivered font files; the open risk is purely *face selection* (which file a UA picks per
character), which CSS does not declare. `docs/reports/bundle-budget.md` font counts/bytes are
**exactly correct** (39 woff2 / 490,108 B + 40 woff / 608,684 B) - no doc patch needed.

## 1. Inventory: imports, families, weights, files

`webapp/src/main.tsx:6-25` - 20 imports, order per weight: latin, then latin-ext
(`@fontsource/*@5.3.0`, `webapp/package.json:19-21`). No other `@fontsource` import exists
(grep over `webapp/**/*.{ts,tsx,css,mjs,html,json}`).

| Family | Weight | Subset | woff2 file (bytes) | woff file (bytes) |
|---|---:|---|---:|---:|
| Chakra Petch | 500 | latin | chakra-petch-latin-500-normal.woff2 (9,956) | .woff (13,408) |
| Chakra Petch | 500 | latin-ext | chakra-petch-latin-ext-500-normal.woff2 (9,028) | .woff (12,180) |
| Chakra Petch | 600 | latin | chakra-petch-latin-600-normal.woff2 (9,968) | .woff (13,432) |
| Chakra Petch | 600 | latin-ext | chakra-petch-latin-ext-600-normal.woff2 (9,056) | .woff (12,224) |
| Chakra Petch | 700 | latin | chakra-petch-latin-700-normal.woff2 (9,900) | .woff (13,332) |
| Chakra Petch | 700 | latin-ext | chakra-petch-latin-ext-700-normal.woff2 (9,068) | .woff (12,172) |
| Sora | 400 | latin | sora-latin-400-normal.woff2 (14,724) | .woff (18,540) |
| Sora | 400 | latin-ext | sora-latin-ext-400-normal.woff2 (7,340) | .woff (9,672) |
| Sora | 500 | latin | sora-latin-500-normal.woff2 (15,056) | .woff (18,880) |
| Sora | 500 | latin-ext | sora-latin-ext-500-normal.woff2 (7,476) | .woff (9,756) |
| Sora | 600 | latin | sora-latin-600-normal.woff2 (15,000) | .woff (18,856) |
| Sora | 600 | latin-ext | sora-latin-ext-600-normal.woff2 (7,536) | .woff (9,820) |
| Sora | 700 | latin | sora-latin-700-normal.woff2 (15,128) | .woff (18,860) |
| Sora | 700 | latin-ext | sora-latin-ext-700-normal.woff2 (7,448) | .woff (9,804) |
| JetBrains Mono | 400 | latin | jetbrains-mono-latin-400-normal.woff2 (21,168) | .woff (27,496) |
| JetBrains Mono | 400 | latin-ext | jetbrains-mono-latin-ext-400-normal.woff2 (7,336) | .woff (10,128) |
| JetBrains Mono | 600 | latin | jetbrains-mono-latin-600-normal.woff2 (21,860) | .woff (28,180) |
| JetBrains Mono | 600 | latin-ext | jetbrains-mono-latin-ext-600-normal.woff2 (7,512) | .woff (10,316) |
| JetBrains Mono | 700 | latin | jetbrains-mono-latin-700-normal.woff2 (21,908) | .woff (28,208) |
| JetBrains Mono | 700 | latin-ext | jetbrains-mono-latin-ext-700-normal.woff2 (7,472) | .woff (10,304) |

All 20 subset CSS files: one `@font-face`, `font-style: normal`, `font-display: swap`,
`src: woff2, woff`, **`unicode-range` present = 0/20**. The combined package CSS
(e.g. `@fontsource/sora/400.css`) declares both faces *with* `unicode-range`.

Family stacks (`webapp/src/styles/tokens.css:132-134`), the only family definitions
(no Tailwind config file; `index.css:3-11 @theme inline` maps radii only):

- `--font-display: "Chakra Petch", "Sora", system-ui, sans-serif` - `h1,h2,h3,.display`
  (`index.css:42`), `.obs-page h1`, `.obs-h2`, `.obs-verdict-title` (`observatory.css:2,10,46`),
  `index.css:310`.
- `--font-ui: "Sora", system-ui, -apple-system, ...` - `body` (`index.css:22`), all UI text.
- `--font-mono: "JetBrains Mono", ui-monospace, ...` - `.mono` (`index.css:45`), tables,
  KPI/source/chart labels (`observatory.css:21,42,53,58,68,70,81,87`), `tokens.css:319`,
  `.section-heading__eyebrow` (`index.css:138`).

All three families render Czech UI strings, so every imported weight is a Czech-text candidate;
coverage below is weight-invariant, so family-level rows are sufficient.

## 2. Cmap decode: method and validation

No fontkit / opentype.js / fontTools / fc-scan / otfinfo / ttx is installed on this machine
(checked `node_modules` of both roots and `PATH`; system `python3` has no fontTools).
Decoded anyway with a self-contained Node script (`fonts.mjs` in scratch, `node:zlib` only):

- WOFF2: parse the 48-byte header + table directory (UIntBase128), `zlib.brotliDecompressSync`
  the single brotli stream, slice the `cmap` table (cmap is never transform-encoded), parse
  formats 4/6/12.
- WOFF: 44-byte header, 20-byte directory, `zlib.inflateSync` when `compLength < origLength`.
- **Validation**: for all 20 faces, the woff2 cmap set equals the woff cmap set
  (`woff2 == woff` for every file, sizes 143-253). Two independent containers, one parser;
  counts also match N31's independent stdlib decode (223-229 latin, 143-253 latin-ext),
  so the decode is trustworthy.

## 3. Subset coverage (what the files actually contain)

Per family the cmaps are identical across all imported weights (verified set equality:
Chakra 228/253, Sora 223/143, JetBrains 229/190). Codepoint counts by script range:

| Face | codepoints | Latin | Greek | Cyrillic | Thai | Punct/Symbol | ASCII alnum |
|---|---:|---:|---:|---:|---:|---:|---:|
| Chakra Petch latin | 228 | 195 | 0 | 0 | 0 | 21 | 62 |
| Chakra Petch latin-ext | 253 | 221 | 0 | 0 | 0 | 13 | 0 |
| Sora latin | 223 | 196 | 0 | 0 | 0 | 19 | 62 |
| Sora latin-ext | 143 | 137 | 0 | 0 | 0 | 1 | 1 (`A`) |
| JetBrains Mono latin | 229 | 196 | 0 | 0 | 0 | 21 | 62 |
| JetBrains Mono latin-ext | 190 | 168 | 0 | 0 | 0 | 6 | 1 (`A`) |

- Claimed subset "Latin only, no Cyrillic" **holds** for every imported face: 0 Greek,
  0 Cyrillic, 0 Thai, no CJK. The packages do ship cyrillic/greek/thai CSS, but none is imported.
- latin = full `a-zA-Z0-9` (62) + Latin-1 acute/ring letters + punctuation; no caron letters.
- latin-ext = caron letters + Czech Extended-A; contains no ASCII letters except `A`
  (Sora, JetBrains) - JetBrains latin-ext also maps `Á`, `Ž`, `Ů`.
  N31's "none of a-zA-Z0-9" is therefore 1 character off (`A` is present); immaterial to Czech.

## 4. Czech diacritics: which face carries which letter

Checked set: `ěščřžýáíéůúďťňó` + uppercase `ĚŠČŘŽÝÁÍÉŮÚĎŤŇÓ` (30). `L` = latin file,
`E` = latin-ext file, `LE` = both.

| Family | Caron/ring letters (`ěščřžůďťň` + uppercase, `Ů`) | Acute letters (`ýáíéúó` + uppercase) | Union missing |
|---|---|---|---:|
| Chakra Petch (500/600/700) | E | L | **none** |
| Sora (400/500/600/700) | E | L | **none** |
| JetBrains Mono (400/600/700) | E | L (`Á`: LE) | **none** |

A missing diacritic inside the delivered files is **not** the case: every Czech letter exists in
exactly one of the two faces per family/weight. The bug surface is selection, not coverage.

## 5. Face selection: what CSS declares vs what it leaves to the UA

Facts (static):

- Per family/weight there are two `@font-face` rules with **identical** family, style, weight and
  stretch, and **no `unicode-range`** (default is `U+0-10FFFF` for both). CSS declares no
  per-character route between them; `latin-ext` is imported after `latin` for every weight.
- Consequence: for a Czech word like `příliš žluťoučký kůň` the base letters, acute letters and
  caron letters are split across two files with no declared priority. Three UA behaviours are
  consistent with the CSS:
  1. composite family with per-glyph fallback -> correct rendering (both files used lazily);
  2. last-declared face wins (latin-ext) -> basic Latin + acute letters are absent from it and
     fall through to the next family (`Sora`/`system-ui` for Chakra, `system-ui` for Sora,
     `ui-monospace` for JetBrains) -> mixed texture inside single words;
  3. first-declared face wins (latin) -> caron letters fall through.
- Which behaviour occurs is implementation-defined and was **not** rendered-checked here
  (static brief; B-N31-1). Q-N31-2 therefore stays open. The combined package CSS
  (`sora/400.css`) already declares correct `unicode-range` for both subsets and would remove
  the ambiguity; that is a fix option, not a decision taken here.

## 6. Counts/bytes vs documentation

Independent derivation from `node_modules` at HEAD, with Vite's default 4,096-byte inline
threshold (fontsource: 40 files, none inlined; KaTeX: 60 URLs, `KaTeX_Size3-Regular.woff2`
3,624 B inlined as data URI, 20 ttf stripped by `strip-font-fallbacks.mjs`):

| Class | Emitted files | Bytes |
|---|---:|---:|
| Fontsource woff2 | 20 | 233,940 |
| KaTeX woff2 | 19 | 256,168 |
| **woff2 total** | **39** | **490,108** |
| Fontsource woff | 20 | 305,568 |
| KaTeX woff | 20 | 303,116 |
| **woff total** | **40** | **608,684** |
| ttf | 0 | 0 |

`docs/reports/bundle-budget.md:81-83` states exactly `39 .woff2 / 490108 B, 40 .woff /
608684 B, 0 .ttf` - **correct, no mismatch, no patch**. The current `webapp/dist/assets`
artifact independently shows the same 39/490108, 40/608684, 0 ttf, and its index CSS has
20 `@font-face` / 0 `unicode-range` (KaTeX CSS: 20 / 0).

N31 claims re-checked: 20 imports (correct), 0 `unicode-range` in subset CSS (correct),
disjoint latin/latin-ext for Czech (correct), cmap count ranges (correct), dist 20 faces /
0 unicode-range (correct at the current artifact; N31's cited CSS filename
`index-IQewXcR1.css` is stale - current is `index-yjgY9_0w.css`). Only nuance: `A` is
mapped in the Sora/JetBrains latin-ext files, so "no a-zA-Z0-9 at all" is one character strong.

## 7. Limits

- Static only: font selection per character, actual downloads and glyphs on screen are not
  observed (Q-N31-2 needs the rendered check). KaTeX_Main Czech coverage inside `\text{}`
  was not audited. No count in this report is a wire measurement.

## 8. Evidence commands (scratch, rerun)

- Inventory/cmap: `nice -n19 node fonts.mjs` (parses `webapp/src/main.tsx` imports, stats the
  referenced woff2/woff, decodes cmaps from both containers, checks Czech set per family).
- Dist counts: `find webapp/dist/assets -type f \( -name '*.woff2' -o -name '*.woff' -o -name '*.ttf' \) -exec stat -f '%z %N' {} +`;
  `grep -o '@font-face' webapp/dist/assets/*.css | wc -l`, `grep -o 'unicode-range' ...`.
