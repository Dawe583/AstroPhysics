import { expect, test, type Page } from "./fixtures";

test.use({ serviceWorkers: "allow" });

const previewUrl = process.env.PWA_PREVIEW_URL;

test.skip(
  !previewUrl,
  "offline cold start needs the production preview: npm run build && npx vite preview --port 4173 --strictPort, then PWA_PREVIEW_URL=http://localhost:4173 npx playwright test e2e/09-offline-pwa.spec.ts",
);

// Post-F1 sync: the precache is core-only, so route chunks reach the runtime
// cache through un-awaited SW waitUntil puts. A bare goto resolves before
// those lazy imports/puts settle, and setOffline(true) right after aborts
// them — the offline visit then races the cache. Wait for the rendered route
// plus network settle before going offline.
async function cacheEntryCount(page: Page): Promise<number> {
  return page.evaluate(async () => {
    // Fresh about:blank before the first goto has no Cache Storage access
    // (opaque origin, `caches` undefined) - its effective count is 0.
    if (!("caches" in window)) return 0;
    let total = 0;
    for (const name of await caches.keys()) {
      total += (await (await caches.open(name)).keys()).length;
    }
    return total;
  });
}

async function waitForRouteSettled(page: Page, heading: string, baseline: number): Promise<void> {
  await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  try {
    await page.waitForLoadState("networkidle", { timeout: 5_000 });
  } catch {
    // Fallback for stray preview connections that never go idle: poll Cache
    // Storage until the count is at least baseline+2 (the warm visit must
    // have added its navigation entry + lazy route chunk) AND unchanged
    // across two polls 300ms apart — a merely stable low count never passes.
    let previous = -1;
    await expect
      .poll(
        async () => {
          const count = await cacheEntryCount(page);
          const settled = count >= baseline + 2 && count === previous;
          previous = count;
          return settled;
        },
        { timeout: 10_000, intervals: [300] },
      )
      .toBe(true);
  }
}

test("offline cold start: cached shell, SPA deep route, no API cache", async ({ page, context }) => {
  const base = previewUrl as string;
  await page.goto(`${base}/`);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  const controlled = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
  expect(controlled, "service worker must control the page on a preview build").toBe(true);

  const tasksBaseline = await cacheEntryCount(page);
  await page.goto(`${base}/tasks`);
  await waitForRouteSettled(page, "Úkoly", tasksBaseline);
  const learnBaseline = await cacheEntryCount(page);
  await page.goto(`${base}/learn`);
  await waitForRouteSettled(page, "Učení", learnBaseline);
  await context.setOffline(true);

  await page.goto(`${base}/tasks`);
  await expect(page.locator("#main-content")).toBeVisible();
  await expect(page.locator("h1").first()).toBeVisible();

  await page.goto(`${base}/learn`);
  await expect(page.locator("#main-content")).toBeVisible();

  await context.setOffline(false);
});

// Cold offline, unvisited route: the SW serves the cached index.html for the
// navigation, but the lazy VizPage chunk was never fetched, so it is not in
// any cache. Offline the chunk request fails (SW 503-empty), React.lazy
// caches that rejection and the root ErrorBoundary replaces the app.
// New ErrorBoundary semantics: for chunk-load errors "Zkusit znovu" reloads
// the page (window.location.reload()), so while still offline the reload
// fails the same way, and after reconnecting it refetches the chunk and
// recovers. "Obnovit stránku" reloads unconditionally and is therefore not
// needed in this flow (its visibility while the error is shown below is
// still asserted).
test("offline cold: unvisited route shows root error boundary; reload after reconnect recovers", async ({ page, context }) => {
  const base = previewUrl as string;
  // Baseline is definitionally 0: fixtures.ts creates a fresh isolated
  // context per test (no storageState in this spec), so no caches exist on
  // the preview origin before the first navigation. Measuring via evaluate
  // before goto would read the about:blank opaque origin instead; capturing
  // after goto+reload would already include the precache and make the
  // waitForRouteSettled fallback (baseline+2) unreachable.
  const baseline = 0;
  await page.goto(`${base}/`);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  const controlled = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
  expect(controlled, "service worker must control the page on a preview build").toBe(true);

  await waitForRouteSettled(page, "TRAPPIST-1 b", baseline);

  await context.setOffline(true);
  await page.goto(`${base}/viz`);

  const heading = page.getByRole("heading", { level: 1, name: "Stránku se nepodařilo zobrazit" });
  await expect(heading).toBeVisible();
  await expect(page.getByRole("alert")).toContainText("Obnovení nesmaže data uložená v tomto prohlížeči");
  await expect(page.locator("#main-content")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Zkusit znovu" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Obnovit stránku" })).toBeVisible();

  const vizChunkCached = await page.evaluate(async () => {
    for (const name of await caches.keys()) {
      for (const request of await (await caches.open(name)).keys()) {
        if (request.url.includes("/VizPage-")) return true;
      }
    }
    return false;
  });
  expect(vizChunkCached, "VizPage chunk must not be in any cache on a cold visit").toBe(false);

  // Still offline: "Zkusit znovu" reloads (chunk-error path); the offline
  // reload fails the same way and the error boundary shows again. This step
  // alone does not discriminate the chunk-regex path (a generic state reset
  // would rethrow the cached rejection with the same visible outcome) - the
  // discriminating step is the online retry below.
  await page.getByRole("button", { name: "Zkusit znovu" }).click();
  await page.waitForLoadState("load");
  await expect(heading).toBeVisible();
  await expect(page.locator("#main-content")).toHaveCount(0);

  await context.setOffline(false);

  // Online: "Zkusit znovu" reloads, fetches the VizPage chunk and recovers.
  // If the chunk-error regex missed, the generic reset would rethrow the
  // cached rejection and this would stay on the error boundary (fail loudly).
  // "Obnovit stránku" (also a reload) is not needed in this flow anymore;
  // its visibility while the error was shown is asserted above.
  await page.getByRole("button", { name: "Zkusit znovu" }).click();
  await page.waitForLoadState("load");
  await expect(page.getByRole("heading", { level: 1, name: "Vizualizační laboratoř" })).toBeVisible();
  await expect(page.locator("#main-content")).toBeVisible();
});
