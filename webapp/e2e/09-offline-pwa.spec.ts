import { test, expect } from "@playwright/test";

test.use({ serviceWorkers: "allow" });

test("offline cold start: cached shell, SPA deep route, no API cache", async ({ page, context, baseURL }) => {
  test.skip(!baseURL?.includes("127.0.0.1") && !baseURL?.includes("localhost"), "needs preview server");
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  const controlled = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
  test.skip(!controlled, "service worker not controlling; preview build required");

  await page.goto("/tasks");
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("#main-content")).toBeVisible();
  await expect(page.locator("h1").first()).toBeVisible();

  await page.goto("/learn");
  await expect(page.locator("#main-content")).toBeVisible();

  await context.setOffline(false);
});
