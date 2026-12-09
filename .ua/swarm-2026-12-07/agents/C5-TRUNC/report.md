# C5-TRUNC — truncation audit and minimal patch

- Node: `C5-TRUNC`
- Worktree: `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`
- Branch checkout: `pwa-ipad`
- Verified `HEAD`: `a83cac79296d4ab3d626e4afe108cd27c7276f6b`
- Source snapshot inspected at current `HEAD`, not at N31's older `64bb245` snapshot.
- Scope: source scan under `webapp/src`; current `truncate`, `line-clamp-*`, `.ap-truncate`, `.obs-bar-label`, `.ap-truncate`, `text-overflow`, `white-space`, and `overflow` sites; N31 §4 cross-check; no rendered/browser check.
- Outputs: this `report.md` + `patch.diff`. `patch.diff` is **UNAPPLIED**. No source file, test, fixture, generated artifact, commit, push, install, server, or full release gate was changed/run. No new copy. No test was weakened.
- Terminal state: **complete static audit + syntax-checked patch**. Rendered proof of no hidden scientific qualifier is not verified.

## Verdict

At current `HEAD`, N31's blanket acceptance claim **“no hidden scientific qualifier” is not substantiated**, and the two N31 HIGH/MEDIUM-HIGH findings are still present:

1. `ResearchPage.tsx:369` clamps the full `note.content` to four lines. `Note.content` is unrestricted; it can contain caveats, limits, contested wording, uncertainty, source/provenance qualifiers, or any other scientific qualifier. Nothing on the clamped element provides `title`, expandable reading, or other full-content mitigation. An edit control can open the note, but editing is not a read-only expansion path and is not relied on here.
2. `ResourcesPage.tsx:190` clamps `r.note` to two lines. `Resource.note` is optional unrestricted text; N31 identifies provenance, applicability, uncertainty, and source-qualifier content. The external-source link does not render the clamped note in full. No `title`, expansion, or other mitigation is present on the element.

The proposed minimal patch removes those two clamps and adds `break-words`; it does not add or change copy, and it does not require `title` + expandable view because the full content remains rendered and wraps. All currently truncated content was checked against the requested qualifier classes. No other current truncation site was shown to hide **contested / uncertainty / source** (or another scientific qualifier); several can still lose non-scientific full-string readability, which is noted per site below rather than patched.

### N31 line-number corrections verified against current `HEAD`

- **ResearchPage:** N31 says `ResearchPage.tsx:335`. Current `ResearchPage.tsx:335` is `<NeuInput value={editingTitle} … ariaLabel="Název upravované poznámky" />`, inside editing; it is not clamped. Current `ResearchPage.tsx:335` does **not** contain `line-clamp-4`. The actual current clamp is **`ResearchPage.tsx:369`** on `{note.content}` (child at `:370`); it is `line-clamp-4`. The patch targets `:369`, not `:335`.
- **ResourcesPage:** current **`ResourcesPage.tsx:190`** is `<p className="… line-clamp-2">`; clamped `{r.note}` is at `:191`. Current `ResourcesPage.tsx:190` still matches N31's location; N31's older hunk context/line offsets are not assumed.
- **obs-bar-label:** current CSS **`webapp/src/styles/observatory.css:72`** sets `overflow: hidden; text-overflow: ellipsis; white-space: nowrap;`. Current consumer **`webapp/src/pages/SystemsPage.tsx:139`** renders `<span className="obs-bar-label">{r.id}</span>`. The untruncated `r.id` also appears as row header at `SystemsPage.tsx:104`. No `title` or expansion is present on the `obs-bar-label` node.
- N31's Topbar/TodayPanel/LearnPage/OverviewPage line references were re-checked at current `HEAD`; current locations are listed below.

## Patch contents

`patch.diff`, two source hunks only:

```diff
-<p className="text-sm text-[var(--nm-muted)] line-clamp-4">
+<p className="text-sm text-[var(--nm-muted)] break-words">
   {note.content}
 </p>
```

at `webapp/src/pages/ResearchPage.tsx`, current `:369`, replacing `line-clamp-4` with `break-words`; and

```diff
-<p className="text-sm text-[var(--nm-muted)] line-clamp-2">
+<p className="text-sm text-[var(--nm-muted)] break-words">
   {r.note}
 </p>
```

