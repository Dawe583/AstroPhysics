# N19 — Learn UI a11y/UX audit (static, read-only)

- Node: N19 per `papers/astrophysics-roadmap.tex:127-128` (goal: accessible learn
  interactions; inputs glossary/timeline/quiz/forms/empty-error; deps
  N05,N06,N07,N29,N30; acceptance: role/name/state correct, no progress
  misrepresented, error recovery, responsive; stop if copy policy or required
  behavior unknown — see Q-* in §7).
- Design contract read: `papers/astrophysics-design-system.tex:26-28`
  (accessible by construction; motion with purpose), `:102-122` (shared states;
  tabs/disclosure contract :110; forms :113; tables/equations :116; research &
  learn :122 — "Quiz reveals correctness only after answer"), `:130-134`
  (reduced motion :131; copy policy/Q-COPY :134).
- Prior reports read in full: N06 (TimelineTab never renders `e.link`,
  `LearnPage.tsx:374-386` at its HEAD — re-verified §5), N07 (§2 reveal gating,
  focus-after-grade drops to `<body>`, §5/S3 answer-open tabs publish answers —
  re-verified §2-§3), N10 (wormhole copy; UI-rendering aspects only crossed
  here, wordings stay Q-COPY in N10 §Q-*).
- Worktree `.worktrees/pwa-ipad`, HEAD `cd4e945` (drifted `76668ec` → `cd4e945`
  during audit via coordinator commits; Learn anchors re-grepped at `cd4e945`
  before writing — line numbers below are current-HEAD).
- Scope per spawn: glossary / timeline / quiz in `webapp/src/pages/LearnPage.tsx`
  plus the primitives they consume (`NeuTabs`, `NeuButton`, `NeuInput`,
  `NeuCard`, `MathFormula`, `MathText`, `SectionHeader`) and `ConceptsTab` as
  the second answer-publishing surface (N07 §2). `ZooTab`/particles excluded
  (noted once in §8). No browser, build, tests, or server run (node rules);
  everything static + script counts. `patch.diff` intentionally not attached:
  most behavior fixes have Q-gated landing choices; sketches live in §6.

## 1. Method and measured counts (script evidence, `nice -n19` python over source)

```
timeline entries (both literal forms, "?id"?\s*:\s*"): 78 unique 78
timeline equation fields: 16
glossary entries ({ id: "…" } form): 117 unique 117
formula seed groups distinct: 19 ['Akrece', 'Amplitudy', 'Atmosféry', 'Dynamika',
  'Exoplanety', 'Fermi', 'Gravitační vlny', 'Hvězdy', 'Hyperpohon', 'Kosmologie',
  'Kritická dimenze', 'Kvantování', 'Pozorování', 'Relativita',
  'Sluneční soustava', 'Spektrum', 'Vakuum', 'Černé díry', 'Žebříček']
concept seeds: 44, with equation: 12
quizbank backs containing "$": 0 (only template literals at :147,151,152,160)
grep focus(/autoFocus in LearnPage.tsx: exit 1 (zero hits)
timeline link values (grep -o | sort | uniq -c):
  bh×12 (11 quoted + 1 TS-form), galaxies×6, ns×4, exoplanets×4, tt×3,
  st-formulas×3, holography×3, gw×3, vacuum×1, st-hyperdrive×1, constants×1
  (= 41 string uses, 11 distinct)
```

One faulty first-pass regex (line-anchored `^\s*id:` missed mid-line TS-form
entries, reported 51 timeline ids) was discarded and re-measured with the
position-independent pattern above (78) — method note, not a source claim.

Existing coverage: `webapp/e2e/12-learn.spec.ts:4-79` asserts single h1/h2
presence, tab aria wiring, Arrow/Home/End, no nested interactive elements,
KaTeX fallback absence, aria-pressed presence. It does **not** cover invalid
`?tab=`, focus after reveal/grade/reset, live-region announcements, glossary
empty results, or equation-region tab stops (§3 gaps).

## 2. Already correct at HEAD (re-verified; W4 findings dropped as fixed)

