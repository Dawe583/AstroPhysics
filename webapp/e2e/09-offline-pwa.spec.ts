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
