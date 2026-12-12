import { test, expect } from "./fixtures";

test.use({ viewport: { width: 390, height: 900 } });

test("saved note cards render inline math and preserve note source when editing", async ({ page }) => {
  await page.goto("/research");
  const title = "Zápis z výpočtu";
  const source = "Vychází $E=mc^2$. Text <strong>zůstává textem</strong>. " + "a".repeat(160);
  await page.getByRole("textbox", { name: "Název poznámky" }).fill(title);
  await page.getByRole("textbox", { name: "Obsah poznámky" }).fill(source);
  await page.getByRole("button", { name: "Uložit poznámku" }).click();

  const card = page.getByRole("heading", { name: title }).locator("..");
  await expect(card.locator(".katex")).toBeVisible();
  await expect(card.locator("annotation")).toHaveText("E=mc^2");
  await expect(card).toContainText("Text <strong>zůstává textem</strong>.");
  await expect(card.locator("strong")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

  await card.getByRole("button", { name: "Upravit poznámku" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("textbox", { name: "Obsah upravované poznámky" })).toHaveValue(source);
});

test("draft and per-note previews show the selected source without saving, even after filtering", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("astrophysics-high-contrast", "true"));
  await page.addInitScript(() => localStorage.setItem("astrophysics-dashboard-v3", JSON.stringify({
    notes: [
      { id: "n1", title: "Starší", content: "První uložený text", tags: [], date: "2026-09-01", pinned: false },
      { id: "n2", title: "Spektrum", content: "## Čáry\n**Druhá** poznámka\n" + "Vlnová délka\n".repeat(12), tags: ["čáry"], date: "2026-09-02", pinned: true },
    ],
  })));
  await page.goto("/research");
  const source = page.getByRole("textbox", { name: "Obsah poznámky", exact: true });
  await source.fill("# Nový výpočet\n**Návrh** \\(E=mc^2\\)");
  await page.getByRole("button", { name: "Náhled Markdown", exact: true }).click();
  const draft = page.getByRole("region", { name: "Náhled konceptu" });
  await expect(draft.locator("strong")).toHaveText("Návrh");
  await expect(draft.locator("annotation")).toHaveText("E=mc^2");
  await expect(page.locator("main h1")).toHaveCount(1);
  await source.fill("**Další** krok");
  await expect(draft.locator("strong")).toHaveText("Další");
  await page.getByRole("button", { name: "Skrýt náhled", exact: true }).click();
  await page.getByRole("button", { name: "#čáry" }).click();
  await expect(page.getByRole("heading", { name: "Starší" })).toHaveCount(0);
  await page.getByRole("button", { name: "Číst poznámku Spektrum" }).press("Enter");
  const active = page.getByRole("article", { name: "Spektrum" });
  await expect(active.locator("strong")).toHaveText("Druhá");
  await expect(active.getByRole("heading", { name: "Čáry" })).toBeVisible();
  await expect(source).toHaveValue("**Další** krok");
  await expect(page.getByRole("button", { name: "Exportovat poznámky .md (2)" })).toBeVisible();
  await page.getByRole("textbox", { name: "Hledat v poznámkách" }).fill("nenalezeno");
  await page.getByRole("button", { name: "Vymazat filtry" }).click();
  await expect(page.getByRole("heading", { name: "Starší" })).toBeVisible();

  await page.setViewportSize({ width: 1280, height: 730 });
  await page.locator('a[href="#note-archive"]').press("Enter");
  await expect(page.locator("#note-archive")).toBeFocused();
  const older = page.getByRole("article", { name: "Starší" });
  await older.getByRole("button", { name: "Číst poznámku Starší" }).press("Enter");
  const close = older.getByRole("button", { name: "Zavřít náhled poznámky Starší" });
  await expect(close).toBeFocused();
  await expect(close).toBeInViewport({ ratio: 1 });
  await close.press("Enter");
  await older.getByRole("button", { name: "Upravit poznámku Starší" }).press("Enter");
  const title = older.getByRole("textbox", { name: "Název upravované poznámky" });
  await expect(title).toBeFocused();
  await expect(title).toBeInViewport({ ratio: 1 });
});

