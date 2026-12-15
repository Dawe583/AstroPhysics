import { expect, test } from "./fixtures";

test.use({ serviceWorkers: "block" });

for (const language of ["cs", "en"]) {
  for (const reduced of [true, false]) {
    test(`Orbit diagnostics follow paused resets (${language}, ${reduced ? "reduced motion" : "manual pause"})`, async ({ page }) => {
      await page.setViewportSize({ width: language === "cs" ? 320 : 390, height: 844 });
      await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
      await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
      await page.goto("/viz?tab=orbits");

      const simulator = page.locator(".nbody-console");
      const toggle = simulator.locator(".nbody-controls button");
      const preset = simulator.getByRole("combobox").first();
      const eccentricity = simulator.getByRole("slider").nth(1);
      const canvas = simulator.getByRole("img", { name: /excentricita|eccentricity/ });
      const readouts = simulator.locator("b.mono");
      const ready = language === "cs" ? "Spustit" : "Start";
      const playing = language === "cs" ? "Pozastavit" : "Pause";
      const solar = language === "cs" ? /Slunce, Země a Mars/ : /Sun, Earth and Mars/;
      const custom = language === "cs" ? /Hvězda, Planeta b a Planeta c/ : /Star, Planet b and Planet c/;
      const colorAtInnerPlanet = () => canvas.evaluate((el: HTMLCanvasElement) =>
        Array.from(el.getContext("2d")!.getImageData(el.width / 2 + 189, el.height / 2, 1, 1).data).slice(0, 3));
      const violet = [139, 92, 246];

      await expect(toggle).toHaveText(reduced ? ready : playing);
      await expect(readouts).toHaveText(["E = -14.81", "447.75"]);
      await expect(canvas).toHaveAccessibleName(solar);
      if (!reduced) {
        await toggle.focus();
        await page.keyboard.press("Space");
        await expect(toggle).toHaveText(ready);
      }

      await toggle.focus();
      await page.keyboard.press("Tab");
      await expect(preset).toBeFocused();
      await page.keyboard.press("ArrowDown");
      await expect(preset).toHaveValue("custom");
      await expect(readouts).toHaveText(["E = -18.28", "393.52"]);
      await expect(canvas).toHaveAccessibleName(custom);
      await expect.poll(colorAtInnerPlanet).toEqual(violet);

      for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
      await expect(eccentricity).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(eccentricity).toHaveValue("0.25");
      await expect(readouts).toHaveText(["E = -18.94", "386.29"]);
      await expect(toggle).toHaveText(ready);
      await expect.poll(colorAtInnerPlanet).toEqual(violet);

      await toggle.focus();
      await page.keyboard.press("Tab");
      await page.keyboard.press("ArrowUp");
      await expect(preset).toHaveValue("solar");
      await expect(readouts).toHaveText(["E = -15.37", "436.10"]);
      await expect(canvas).toHaveAccessibleName(solar);
      await expect.poll(colorAtInnerPlanet).not.toEqual(violet);
      await expect(toggle).toHaveText(ready);
    });
  }
}
