# V-TEST-1 — persistence hydration tests

- Worktree: `.worktrees/pwa-ipad`, HEAD `0ad98c4` (2026-12-09). Implementation node:
  read-only except this report and `patch.diff`; no commit/push/install, `nice -n19`,
  no full gates. The new test file was written temporarily under
  `webapp/src/store/__tests__/hydrate.test.ts`, run once, then deleted; the repository
  is unchanged apart from this node's artifacts.
- Deliverable: `patch.diff` adds `webapp/src/store/__tests__/hydrate.test.ts`
  (189 lines, 12 tests, no mocks of the store itself).
- Evidence (run before deletion, from `webapp/`):

```
$ nice -n19 npx vitest run --maxWorkers=1 src/store/__tests__/hydrate.test.ts
 DEPRECATED  `test.poolOptions` was removed in Vitest 4. ...
 RUN  v5.1.2 /Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad/webapp
 Test Files  1 passed (1)
      Tests  12 passed (12)
   Start at  15:57:34
   Duration  2.26s
```

  The `poolOptions` deprecation line comes from the existing `vitest.config.ts`, not
  from the test.

## What is pinned

1. `hydrateLibrary` (exported, called directly): `contested: true` survives; `contested:
   false` survives as an own property (not lost by the conditional spread); non-boolean
   values (`'true'`, `1`, `null`, `{}`, `[]`) are dropped while the item itself is kept.
2. Resource URL scheme (`hydrateResource` via the exported `importState` →
   `hydratePersisted` → `hydrateList`): `javascript:` and `data:` URLs are dropped but the
   resource survives; `https://…` and path-only `/research/paper` URLs are kept.
3. Project link scheme (`hydrateLink` via `importState` → `hydrateProject`):
   `javascript:`, `data:` and non-string `href` links are filtered out; the https link is
   kept normalized (`https://example.com/`) and the path-only link is kept verbatim.
4. Future schema version: `importState` rejects `schemaVersion: SCHEMA_VERSION + 1`
   (`ok:false`). Load path (`initStore` + jsdom localStorage mock): a future payload is
   not applied (its note id is absent, seed notes remain), the raw payload is rotated to
   `${STORAGE_KEY}.backup` verbatim, and the primary key is not overwritten at load. A
   current-version control payload is applied and creates no backup.
5. `importState` shape handling: `{garbage:true}` is rejected; a root array is rejected;
   `{notes:[validNote]}` is accepted and hydrated into the store; `{notes:[]}` is
   accepted (documented shallow-validation tolerance).

## What is not testable without a storage mock / why the shape looks like this

- `hydrateResource` and `hydrateLink` are **not exported** at HEAD, and this node may not
  change `useDashboard.ts`, so they are exercised through the exported `importState`
  (assertions read `useDashboard.getState()`), not as direct unit calls. `hydrateLibrary`
  is exported and is called directly.
- `readKey`, `hydratePersisted` and `droppedFields` are not exported. Item 4's load path
  therefore needs the localStorage mock from `vitest.setup.ts` and `initStore`.
- `initStore` is guarded by a module-level `storeInitialized` flag, so each load-path
  case uses `vi.resetModules()` + a dynamic `import('../useDashboard')` to get a fresh
  module instance (one for the future payload, one for the current-version control).
- Not covered here (outside this node's pin scope, not weakened): `.backup.prev`
  rotation on a second corruption, `backupBeforeRestore` failure aborting import, v2
  legacy-key merge, `dropped` surfacing on sync pull.