| Area | Evidence |
|---|---|
| Heading order, every tab | h1 `SectionHeader level={1}` (`LearnPage.tsx:439-445`; `SectionHeader.tsx:24,36`) → sr-only h2 per panel (`LearnPage.tsx:461`) → h3 quiz question (`:168`), glossary term (`:252`), timeline decade (`:372`), concepts front (`:408`) → h4 timeline title (`:381`). No skips in any tab (W4 AX17 fixed here). |
| Landmarks | Shell skip link + `<main tabIndex={-1}>` (`Shell.tsx:144,155`), route-change focus to main (`Shell.tsx:134-139`); page `<section>` (`LearnPage.tsx:438`) inside main; tablist labelled "Režimy učení" (`:446-451`, `NeuTabs.tsx:35`); labelled groups "Téma" (`:151`), "Jazyk definic" (`:243`), "Oblast" (`:362`); timeline `<ol>/<li>` (`:373-375`), `<time dateTime>` (`:378`). |
| Tabs keyboard pattern | Roving tabindex, `aria-selected`, `aria-controls` ↔ panel `id`/`aria-labelledby` (`NeuTabs.tsx:37-42` ↔ `LearnPage.tsx:453-459`); ArrowLeft/Right/Home/End with focus move to new tab (`NeuTabs.tsx:22-33`); click keeps native focus; automatic activation. Design-system :110 satisfied for the tablist itself. |
| Buttons vs links | All toggles/reveal/grades/reset are `NeuButton type="button"` (`NeuButton.tsx:48,73`); Concepts navigation is real `<Link>` (`LearnPage.tsx:417-418`) at 44 px (`observatory.css:65`). No link-styled buttons, no button-styled navigation in scope. |
| aria-pressed states | Present and correct on every single-select toggle: quiz topics (`:152,156`), glossary EN/CS (`:244-245`), timeline tracks (`:363,365`); forwarded by `NeuButton.tsx:80`. W4 AX23 is fixed for Learn at HEAD. (Pattern choice pressed-group vs radiogroup = Q-N19-03, not a state-exposure defect.) |
| aria-expanded | No disclosure widgets exist in glossary/timeline/quiz content (cards are static), so absence is correct — except the reset-confirm swap (§3 MED-4). |
| Focus-visible | Global `:focus-visible` (`index.css:49-52`), `.nm-btn:focus-visible` (`neumorphism.css:140`), `.obs-link:focus-visible` (`observatory.css:91`). Static evidence only. |
| Reduced motion (static) | `MotionConfig reducedMotion="user"` (`main.tsx:33`) covers the framer-motion transforms Learn inherits: tab pill (`NeuTabs.tsx:45`), button magnetic/spring (`NeuButton.tsx:57-85`), input focus scale (`NeuInput.tsx:47`), header entrance (`SectionHeader.tsx:27`). CSS blocks: `index.css:118-120,196-198`, `observatory.css:92`, `neumorphism.css:141-144,289-293` (global animation-off under reduce). `LearnPage.tsx` itself declares no CSS animation. Rendered verification NOT run (browser forbidden this node). |
| Quiz reveal gate | Back + equation render only in the revealed branch (`:171-197`); grade buttons only post-reveal (`:186-195`); 1–4 grader registered only when revealed, with INPUT/TEXTAREA/contentEditable guard (`:107-117`). N07 §2 still accurate. |
| Language attributes | `lang` on quiz front/back (`:168,180-181`), glossary term/definition (`:252-253`), timeline title/text (`:381-382`), document `lang="cs"` (`webapp/index.html:2`); omitted `lang` on inner `MathText` (`:253`, `:408-409`) inherits correctly from parents. |
| Empty quiz state (visual) | Exists with recovery instruction (`:199-205`) — announcement/focus gaps are MED/HIGH below, existence is not the defect. |

## 3. Findings by severity (component behavior)

### HIGH-1 — Invalid `?tab=` value bricks the tablist for keyboard users

