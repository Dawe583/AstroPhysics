# N35 — PWA update/install UX (static audit)

- Node: N35 per `papers/astrophysics-roadmap.tex:175-176` (PWA child; deps N34; acceptance: no false installed state, no forced reload losing work, safe-area, keyboard, persistence preserved; verifier: Vitest, e2e, manual checklist if device unavailable, state checks; stop if Q-PUSH or production Q-VERCEL required).
- Worktree: `.worktrees/pwa-ipad`, HEAD `64bb24543698eeaba487074348072277e3bab73f` (measured `git rev-parse HEAD`), clean (`git status --short` empty) before this node dir was written.
- Method: read-only static audit (`nice -n19`), no browser, no server, no build, no gates run, per tasking. Files read in full: `webapp/src/pages/InstallPage.tsx` (214), `webapp/src/lib/pwaUpdate.ts` (70), `webapp/src/lib/installPrompt.tsx` (86), `webapp/src/lib/install.ts` (33), `webapp/src/main.tsx` (37), `webapp/src/App.tsx` (80), `webapp/src/lib/__tests__/pwaUpdate.test.ts` (130), `webapp/public/sw.js` (123), `webapp/public/manifest.webmanifest` (43), `webapp/index.html` (37), `e2e/06-math-layout-install.spec.ts` install block + layout matrix refs, `e2e/07-final-integration.spec.ts:49-77`, `e2e/09-offline-pwa.spec.ts` (34), `FocusTimer.tsx` (111), store persistence block `useDashboard.ts:1004-1121`. Greps run for persistence writers, toast/e2e coverage, safe-area usage.
- Optional patch: `patch.diff` in this dir, hand-written against HEAD above, validated read-only with `git apply --check` (see Patch section). Not applied.
- Terminal state: **static audit complete; runtime/device acceptance BLOCKED** (no browser/device permitted in this node). No claim of runtime proof.

## Verdict summary

The consent core is sound: no auto-`skipWaiting`, no forced reload, one-shot `beforeinstallprompt` consumption, and honest prompt-readiness reporting. Three material UX defects remain: (1) the iOS/iPad guide never warns that a Home-Screen PWA starts with separate local storage, so local data appears lost after installing; (2) the update reload relies on an incidental `pagehide` flush instead of an explicit pre-reload flush, and the toast never discloses that a reload follows; (3) `appinstalled` in a normal browser tab flips the page into a false "running as installed app" state. Dismissal of both install outcome and update toast has no persistence beyond the session.

## Verified (static evidence)

### V1 — `beforeinstallprompt` capture and deferred-prompt lifecycle

- Module-level capture runs at import time, before React renders: `installPrompt.tsx:16-25` (`preventDefault()` at `:18`, stores `capturedPrompt`, `appinstalled` clears prompt and sets `capturedInstalled`). The module is imported statically via `App.tsx:7`, provider mounted at app root `App.tsx:44`, so the captured event survives SPA route changes (covered by `07-final-integration.spec.ts:49-56`).
- Provider mirrors capture into state with a second listener (`installPrompt.tsx:34-55`); initial state is seeded from the module capture (`:28-30`), ref keeps the live event (`:37`).
- `runPrompt` consumes the event **before** awaiting it (`:62-65`, comment at `:62`), so rapid double activation cannot reuse a spent event (covered: `07-final-integration.spec.ts:65-72` asserts exactly one `prompt()` call). Outcome text is set from `userChoice` (`:68-69`) and rendered in a live region (`InstallPage.tsx:153-157`, `role="status"`), including after the button/panel clears (covered: `06-math-layout-install.spec.ts:192-216`).
- Clearing happens synchronously, so the InstallPage panel switches from the Chromium install panel (`:119-127`) to the generic fallback (`:145-151`) while the native dialog is still open; the fallback copy is hedged ("Pokud prohlížeč nabídne instalaci…").
- No install banner exists outside `/install` (grep: `useInstallPrompt` consumed only by `InstallPage.tsx:14,71`), so there is no nagging affordance elsewhere in the app.

### V2 — Update consent gate and discovery

