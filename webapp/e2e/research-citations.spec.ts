import { readFile } from "node:fs/promises";
import { test, expect } from "./fixtures";

for (const language of ["cs", "en"]) {
  test(`Manual citation years: reject bad input without changing the .bib (${language})`, async ({ page }) => {
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/research?tab=export");
    const panel = page.locator("#research-panel-export");
    const year = panel.getByRole("textbox", { name: /^(Rok|Year)$/ });
    const add = panel.getByRole("button", { name: /Přidat záznam|Add entry/ });
    const title = panel.getByRole("textbox", { name: /Název|Title/ });
    const preview = panel.locator("pre");
    await expect(year).toHaveValue("2026");
    await title.fill("First article");
    await add.press("Enter");
    await expect(preview).toContainText("@article{novak2026,");
    const prior = await preview.textContent();

    await title.fill("A second article");
    for (const bad of ["", "  ", "n.d.", "0", "-1", "2024.5", "2e3", "0x7e8", "Infinity", "9007199254740992"]) {
      await year.fill(bad);
      await add.press("Enter");
      expect(await preview.textContent()).toBe(prior);
      await expect(year).toHaveValue(bad);
      await expect(title).toHaveValue("A second article");
      await expect(year).toHaveAttribute("aria-invalid", "true");
      const message = language === "en" ? /Enter a valid year/ : /Zadej platný rok/;
      await expect(panel.getByRole("alert")).toHaveText(message);
      await expect(year).toHaveAccessibleDescription(message);
    }

    await year.fill(" 1998 ");
    await add.press("Enter");
    await expect(panel.getByRole("alert")).toHaveCount(0);
    await expect(year).not.toHaveAttribute("aria-invalid", "true");
    await expect(preview).toContainText("@article{novak1998,");
    await expect(preview).toContainText("year = {1998}");
    await expect(preview).toContainText("A second article");
    const pending = page.waitForEvent("download");
    await panel.getByRole("button", { name: /\.bib/ }).press("Enter");
    const file = await pending;
    expect(file.suggestedFilename()).toBe("reference.bib");
    expect(await readFile(await file.path(), "utf8")).toBe(await preview.textContent());
  });

  test(`Citation draft survives a Library visit in this Research page (${language})`, async ({ page }) => {
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/research?tab=export&ref=fixture");
    const panel = page.locator("#research-panel-export");
    const [title, authors, year, journal] = [0, 1, 2, 3].map(i => panel.getByRole("textbox").nth(i));
    const add = panel.getByRole("button", { name: /Přidat záznam|Add entry/ });
    const clear = panel.getByRole("button", { name: /Vymazat|Clear/ });
    const preview = panel.locator("pre");
    const visitLibrary = async () => {
      const library = page.locator("#research-tab-knihovna");
      await library.click();
      await expect(page.locator("#research-panel-knihovna h2")).toBeAttached();
      await expect(panel.locator(".surge-print-area")).toHaveCount(0);
      await library.press("End");
      await expect(page.locator("#research-tab-export")).toBeFocused();
      await expect(preview).toBeVisible();
      expect(new URL(page.url()).search).toBe("?tab=export&ref=fixture");
    };

    await clear.click();
    await title.fill("Accepted citation");
    await year.fill("1998");
    await add.press("Enter");
    await expect(preview).toContainText("@article{novak1998,");
    const accepted = await preview.textContent();

    await title.fill("Unfinished citation");
    await authors.fill("Kovář, J.");
    await year.fill("");
    await journal.fill("ApJ");
    await add.press("Enter");
    await visitLibrary();
    await expect(title).toHaveValue("Unfinished citation");
    await expect(authors).toHaveValue("Kovář, J.");
    await expect(year).toHaveValue("");
    await expect(journal).toHaveValue("ApJ");
    await expect(year).toHaveAccessibleDescription(language === "en" ? /Enter a valid year/ : /Zadej platný rok/);
    expect(await preview.textContent()).toBe(accepted);
    const pending = page.waitForEvent("download");
    await panel.getByRole("button", { name: /\.bib/ }).press("Enter");
    expect(await readFile(await (await pending).path(), "utf8")).toBe(accepted);

    await year.fill("2001");
    await add.press("Enter");
    await expect(preview).toContainText("@article{kovar2001,");
    await clear.click();
    await visitLibrary();
    await expect(panel.getByRole("button", { name: /\.bib \(0\)/ })).toBeVisible();
    await expect(title).toHaveValue("Unfinished citation");
    await page.reload();
    await expect(preview).toContainText("@book{sagan1980,");
    await expect(title).not.toHaveValue("Unfinished citation");
  });
}
