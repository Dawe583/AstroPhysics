# N38 — Sync retry and conflicts (static audit)

- Node: N38 per `papers/astrophysics-roadmap.tex:184-185` — "Reliable verified sync":
  scope `sync retry; retry/backoff; server snapshots; revision; offline queue`,
  acceptance `no retry of uncertain external action until reconciled; verified backup;
  bounded retries; no silent overwrite`, verifier `Vitest; contract tests; simulated failures`,
  stop rule `stop when external outcome unknown; do not duplicate effect`. Deps N36, N37, N48
  (their reports were absent from `.ua/swarm-2026-12-07/agents/` when this node started —
  measured listing then; parallel nodes have since appeared, but this audit's backup/contract
  judgements rest on current code only, not on their reports).
- Baseline: worktree `.worktrees/pwa-ipad`, HEAD `64bb245` (`git rev-parse --short HEAD`, measured),
  tree clean at node start. Read in full: `webapp/src/lib/sync/client.ts` (179 lines),
  `syncStore.ts` (117), `auth.ts` (29), both sync `__tests__`, `server/workspace.py` (219),
  `server/models.py`, `server/deps.py`, `server/db.py`, `server/tests/test_workspace.py`,
  `webapp/src/components/AccountSection.tsx` (sole sync UI consumer), `webapp/public/sw.js`,
  `docs/guides/user/sync.md`, `docs/api/index.md:50-80`. Greps over `webapp/src` and `server/`
  for `retry|backoff|Idempotency|ETag|If-Match|updated_at|online|BackgroundSync|queue`.
- Method limits honoured: no source edits, no commit/push/install/server/full gates. One test
  file run once (below). Outside this directory only `patch.diff` (sketch, not applied) was written.
- **Q-PUSH and Q-* below are flagged for the coordinator, never decided here.**

## Test run (only permitted execution, pasted)

```
$ nice -n19 npx vitest run src/lib/sync/__tests__/client.test.ts   (cwd webapp/)
DEPRECATED `test.poolOptions` was removed in Vitest 4...
RUN v5.1.2 /Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad/webapp
Test Files  1 passed (1)
     Tests  3 passed (3)
Duration  901ms
EXIT:0
```

Covers only body-read abort/timeout → `NetworkError` mapping (`client.test.ts:8-30`).
`syncStore.test.ts` was **not** run (task allowed the client test file once).

## Verdict vs roadmap acceptance

| Acceptance (`roadmap.tex:185`) | Static verdict | Evidence |
|---|---|---|
| No retry of uncertain external action until reconciled | **FAIL (F1)** | Lost-response PUT → `NetworkError`, scalar stays stale, UI says "server nedostupný"; next manual push repeats the stale base and lands in the generic conflict flow — no GET-latest reconciliation, no payload comparison (`syncStore.ts:96-112`, `AccountSection.tsx:209-210`) |
| Bounded retries | PASS trivially | Zero automatic retries: exactly 1 fetch attempt per manual click, 10 s timeout (`client.ts:26,35-55`). Unbounded only in user clicks |
| No silent overwrite | PASS | Server CAS rejects any mismatched `base_version` (`workspace.py:135-142`); client overwrite needs explicit button + `window.confirm` (`AccountSection.tsx:261,340-345`); pull needs confirm + verified local backup (`AccountSection.tsx:224`, `syncStore.ts:64`, `useDashboard.ts:1192-1200`) |
| Verified backup (dep N37) | Present, single-slot | `backupBeforeRestore()` writes `${STORAGE_KEY}.pre-restore` to localStorage and verifies by re-read equality (`useDashboard.ts:1192-1200`); called before pull import (`syncStore.ts:64`, again inside `importState` `useDashboard.ts:1161`). Rotation/retention strength is N37 scope, not assessed |
| Retention 100/slot (docs claim) | TRUE at this HEAD | `workspace.py:26` `_MAX_SNAPSHOTS_PER_SLOT = 100`; prune in same transaction as insert (`:145-151`); history default 20 / clamp 100 (`:24-25,180,192`). Matches `sync.md:71`, `api/index.md:61` (re-measured here; N44 concurs) |

