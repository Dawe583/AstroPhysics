# Q-URL-SCHEME / Q-MD-SANITIZER — report

- Work item: https-only allowlist for external links + pinned markdown sanitizer (owner adopted 2026-12-11).
- Worktree: `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad` at HEAD `fdc490c` (read-only).
- Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/q-url` (archive of HEAD, own git, symlinked node_modules).
- Deliverable: `patch.diff` (156 lines, 5 files, +91/−3), applies cleanly to HEAD.

## Delta vs HEAD

Already present at `fdc490c` (verified, not re-invented):

- `safeWebUrl` in `webapp/src/lib/utils.ts` already parses with `new URL` and is https-only (`url.protocol === "https:"`), with same-origin relative-path support (`/...` resolved against an invalid origin).
- Hydrate gates already call it: `useDashboard.ts` `hydrateLink`/`hydrateResource`/`hydrateLibrary`.
- Radar already gates at render (`ResearchRadarPanel.tsx`) and server-side (`webapp/api/research-radar.js` carries an independent copy).
- Markdown negative battery XSS0–XSS10 already existed; pipeline is a custom escape-first parser with KaTeX `trust: false`.

Changed by this patch (only owned files):

| File | Change |
|---|---|
| `webapp/src/lib/research/catalog.ts` | gate `PAPER_CATALOG[].url` through `safeWebUrl` at the data boundary; gate `toLibraryItem().url` too |
| `webapp/src/lib/research/markdown.ts` | linkify allowlist tightened `https?:` → `https:` (one regex; consistent with the adopted https-only policy) |
| `webapp/src/lib/__tests__/utils.test.ts` | +18 lines: scheme matrix for `safeWebUrl` |
| `webapp/src/lib/research/__tests__/markdown.test.ts` | +36 lines: XSS11–XSS15 + link-scheme allowlist pin |
| `webapp/src/lib/research/__tests__/catalogUrl.test.ts` | new, 30 lines: catalog url invariant + `toLibraryItem` drop |

`safeWebUrl` itself needed no code change: it already rejects `http:` and every non-`https:` scheme by parsing, not prefix matching.

## Caller inventory (`safeWebUrl`)

| Caller | Line | Rejection handling |
|---|---|---|
| `webapp/src/lib/utils.ts` | 37 | definition |
| `webapp/src/store/useDashboard.ts` `hydrateLink` | 548 | `if (!safeHref) return null` → whole link dropped at hydrate |
| `webapp/src/store/useDashboard.ts` `hydrateResource` | 636 | `...(safeUrl ? { url: safeUrl } : {})` → url field dropped, item kept |
| `webapp/src/store/useDashboard.ts` `hydrateLibrary` | 726 | same pattern → url field dropped, item kept |
| `webapp/src/components/research/ResearchRadarPanel.tsx` | 77, 88 | `{safeUrl && <a …>}` → link not rendered, card stays |
| `webapp/api/research-radar.js` | 4, 46 | serverless copy (identical logic); maps `url` to `safeWebUrl(item.url)`, client handles null |
| `webapp/src/lib/research/catalog.ts` | new | `PAPER_CATALOG` mapped once; `CatalogPanel.tsx:88 href={entry.url}` and `toLibraryItem` both consume the gated value |
| diary | — | `DiaryEntry` (`webapp/src/lib/research/types.ts:4-12`) has no URL field → not a URL sink; nothing to gate |

No caller crashes on rejection and none silently empties content: the link/url is omitted, the surrounding item/text remains. `CatalogPanel` was the one ungated catalog sink (raw `entry.url`); it is now covered at the data boundary because the component itself is outside this work item's file ownership.

## Allowlist table (`safeWebUrl`, measured by tests)

| Input class | Example | Result |
|---|---|---|
| `https:` absolute | `https://example.com/x`, `HTTPS://EXAMPLE.COM` | allowed (`url.href`, normalized) |
| same-origin relative path | `/path?q=1#h`, `/local/path` | allowed (returned trimmed) |
| `http:` | `http://example.com`, `HTTP://EXAMPLE.COM`, `http:example.com` | rejected |
| `javascript:` (any case, whitespace/tab/newline/C0 obfuscation) | `JaVaScRiPt:`, `java\tscript:`, `\u0001javascript:` | rejected |
| `data:` | `data:text/html,…`, `data:image/svg+xml;base64,…` | rejected |
| `vbscript:` | `vbscript:msgbox(1)` | rejected |
| `blob:`, `file:`, `ftp:`, `mailto:` | `blob:https://…`, `file:///etc/passwd` | rejected |
| protocol-relative / backslash trick | `//evil.example/x`, `/\evil`, `///evil.example` | rejected |