- No auto-activation: the SW only skips waiting on a window-sourced message (`sw.js:35-37`). The page sets consent only from the toast action click (`pwaUpdate.ts:12-15`), then `controllerchange` reloads at most once (`:50-53`, closure `reloaded` guard), and never on the first-ever claim (`:48-50`, `hadController`).
- Discovery paths: already-waiting worker on load (`:59`), installing worker (`:60`), `updatefound` (`:61-63`), and `registration.update()` when the tab becomes visible again (`:64-66`) — the iPad background-tab case is covered.
- A worker going `redundant` clears consent and dismisses the toast (`:36-39`).
- Toast identity/dedupe: fixed id `pwa-update` (`:3`), `duration: Infinity` (`:9`), `WeakSet` watch-once per worker (`:24-28`). Toaster is mounted app-wide with close button (`App.tsx:71-77`).

### V3 — Persistence around reload (partial safety net, not an explicit flush)

- Dashboard state persists debounced at 150 ms (`useDashboard.ts:1033-1060`, `pendingState` in memory), but a `pagehide` listener and a `visibilitychange→hidden` listener flush synchronously via `persistNow` (`:1079-1089`). `window.location.reload()` normally fires `pagehide`, so dashboard data written within the debounce window is usually saved.
- Other stores write synchronously on change and therefore survive reload without any flush: SRS `saveSrsStore` (`srs.ts:97-104`), planner activity/FocusTimer/DockBar/i18n/theme (grep: immediate `localStorage.setItem` at `FocusTimer.tsx:46-51`, `activity.ts:26`, `DockBar.tsx:99,109`, `i18n/store.ts:26`, `Shell.tsx:105`).
- FocusTimer additionally survives reload by design: it persists `savedAt`+`running` on every tick (`FocusTimer.tsx:48-51`) and recomputes elapsed time on load (`:36-42`).

### V4 — Standalone / installed detection

- `getInstallEnvironment` (`install.ts:18-33`): standalone = iOS `navigator.standalone` OR `(display-mode: standalone)` media (`:19,24`); iOS = `iPad|iPhone|iPod` platform or Macintosh UA + touch (`:22`); macOS excludes iOS (`:23`); Safari UA regex excludes Chrome/CriOS/FxiOS/Edge/OPR/DuckDuckGo (`:25`).
- InstallPage refreshes environment on mount, on `focus`, and on display-mode change (`InstallPage.tsx:20-36`).
- Platform prerequisites are present and consistent: manifest `display: standalone`, `start_url/scope/id: "/"` (`manifest.webmanifest:5-8,35`); `index.html:24-29` links the manifest, `apple-touch-icon`, `mobile-web-app-capable`, `apple-mobile-web-app-capable`, status-bar style, and `apple-mobile-web-app-title: AstroLab` — matching the guide step "potvrď název AstroLab" (`InstallPage.tsx:133`); page `<title>` is `AstroLab — astronomická observatoř` (`index.html:30`).

### V5 — iOS / macOS guide accuracy (core steps correct)

- iOS steps (`InstallPage.tsx:131-134`): open in Safari → Share (iPhone bottom, iPad top of address bar) → Přidat na plochu → launch becomes standalone PWA. Correct for default Safari toolbar placements.
- macOS Safari steps (`:140-142`): Soubor → Přidat do Docku → confirm name. Correct for macOS Safari Add-to-Dock flow.
- Branch order (`:113-151`): installed → Chromium deferred prompt → iOS → macOS+Safari → generic fallback. The Chromium branch winning over platform branches is correct where a real deferred prompt exists.
- Honesty: the platform table reports only a real captured prompt (`Prompt připraven = Boolean(deferredPrompt)`, `:200`), not the `onbeforeinstallprompt` property (e2e guard `06-math-layout-install.spec.ts:156-165`).

### V6 — Registration wiring

- `main.tsx:29` registers only in production, called before `createRoot` (`:31`); registration itself waits for `window load` (`pwaUpdate.ts:55-57`), path `/sw.js` with default scope `/`, matching manifest scope.
- Guard for missing SW support exists (`pwaUpdate.ts:44`, silent return).

## Hazards ranked

### H1 — HIGH: iOS/iPad guide omits the separate-storage consequence (perceived data loss)

