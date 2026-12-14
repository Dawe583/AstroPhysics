import { test, expect } from "./fixtures";

for (const language of ["cs", "en"] as const) {
  test("Lab → Výzkum: jen ověřitelný výpočet přežije obnovení (" + language + ")", async ({ page }) => {
    const english = language === "en";
    const width = english ? 1280 : 320;
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript((lang) => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/lab");
    const calc = page.locator(".calc-card").filter({ has: page.getByRole("heading", { name: /Kepler.*3/ }) });
    const axis = calc.getByRole("spinbutton", { name: english ? /Semi-major/ : /Velká poloosa/ });
    const save = calc.getByRole("button");
    const result = calc.locator(".calc-result");

    await axis.fill("-1");
    await expect(save).toBeDisabled();
    await expect(result).toHaveText(english ? /semi-major axis must be positive/i : /Velká poloosa musí/);
    await axis.fill("");
    await expect(save).toBeDisabled();
    await axis.fill("2.375");
    await expect(save).toBeEnabled();
    await expect(result).toContainText(english ? "days" : "dne");
    const output = await result.innerText();
    const tex = (await calc.locator("annotation").textContent()) ?? "";
    expect(tex).toContain("\\sqrt");
    await save.press("Enter");
    await expect(save).toHaveAccessibleName(english ? "Saved to notes" : "Uloženo do poznámek");
    await axis.fill("4");
    await expect(save).toHaveAccessibleName(english ? "Save to note" : "Uložit do poznámky");
    await expect(result).not.toHaveText(output);

    await page.goto("/research");
    await page.getByRole("button", { name: "#laboratoř", exact: true }).press("Enter");
    const record = page.getByRole("article", { name: /^Lab: Kepler/ });
    await expect(record).toHaveCount(1);
    await record.getByRole("button", { name: english ? /Read note/ : /Číst poznámku/ }).press("Enter");
    await expect(record.locator("annotation")).toHaveText(tex);
    await expect(record).toContainText("a=2.375 AU, M=1 M☉, T_in=365.25 d");
    await expect(record).toContainText(output);
    await expect(record).toContainText(english ? "circular orbit" : "kruhovou dráhu");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    await page.reload();
    await expect(record).toHaveCount(1);
    await expect(record.locator("annotation")).toHaveText(tex);
    await expect(record).toContainText("a=2.375 AU");
    await expect(record).toContainText(output);
  });
}