## 1. Retry / backoff / boundedness

- **There is no network retry anywhere in sync.** Grep of `webapp/src/lib/sync/` for
  `retry|backoff|setTimeout|setInterval` → only the timeout-signal lines. `request()`
  (`client.ts:43-73`) performs one `fetch`, maps any fetch throw to `NetworkError`
  (`:53-55`), any non-OK to `ApiError` (`:56-65`). No loop, no delay formula, no jitter,
  no `Retry-After` handling (grep: zero hits in sync client).
- The only retry/backoff formula in the app is **local** persistence, not sync:
  `useDashboard.ts:1037-1051` — max 5 attempts, `min(1000 * 2^attempt, 30_000)` ms,
  localStorage only. It must not be cited as sync retry.
- Boundedness: 1 attempt/click; `AbortSignal.timeout(10_000)` (`client.ts:26,35-41`),
  with fallback `undefined` (no timeout) if `AbortSignal.timeout` is unavailable (`:38-40`)
  — on such engines a hung request hangs until browser/network gives up.
- UI-level bound: `busy` disables push/pull/overwrite buttons while in flight
  (`AccountSection.tsx:190,333-346`). `syncStore` itself has **no in-flight lock** —
  `generation` (`syncStore.ts:22-39`) cancels stale *completions* after
  reset/unmount/identity change, it does not serialise concurrent calls (F5).
- 429: workspace endpoints have no limiter (limiters guard only register/login,
  `server/routes.py:92-94,134-138`, with `Retry-After` from `:72-77`). Client maps a
  hypothetical 429 to generic `Chyba 429` (`syncStore.ts:45`). Any future auto-retry
  must honour `Retry-After` — flagged in Q-SYNC-RETRY.

## 2. Idempotency and versioning

- **PUT is not idempotent.** Every accepted PUT appends `version = current + 1`
  (`workspace.py:143`) or `1` (`:133`); replaying the identical request after success
  now mismatches the CAS → 409 (safe, but not a duplicate-suppressing replay).
  No `Idempotency-Key` header, no client mutation id, no payload hash — schema
  (`models.py:59-74`) has only `id, user_id, slot, version, payload, created_at`;
  grep for `Idempotency|ETag|If-Match` in client and server → 0 hits.
- **Version vector = one scalar.** Server-assigned monotonic `BigInteger`
  (`models.py:70`) per `(user_id, slot)`, unique constraint `uq_user_slot_version`
  (`models.py:62`). Client mirrors it as module-level `remoteVersion`
  (`syncStore.ts:21`), sent as `base_version` (`client.ts:155`). Sufficient because
  the client is hard-bound to one slot (`SYNC_SLOT="main"`, `syncStore.ts:6`) and
  the server is the single sequencer.
- **No `updated_at` clock comparison.** Snapshots are immutable append-only rows;
  only `created_at` exists (`models.py:72-74`, server-default). Client types carry
  `created_at` (`client.ts:83,90`) but `syncStore` never reads it — ordering is
  purely the integer `version` (`workspace.py:72-83` orders by `version DESC`).
  No device ids, no vector clock, no merge: whole-payload replace both ways
  (push = `exportState()` `syncStore.ts:85`; pull = `importState(..., {replace:true})` `:71`).
- **`remoteVersion` is memory-only** — not persisted (no localStorage write in
  `syncStore.ts`). Page reload, login (`AccountSection.tsx:148`), logout (`:156,165`)
  and identity change (`:133-135`) reset it to `null`. Consequence: first push after
  reload against an existing slot sends `base_version=null` → guaranteed 409
  (F2), resolved only via the overwrite-confirm flow.
- Race closure on server: check-then-insert (`workspace.py:126-144`) is backed by
  the unique constraint; a concurrent winner makes the loser hit `IntegrityError`
  → rollback → 409 with fresh `current_version` (`:152-164`). Covered by
  `test_workspace.py:77-110` (bump, stale, null-on-existing, base-on-missing).
