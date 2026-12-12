# Vercel production URL check

Date: 2026-12-12 (UTC). Worktree `.worktrees/pwa-ipad` at HEAD `44ab6ba` (read-only; this report is the only file created).

## URL table

| URL | HTTP | Title / body | SW cache hash | Verdict |
|---|---|---|---|---|
| https://webapp-six-mocha-98.vercel.app | 200 | `AstroLab — astronomická observatoř` (real app index.html) | `astrolab-7751a1b20c` | **LIVE-OLD** |
| https://astro-physics.vercel.app | 404 | `The deployment could not be found on Vercel.` (`x-vercel-error: DEPLOYMENT_NOT_FOUND`) | n/a | **NOT-THE-APP** |

## Evidence

### webapp-six-mocha-98.vercel.app - LIVE-OLD

- Serves the real app: index.html with AstroLab title, manifest link, theme bootstrap; `/manifest.webmanifest` returns the AstroLab manifest (`AstroPhysics Study Lab`, `short_name: AstroLab`, `lang: cs`); `/offline.html` returns 200. Not a placeholder.
- `/sw.js` header: `last-modified: Fri, 11 Dec 2026 09:54:44 GMT` (= 10:54 Prague), `x-vercel-cache: HIT`, `age` ~52.9k s. index.html: `last-modified: Fri, 11 Dec 2026 09:54:43 GMT`.
- The fd84107 commit is dated `2026-12-11 22:29:52 +0100` (21:29 UTC), i.e. ~11.5 h AFTER the deployment timestamp. A push cannot have deployed a build before its commit exists, so production does not contain fd84107 or anything after it.
- SW hash `astrolab-7751a1b20c` matches none of the local builds: worktree `webapp/dist/sw.js` = `astrolab-132ce026ee` (the fd84107-era build), main checkout `webapp/dist/sw.js` = `astrolab-444083a119`.
- Live sw.js precaches 111 shell entries (full asset list). Current generator output precaches 14 core entries (docs/deployment/vercel.md, "precache split", commit `59665db`, 2026-12-10 21:45 +0100). The live SW is from a pre-split build lineage.
- Live index entry is `/assets/index-DEfTtJX6.js` (sha256 `2b930948...`); local dist entries are `index-harMV3je.js` (worktree, sha256 `aebc423d...`) and `index-B2SQAKfK.js` (main, sha256 `3226913...`). All three builds differ.
- Filename overlap of live shell with local dist trees: 56/111 (worktree), 57/111 (main) - mostly fonts/icons/static files, consistent with an older build.

### astro-physics.vercel.app - NOT-THE-APP

- `/` -> HTTP 404, `server: Vercel`, `x-vercel-error: DEPLOYMENT_NOT_FOUND`.
- `/manifest.webmanifest` -> HTTP 404 with the same DEPLOYMENT_NOT_FOUND body.
- No deployment is attached to this hostname; it is not the app (not even a placeholder app).

## Conclusion

The only URL that actually serves the AstroLab app is **https://webapp-six-mocha-98.vercel.app**, so that is the de-facto production URL. It does **not** serve the new build: its deployment is from 2026-12-11 09:54 GMT, before fd84107 (21:29 UTC), with SW `astrolab-7751a1b20c` and a pre-split precache. `astro-physics.vercel.app` has no deployment at all. The Vercel deploy triggered by the fd84107 push (and later commits) is not promoted to the production alias, or the alias still points at an old deployment.

Note: the timestamp argument assumes Vercel's `last-modified` reflects the deployment build time (standard for static output), and git commit time is a lower bound for push time.

## What the owner must confirm in the Vercel dashboard

1. Which domain is the production alias of project `webapp` (`prj_K2quVitO1x8z0EJ4Wj9wBNtPMsow`, org `team_GLVZEvWLcDk83n7rHy8QsjGB`) - and update docs/deployment/vercel.md plus download/index.html and user-guide.md to one URL.
2. Whether the deployments for fd84107 and later commits exist, are READY, and why the production alias serves the 2026-12-11 09:54 GMT build (failed promote, ignored build, or alias pinned to an old deployment).
3. That Root Directory is `webapp` (otherwise `webapp/vercel.json` and `/api/research-radar` do not apply).
4. That no second project still serves an old root build (the stray duplicate was disconnected 2026-12-10; `astro-physics.vercel.app` currently returns DEPLOYMENT_NOT_FOUND).