All local stores are per-origin `localStorage` partitions written by the Safari tab (`useDashboard.ts:1021`, `srs.ts:99`, `FocusTimer.tsx:49`, `activity.ts:26`). An iOS Home-Screen web app runs in a separate storage partition from the Safari tab, so after following the guide (`InstallPage.tsx:128-136`) the installed app starts with empty dashboard/SRS/planner state while the data still exists in Safari. The guide has no step to export (`exportState`, `useDashboard.ts:1125`) or sync first (server snapshot push exists at `webapp/src/lib/sync/syncStore.ts:83` `pushSnapshot`, but the install flow never directs the user to it), and the installed panel compounds it: "Data zůstávají lokálně v prohlížeči" (`:116`) reads as continuity. For the primary iPad audience this presents as data loss. Patch sketch (copy = **Q-COPY**, wording not decided here): add a pre-install step in the iOS panel — export a backup in Nastavení (and/or sign in + sync) before Přidat na plochu, and state the installed app starts empty until restored/synced. Coordinator must confirm partition behavior on the target iPadOS version (Blockers).

### H2 — MEDIUM: consented reload has no explicit flush and no disclosure

Clicking "Aktualizovat" posts `SKIP_WAITING` immediately (`pwaUpdate.ts:12-15`); nothing flushes persistence first (grep: no exported flush; the only `pagehide` flush is the store-internal one at `useDashboard.ts:1086`). Safety currently depends on that incidental `pagehide` handler firing during `location.reload()` (`pwaUpdate.ts:53`). Failure modes: (a) `persistNow` failure shows `toast.error` (`useDashboard.ts:1025-1028`) during unload, where it is almost certainly never seen, and abandons the retry ladder (`:1048-1051`) — data loss with no chance to export; (b) unsaved local UI state is lost regardless — e.g. the research note form is plain `useState` (`ResearchPage.tsx:89-90`, saved only via `handleSave` `:132,231`), plus scroll/filters/calculator inputs. The toast (`pwaUpdate.ts:7-21`) has no description disclosing the coming reload. This satisfies "no **forced** reload" (consent exists) but not "consent is informed / persistence preserved by construction". Patch (`patch.diff`): export `flushPendingPersist()` from the store (same logic as the pagehide flush, `:1079-1085`), call it in the action handler and again before `reload()`; abort both if it returns false (the existing `persistNow` error toast then displays while the page is alive). Disclosure copy remains **Q-COPY**.

### H3 — MEDIUM: false installed state after `appinstalled` in a browser tab

`isInstalled = environment.standalone || installed` (`InstallPage.tsx:72`), where `installed` is set by the `appinstalled` event (`installPrompt.tsx:21-24,42-49`). In an ordinary browser tab after accepting the browser install dialog, `installed=true` while standalone=false, yet the page renders "AstroLab je nainstalovaný … Běžíš v režimu samostatné aplikace" (`:113-118`) and the green pill (`:80-82`) — while the platform table simultaneously shows `Standalone: ne` (`:199`). Contradictory UI and a direct hit against N35 acceptance "no false installed state". Patch sketch: split the states — `standalone` → "running as installed app" panel; `installed && !standalone` → distinct panel (installed, launch from home screen/app list — copy **Q-COPY**); keep the pill tied to standalone only.

### H4 — MEDIUM-LOW: update-toast lifecycle gaps

- **Stale toast for superseded worker:** `watchWorker` early-returns when the worker is already `installed` (`pwaUpdate.ts:29-32`) without attaching the `statechange` listener, so if that worker later goes `redundant`, the dismiss path (`:36-39`) never runs; the Infinity toast stays and its action posts `SKIP_WAITING` to a dead worker. Mitigated only if a newer worker replaces the same-id toast. Patch (`patch.diff`): drop the early return so the redundant listener always attaches.
- **Dismissal is not persisted:** cancel is an empty handler (`:17-20`); neither cancel nor the Toaster close button (`App.tsx:74`) writes any snooze marker. Within a session the `WeakSet` (`:24-28`) prevents re-offer, but the next page load re-offers immediately via `registration.waiting` (`:59`). "Později" therefore means "until reload", undisclosed. Any snooze duration is a UX-policy decision — flagged, not decided here.
- **Stale consent:** `reloadConsented` (`:4`) is set on click (`:13`) and cleared only on `redundant` (`:37`); a delayed/ignored activation leaves consent armed for any later `controllerchange` in that tab. Per-tab consent also means other open tabs do not reload and silently run mixed versions (cross-ref N34 H4: old SW navigate branch stores fresh HTML into the old cache, `sw.js:59-60`).

