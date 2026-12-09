# N35-FIX — standalone truth, update-toast lifecycle, SW registration status

- Worktree: `.worktrees/pwa-ipad`, HEAD `6b32c687a654e7cdcee59d850a6b23e229d0e2cb` (measured), clean before this node dir was written.
- Scope: `webapp/src/pages/InstallPage.tsx` + `webapp/src/lib/pwaUpdate.ts`; unit tests for `pwaUpdate` are included in `patch.diff` (`webapp/src/lib/__tests__/pwaUpdate.test.ts`) because this node may only write this directory.
- Method: read the audited files and tests, wrote the patch into a scratch copy outside the repo, ran the one permitted Vitest file and oxlint there, then `git apply --check` against the worktree. No commit, push, install, server, build or full gate.
- `patch.diff` is **not applied**. `git apply --check` exit 0 (see Verification).

## Changes

### 1. H3 — standalone is matchMedia-derived, `appinstalled` cannot promote it

Original defect: `InstallPage.tsx:72` `const isInstalled = environment.standalone || installed;` fed both the green pill (`:80-82`) and the "Běžíš v režimu samostatné aplikace" panel (`:113-118`), while the platform table printed `Standalone: ne` (`:199`). `installed` is set by `appinstalled` (`installPrompt.tsx:21-24,42-49`), which fires in a normal tab after the browser install dialog.

Patch (`InstallPage.tsx:73-74,82-84,115-127`):

- `const standalone = environment.standalone;` is the single source of truth for the pill and the standalone sentence. `environment.standalone` itself comes from `getInstallEnvironment` (`install.ts:24`: iOS `navigator.standalone` OR `(display-mode: standalone)`), refreshed on mount, `focus` and the display-mode `change` event (`InstallPage.tsx:20-36`).
- Pill: `ok={standalone}` and the "Spuštěno jako instalovaná aplikace" text are standalone-only (`:82-84`).
- Panel split: `standalone` keeps the full "Běžíš v režimu samostatné aplikace…" panel (`:115-119`); `installed && !standalone` gets the same true heading with only the existing non-standalone sentence "Data zůstávají lokálně v prohlížeči a offline režim se obnoví po první načtené návštěvě." (`:121-125`) — no new copy.
- Consequence: `appinstalled` in a tab still clears the deferred prompt (provider behavior), but it no longer produces a standalone claim or a green pill. The e2e at `e2e/07-final-integration.spec.ts:65-72` keeps passing because the heading remains; the contradictory text is gone.

Q-COPY sketch (not implemented): a distinct installed-in-tab panel, e.g. "AstroLab je nainstalovaný. Otevři ho z plochy nebo seznamu aplikací." Wording undecided; the current patch deliberately writes no new string.

### 2. H4a — a redundant worker no longer kills the wrong toast

Original: any watched worker going `redundant` ran `toast.dismiss(UPDATE_TOAST_ID)` and reset consent (`pwaUpdate.ts:36-39`), even when a newer worker had already replaced the same-id toast.

Patch (`pwaUpdate.ts:30-31,58-60,94-98`): `offeredWorker` records which worker owns the visible toast. On `redundant`, dismiss + consent reset happen only when `offeredWorker === worker`; the superseded worker's event now leaves the newer toast and its consent alone. `offerUpdate` sets `offeredWorker` for every offer (`:60`).

### 3. H4b — dismissal is persisted

Original: "Později" was `onClick: () => {}` (`pwaUpdate.ts:19-21`) and the Toaster close button wrote nothing, so the next page load re-offered via `registration.waiting`.

Patch (`pwaUpdate.ts:5-6,33-56,73-79`):

- `localStorage["astrophysics-pwa-update-snoozed"]` stores the dismissal timestamp; `UPDATE_SNOOZE_MS = 60 * 60 * 1000` (one hour) is the TTL. One hour is a policy constant, not copy: long enough to stop the immediate re-offer, short enough that a genuinely new release is not hidden for a day. Adjust the constant if the coordinator wants another duration.
- `Později` persists directly (`:75`); the Toaster close button and swipe go through Sonner's `onDismiss` (verified in `node_modules/sonner/dist/index.mjs:848` for the close button and `:772` for swipe), which persists only while the current offered worker is still the toast owner and is not redundant (`:77-79`).
- Confirming the update clears the marker (`:68`), so an update accepted now does not suppress the next one.
- A redundant worker never writes the marker (`:94-98`), so a dead worker cannot suppress a live update.

