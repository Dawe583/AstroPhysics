# Offline PWA e2e 09 verification

**Verdict: PASS** at HEAD fd84107 (branch pwa-ipad), 2026-12-11.

Spec: `webapp/e2e/09-offline-pwa.spec.ts` against the production preview build
(`npm run build` + `vite preview` on :4173).

## Exact commands

Scratch copy (worktree itself untouched; only this file written in-repo):

```
SCRATCH=/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/offline09
git -C .worktrees/pwa-ipad archive HEAD | tar -x -C "$SCRATCH"
cd "$SCRATCH" && git init -q && git add -A && git commit -qm base
ln -sfn .worktrees/pwa-ipad/node_modules "$SCRATCH/node_modules"
ln -sfn .worktrees/pwa-ipad/webapp/node_modules "$SCRATCH/webapp/node_modules"
```

Scratch-only `webapp/playwright.config.ts` patch (browser workaround, `use:` block):

```
launchOptions: { args: ["--single-process", "--no-zygote", "--no-sandbox", "--disable-gpu"] },
```

Run:

```
cd "$SCRATCH/webapp"
nice -n19 npm run build
nohup nice -n19 npx vite preview --port 4173 --strictPort &
PWA_PREVIEW_URL=http://localhost:4173 nice -n19 npx playwright test e2e/09-offline-pwa.spec.ts --workers=1 --reporter=list
kill <preview pid>
```

## Full run summary

```
Running 2 tests using 1 worker

  ✓  1 [chromium] › e2e/09-offline-pwa.spec.ts:54:1 › offline cold start: cached shell, SPA deep route, no API cache (4.0s)
  ✓  2 [chromium] › e2e/09-offline-pwa.spec.ts:92:1 › offline cold: unvisited route shows root error boundary; reload after reconnect recovers (2.9s)

  2 passed (9.6s)
EXIT=0
```

## Diagnostics

- Build tail: `✓ built in 571ms`, `strip font fallbacks: 20 ttf ref odstraneno, 20 ttf souboru smazano`,
  `sw precache: 14 souboru, cache astrolab-132ce026ee`.
- Both tests exercised the real production preview through `PWA_PREVIEW_URL`; the spec
  skips without it, so the pass is the SW/cold-start path, not a dev-server fallback.
- No retries were used (retries only on CI); no flakes observed, single run 2/2.
- Port note: a foreign Python listener occupies wildcard `*:4173` (IPv6). Vite bound
  `127.0.0.1:4173` instead and the tests hit it; the foreign process was left alone and
  our preview was killed afterwards. `127.0.0.1:4173` and `:5173` are free now.
- Playwright's own 5173 dev server from the config's `webServer` block started and was
  stopped by Playwright; nothing left running.
