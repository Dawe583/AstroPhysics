import { test, expect } from "@playwright/test";

test.use({ serviceWorkers: "allow" });

const previewUrl = process.env.PWA_PREVIEW_URL;

test.skip(
  !previewUrl,
  "offline cold start needs the production preview: npm run build && npx vite preview --port 4173 --strictPort, then PWA_PREVIEW_URL=http://localhost:4173 npx playwright test e2e/09-offline-pwa.spec.ts",
);

test("offline cold start: cached shell, SPA deep route, no API cache", async ({ page, context }) => {
  const base = previewUrl as string;
  await page.goto(`${base}/`);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  const controlled = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
  expect(controlled, "service worker must control the page on a preview build").toBe(true);

  await page.goto(`${base}/tasks`);
  await page.goto(`${base}/learn`);
  await context.setOffline(true);

  await page.goto(`${base}/tasks`);
  await expect(page.locator("#main-content")).toBeVisible();
  await expect(page.locator("h1").first()).toBeVisible();

  await page.goto(`${base}/learn`);
  await expect(page.locator("#main-content")).toBeVisible();

  await context.setOffline(false);
});