test("formula buttons wrap the selection, keep editing focused and preserve the original on cancel", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.goto("/research");
  const title = "Doba oběhu";
  const original = "Doba: T^2 = a^3";
  const body = page.getByRole("textbox", { name: "Obsah poznámky", exact: true });
  await page.getByRole("textbox", { name: "Název poznámky", exact: true }).fill(title);
  await body.fill(original);
  await body.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(6, el.value.length));
  await page.getByRole("button", { name: "Vložit vzorec do řádku" }).click();
  await expect(body).toBeFocused();
  await expect(body).toHaveValue("Doba: \\(T^2 = a^3\\)");
  await page.getByRole("button", { name: "Uložit poznámku" }).click();
  const card = page.getByRole("article", { name: title });
  await expect(card.locator("annotation")).toHaveText("T^2 = a^3");
  const edit = page.getByRole("button", { name: "Upravit poznámku " + title });
  await edit.press("Enter");
  await expect(page.getByRole("textbox", { name: "Název upravované poznámky" })).toBeFocused();
  const field = page.getByRole("textbox", { name: "Obsah upravované poznámky" });
  await field.fill("x+y=z");
  await field.selectText();
  await card.getByRole("button", { name: "Vložit samostatný vzorec" }).press("Enter");
  await expect(field).toBeFocused();
  await expect(field).toHaveValue("\\[\nx+y=z\n\\]");
  await page.getByRole("button", { name: "Náhled úprav" }).click();
  await expect(page.locator(".kh-preview annotation")).toHaveText("x+y=z");
  await page.getByRole("button", { name: "Zrušit", exact: true }).click();
  await expect(edit).toBeFocused();
  await expect(card.locator("annotation")).toHaveText("T^2 = a^3");

  await edit.press("Enter");
  await field.fill("Neuložené poznatky");
  const notesTab = page.getByRole("tab", { name: "Poznámky", exact: true });
  await notesTab.press("ArrowRight");
  await expect(page.getByRole("textbox", { name: "Zápis do deníku" })).toBeVisible();
  await page.getByRole("tab", { name: "Deník", exact: true }).press("ArrowLeft");
  await expect(field).toHaveValue("Neuložené poznatky");
  await expect(notesTab).toBeFocused();
  const search = page.getByRole("textbox", { name: "Hledat v poznámkách" });
  await search.fill("žádná shoda");
  await expect(field).toHaveValue("Neuložené poznatky");
  await card.getByRole("button", { name: "Zrušit", exact: true }).press("Enter");
  await expect(card).toHaveCount(0);
  await expect(search).toBeFocused();
});

test("English diary draft survives research tabs, links and searches a saved entry on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.addInitScript(() => localStorage.setItem("astrophysics-language", "en"));
  await page.goto("/research?tab=denik");
  const entry = page.getByRole("textbox", { name: "Diary entry", exact: true });
  const mood = page.getByRole("slider", { name: /Mood/ });
  const week = page.getByRole("combobox", { name: "Link to week" });
  await entry.fill("Colour test\n\\[x^2 + y^2 = 1\\]");
  await mood.press("End");
  await week.selectOption({ index: 1 });
  const linked = await week.inputValue();
  const linkedTitle = await week.locator("option:checked").innerText();
  await page.getByRole("tab", { name: "Notes", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Note title", exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "Diary", exact: true }).click();
  await expect(entry).toHaveValue("Colour test\n\\[x^2 + y^2 = 1\\]");
  await expect(mood).toHaveValue("5");
  await expect(week).toHaveValue(linked);
  await page.getByRole("button", { name: "Preview entry" }).click();
  await expect(page.getByRole("region", { name: "Scrollable math formula" }).locator("annotation")).toHaveText("x^2 + y^2 = 1");
  await page.getByRole("button", { name: "Save entry" }).click();
  await expect(entry).toHaveValue("");
  await expect(week).toHaveValue("");
  const record = page.getByRole("article").filter({ hasText: "Colour test" });
  await expect(record).toBeVisible();
  await expect(record).toContainText(linkedTitle);
  const search = page.getByRole("textbox", { name: "Search diary" });
  await search.fill("missing");
  await expect(record).toHaveCount(0);
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(search).toBeFocused();
  await expect(record).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