- Other methods: `GET latest/history` safe/idempotent, `Cache-Control: no-store`
  (`server/app.py:213`) + SW bypass (§6). `DELETE /{slot}` idempotent 204
  (`workspace.py:207-219`, test `test_workspace.py:263-270`) but the client exposes
  no delete call at all. Auth POSTs (adjacent): login replay mints a new session
  (safe), register replay → 409 "Email already registered" (`routes.py:95-96`)
  even when the first response was lost after commit — same uncertain class, manual only.

## 3. Conflict resolution (no silent overwrite — verified)

- Server rule (`workspace.py:127-143`): no snapshot → `base_version` must be `null`
  else 409 `{current_version: null}` (`:128-132`); snapshot exists →
  `base_version` must equal `current.version` exactly else 409
  `{current_version: N}` (`:135-142`). No last-write-wins, no timestamp tie-break.
- Client maps 409 → `{reason:"conflict", currentVersion}` (`syncStore.ts:105-107`,
  extractor `client.ts:170-178`). UI then offers exactly two user-consented exits:
  (a) **Overwrite server** — adopt scalar via `restoreRemoteAfterConflict`
  (`syncStore.ts:115-117`), confirm dialog (`AccountSection.tsx:261`), re-push
  current local state as `current+1` (`:268-281`). This is user-consented
  local-wins; the server payload is **not** fetched/compared first, and the
  previous server version survives in history (until 100-prune).
  (b) **Pull** — always-available button (`:336-338`): confirm (`:224`) →
  verified backup → replace local (`syncStore.ts:64-71`).
- `currentVersion === null` conflates "slot missing" (`workspace.py:131`) with a
  malformed 409 body (extractor returns null, `client.ts:177`); UI treats both as
  kind `push`/create (`AccountSection.tsx:198-199,268-271`). Fail-safe: the follow-up
  PUT with `null` 409s again if the slot actually exists — bounded by clicks.
- Note the naming trap (Q-COPY candidate): the overwrite branch is internally
  `kind:"restore"` (`AccountSection.tsx:24,200`) while button/dialog text says
  overwrite (`:258-260,342-344`); behaviour matches the text, not the type name.
- Docs `sync.md:51-58` describe the CAS + both exits accurately, but omit that
  overwrite never inspects the remote payload and that `remoteVersion` resets on
  reload (creating conflicts with no second device involved).

## 4. Uncertain-outcome reconciliation — the gap (F1)

Server commits inside the handler (`workspace.py:152-153`), then re-reads and
responds (`:165-174`); `session_scope` (`db.py:48-57`) commits again as no-op /
rolls back on exception. The dangerous window is therefore: **commit succeeded,
response never arrives** (10 s timeout `client.ts:26`, connection reset, proxy
drop, or abort during body read `:70-71`).

Client handling of that window today:

1. `request()` throws `NetworkError` (`client.ts:53-55` / `:70-71`).
2. `syncStore` maps it to `{reason:"network"}` and **changes nothing**:
   `remoteVersion` keeps the old base (`syncStore.ts:42,103-111`).
3. UI asserts: "Server je nedostupný. Lokální data zůstávají beze změny."
   (`AccountSection.tsx:209-210`). Local data unchanged — true. Implied
   "server unchanged" — **unproven and possibly false**.
4. The user re-clicks push (the only "retry" that exists) with the same stale
   base → server 409 `current_version = base+1`. Indistinguishable in UI from a
   genuine other-device conflict. Overwriting then re-pushes the same local
   payload as a **duplicate version** (`base+2`), consuming retention window.
   Pulling instead does reconcile the version — but wholesale-replaces local
   edits made since the lost push (backup at `syncStore.ts:64` is the only guard).

