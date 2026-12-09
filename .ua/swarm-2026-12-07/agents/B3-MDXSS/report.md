# B3-MDXSS — negative XSS battery for markdown.ts (tests only)

- Node: implementation of N47 §F2 follow-up. Inputs: `N47/report.md` F2 and
  `webapp/src/lib/research/markdown.ts` + `__tests__/markdown.test.ts`.
- Scope: tests only. No production change was made because no case found a
  real bypass.
- Deliverable: `patch.diff` (82 lines, one hunk; adds a sink helper and 11
  tests to `markdown.test.ts`). Coordinator applies it; this node reverted
  the worktree file after measuring (`git apply --check` on the final patch:
  OK).
- HEAD at measurement: `e6beb06`. Worktree clean before and after except a
  foreign concurrent edit to `server/auth.py` that appeared during the run
  (not touched by this node).

## Method

`expectNoExecutableSink(html)` asserts, per rendered output:

1. lowercase output contains no `<script`;
2. lowercase output contains no `href=` with `javascript:`/`data:`/
   `vbscript:` scheme (also mixed case, since checked lowercase);
3. the output parsed as HTML has no `script`, `iframe`, `object` or `embed`
   element;
4. every parsed element has no attribute whose name starts with `on`
   (`onerror`, `onload`, `onmouseover`, ...);
5. every parsed `href`/`src` value has no `javascript:`/`data:`/`vbscript:`
   scheme.

Why (4) is DOM-level instead of a raw `onerror=` substring check: escaped
text legitimately contains the literal `onerror=` while staying inert, e.g.
`&lt;img src=x onerror=alert(1)&gt;` or a `&quot; onerror=&quot;` sequence
inside an href value. A substring assertion would fail on safe output; the
attribute assertion tests the executable sink itself. XSS0 is a meta-test
proving the helper does throw on a live `<img onerror>` and a live
`<a href="javascript:...">`, so the battery is not vacuous.

Command (from `webapp/`, `nice -n19`, single worker):

```
npx vitest run --maxWorkers=1 src/lib/research/__tests__/markdown.test.ts
```

Measured output with the patch applied:

```
 Test Files  1 passed (1)
      Tests  18 passed (18)
   Duration  676ms
```

18 = 7 pre-existing tests + 11 new (XSS0–XSS10). No test was weakened or
skipped.

## Case table

| Case | Payload | Expected sink | Result |
|---|---|---|---|
| XSS0 (meta) | live `<img src=x onerror=...>`, live `<a href="javascript:...">` | helper throws | PASS |
| XSS1 | `<script>alert(1)</script>` | none; stays escaped text | PASS |
| XSS2 | `<img src=x onerror=alert(1)>` | none; stays escaped text | PASS |
| XSS3 | `[x](javascript:alert(1))` | no anchor at all (linkify is `https?://` only) | PASS |
| XSS4 | `[x](data:text/html;base64,...)` | no anchor at all | PASS |
| XSS5 | `[x](JaVaScRiPt:...)`, `[x](DATA:text/html,<script>...)` | no anchor, no live script | PASS |
| XSS6 | `<svg onload=alert(1)>` | none; stays escaped text | PASS |
| XSS7 | `[x](https://e.com/"onmouseover="alert(1))`, `[x" onerror="alert(1)](https://e.com)` | one `href` attribute only; no breakout into a second attribute | PASS |
| XSS8 | `&#60;script&#62;...`, `[x](&#106;avascript:...)`, `[x](https://e.com/&#34;onerror=&#34;alert(1))` | entities inert; href stays `https:` after entity decoding | PASS |
| XSS9 | nested backticks around `<script>`, code span with `" onerror="` inside an href | code content is escaped source text; no second attribute | PASS |
| XSS10 | `$\href{javascript:...}{x}$`, `$\url{javascript:...}$`, `$$\href{...}{x}$$` | KaTeX `trust:false`; no anchor/href, only escaped text or unsupported-command output | PASS |

## Findings

None. No case produced a live executable sink, so no renderer fix is
proposed and the patch contains tests only. The renderer's escape-first
design held for every payload: quotes become `&quot;` before linkify, so
they cannot terminate an attribute; only `https?://` is linkified, so
`javascript:`/`data:`/mixed-case schemes never become an anchor; KaTeX runs
with `trust: false` and its fallback interpolates already-escaped source.

## Limits

- jsdom HTML parsing, not a real browser: the helper proves no sink exists
  in the parsed DOM, not click-time navigation behavior. F1's URL-scheme
  issue in other components is out of scope here.
- KaTeX `trust:false` is verified by output shape (no href/anchor), not by
  executing any payload.
- Q-MD-SANITIZER (DOMPurify vs keep renderer) stays a coordinator decision;
  this battery is the "pin the renderer" half and is valid under either
  outcome.
