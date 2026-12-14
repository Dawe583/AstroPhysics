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

test("drafts stay with their week and saving again preserves the pinned Markdown note", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/studies");
  const region = page.getByRole("region", { name: "Týdenní reflexe" });
  const week = region.getByRole("combobox", { name: "Studijní týden" });
  const lesson = region.getByRole("textbox", { name: "Co jsem se naučil/a?" });
  const source = "Rozměrová kontrola\n\n## Jednotky\n$E = mc^2$";
  await week.selectOption("1");
  await lesson.fill(source);
  await week.selectOption("2");
  await expect(lesson).toHaveValue("");
  await lesson.fill("Samostatný druhý koncept");
  await week.selectOption("1");
  await expect(lesson).toHaveValue(source);
  await expect(region.getByRole("status")).toContainText("Neuložené změny");
  const save = region.getByRole("button", { name: "Uložit reflexi" });
  await save.press("Enter");
  await expect(region.getByRole("button", { name: "Uložit změny" })).toBeFocused();
  await expect(region.getByRole("status")).toContainText("Reflexe je uložená");
  await expect(region.getByRole("status")).toContainText("Neuložené týdny: 02");
  await week.selectOption("2");
  await expect(lesson).toHaveValue("Samostatný druhý koncept");
  await noHorizontalScroll(page);

  await page.goto("/research");
  const reflection = page.getByRole("article").filter({ hasText: "#weekly-reflection" });
  await reflection.getByRole("button", { name: /Připnout poznámku/ }).click();
  await reflection.getByRole("button", { name: /Upravit poznámku/ }).click();
  await reflection.getByRole("textbox", { name: "Název upravované poznámky" }).fill("Moje měření");
  await reflection.getByRole("button", { name: "Uložit", exact: true }).click();

  await page.goto("/studies");
  await week.selectOption("1");
  await expect(lesson).toHaveValue(source);
  await region.getByRole("textbox", { name: "Co ukázal výpočet?" }).fill("1 joule");
  await expect(region.getByRole("status")).toContainText("Neuložené změny");
  await region.getByRole("button", { name: "Uložit změny" }).press("Enter");
  await expect(region.getByRole("status")).toContainText("Reflexe je uložená");
  await page.goto("/research");
  const updated = page.getByRole("article", { name: "Moje měření" });
  await expect(updated.getByRole("button", { name: "Odepnout poznámku Moje měření" })).toHaveAttribute("aria-pressed", "true");
  await expect(updated).toContainText("1 joule");
  await expect(updated).toContainText("Jednotky");
  await expect(page.getByText("Samostatný druhý koncept")).toHaveCount(0);
});
