import { expect, test } from "./fixtures";
import { noHorizontalScroll } from "./helpers";

test.use({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });

test("weekly reflection is reachable, labeled and usable on a reduced-motion mobile viewport", async ({ page }) => {
  await page.route("**/api/auth/me", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ email: "e2e@example.cz" }) }));
  await page.goto("/studies", { waitUntil: "domcontentloaded" });

  await expect(page.getByRole("heading", { name: "Týdenní reflexe" })).toBeVisible();
  await expect(page.getByLabel("Studijní týden")).toBeVisible();
  const lesson = page.getByLabel("Co jsem se naučil/a?");
  await expect(lesson).toBeVisible();
  await lesson.fill("Ověřil/a jsem $E = mc^2$.");
  await expect(page.getByLabel("Náhled: Co jsem se naučil/a?")).toContainText("E = mc^2");
  await page.getByRole("button", { name: "Uložit reflexi" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Reflexe je uložená v poznámkách." })).toBeVisible();
  expect(await page.evaluate(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
  await noHorizontalScroll(page);
});
