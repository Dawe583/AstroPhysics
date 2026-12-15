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

test("returning from Notes preserves the custom title, pin and Markdown outside the edited answer", async ({ page }) => {
  await page.goto("/studies");
  const form = page.getByRole("region", { name: "Týdenní reflexe" });
  const week = form.getByLabel("Studijní týden");
  await week.selectOption("1");
  await form.getByLabel("Co jsem se naučil/a?", { exact: true }).fill("Rozměrová kontrola");
  await form.getByLabel("Co ukázal výpočet?", { exact: true }).fill("První výsledek");
  await form.getByRole("button", { name: "Uložit reflexi" }).press("Enter");
  await expect(form.getByRole("status")).toContainText("Reflexe je uložená");

  await page.goto("/research");
  const note = page.getByRole("article").filter({ hasText: "#weekly-reflection" });
  await note.getByRole("button", { name: /Připnout poznámku/ }).press("Enter");
  await note.getByRole("button", { name: /Upravit poznámku/ }).press("Enter");
  await note.getByLabel("Název upravované poznámky").fill("Měření teploty");
  const source = note.getByLabel("Obsah upravované poznámky");
  const markdown = "Sešit A\n\n" + (await source.inputValue()).replace("Rozměrová kontrola",
    "Rozměrová kontrola\n\n## Jednotky\n  Teplota: $T = 300$ K.  ");
  await source.fill(markdown);
  await note.getByRole("button", { name: "Uložit", exact: true }).press("Enter");
  await expect(note.getByRole("heading", { name: "Měření teploty" })).toBeVisible();

  await page.goto("/studies");
  await week.selectOption("1");
  await form.getByLabel("Co ukázal výpočet?", { exact: true }).fill("Ověřený výsledek");
  await form.getByRole("button", { name: "Uložit změny" }).press("Enter");
  await expect(form.getByRole("status")).toContainText("Reflexe je uložená");
  await page.goto("/research");
  await page.reload();
  await expect(note).toHaveCount(1);
  expect.soft(await note.getByRole("heading").first().innerText()).toBe("Měření teploty");
  expect.soft(await note.getByRole("button", { name: /^(Připnout|Odepnout) poznámku/ }).getAttribute("aria-pressed")).toBe("true");
  await note.getByRole("button", { name: /Upravit poznámku/ }).press("Enter");
  expect(await source.inputValue()).toBe(markdown.replace("První výsledek", "Ověřený výsledek"));
});

test("week selection keeps drafts separate and saves only the chosen week", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/studies");
  const form = page.getByRole("region", { name: "Týdenní reflexe" });
  const week = form.getByLabel("Studijní týden");
  const lesson = form.getByLabel("Co jsem se naučil/a?", { exact: true });
  await week.selectOption("1");
  await lesson.fill("První pokus");
  await week.selectOption("2");
  await expect(lesson).toHaveValue("");
  await lesson.fill("Druhý pokus");
  await week.selectOption("1");
  expect(await lesson.inputValue()).toBe("První pokus");
  await form.getByRole("button", { name: "Uložit reflexi" }).press("Enter");
  await expect(form.getByRole("status")).toContainText("Reflexe je uložená");
  await expect(form.getByRole("status")).toContainText("Neuložené týdny: 02");
  await expect(form.getByRole("button", { name: "Uložit změny" })).toBeFocused();
  await week.selectOption("2");
  await expect(lesson).toHaveValue("Druhý pokus");
  await noHorizontalScroll(page);
  await page.reload();
  await week.selectOption("1");
  await expect(lesson).toHaveValue("První pokus");
  await week.selectOption("2");
  await expect(lesson).toHaveValue("");
});