at `webapp/src/pages/ResourcesPage.tsx`, current `:190`, replacing `line-clamp-2` with `break-words`.

The repository already has `break-words`; generated `webapp/dist/assets/index-CWhDFPKl.css` in this checkout contains `.break-words{overflow-wrap:break-word}`. No rebuild was run. Removing `line-clamp-*` removes the clamping `overflow:hidden`, fixed `-webkit-line-clamp`, and related generated clamping declarations; `break-words` controls wrapping, not truncation. Full content remains rendered. `obs-bar-label`, `.ap-truncate`, `truncate`, other `line-clamp-*`, tests, styles outside these two class replacements, and source copy are unchanged.

## Per-site findings

### Truncation inventory at current `HEAD`

| Site | What is actually clamped / truncated | Can contested, uncertainty, source, or another scientific qualifier be lost? | Action / Q flag |
|---|---|---|---|
| **`webapp/src/pages/ResearchPage.tsx:369`** — `line-clamp-4` | Full research-note body `note.content`; only visible portion shown after four clamped lines. `note.title` at `:368`, tags at `:375`, and date at `:372` are separate and not clamped. | **Yes.** Unrestricted note body can contain caveats, limits, contested status, uncertainty, source/provenance, applicability, or other qualifiers anywhere in the text; currently anything beyond the visible clamp can be hidden. | **Patched in `patch.diff`:** replace `line-clamp-4` with `break-words`; full content wraps instead of being clamped. No `title`/expand added. |
| **Original requested `ResearchPage` location check — `webapp/src/pages/ResearchPage.tsx:335`** | Currently editing `NeuInput value={editingTitle}` for `editingTitle`; **not a truncated node**. When `isEditing`, clamped note display is replaced by title + content editing fields at `:332-365`. | **No clamp on this line.** The actual note-body truncation at current `:369` is covered above. | No patch at `:335`. Line-number discrepancy recorded; no source change. |
| **`webapp/src/pages/ResourcesPage.tsx:190`** — `line-clamp-2` | Optional resource note `r.note`; full note text is inside the element but only up to two clamped lines is visible. `r.title` at `:186-188` and source link `r.url` at `:194` are separate. | **Yes.** `Resource.note` can carry source/provenance, applicability, scope, uncertainty, contested wording, or other qualifiers; currently content after two lines can be hidden. | **Patched in `patch.diff`:** replace `line-clamp-2` with `break-words`; full note wraps. No `title`/expand added. |
| **`webapp/src/components/planner/TodayPanel.tsx:39`** — `truncate` | `t.title` on a task row. `min-w-0 flex-1` permits shrinking; one-line ellipsis can hide suffixes. Adjacent toggle button at `:38` has `aria-label` including full `t.title`; full tasks remain reachable through `/tasks` link at `:45`; `PO TERMÍNU` at `:40`, if shown, is separate. | **No contested / uncertainty / source field in `t.title`, and N31 finds no scientific-copy qualifier.** Full visible string can be lost for sighted users, but no scientific qualifier in this field is shown to be lost. | **No patch. Q flag: Q-N31-5** for rendered full-string check / optional `title` or wrapping; not a scientific-qualifier patch under C5-TRUNC. |
| **`webapp/src/pages/LearnPage.tsx:309`** — `truncate` | `p.name`, particle display name inside a button. `lang="en"`; symbol at `:308` and `massNote`, if any, at `:310` are separate. Button `aria-label={`${p.name}, detail`}` at `:306`; `onClick` opens detail. | **No contested / uncertainty / source content in `p.name`.** N31 calls it an identifier, possibly hypothetical, with no hidden scientific qualifier in this field. Full name can be visually ellipsized, but separately rendered mass qualifiers are not inside this clamp. | **No patch. Q flag: Q-N31-5** for rendered full-string check; existing button `aria-label` is full-name + `detail`, but a `title` would not fix any scientific-qualifier loss because none was identified. |
| **`webapp/src/pages/OverviewPage.tsx:234`** — `truncate` | `stage.title` in “Příští milníky”; `stage.period` at `:236-238` is separate. Container has `min-w-0`, parent row has trailing caret. | **No contested / uncertainty / source field; N31 finds no scientific copy.** `RoadmapStage` has `title`, `period`, `topics`, `done`, `id`; title itself can lose visible string, but no scientific qualifier inside it is shown. Current seeded titles are short (`Magistr`, `PhD / Frontier`, etc.); arbitrary titles remain possible. | **No patch. Q flag: Q-N31-5** for rendered long-title check; not patched because no scientific qualifier in the clamped field was identified. |
| **`webapp/src/components/layout/Topbar.tsx:62`** — `.ap-truncate` on container | Container inside `.ap-topbar-row`, holding planet icon, wordmark at `:66`, `study lab` at `:67`, with inner `.ap-truncate`. `.ap-topbar-row` itself has `white-space:nowrap`. | **No.** Chrome/navigation content, not scientific copy. No contested / uncertainty / source qualifier. | **No patch.** Container match; actual truncated wordmark listed separately. No rendered check. |
| **`webapp/src/components/layout/Topbar.tsx:66`** — `.ap-truncate` on wordmark | Fixed app wordmark `AstroPhysics`, class `.ap-truncate display …`; `.ap-topbar-row .ap-truncate` applies `overflow:hidden; text-overflow:ellipsis`. | **No.** Brand wordmark; cannot hide contested / uncertainty / source or scientific content. | **No patch. Q flag: Q-N31-5** only for rendered extremely-narrow full-string check; no scientific-qualifier action. |
| **CSS `webapp/src/index.css:175`** — `.ap-topbar-row .ap-truncate` | Mechanism: `flex-shrink`, `min-width`, `overflow:hidden`, `text-overflow:ellipsis`; `.ap-topbar-row` at `:171-173` has `white-space:nowrap`. Parent row `.ap-topbar-row > * { flex-shrink:0; }` at `:174`; `.ap-topbar-row .ap-truncate` restores shrink on `.ap-truncate`. | **Content-dependent, but current consumers shown above are not scientific.** | **No CSS patch.** Truncation itself retained for topbar chrome. No other `.ap-truncate` consumer found. |
| **`webapp/src/pages/SystemsPage.tsx:139` + CSS `webapp/src/styles/observatory.css:72`** — `.obs-bar-label` | `r.id`, planet/system identifier. CSS grid first column is `minmax(110px, 160px)`; mechanism `overflow:hidden; text-overflow:ellipsis; white-space:nowrap`. No `title`, expand, or `break-words`. | **No contested / uncertainty / source content in `r.id`.** Current committed ids are `TRAPPIST-1 b`, `L 98-59 b`, `Proxima Cen b`, `GJ 887 b`, `GJ 887 c`, `HD 219134 b`. Full id appears in table row header `SystemsPage.tsx:104`. Inferred-radius marker, `m sin i`, uncertainty, and source are separate and are not inside `.obs-bar-label`. A trailing name fragment could be visually hidden on extremely narrow layouts; this is not one of N31's contested/uncertainty/source qualifier findings. | **No patch. Q flag:** rendered extremely-narrow check for full id readability / optional `title`, because `obs-bar-label` was explicitly requested; **not required by the hidden-scientific-qualifier condition**. Full id remains in table. No `title` added under minimal scope. |