Client-side, "request never arrived" and "committed but response lost" are
**identical** `NetworkError`s — no signal distinguishes them, and no code attempts
a distinguishing `GET /latest` + payload comparison. This is exactly the roadmap
stop rule ("no retry of uncertain external action until reconciled; do not
duplicate effect", `roadmap.tex:185`) left unimplemented. Severity is capped by
the CAS + confirm gates (no silent loss; worst case is a duplicate snapshot
version and a misleading conflict dialog), hence F1 not higher.

## 5. Offline queue behaviour

- **There is no offline queue for sync.** No Background Sync (`syncManager` grep: 0
  hits), no `online`/`offline` listener, no persisted pending mutation.
  Push/pull are manual one-shots (`api/index.md:63` "Režim: ruční", `sync.md:8-11`)
  and the docs are truthful here.
- Offline behaviour: local app keeps working from localStorage (persist retry is
  local-only, §1); a push/pull attempt fails fast as `NetworkError` → status text
  (`AccountSection.tsx:209-210,241-242`); nothing is queued, nothing replays on
  reconnect — the user must notice and click again. Page reload loses nothing
  local, but loses `remoteVersion` (F2) and any notion of an uncertain push (F1).
- Whether an automatic queue/background-sync is wanted is **Q-PUSH /
  Q-SYNC-RETRY — flagged, not decided** (SW push receiver exists, N34 §P6, but no
  server push endpoint and no sync-queue decision in this node).

## 6. 401 mid-sync and the SW `/api` bypass (N34 cross-check)

- Auth gate is a FastAPI dependency (`deps.py:23-47`): missing/expired/unknown
  cookie → 401 (`:29,40,43`) **before** the workspace handler runs, so a 401'd PUT
  provably writes nothing. A 401 can therefore only mean "not written by this
  request" (expiry between dependency check and commit is a sub-millisecond
  server-side window after which the request is no longer 401 anyway).
- Client: `failureOf` maps 401 → `{reason:"unauthorized"}` for both push and pull
  (`syncStore.ts:44`); UI answers with `onUserChange(null)` + "Přihlášení vypršelo"
  and leaves local data untouched (`AccountSection.tsx:211-213` push, `:243-245`
  pull). No token refresh exists (cookie-session only) and **no automatic retry
  after re-login**: `handleConnected` resets sync state (`:148`), and the
  identity-change effect resets again (`:133-135`), so `remoteVersion` is dropped
  → first post-re-login push likely 409s into the conflict flow instead of
  resuming cleanly (safe, noisy). `me()` 401 → `null` (`client.ts:139-146`) is the
  session probe; logout 401 is treated as logged-out (`AccountSection.tsx:170-175`).
- SW interaction (N34 P1, re-verified at this HEAD): PUT/POST are non-GET →
  `sw.js:41` returns before any `respondWith`; GET `/api/**` → `sw.js:44` bypass
  before fonts/navigation/cache-first. Sync uses relative same-origin paths
  (`client.ts:108-168`), so **a 401 can neither be cached nor replayed** by the SW;
  `fetch(cache:"no-store")` (`client.ts:48`) is belt-and-suspenders, not the control.
  Residual N34 H5 exactness gaps (`/API/...`, percent-encoded) do not apply to
  these literal client paths. Server also sends `Cache-Control: no-store`
  (`server/app.py:213`) for the HTTP-cache layer.
- Edge (F4): if the error-body read itself aborts/times out, status is discarded
  and `NetworkError` thrown instead (`client.ts:60-62`) — a 401/409 can surface
  as "network". Conversely a 200 with unparseable body propagates raw
  `SyntaxError` (`client.ts:71`, test `client.test.ts:24-30`) → generic error in
  `failureOf` (`syncStore.ts:47`) with `remoteVersion` not adopted despite a
  possible commit — same uncertain class as F1, low probability (server speaks JSON).

## Scenario table

