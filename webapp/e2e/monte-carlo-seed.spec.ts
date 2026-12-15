import { expect, test } from "./fixtures";

test.use({ reducedMotion: "reduce", serviceWorkers: "block", viewport: { width: 320, height: 900 } });

for (const language of ["cs", "en"] as const) {
  test("Monte Carlo: clearing a seed is not choosing zero in " + language, async ({ page }) => {
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/studies");
    const lab = page.getByRole("region", { name: "Odhadni π náhodnými body" });
    const seed = lab.getByRole("spinbutton");
    const batch = lab.getByRole("button", { name: "Přidat 100 bodů" });
    const outputs = lab.locator("output");
    await expect(seed).toHaveValue("42");
    await page.evaluate(() => { document.documentElement.style.fontSize = "32px"; });
    await batch.press("Enter");
    await seed.press("ControlOrMeta+a");
    await seed.press("Backspace");
    await expect(seed).toHaveValue("");
    await expect(seed).toBeFocused();
    await expect(seed).toHaveAttribute("aria-invalid", "true");
    await expect(seed).toHaveAccessibleDescription(language === "cs" ? /celé číslo.*42/ : /whole number.*42/);
    await expect(lab.getByRole("alert")).toBeVisible();
    await expect(batch).toBeDisabled();
    await expect(outputs).toHaveText(["100", "82", "3,28", "0,13841"]);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    expect(await lab.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);

    await seed.pressSequentially("42");
    await expect(lab.getByRole("alert")).toHaveCount(0);
    await expect(batch).toBeEnabled();
    for (let i = 0; i < 9; i++) await batch.press("Enter");
    await expect(outputs).toHaveText(["1 000", "784", "3,136", "0,00559"]);

    await seed.press("ControlOrMeta+a");
    await seed.press("Backspace");
    await seed.press("0");
    await expect(seed).toHaveValue("0");
    await expect(lab.getByTestId("mc-samples")).toHaveText("0");
    for (let i = 0; i < 10; i++) await batch.press("Enter");
    await expect(outputs).toHaveText(["1 000", "760", "3,04", "0,10159"]);
  });
}