### Related `nowrap` / `overflow-hidden` checks that are not clamped truncation

- `webapp/src/styles/observatory.css:69` `.obs-source-cell { white-space: nowrap; }` prevents source-code wrapping but has **no** `overflow:hidden`, `text-overflow:ellipsis`, `line-clamp`, or `truncate`. No patch; rendered table scrolling / readability would need a rendered check, not a clamp removal.
- `webapp/src/index.css:219` `.ap-table-scroll th { white-space: nowrap; }` keeps table headers on one line but has no `text-overflow:ellipsis`; `.ap-table-scroll` provides a table-scroll region. No patch.
- `webapp/src/index.css:150-155` responsive `.ap-table-cards` uses `overflow:hidden` + clipped, visually hidden table header + `white-space:nowrap`; content remains available to assistive technology and cells are rendered. No patch.
- `webapp/src/styles/neumorphism.css` `.nm-tooltip { white-space:nowrap; }`, `.nm-skeleton`, `.nm-tooltip`, `ResourcesPage.tsx` `overflow-hidden` on an animation panel, `InstallPage`, `MenuSheet`, `NeuProgress`, and similar container `overflow-hidden` are not text clamping. No patch.
- No `line-clamp-*`, `truncate`, `.ap-truncate`, `.obs-bar-label`, `text-overflow`, or `.ap-truncate` truncation site was found outside the inventory above in current `webapp/src`. `CatalogPanel.tsx` / `LibraryPanel.tsx` contested/source/provenance badges are rendered and not clamped; no action.
- Source scan was static. No claim is made that `CSS` line-clamp generated output, rendered reflow, long scientific tokens, KaTeX, Czech diacritics, zoom, or qualifier placement was rendered-tested.