### 4. H5 — registration failure has a quiet state

Original: `.catch(() => {})` swallowed registration rejection (`pwaUpdate.ts:68`) and the no-SW path returned silently (`:44`); the install page had no SW row (`InstallPage.tsx:193-208`).

Patch:

- `pwaUpdate.ts:8-28` exposes `ServiceWorkerStatus = "pending" | "registered" | "failed" | "unsupported"` with `getServiceWorkerStatus()` + `subscribeServiceWorkerStatus()` (plain listener set, consumed by React via `useSyncExternalStore`).
- `registerServiceWorker` sets `unsupported` when `navigator.serviceWorker` is absent (`:102-106`), `registered` on a resolved registration (`:122`), `failed` on rejection (`:132-134`). No toast, no console noise, no alarm.
- `InstallPage.tsx:73` subscribes; the existing platform table gets one boolean row `["Service Worker", serviceWorkerStatus === "registered"]` (`:209`), rendered by the existing `ano`/`ne` pattern. The label "Service Worker" is already used in `src/lib/surge/onboarding.ts:75`, so no new copy.

Q-COPY sketch (not implemented): distinguishing `pending` / `failed` / `unsupported` in words, or reusing the existing hint "Není aktivní service worker — offline režim nebude fungovat." (`onboarding.ts:75`) under the table when failed. Both need a wording decision.

## Verification

Environment: scratch copy of `webapp` at `/private/var/.../opencode/n35-check/webapp` (node_modules symlinked to the worktree), patch applied there only. Commands run with `nice -n19`.

1. `git apply --check` against the worktree:

```
git apply --check: OK
```

2. `npx vitest run --maxWorkers=1 src/lib/__tests__/pwaUpdate.test.ts` with the patch:

```
 Test Files  1 passed (1)
      Tests  13 passed (13)
```

(3 pre-existing tests unchanged + 10 added: SW8b, SW8c, SW9, SW9b, SW9c, SW9d, SW9e, SW10, SW11, SW12.)

3. Same test file against the **unpatched** `pwaUpdate.ts` (proves the new tests bite):

```
     × SW8c: superseded worker going redundant keeps the newer worker's toast
     × SW9: Později persists a snooze marker
     × SW9b: a recent snooze suppresses the offer on a fresh page load
     × SW9d: closing the toast persists the snooze
     × SW9e: confirming the update clears any snooze
     × SW10: successful registration reports registered
     × SW11: failed registration reports failed and notifies subscribers
     × SW12: missing service worker support reports unsupported
      Tests  8 failed | 5 passed (13)
```

SW8b passes on the old code because the H4a listener fix had already landed in `6b32c68`; it is kept as a regression lock. SW9c passes on the old code by definition (no snooze means an offer).

4. `npx oxlint src/lib/pwaUpdate.ts src/pages/InstallPage.tsx src/lib/__tests__/pwaUpdate.test.ts`:

```
src/pages/InstallPage.tsx:26:5: warning react(set-state-in-effect): Calling setState synchronously within an effect ... 
```

Only that warning, and it is pre-existing: oxlint on the unmodified file reports the same rule at `InstallPage.tsx:25`. No new lint findings.

## Not verified / residuals

- No build, `tsc`, e2e, browser or device run (tasking forbids full gates; no browser in this session). The patch is type-reviewed only by reading; Vitest transpiles without type-checking.
- The installed-in-tab panel keeps the existing heading so `e2e/07-final-integration.spec.ts:65-72` stays green. A stricter variant that shows nothing after `appinstalled` in a tab would require changing that e2e (strengthening it to assert no standalone text and no panel).
- Snooze TTL (1 h) is a policy choice; a release published inside the TTL is not offered until it expires or the marker is cleared by consent.
- The H5 row shows `ne` for `pending`, `failed` and `unsupported` alike; telling them apart needs Q-COPY.
- `InstallPromptProvider` still records `installed` on `appinstalled` (`installPrompt.tsx:42-49`); this page no longer interprets it as standalone. Gating the event itself is outside this patch's file scope.
- Rendered layout of the new table row (wrapping of "Service Worker") was not measured in a browser; the cell already uses `break-words` (`InstallPage.tsx:211-213`).