Bundled data measured in scratch: `paper-catalog.json` 281/281 urls https, `recent-results.json` 12/12 https (0 non-https). So the catalog gate is a no-op today and a boundary for a future poisoned export.

## Markdown sanitizer

- Pipeline: custom parser (`webapp/src/lib/research/markdown.ts`), HTML-escaped first (`& < > " '`), renderer-generated tags only (`strong/em/code/a`, headings, lists, `p`), linkify allowlist now `https:` only, KaTeX loaded dynamically with `trust: false`, error fallback interpolates already-escaped source.
- DOMPurify: absent from `webapp/package.json` and `webapp/src` (measured; no dependency added).
- Renderer pin: lockfile pins `katex 0.18.7` exactly (`webapp/package-lock.json:2631-2634`); `webapp/package.json:27` declares `^0.18.7` (caret). Exact pin would need a package.json edit outside this work item's ownership.

### Hostile-input corpus (all pass)

| Case | Input | Assertion |
|---|---|---|
| XSS1 | `<script>alert(1)</script>` | inert, escaped |
| XSS2 | `<img src=x onerror=alert(1)>` | no live tag/attr |
| XSS3 | `[x](javascript:alert(1))` | no anchor |
| XSS4 | `[x](data:text/html;base64,…)` | no anchor |
| XSS5 | `JaVaScRiPt:` / `DATA:` mixed case | no anchor |
| XSS6 | `<svg onload=alert(1)>` | inert |
| XSS7 | `[x](https://e.com/"onmouseover="alert(1))`, label breakout | href/label cannot break out |
| XSS8 | entity-encoded schemes/attributes | inert |
| XSS9 | nested backticks, code span in href | inert |
| XSS10 | `$\href{javascript:…}{x}$`, `$\url{…}$`, display form | KaTeX `trust:false`, fallback escaped |
| XSS11 | `[x](vbscript:msgbox(1))` | no anchor |
| XSS12 | `![x](data:image/svg+xml;base64,…)`, `![x](https://e.com/a.png)` | no `<img>`, no `src=`; data URI also no link |
| XSS13 | `[x](java\tscript:…)`, `[x](java\nscript:…)` | no anchor |
| XSS14 | raw `<a href="data:…">`, `<iframe src="javascript:…">`, `<math><mtext><script>` | all escaped text |
| XSS15 | `<b onclick="x">hi</b>` | exact output `&lt;b onclick=&quot;x&quot;&gt;hi&lt;/b&gt;` |
| scheme pin | `[x](https://e.com/a)` vs `[x](http://e.com/a)` | anchor vs plain text |

No live tag, event-handler attribute or non-https href/src survives any case.

## Commands and outputs

```
$ nice -n19 npx oxlint -c .oxlintrc.json src/lib/__tests__/utils.test.ts src/lib/research/__tests__/markdown.test.ts src/lib/research/__tests__/catalogUrl.test.ts src/lib/research/catalog.ts src/lib/research/markdown.ts
oxlint exit=0

$ nice -n19 npx tsc -p tsconfig.app.json --noEmit
tsc exit=0

$ nice -n19 npx vitest run --maxWorkers=1 src/lib/__tests__ src/lib/research/__tests__ src/components/research/__tests__/MarkdownPreview.test.tsx
 Test Files  7 passed (7)
      Tests  61 passed (61)

$ git apply --check .ua/q-work/urlscheme/patch.diff
apply-check OK
```

Note: `tsconfig.app.json` excludes `src/**/*.test.ts` and `src/**/__tests__/**` (measured), so test-file types are not covered by that gate; the tests were executed by vitest instead.

## Q flags (not decided here)

- `Q-MD-SANITIZER`: keep-renderer vs DOMPurify post-pass is still open. This patch pins keep-renderer behavior with a corpus and adds no dependency. Exact `katex` pin would require editing `webapp/package.json` (outside ownership).
- `Q-URL-SCHEME`: markdown linkify was `https?:`; this patch made it `https:` to match the adopted https-only policy. If http links should stay clickable inside notes, revert that one line.
- Residual sinks outside ownership (hydrate gates cover them only after reload): `ResourcesPage.tsx:198` (url typed at runtime is stored via `url.trim()` and rendered directly in-session), `ResearchPage.tsx:449`, `ProjectsPage.tsx:295`, `LibraryPanel.tsx:120` (url fallback), `ObservatoryPage.tsx:251` (static bundled observatory JSON, no gate). `CatalogPanel.tsx:88` is now covered indirectly by the `catalog.ts` gate.
- Diary: no URL-bearing field, so no diary work was needed.
