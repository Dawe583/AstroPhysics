# Q-SYNC-RETRY — bounded retry for safe GETs (implementation report)

Work item: bounded retry in the sync client, per the Q-SYNC-RETRY recommendation
(N38) adopted by the owner 2026-12-11. Base: `.worktrees/pwa-ipad` HEAD `fdc490c`.
Changed files (only sync scope): `webapp/src/lib/sync/client.ts`,
`webapp/src/lib/sync/__tests__/client.test.ts`.

## Policy

Retries (max 3 attempts total, i.e. 1 initial + 2 retries):

- Only requests whose method is `GET` (default when no method is given):
  `api.me()` (`/api/auth/me`) and `api.latestSnapshot()` (`/api/workspace/{slot}/latest`,
  the pull path), plus any future GET added to this client.
- Only on: transport-level fetch failure (`TypeError`/network down), HTTP 5xx,
  HTTP 429.
- Not on: 4xx (400/401/403/404/409/413/422), parse errors, or aborts.

Never retries:

- Writes: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`,
  `PUT /api/workspace/{slot}` (`api.saveSnapshot`). `maxAttempts` is 1 for any
  non-GET method, so a write is attempted exactly once.
- Reason: a lost response after a committed write cannot be safely replayed.
  The PUT is not idempotent (each accepted PUT appends `version + 1`), has no
  `Idempotency-Key`, and a blind replay either conflicts (409, stale
  `base_version`) or, for register/login, could duplicate an account/session
  side effect. The existing CAS (`base_version`) + explicit user confirm
  already prevent silent data loss, so automatic write retry is unnecessary and
  unsafe. GET retry does not change any write semantics.

Delay:

- Exponential backoff, ceiling `min(5000, 500 * 2^(attempt-1))` ms, full jitter
  (`random() * ceiling`).
- `Retry-After` (delta-seconds or HTTP-date) is honoured exactly, without
  jitter, for 429/5xx responses. If the header asks for more than 5000 ms, the
  client gives up and surfaces the error instead of retrying too early.
- Abort: a caller-provided `AbortSignal` (and the per-attempt 10 s timeout
  signal) is respected. No retry after abort; backoff sleep is abortable and
  rejects with `NetworkError` when the signal fires.

## Tests (fake timers)

Added in `client.test.ts` under `bounded GET retry`:

- `retries a transient network failure and succeeds` — fetch rejects once, then 200; 2 calls.
- `honours Retry-After before retrying a 429 GET` — 429 + `Retry-After: 2`; no second call at 1999 ms, second call at 2000 ms.
- `gives up after three attempts on persistent network failure` — exactly 3 fetch calls, rejects `NetworkError`.
- `never retries a write` — `saveSnapshot` rejects after 1 fetch call, even after 5 s of timers.
- `does not retry a non-retryable GET status` — 401 on `api.me()` resolves null with 1 call.

Updated: `clears the fallback timeout timer after a rejected request` now advances
the retry timers before asserting rejection (the GET does retry now).

## Verification (scratch copy of HEAD, node_modules symlinked)

```
$ cd webapp && nice -n19 npx oxlint -c .oxlintrc.json src/lib/sync/client.ts src/lib/sync/__tests__/client.test.ts
OXLINT_EXIT:0

$ nice -n19 npx vitest run --maxWorkers=1 src/lib/sync
 Test Files  2 passed (2)
      Tests  59 passed (59)
VITEST_EXIT:0

$ nice -n19 npx tsc -p tsconfig.app.json --noEmit
TSC_EXIT:0
```

(Full sync test dir: client 27 + syncStore 32 = 59. No full build was run.)

## Limits / Q flags

- Retry count and delay caps are policy constants (`MAX_ATTEMPTS = 3`,
  `RETRY_BASE_MS = 500`, `RETRY_MAX_MS = 5000`) in `client.ts`; the owner can
  tune them without structural changes.
- A per-attempt 10 s timeout is not retried (it aborts the attempt signal), so
  worst-case latency for one pull stays ~10 s instead of ~32 s. If timeouts
  should count as retryable network errors, that is a one-line policy change.
- `Retry-After` above 5 s is not honoured by waiting; the 429/503 is returned to
  the caller. Waiting longer in a foreground UI action was judged worse, but
  this is a product call.
- No changes to `syncStore.ts` were needed: the retry is transparent to
  `pullLatest()`/`fetchSession()`, and generation guards still cancel stale
  completions.
