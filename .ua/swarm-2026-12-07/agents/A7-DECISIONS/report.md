# A7-DECISIONS: append Decision log (2026-12-09) to the roadmap

- Worktree: `.worktrees/pwa-ipad`; documentation node, read-only except this report and `patch.diff`.
- Inputs: `papers/astrophysics-roadmap.tex` (253 lines), N50 Q registry, user approvals 2026-12-09.
- Constraint: no LaTeX compile (toolchain absent), no server, no full gates, `nice -n19`.

## Insert location

`papers/astrophysics-roadmap.tex`: inserted after line 48 (blank line following the
"Open user decisions" paragraph, line 47), before `\section{Execution model}` (previously line 49).
New section occupies lines 49-62 in the patched file; `\section{Execution model}` moves to line 63.

`patch.diff` is a unified diff `a/papers/astrophysics-roadmap.tex` -> `b/...`, 14 added lines, 0 removed.

## Exact text inserted

```latex
\section{Decision log (2026-12-09)}
User decisions recorded on 2026-12-09; nodes obey them and do not re-decide them.

\begin{itemize}
  \item Q-DEL, option (c): a verified-backup gate before any destructive reset; the restore UI comes later. Consequence: no destructive replacement without a proven backup.
  \item Q-COPY, rule (c): minimal change, verified facts win over wording. Consequence: only false or unsafe copy is edited; no stylistic rewrite.
  \item Q-ISCO-DOMAIN, option (b): signed Bardeen ISCO. Consequence: prograde and retrograde spin domains keep their sign instead of one clamp.
  \item Q-URL-SCHEME, option (a): external links are https-only. Consequence: http, javascript, data and other schemes are rejected by the allowlist.
  \item Q-N46-BUDGET, option (a): precache budget raised to about 120 entries (currently 109). Consequence: entry and byte counts are still re-measured at HEAD.
  \item Q-DEP-TANSTACK, option (a): remove the TanStack dependency. Consequence: fetching uses the existing stack; no new dependency replaces it.
  \item Delivery: direct push to \texttt{main} is confirmed. Consequence: no PR branch is required; identity and owned paths still apply.
\end{itemize}
Still open: Q-PENTAD (scope of systems); Supabase go-live (deferred to the very end); visual changes (deferred until a rendered check exists).
```

Only existing packages/constructs are used (`itemize`, `\texttt`; no new package, no `enumitem`).

## Evidence

```
$ git apply --check .ua/swarm-2026-12-07/agents/A7-DECISIONS/patch.diff
APPLY-CHECK OK        # exit 0

$ git status --porcelain papers/astrophysics-roadmap.tex
(no output)           # source file untouched; patch not applied
```

## Limits

No LaTeX compile or PDF render was run (toolchain absent), so the section's rendering is
unverified; the diff is verified only as applying cleanly. No commit, push or gate was run.