## What changed vs. what remains

### Changed in proposed `patch.diff`

Only:
1. `ResearchPage.tsx` `line-clamp-4` → `break-words`.
2. `ResourcesPage.tsx` `line-clamp-2` → `break-words`.

### Not changed

- `obs-bar-label`; `.ap-truncate`; TodayPanel; LearnPage; OverviewPage; Topbar; `.obs-source-cell`; table cells; any source copy.
- `ResearchPage.tsx:335`; no edit at that line.
- No `title`, expand button, new component, new state, new copy, test, fixture, generated CSS, lockfile, or configuration.

### Q flags retained

- **Q-N31-5** remains the existing truncation question. C5-TRUNC resolves proposed removal only for `ResearchPage.tsx:369` + `ResourcesPage.tsx:190`. TodayPanel / LearnPage / OverviewPage / Topbar optional `title` or wrapping needs rendered verification and was not patched because no scientific qualifier in those fields was identified.
- **obs-bar-label:** Q rendered extremely-narrow full-id check; full id in table; no contested / uncertainty / source content; no patch.
- **Rendered acceptance:** after applying `patch.diff`, verify `note.content` / `r.note`, including embedded `contested`, `uncertainty`, `source`, `provenance`, `applicability`, `only`, `limit`, `scope`, long scientific tokens, Czech diacritics, zoom/reflow, narrow `obs-bar-label`, long titles. Not verified here. No rendered claim that current `no hidden scientific qualifier` acceptance passes on current `HEAD`; only a minimal patch removing the two identified clamps is proposed.
- Existing Q-N31-2 / B-N31-1 rendered checks remain open; C5-TRUNC does not close them.

## Verification evidence

Commands run read-only except explicitly permitted test/cache side effects; `nice -n19`; no browser; no server; no install; no full release gates. Patch was checked but **not applied**.

### Patch applicability

```text
$ nice -n19 git apply --check --verbose .ua/swarm-2026-12-07/agents/C5-TRUNC/patch.diff
Checking patch webapp/src/pages/ResearchPage.tsx...
Checking patch webapp/src/pages/ResourcesPage.tsx...
exit code 0
```

### Oxlint

```text
$ cd webapp
$ nice -n19 ./node_modules/.bin/oxlint src/pages/ResearchPage.tsx src/pages/ResourcesPage.tsx
(no output, exit code 0)
```

This runs Oxlint on current checkout; patch itself was not applied. The proposed diff changes class-name strings only.

### Vitest

```text
$ cd webapp
$ nice -n19 npx vitest run --maxWorkers=1

DEPRECATED  `test.poolOptions` was removed in Vitest 4. All previous `poolOptions`
are now top-level options. Please, refer to the migration guide:
https://v4.vitest.dev/guide/migration#pool-rework

 RUN  v5.1.2 /Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad/webapp

 Test Files  17 passed (17)
      Tests  243 passed (243)
   Duration 14.50s
```

This is a **baseline run on current checkout**, not a test run against patched source. No test files in `patch.diff`; no test was changed or weakened. Existing `test.poolOptions` deprecation was observed, not fixed. Project memory mentioned Vitest 83/83 in a different checkpoint; actual output above is what was measured this session at current `HEAD`.

### Source preservation

```text
$ nice -n19 git diff --name-only
(no output, exit code 0)

$ nice -n19 git status --short --untracked-files=no
(no output, exit code 0)
```

No commit/push. Unrelated dirty/untracked work was not inspected or modified.

### Patch re-check

After writing outputs, `nice -n19 git apply --check .ua/swarm-2026-12-07/agents/C5-TRUNC/patch.diff` was re-run against unchanged current source: **exit code 0**. `git apply --check` does not apply the patch.
