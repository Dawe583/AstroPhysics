# B10-DECISIONS2: second Decision-log itemize block for delegated decisions

- Worktree: `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `e6beb06`. Documentation node:
  read-only except this report and `patch.diff`; both written here, nothing else.
- Inputs read: `papers/astrophysics-roadmap.tex` (267 lines; Decision log at `:49-61`),
  `N50/report.md` (Q registry), `N29/report.md` (Q-N29-2), `N40/report.md` (Q-A1),
  `N48/report.md` (Q-CONFTEST-IMPORT), plus `A7-DECISIONS/` (format of the first block)
  and targeted greps in `N39`, `N41`, `N37`, `N47`, `N05` for consequence wording.
- All delegated decisions are quoted from the 2026-12-09 delegation; this node decides
  no Q itself. No LaTeX compile, no server, no gates; `nice -n19` throughout.

## Insert location

`papers/astrophysics-roadmap.tex:62-63` in the current file: after the blank line that
follows the `Still open:` paragraph (`:61`) and before `\section{Execution model}` (`:63`).
The patch hunk is `@@ -60,6 +60,19 @@`: **13 added lines, 0 removed**. In the patched
file the new matter occupies lines 63-74 and `\section{Execution model}` moves to line 76.

Shape: one lead-in line, a second `\begin{itemize}` with 8 decision items, `\end{itemize}`,
and one explicit deferral line (10-line itemize; 12 content lines total, well under 25).
Only existing constructs are used (`itemize`, `\item`, `\texttt`); no new package.

## Verbatim text inserted

```latex
Further delegated decisions (2026-12-09):
\begin{itemize}
  \item Q-PENTAD, scope kept: the six curated systems stay. Consequence: no expansion without verified data.
  \item Q-N29-2, pressed buttons kept: single-select filters remain toggle buttons, documented as APG-compatible. Consequence: no radiogroup conversion.
  \item Q-G1/Q-G2, guard kept: no-Origin requests stay allowed and same-origin stays Host-derived, both documented. Consequence: no policy tightening.
  \item Q-A1, limiter cap: expired windows are pruned first and live entries are never silently evicted. Consequence: key floods cannot silently reset a live counter.
  \item Q-CONFTEST-IMPORT, unify: server test client builders move into \texttt{server/tests/conftest.py}. Consequence: duplicated per-file builders are deleted and the forced test-only cookie downgrade lives in one place.
  \item Q-RET-2, restore UI: implemented. Consequence: backups become restorable from the UI; the verified-backup gate before a destructive reset is unchanged.
  \item Q-MD-SANITIZER, keep: the home-grown markdown renderer stays, guarded by adversarial tests. Consequence: no third-party sanitizer dependency is added.
  \item Q-N05-1, optional source: glossary terms accept an optional source field. Consequence: the 117 existing terms stay valid unchanged.
\end{itemize}
Visual and rendered items (motion, typography, font subsetting, sheet caps) remain deferred until a rendered check exists; Supabase go-live remains last.
```

## Evidence

```
$ git apply --check .ua/swarm-2026-12-07/agents/B10-DECISIONS2/patch.diff
APPLY-CHECK OK                     # exit 0

# round-trip in a temp copy: a.tex + patch -> cmp with prepared b.tex
patching file 'papers/astrophysics-roadmap.tex'
ROUNDTRIP IDENTICAL

# structural check of the patched text (python): every \begin{env} matched by \end{env}
environments balanced: True | leftover: []

$ git status --porcelain papers/astrophysics-roadmap.tex
(no output)                       # source file untouched; patch not applied
```

## Limits

- No LaTeX compile or PDF render (toolchain absent), so the block's rendering is
  unverified; the diff is verified only as applying cleanly and structurally.
- The pre-existing line `:61` (`Still open: Q-PENTAD ...`) still lists Q-PENTAD; the new
  block records the later decision. The line was left untouched by design (append-only
  scope); the log is chronological and the second entry supersedes it.
- No commit, push or gate was run.