`const tab = params.get("tab") || "quiz"` (`LearnPage.tsx:428`) is never
whitelisted. For `?tab=garbage`: `active` matches no tab (`NeuTabs.tsx:37`), so
**every tab gets `tabIndex={-1}`** (`NeuTabs.tsx:41`) — the tablist has zero
Tab stops; all five panels are `hidden` (`LearnPage.tsx:458`) and none renders
content (`:462`, gated on `tab === pn.id`). What remains visible is the header,
a pointer-clickable tablist, and the two footer notes (`:465-466`). Pointer
users recover by clicking a tab; keyboard-only users cannot Tab into the
tablist at all (screen-reader browse-mode can still find and activate the
buttons — partial mitigation, doesn't fix the keyboard path).
Fix is behavior-only (no copy): whitelist against the panel ids, fall back to
`quiz`. Whether the fallback target must be a user decision is flagged
lightly as Q-N19-06; `quiz` is the existing empty-param default (`:428`).

### HIGH-2 — Focus drops to `<body>` on reveal, on grade, and on reset swap

Zero `.focus(`/autoFocus calls exist in `LearnPage.tsx` (grep exit 1, §1).
Every state swap unmounts the focused button:

- Reveal: "Ukázat odpověď" (`:174-176`) unmounts when the revealed branch
  replaces it (`:171` vs `:178`) → focus to body; grade buttons mount unfocused.
- Grade: all four grade buttons (`:189-191`) unmount on `setRevealed(false)`
  (`:99`) → focus to body at the exact moment the next card appears. (Recorded
  by N07 §2 for grade only; still present at HEAD, and the same mechanism hits
  reveal, which N07 did not state.)
- Reset: "Reset pokroku" (`:215-217`) unmounts into the confirm pair (`:209-213`);
  cancel and successful reset (`:129-131`) unmount the pair again.

A keyboard user restarts Tabbing from the document top after every card —
the core loop of the page. SR users are partially covered by the live spans
(§3 MED-6 on their limits). Landing target (new question heading vs first
grade button vs next reveal button vs restored reset button) is a behavior
choice → Q-N19-01; the *absence* of any focus management is the defect.

### MED-1 — Glossary filtering is silent for AT and has no empty state

Search input (`:241`) live-filters; the result count (`:248`) is a plain `<p>`
— no live region, so typed-query result changes are never announced. When the
filter matches nothing, the grid renders empty (`:249-256` maps over `[]`):
the only signal is the sighted "0 z 117 pojmů" count text; there is no
"no results / clear search" recovery (contrast quiz empty state `:199-205`).
Count text exists, so this is announcement + empty-state, not missing data.

### MED-2 — Timeline track and quiz topic changes are unannounced

Timeline (`:362-369`) has no result count at all (unlike glossary `:248`), and
changing track re-renders groups silently. Quiz topic change
(`:151-160`, effect `:77-80` rebuilds queue + unreveals) likewise announces
nothing; the KPI "Ke zopakování" (`:137`) and button counts (`:153,157`)
change silently. tThe button the user just activated keeps focus (buttons
persist), so this is purely the missing status announcement. Announcement
wording is Q-COPY (§6 C2); the persistent-region mechanism is behavior.

### MED-3 — Every display equation is a tab stop and a named landmark region

`MathFormula` display mode hardcodes `role:"region"`, `tabIndex:0`,
`aria-label` (`components/ui/MathFormula.tsx:21-24`) regardless of overflow
(the ArrowLeft/Right handler at `:28` checks overflow, the tab stop doesn't).
Learn renders display equations at `:184` (quiz, 1 at a time), `:384`
(timeline, up to 16 simultaneously under "Vše"), `:411` (concepts, 12 of 44
cards). Consequences inside Learn: up to 16 extra Tab stops whose names are
"Rovnice časové osy: …" (`:384`) interleaved in an otherwise non-interactive
list, and up to 16 landmarks named that way in SR landmark navigation.
The inline path is correctly `role="img"` (`MathFormula.tsx:33`); only the
display path over-promotes. This is a primitive-level fix (no opt-out prop
exists for Learn to use) → ownership Q-N19-02 (F11/F12 MathFormula territory,
AX41). Sketch options in §6.

### MED-4 — Reset confirm: no disclosure semantics, no focus move/return

The trigger (`:215-217`) has no `aria-expanded`/`aria-controls`; the confirm
pair (`:210-213`) swaps in without focus moving to it and without return focus
on cancel/success (focus mechanics = HIGH-2). Inline (non-modal) confirm is a
legitimate pattern per design-system :104-107 spirit (no dialog required if
nothing is trapped), but the swap must be announced/focusable and the pressed
state of the disclosure must be exposed while open. `resetFailed` text
(`:149`) announces failure politely but focus is on body.

### MED-5 — Error status regions mount with their text (unreliable announcement)

`saveFailed`/`resetFailed` paragraphs (`:148-149`) exist in the DOM only when
true. A live region inserted already-full is announced by most SRs but is the
unreliable pattern; the same file already uses the correct persistent pattern
for the sr-only spans (`:169-170` always rendered, text changes). Both error
flags can also be true simultaneously (reset-fail path `:121-124` doesn't clear
`saveFailed`), queueing two polite announcements. Fix: always-rendered status
region(s) whose text is set/cleared (behavior; existing Czech strings reused
verbatim, no new copy).

### MED-6 — Grade announcement omits the next question and remaining count

The persistent live span (`:170`) speaks only
`Hodnocení {label}. {reviewCount} ohodnocení, série {streakDays}.`
(`:96` template). After grading, an SR user hears tallies, then must hunt
(back-to-top scans included, focus on body per HIGH-2) for the new h3 question
(`:168`); "zbývá N" (`:166`) is visible text only, never announced. The
reveal-side span (`:169`) does announce the answer — the asymmetry is
grade-side. Fix interplay: if HIGH-2 lands focus on the new question heading,
MED-6 largely dissolves; if not, the announcement must carry front + remaining
(wording = Q-COPY §6 C3). Companions, decided together under Q-N19-01.

### LOW-1 — 1–4 grader: no modifier guard, digits invisible

The keydown handler (`:107-117`) guards input/textarea/contentEditable but not
`ctrlKey`/`metaKey`/`altKey`: Ctrl/Cmd+1 (browser tab switch) is
`preventDefault`ed into a grade. Also, grade hints (`:192`, "Nevěděl jsem"…)
never show which digit applies, though buttons are Tab-reachable so the
accelerator is discoverable only by guessing the GRADES order (`:35-40`).
Modifier guard = behavior fix; visible digits = Q-COPY (§6 C4).

### LOW-2 — Toggle groups cost 22 + 9 Tab stops per visit

Quiz topics render "Vše" + 21 topics (19 formula groups §1 + Glosář +
Koncepty; `quizbank.ts:19-20` topic constants, `buildDeck` `:147,160`) as
individual buttons (`:152-159`); timeline renders 9 (`:363-368`, 8 tracks
`timeline.ts:16-25`). All are stops because `role="group"` toggling has no
roving tabindex. Not incorrect — but 22 stops before the first card is a real
keyboard-path cost on the page's main loop. Radiogroup-with-roving or toolbar
patterns would cut this to one stop per group → pattern choice Q-N19-03
(also resolves the pressed-vs-checked semantics question).

### LOW-3 — Glossary search: no visible label, name/placeholder mismatch, type=text

`NeuInput` renders a `<label>` only when `label` prop is passed
(`NeuInput.tsx:39-43`); GlossaryTab passes only `ariaLabel="Hledat v glosáři"`
(`:241`) → accessible name exists (`NeuInput.tsx:56`) but no visible label,
and the name does not contain the visible placeholder text "Hledat pojem…"
(WCAG 2.5.3 Label-in-Name friction for voice control). Input is `type="text"`
(default `NeuInput.tsx:27`) — no searchbox semantics, no native clear affordance,
though `type` prop exists (`NeuInput.tsx:13`). Visible-label wording and
name alignment are Q-COPY (§6 C5); `type="search"` is behavior.

### LOW-4 — Reveal button has no controls linkage to the answer region

Reveal button (`:174`) exposes no `aria-controls`; the answer `<p>` (`:180`)
has no `id`. Post-reveal the button unmounts so `aria-expanded` has nothing to
attach to — with the current live-span announcement (`:169`) this is
tolerable, but if Q-N19-01 keeps a toggle-style reveal, the linkage should be
added then. LOW, tied to HIGH-2 resolution.

### LOW-5 — Dual status regions double-read the answer

Two persistent `role="status"` spans (`:169-170`) both `aria-atomic`: on
reveal `:169` fills with the full back text while the same answer appears
visibly at `:180-182` (SR browse-mode reads it twice; N07 §2 noted the
double-read), and on grade both regions change in the same commit (`:169`
empties as `:170` fills). Minor churn; fold into the Q-N19-01 announcement
redesign rather than patching separately.

## 4. Quiz answer-publishing tabs (inherited, not re-decided)

`GlossaryTab` renders all `def.*` definitions unconditionally (`:251-255`) and
`ConceptsTab` all `kb.*` backs/equations (`:406-414`) — the same answers the
quiz gates behind reveal. Statically confirmed still true at HEAD. Whether
reference-browsing overrides reveal-gating is product choice **Q-N07-8**
(N07 §8), inherited here as Q-N19-04 with N19 concurrence flag. No a11y
defect beyond that policy question: both surfaces have correct heading
levels (§2), and ConceptsTab links are correct links (§2).

Cross-ref (not re-litigated): "zbývá {total}" (`:166`, queue length incl.
current card) vs KPI due (`:137`) disagreement mid-session is LN8, owned by
F13; both numbers are rendered by this page, so any announcement added under
MED-2/MED-6 must use the F13-corrected semantics.

## 5. Dead `link` field — still dead at HEAD (N06 D3 re-verified)

`TimelineEntry.link?: string | null` (`timeline.ts:12`) carries 41 string
values over 11 distinct keys (§1). `TimelineTab` renders year/track/title/
text/equation only (`LearnPage.tsx:376-386`); grep `\.link` over
`LearnPage.tsx`, `lib/learn/`, `components/ui/` returns zero consumers.
Route check at HEAD: only `gw` matches a route (`App.tsx:51`); `bh, constants,
exoplanets, galaxies, holography, ns, st-formulas, st-hyperdrive, tt, vacuum`
match no route (routes `App.tsx:50-65`) — identical to N06's `fe554ab`
measurement, including `bh` now at 12 uses. Glossary has no link/related field
at all (interface `glossary.ts:3-9`) — nothing dead to render there; the
design-system :122 "related links" phrase is an absent feature (N05 scope),
not a rendering bug.

Rendering it needs the value→target mapping decision **Q-N06-02b**, inherited
as Q-N19-05 (render-as-mapped-link vs retarget values vs delete field).
Sketch (only valid under the render option): map explicitly, render `<Link
className="obs-link">` (44 px, `:65` observatory) solely for mapped values,
render nothing for unmapped — never a placeholder/dead href. No copy proposed
here beyond §6 C6 placeholder.

## 6. Patch sketches (PROPOSED ONLY — nothing applied; Q-* un-decided)

### 6a. Component-behavior fixes (no copy changes)

```diff
# HIGH-1 — whitelist ?tab= (LearnPage.tsx:428,430-436)
-  const tab = params.get("tab") || "quiz";
+  const TAB_IDS = ["quiz", "glossary", "zoo", "timeline", "concepts"] as const;
+  const rawTab = params.get("tab");
+  const tab = TAB_IDS.includes(rawTab as never) ? rawTab! : "quiz";   // Q-N19-06 fallback target

# HIGH-2 + MED-4 + MED-6 — focus management (landing = Q-N19-01;
# options: (a) new question h3 tabIndex=-1, (b) first grade button on reveal /
# next reveal button on grade, (c) heading on grade + first grade btn on reveal)
+  const questionRef = useRef<HTMLHeadingElement>(null);
+  const revealRef = useRef<HTMLButtonElement>(null); // via NeuButton ref forwarder — check primitive
+  useEffect(() => { if (revealed) { /* Q-N19-01: focus grade region / heading */ } }, [revealed]);
+  useEffect(() => { if (!revealed && current) { /* Q-N19-01: focus next question */ } }, [current?.id]);
+# reset: on confirm open focus first confirm button; on cancel/success return
+# focus to the (remounted) Reset button. Add ref forwarding to NeuButton if absent.

# MED-1/MED-2 — persistent status regions (mechanism only; texts §6b C1/C2)
# glossary: <p role="status" aria-atomic="true">{countText}</p>  (replace :248 plain p)
# timeline: add sr-only status with filtered count near :362 group
# quiz: extend gradeAnnounce/topic-change announcement (wording §6b C2/C3)

# MED-3 — MathFormula display (primitive; owner Q-N19-02)
# option (a): tabIndex only when scrollWidth>clientWidth (measure on mount/resize),
#   role region only in that state, else role="img" like inline path (:33)
# option (b): always role="img" (loses keyboard scroll → iPad narrow overflow risk)
# LearnPage call sites :184,:384,:411 unchanged under (a)/(b)

# MED-5 — always-rendered error status (LearnPage.tsx:148-149)
-      {saveFailed && <p role="status" …>Pokrok se neukládá…</p>}
-      {resetFailed && <p role="status" …>Reset se nezdařil…</p>}
+      <p role="status" className="…">{saveFailed ? "Pokrok se neukládá, ukládání do prohlížeče selhalo." : resetFailed ? "Reset se nezdařil, pokrok zůstal uložený. Zkus to znovu." : ""}</p>
# (strings verbatim from current code; single region also kills the double-announce case)

# LOW-1 — grader modifier guard (LearnPage.tsx:111)
+      if (e.ctrlKey || e.metaKey || e.altKey) return;

# LOW-2 — roving tabindex for topic/track groups (pattern = Q-N19-03;
# either radiogroup+aria-checked or toolbar-style roving over toggle buttons)

# LOW-3 — type only (label text is §6b C5)
-  <NeuInput … ariaLabel="Hledat v glosáři" />
+  <NeuInput … type="search" ariaLabel="…" />   // NeuInput type prop exists (:13,51)
```

### 6b. Copy fixes — Q-COPY-GATED sketches only (design-system.tex:134)

None of these strings may land without the Q-COPY decision; shapes shown so
the coordinator sees the cost.

```text
C1 (MED-1 glossary empty + announcement):
  status: "{n} z {total} pojmů"            (reuse visible :248 wording)
  empty:  "Nenalezeno. Zkus jiný dotaz." + clear-search action "Vymazat hledání"  → Q-COPY
C2 (MED-2 announcements):
  timeline: "{n} událostí" / topic quiz: "Téma {topic}: {n} karet ke zopakování"  → Q-COPY
C3 (MED-6 grade announcement extension):
  "Hodnocení {label}. Další karta: {front} Zbývá {n}."  (front may be long/MathText —
  truncation policy needed)  → Q-COPY
C4 (LOW-1 digit hints):
  hint divs (:192) from "Nevěděl jsem" to "1 · Nevěděl jsem" (×4, GRADES :35-40)  → Q-COPY
C5 (LOW-3 visible label):
  label "Hledat pojem" (visible <label> via NeuInput label prop) and/or align
  ariaLabel to contain it  → Q-COPY
C6 (Q-N19-05 only, if link rendering chosen):
  anchor text per mapped destination — NOT sketched concretely here because
  destinations themselves are undecided (Q-N06-02b)  → Q-COPY after mapping
```

## 7. Open questions (flagged, never decided)

- **Q-N19-01 (HIGH-2/MED-4/MED-6, LOW-4/LOW-5):** focus landing after reveal
  and after grade — (a) question heading `tabIndex={-1}`, (b) first
  interactive control of the new state, (c) hybrid — and does the live
  announcement then still need the full back (`:169`) or just front+remaining?
- **Q-N19-02 (MED-3):** MathFormula display-region fix ownership and option:
  Learn-local workaround impossible (no prop); primitive change (conditional
  tabIndex/role vs always-`img`) belongs to the F11/F12 MathFormula owner.
- **Q-N19-03 (LOW-2):** single-select filter pattern for quiz topics,
  timeline tracks, glossary EN/CS — keep `aria-pressed` toggle group (state
  correct today), move to radiogroup (roving, `aria-checked`), or toolbar
  roving over toggles? Decides Tab-stop count 22/9 → 1.
- **Q-N19-04:** inherits **Q-N07-8** — may Glosář/Koncepty keep publishing
  quiz answers unconditionally, or is reveal meant as a real gate?
- **Q-N19-05:** inherits **Q-N06-02b** — timeline `link`: render via explicit
  value→route/preset map, retarget the 10 dangling values, or delete field?
- **Q-N19-06 (HIGH-1):** invalid `?tab=` fallback target — existing empty-param
  default `quiz` assumed in sketch; confirm no deep-link semantics wanted.
- **Q-N19-07 (MED-1/MED-2/MED-6, LOW-1/LOW-3 copy parts):** Q-COPY umbrella
  for §6b C1–C5 (+C6 after Q-N19-05). Registration under Q-COPY1–6 numbering
  (unmapped in sources read, cf. N10) is coordinator's.
- Reserved untouched: Q-DEL, Q-VERCEL, Q-PUSH, Q-PENTAD. LN8 progress
  semantics stay F13-owned (§4).

## 8. Verification performed / not performed

Performed (static, `nice -n19`): full read of `LearnPage.tsx` (469 lines),
`NeuTabs/NeuButton/NeuInput/NeuCard/MathFormula/MathText/SectionHeader.tsx`,
`main.tsx:25-37`, relevant CSS blocks (`index.css:45-60,110-209`,
`neumorphism.css` focus/reduced blocks, `observatory.css:65,91-92`),
roadmap N19 + design-system contract sections, N06/N07/N10 reports in full;
script counts (§1, one faulty regex discarded and re-measured); greps for
`.link` consumers (zero), `.focus(`/autoFocus in LearnPage (zero),
aria-pressed/expanded/controls/status inventory; route list vs link values;
e2e 12-learn spec read for coverage gaps. HEAD drift `76668ec→cd4e945`
re-anchored by grep before writing.

Not performed (forbidden by node/stop rules): browser/rendered checks
(focus order in a real browser, SR announcement behavior, reduced-motion
rendering, contrast), Vitest/e2e execution, build/lint. Every "announces /
focuses / scrolls" statement above is code-path reasoning from the cited
lines, **not** a rendered measurement — coordinator verification should run
`webapp/e2e/12-learn.spec.ts` plus new cases for HIGH-1/HIGH-2/MED-1 after
any fix (vitest runner absent per project memory; e2e per-file single-process
per GRAPH-W7 invariants).

Out-of-scope incidental (not audited): `ZooTab` particle buttons/modal
(`LearnPage.tsx:263-352`) — one-line note only: cells are native `<button>`
with `aria-label` (`:265-268`), modal delegated to `NeuModal`; full audit
belongs to a Zoo-scoped node. N10 wormhole wording rows W1–W19/A1–A8 remain
Q-COPY in N10; no additional Learn-UI rendering defect was found statically
for those entries beyond §3/§5.

## 9. Verdict

Learn's static skeleton is in better shape than W4 found it: heading order,
tablist pattern, aria-pressed states, reveal gating, landmarks, focus-visible
and reduced-motion inheritance all verify at HEAD (§2). The remaining
defects concentrate on **focus and announcement mechanics around state
change**: invalid-tab bricking (HIGH-1), focus-to-body on every reveal/grade/
reset swap (HIGH-2), silent filter/topic changes with no empty state (MED-1/2),
equation-region Tab-stop/landmark inflation (MED-3), mount-with-text error
regions (MED-5), and a grade announcement that never names the next card
(MED-6). The timeline `link` field is still dead exactly as N06 left it (§5).
All copy-level remedies are sketched separately under Q-COPY (§6b); behavior
remedies (§6a) are blocked only on Q-N19-01…06 choices, none decided here.