| # | Scenario | Client sees | Server state after | Next manual push | Loss / duplication |
|---|---|---|---|---|---|
| 1 | Happy push, base current | 201, adopt `v+1` (`syncStore.ts:101`) | v+1 appended | — | none |
| 2 | Other device advanced; or reload lost scalar (F2) | 409 `current_version` (`workspace.py:135-142`) | unchanged by loser | overwrite (confirm) replaces server as v+2, or pull replaces local | none silent; user choice required |
| 3 | Two devices, both first push `base=null` | winner 201 v1; loser 409 current=1 (or `IntegrityError` path `:152-164`) | one v1 | loser overwrites/pulls via confirm | loser payload not saved unless user acts — visible, not silent |
| 4 | Slot deleted remotely, client base non-null | 409 `current_version:null` (`:128-132`) | empty | overwrite recreates v1 (`AccountSection.tsx:268-271`) | none silent |
| 5 | **PUT commits, response lost (timeout/reset)** | `NetworkError`, UI "server nedostupný" (`client.ts:53-55`, `AccountSection.tsx:210`) | **v+1 committed, client unaware** | same base → 409 looking like #2; overwrite → duplicate payload as v+2; pull → adopts v+1 but discards local edits since (backup only) | **duplicate possible; misleading dialog (F1)** |
| 6 | PUT never reaches server (offline/refused) | identical `NetworkError` | unchanged | same base succeeds cleanly if nothing intervened | none — but indistinguishable from #5 on client |
| 7 | Offline push/pull attempt | `NetworkError` immediately | unchanged | nothing queued; user re-clicks after reconnect | none; no auto-replay (§5) |
| 8 | Session expired at push/pull start | 401 → `unauthorized`, UI to login (`syncStore.ts:44`, `AccountSection.tsx:212,244`) | handler never ran, no write (`deps.py:29-43`) | after re-login scalar was reset → likely 409 conflict flow (#2) | none; no SW-cached 401 replay possible (§6) |
| 9 | Error body read aborts / 200 body unparseable | `NetworkError` masking status (`client.ts:60-62`) / raw `SyntaxError` (`:71`) | unknown (may have committed) | as #5/#6 | same F1 class, rare (F4) |
| 10 | Concurrent programmatic double-push | one 201, other 409 (CAS + unique constraint) | single winner version | loser re-pushes after adopting scalar | UI busy-lock prevents this path today; store-level lock absent (F5) |
| 11 | Pull with no server snapshot / pull happy path | 404→`null` clears scalar (`syncStore.ts:60-63`); else backup→replace→adopt (`:64-80`) | unchanged | push base = pulled version | local replaced only after confirm + verified backup |

## Findings ranked

- **F1 (acceptance miss, medium): uncertain PUT is never reconciled before the
  next push.** Evidence §4 + scenario #5. Fix sketch in `patch.diff` (below).
  No data-loss path found — CAS + confirms cap the damage at a duplicate version
  and a wrong "server unavailable / newer data" narrative.
- **F2 (low-medium): `remoteVersion` is memory-only.** Reload/login resets spawn
  spurious conflicts needing overwrite-confirm (`syncStore.ts:21`, resets at
  `AccountSection.tsx:133-135,148`). Persistence per (account, slot) is
  **Q-REMOTE-VERSION-PERSIST**.
- **F3 (info / product): manual-only sync, no offline queue, no auto-retry.**
  Bounded by construction (1 attempt, 10 s). Docs state this truthfully
  (`api/index.md:63`). Queueing/backoff policy is **Q-PUSH / Q-SYNC-RETRY**.
- **F4 (low): status-masking parse edges** — abort during error-body read →
  `NetworkError` regardless of status (`client.ts:60-62`); success-body
  `SyntaxError` propagates raw (`:71`). Both can leave `remoteVersion` stale
  after a possible commit (feeds F1).
- **F5 (low): no store-level in-flight lock; no `Retry-After` handling; test gaps.**
  Generation guard ≠ mutex (§1, scenario #10). Server CAS makes the race safe
  (409, never double-append of the same base). Test gaps (static): no 401
  push/pull case, no lost-response/reconcile case, no concurrency case in
  `syncStore.test.ts` (302 lines read in full); server tests cover CAS/prune/
  delete (`test_workspace.py:77-110,243-270`) but TestClient cannot simulate
  post-commit response loss.

## Q flags (coordinator decides; this node decides none)

- **Q-PUSH** — server-push endpoint / Background-Sync offline queue for sync
  (roadmap reserves Q-PUSH; N34 audited only the SW receiver). Includes whether
  F3's manual-only mode should change at all.
- **Q-SYNC-RETRY** — if automatic retry is ever wanted: bounded schedule for
  *safe GETs only* (e.g. pull/me/latest), `Retry-After` honoured, jitter —
  never blind PUT replay (F1 must land first).
- **Q-IDEMPOTENCY-KEY** — server-side mutation id / `Idempotency-Key` unique
  column + migration, vs the client-only payload-equality reconciliation in
  `patch.diff`. Sketch deliberately avoids a migration; stronger exactly-once
  audit semantics would need the server variant.
- **Q-REMOTE-VERSION-PERSIST** — persist `remoteVersion` keyed by (email, slot)
  in localStorage (fixes F2 spurious 409) vs pull-first-after-reload UX.
- **Q-COPY** — overwrite naming (`AccountSection.tsx:24` `kind:"restore"` vs
  overwrite wording `:342-344`; `sync.md:28` "Obnovit/Uložit").

## Patch sketch (`patch.diff`, NOT applied)

`git apply --check patch.diff` → clean (measured, exit 0);
`git apply --stat` → `syncStore.ts +35`, `syncStore.test.ts +31` (66 insertions, 0 deletions).
Coordinator must still run `syncStore.test.ts` + typecheck — not run here by scope.

Design (client-only, no migration, no API change):

1. On `NetworkError` from PUT, remember `{baseVersion, payloadJson}` in memory
   (`uncertainPush`); clear on success (and in `resetSyncState`).
2. At the start of the *next* `pushSnapshot()`, if `uncertainPush` is set, first
   `GET /latest` (safe/idempotent) and reconcile before any PUT:
   - latest `version == base+1` **and** payload JSON equals the lost payload →
     adopt version, return success, **no second PUT** (kills the duplicate);
   - latest `version == base` (or still absent) → lost request never landed →
     clear flag and proceed with the normal single PUT;
   - anything else → clear flag, return existing `conflict` shape without PUT.
   The server CAS still guards the GET→PUT window (intervening write → 409).
3. 401 during reconcile keeps `uncertainPush` (flag cleared only on the paths
   above / reset / identity change), so re-login + next push reconciles first.
   Caveat: the flag is memory-only — a reload in between falls back to today's
   safe 409-conflict flow (no new loss). Payload equality uses `JSON.stringify`
   comparison; key-order/number-format drift (JS vs Python `json.dumps`,
   `workspace.py:117-119`) degrades to the conflict branch — fail-safe, never a
   blind re-PUT. Exact-once matching would be Q-IDEMPOTENCY-KEY.
4. Three added tests: adopt-without-second-PUT, resend-once-when-never-landed,
   conflict-without-PUT-when-payload-differs. Simulated-failure verifier per
   roadmap still needs coordinator-side fault injection (fetch stub aborting
   after a committed PUT) — TestClient alone cannot reproduce scenario #5.

## Blockers / limits

1. **No runtime reproduction of scenario #5**: task forbids server/browser/gates;
   the lost-response analysis is code-path deduction from `client.ts:43-73` +
   `workspace.py:152-174`. Client test run above passed 3/3 but covers neither
   retry nor reconcile (none exist).
2. `syncStore.test.ts` not executed (scope: only the client test file once);
   patch tests are therefore unexecuted sketches.
3. Dependencies N36/N37/N48 reports were absent when this node started (measured
   `ls` then; parallel nodes appeared during the audit); backup-rotation strength
   (N37) and contract-baseline (N48) acceptance remain theirs to prove.
4. SW/401 runtime proof inherits N34's blocker (no browser in this session);
   §6 is static + code-level, consistent with N34 P1.

## Terminal state

Static audit **complete**. Of the roadmap acceptance criteria: bounded retries
PASS (trivially — none exist), no silent overwrite PASS, verified backup present
(single-slot, N37-owned), **uncertain-outcome reconciliation FAIL (F1)** with a
client-only `patch.diff` sketch ready for coordinator review. No source modified;
Q-PUSH / Q-SYNC-RETRY / Q-IDEMPOTENCY-KEY / Q-REMOTE-VERSION-PERSIST / Q-COPY
flagged undecided. Next: coordinator applies/rejects `patch.diff` per hunk,
runs `syncStore.test.ts` + fault-injection for scenario #5, routes Q-* to owner.