### H5 — MEDIUM-LOW: silent SW failure, no SW status in the install UI

Registration failure is swallowed (`pwaUpdate.ts:68` `.catch(() => {})`), no-SW environments return silently (`:44`), and dev builds never register (`main.tsx:29`). The InstallPage platform panel (`:193-208`) reports iOS/macOS/Safari/Standalone/Prompt but no service-worker/offline capability row. On an insecure origin, old iOS, or an in-app webview the guide can present a PWA that can never register the SW — the offline promise in the installed panel (`:116`) then never becomes true, with no error state anywhere (N35 inputs include "error"). Patch sketch: surface registration outcome (registered/waiting/failed/unsupported) into the platform panel; exact presentation is coordinator's call.

### H6 — LOW-MEDIUM: iOS/iPad guide accuracy nits

- The iOS branch ignores the computed `safari` flag (`install.ts:25`): iOS Chrome/Firefox/Edge users (CriOS/FxiOS) get the Safari Share-sheet steps. Step 1 ("Otevři tuto stránku v Safari", `:131`) partially mitigates, but nothing tells them to switch browsers first.
- Share-button location (`:132`) assumes default toolbar placement (iPhone bottom tab bar, iPad top). Users who moved the Safari tab bar to top on iPhone, or iPadOS compact/tab layouts, get a wrong location with no fallback hint.
- No iOS version caveat; the iPadOS detection heuristic is Macintosh UA + `ontouchend` (`install.ts:22`), standard for iPadOS desktop UA but untested for an actual iPad UA in e2e (only iPhone UA is mocked, `06-math-layout-install.spec.ts:114-129`).
- The macOS Safari branch (`InstallPage.tsx:137-144`) has no e2e coverage at all.

### H7 — LOW: `beforeinstallprompt` edges

- **Capture race (missed event):** the module listener exists only after the JS bundle executes (`installPrompt.tsx:16` via `App.tsx:7` import). An event fired before bundle load is lost; browsers do not re-fire it. Residual risk is small (Chrome usually fires after engagement checks) but real on slow iPad networks.
- **Render→effect gap:** provider state is seeded once from `capturedPrompt` (`:28-30`) and updated by its effect listener (`:50`); an event captured module-side between render and effect attach updates the module variable but not state, and nothing re-reads it during that provider's lifetime.
- **`prompt()` outcome ignored:** `runPrompt` discards the resolved value of `prompt.prompt()` (`:67`) and trusts `userChoice?.` (`:68`); a browser resolving `prompt()` accepted without `userChoice` would show "Instalace zůstala na později." (`:69`).
- **Failure copy oversells reload:** "Zkus načíst stránku znovu." (`:71`) — after a consumed/failed prompt the browser may not re-fire (engagement cooldown). A recovery path does exist (deferred cleared → generic panel `:145-151`), but the copy promises the wrong remedy.
- **Stale outcome text:** `promptResult` is cleared only by a new prompt (`:40`) or `appinstalled` (`:48`), so returning to `/install` later in the session re-displays the old result.

### H8 — LOW: `load`-event race in registration

`registerServiceWorker` only registers inside a `window load` listener (`pwaUpdate.ts:55`). Called from `main.tsx:29` this normally beats `load` (module scripts are deferred), but if `load` already fired (async chunk/deferred execution paths), registration silently never happens for that session. The unit tests dispatch `load` manually after registering (`pwaUpdate.test.ts:40-43,70,118`) and therefore mask the race. Patch (`patch.diff`): register immediately when `document.readyState === "complete"`, else on `load`.

### H9 — LOW (a11y / safe-area): update toast placement unverified under notch/status bar

