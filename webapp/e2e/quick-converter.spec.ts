import { expect, test } from "./fixtures";

for (const language of ["cs", "en"] as const) {
  test("quick converter: zero, wavelength domain and recovery (" + language + ")", async ({ page }) => {
    const cs = language === "cs";
    await page.setViewportSize({ width: cs ? 320 : 1280, height: 900 });
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/prehled");
    const card = page.getByRole("heading", { name: cs ? "Rychlý převodník" : "Quick converter" }).locator("..");
    const input = card.getByRole("textbox");
    const quantity = card.getByRole("combobox");
    await input.fill("0");
    await expect(card.getByRole("listitem")).toHaveCount(3);
    await expect(card.getByRole("listitem").first()).toHaveText("AU: 0");

    await quantity.selectOption("wave-nm");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await input.fill("-500");
    await expect(card.getByRole("status")).toHaveText(cs
      ? "Chyba: Vlnová délka musí být kladná."
      : "Error: Wavelength must be positive.");
    await input.fill("1e-300");
    await expect(card.getByRole("status")).not.toContainText(/Infinity|NaN|Hz|eV/);

    await input.fill(cs ? "5,00e2" : "5.00e2");
    await expect(input).not.toHaveAttribute("aria-invalid", "true");
    await expect(card.getByRole("listitem")).toHaveText(cs
      ? ["energie fotonu (eV): 2,47968", "frekvence (Hz): 5,99585e+14"]
      : ["Photon energy (eV): 2.47968", "Frequency (Hz): 5.99585e+14"]);
    expect(await card.evaluate(node => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);

    // A native select can clip its selected label even when the card itself fits.
    await page.setViewportSize({ width: 320, height: 900 });
    const spareWidth = await quantity.evaluate(async (select) => {
      await document.fonts.ready;
      const natural = select.cloneNode(true) as HTMLSelectElement;
      Object.assign(natural.style, { position: "fixed", visibility: "hidden", width: "max-content", maxWidth: "none" });
      select.after(natural);
      const spare = (select as HTMLSelectElement).offsetWidth - natural.offsetWidth;
      natural.remove();
      return spare;
    });
    expect(spareWidth).toBeGreaterThanOrEqual(0);
  });
}
