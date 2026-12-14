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
}