Toaster is `top-center` with no project safe-area offset (`App.tsx:71-77`; grep of `index.css` shows no Sonner override, while `--sat/--sab` tokens exist and are used by Topbar/DockBar, `tokens.css:156-159`). With `apple-mobile-web-app-status-bar-style: black-translucent` (`index.html:28`) and `viewport-fit=cover` (`:6`), a top-center toast on a notched iPad (landscape) or iPhone standalone may sit under the status bar/notch; whether Sonner's defaults compensate is unverified statically. Positives: Infinity duration (no time pressure), real buttons for action/cancel/close (keyboard reachable in Sonner), `richColors`; the `/install` route is inside the 44px-target layout matrix (`06-math-layout-install.spec.ts:246-363`). No test drives keyboard focus to the update-toast actions, and the toast has no description (see H2).

### H10 — LOW/INFO: DMG availability is a hard-coded assertion

`ASTROLAB_DMG_PUBLISHED = true` and the `releases/latest/download` URL are constants (`install.ts:1-3`); the UI then claims "PWA + macOS DMG" (`InstallPage.tsx:81`) and renders the download anchor (`:169-176`). This audit made no network check, so asset existence is unverified here (e2e asserts only the anchor's presence, `06-math-layout-install.spec.ts:218-232`). Version string `0.2.0-beta.1` (`install.ts:3`) is the sole version source (`package.json:4` is `0.0.0`) — drift risk only. Coordinator: HEAD-request the URL before accepting.

## Test coverage inventory

### Unit — `webapp/src/lib/__tests__/pwaUpdate.test.ts` (130 lines, 3 tests, Sonner mocked `:4-6`)

| Test | Lines | Covers |
|---|---|---|
| SW5 first-claim + consented update | `:60-92` | uncontrolled→controlled: no reload, no offer; later installed worker offered; action posts `{type:"SKIP_WAITING"}` exactly once; consented `controllerchange` reloads exactly once |
| SW4 no consent, no reload | `:94-107` | waiting worker at load → toast offered (via `flushLoad` assertion `:42`); bare `controllerchange` does not reload |
| SW8 redundant dismisses | `:109-130` | installing→installed transition offers; →redundant dismisses toast id `pwa-update` |

Not covered: cancel/"Později" click (no assertion on SKIP_WAITING/reload after cancel), close-button dismissal, `reloadConsented` reset on redundant (dismiss asserted, consent-reset sequence not), second `controllerchange` reload guard, `visibilitychange`→`update()` (visible and hidden), `updatefound` with no installing worker, `register()` rejection, missing `navigator.serviceWorker`, already-fired `load`, double-watch dedupe, already-installed-at-watch redundant path (H4), any flush-before-reload behavior (no such hook exists yet — H2), toast copy/labels/`duration` (only dismiss id asserted, `:128`).

### E2E — install (no unit tests exist for `installPrompt.tsx`, `install.ts`, or InstallPage; `src/lib/__tests__/` contains only `pwaUpdate.test.ts` and `utils.test.ts`)

| Test | Location | Covers |
|---|---|---|
| iPhone Safari guide | `06:114-129` | iPhone UA/platform mock → guide text, Sdílet/Přidat na plochu visible, no native/automatic claims |
| Standalone display-mode | `06:131-154` | mocked `(display-mode: standalone)` → installed panel, no install button |
| No capacity overclaim | `06:156-165` | `onbeforeinstallprompt=null` → Prompt připraven=ne |
| Firefox-like / Safari rows | `06:167-190` | Safari row ne/ano by UA |
| BIP accepted/dismissed | `06:192-216` | dispatched BIP (helper `:17-30`) → button, click, prompt consumed, `role=status` outcome text |
| DMG anchor + headings | `06:218-242` | anchor present, legacy page sanity, single-h1 order |
| Late/eventually retained prompt | `07:49-56` | BIP before route, SPA leave/return retains prompt+button |
| Rejected prompt | `07:57-64` | `prompt()` throws → controls clear, error text, zero pageerrors |
| Rapid activation + appinstalled | `07:65-72` | double-click → one `prompt()` call; `appinstalled` → installed heading (note: in a browser tab this asserts the H3 behavior) |
| Release version text | `07:73-77` | `AstroLab 0.2.0-beta.1` shown |
| Layout matrix incl. `/install` | `06:246-363` | no overflow, ≥44px targets at 7 widths |

Gaps: **zero e2e for the update toast** (grep of `e2e/` for `Nová verze|Aktualizovat|pwa-update|SKIP_WAITING|controllerchange` → 0 hits; `09-offline-pwa.spec.ts:12-34` covers only cold-start offline shell and is gated on `PWA_PREVIEW_URL` `:5-10`); no iPad UA, no CriOS/FxiOS, no `navigator.standalone` branch, no macOS Add-to-Dock branch, no `appinstalled`-without-standalone case (H3 regression), no storage-partition/export step (H1), no cancel/snooze persistence check (H4), no SW-failure state (H5), no keyboard traversal of toast/install actions beyond the generic layout audit.

## Q flags (flagged, never decided)

- **Q-PUSH** (`papers/astrophysics-roadmap.tex:47`; N35 stop rule `:176`): this node audited only install/update UX surface adjacent to the existing SW push receiver (audited in N34). No push endpoint, permission-prompt, or subscription UX decision is made or implied.
- **Q-VERCEL** (`:47`): production host/root config determines `/sw.js` cache headers (N34 H3) and therefore update-discovery latency for this toast; also where the DMG `releases/latest` URL resolves from. Not decided here.
- **Q-COPY** (`:47`): exact Czech wording for the H1 storage warning, H2 reload disclosure, and H3 installed-in-browser panel is a copy decision. This report sketches placement only; `patch.diff` deliberately introduces no new user-visible strings.

## Patch sketch summary (`patch.diff`, not applied; `git apply --check` exit 0)

By severity: H2 (flush plumbing, no new copy), H4a (redundant listener on already-installed workers), H8 (`readyState` load race). Deliberately excluded, needing Q-COPY or coordinator policy: H1 warning step, H2 toast description, H3 panel split, H4 snooze persistence, H5 SW-status row, H6 guide nits, H7 failure-copy fix.

1. `webapp/src/store/useDashboard.ts`: export `flushPendingPersist()` — clears the debounce timer and synchronously persists `pendingState`, returns success (mirrors the existing pagehide flush at `:1079-1085`).
2. `webapp/src/lib/pwaUpdate.ts`: import it; action handler aborts before consent/`SKIP_WAITING` when flush fails (existing `persistNow` error toast at `useDashboard.ts:1025-1028` then actually displays); `controllerchange` re-flushes and aborts the reload if it fails; `watchWorker` no longer early-returns so redundant dismissal always attaches; registration runs immediately if `document.readyState === "complete"`.
3. Suggested accompanying tests for the coordinator (in `pwaUpdate.test.ts`, mocking `../store/useDashboard`): flush-false blocks `SKIP_WAITING` and reload; flush-true proceeds; already-installed worker going redundant dismisses; `readyState=complete` registers without a `load` event.

Coordinator must run Vitest + build + the install e2e files after applying, per-repo gates — this node ran none.

## Blockers / limits

1. **Runtime/device proof blocked by tasking** (no browser/server/installs): real-device checks still required — (a) iPad/iPhone: Add-to-Home-Screen storage partition behavior on the target iPadOS version (H1 premise), Share location wording vs. actual tab-bar settings (H6), `navigator.standalone`/display-mode inside the Dock/Home-Screen app, update toast under notch/status bar in landscape (H9); (b) Chrome desktop/Android: real `beforeinstallprompt` timing vs. bundle load (H7), `appinstalled` in tab vs. standalone (H3); (c) update flow end-to-end against a production preview (`09-offline-pwa.spec.ts:7-10` gating applies to any new update-toast e2e too).
2. **Q-PUSH / Q-VERCEL open** (above); **Q-COPY** gates the wording-dependent fixes (H1/H2/H3/H6/H7).
3. Dependencies: N34 patch (its `patch.diff` touches `sw.js` fetch branches and generator) is independent of this patch's files except both assume current `sw.js:35-37` message contract; if N41/N43 change store persistence (`useDashboard.ts:1033-1121`) or `client.ts` snapshot paths, re-verify the flush hook placement and H1 store list.
4. iOS storage-partition behavior is asserted from platform knowledge, not measured in this node (no device permitted) — coordinator device check (Blocker 1a) is the acceptance evidence for H1 severity.

No source files were modified by this node. Acceptance of N35 requires coordinator-applied patch (or explicit rejection per hunk), Q-COPY decisions for the excluded items, and the device/manual checklist in Blocker 1.
