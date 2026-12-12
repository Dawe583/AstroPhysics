# Q-PENTAD decision record

- Work item: record the adopted Q-PENTAD recommendation (owner delegated decisions 2026-12-11): keep the six curated systems; keep Rp/Mp uncertainties and `dur` out of the T1 table until a science review decides the display format; no invented values.
- Worktree: `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad` at HEAD `7d2445c` (read-only for tracked files).
- Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/q-pentad` (archive of HEAD, own git repo).
- Deliverable: `patch.diff` (16 lines, 1 file, +5/−0), applies cleanly to HEAD.

## What was recorded

In `papers/astrophysics-roadmap.tex`, Decision log, a new dated block after the 2026-12-11 user decisions (same pattern as the Q-COPY policy record):

```latex
Further delegated decisions (2026-12-11):
\begin{itemize}
  \item Q-PENTAD, T1 display deferred: the 2026-12-09 scope decision stands (six curated systems), and Rp/Mp uncertainties and \texttt{dur} stay out of the T1 systems table until a science review decides the display format; no value is invented in the meantime. Consequence: N25's T1 findings are limited to the columns rendered today; the column format decision remains open.
\end{itemize}
```

The existing 2026-12-09 entry (`Q-PENTAD, scope kept: the six curated systems stay. Consequence: no expansion without verified data.`) was left untouched: scope was decided then, the T1 display part was adopted 2026-12-11. Line 47 ("Open user decisions") was also left as is; it points at the Decision log and states only the scope decision, and the open display format is now explicit in the log entry.

No `docs/` note was added: the log entry is self-contained, and `docs/guides/copy-policy.md` already cites Q-PENTAD as the worked example for deferring Rp/Mp errors and `dur` (rule (e), never invent numbers).

## Remaining open (not closed by this record)

- The T1 column format itself: whether (and how) Rp/Mp uncertainties and `dur` are ever displayed (in-cell `+hi/−lo` subtext, extra columns, or detail panel only). This needs the science review named in the entry.
- Companion data question `Q-SYS-ERR` (what the PSComp snapshot actually carries for Rp/Mp errors) is a separate ID and was not decided here.
- Adjacent N25 table items stay open and separate: `Q-TBL-STICKY`, `Q-TBL-CARDS`, `Q-TBL-DELTA`, `Q-TBL-SCROLL`, `Q-GW-UNC`.

## Verification

- LaTeX structural check in scratch (no compiler installed), python regex/stack check: brace depth at EOF `0` (min `0`), environment stack empty, 50 node subsections with unique IDs N01–N50, 50 `\Node` calls with exactly 9 arguments each, no placeholder markers, `$` parity even.
- `nice -n19 node webapp/scripts/check-docs.mjs 230` in scratch: 21 checks `ok`, `exit=0` (e2e count 230 consistent across the four count docs; no stale counts).
- `nice -n19 git apply --check .ua/q-work/pentad/patch.diff` in the worktree: applies cleanly to HEAD `7d2445c`.

## Files

- Changed (patch): `papers/astrophysics-roadmap.tex` only.
- Written in-repo (untracked, owned output): `.ua/q-work/pentad/patch.diff`, `.ua/q-work/pentad/report.md`.
