import { expect, test } from "./fixtures";

test.use({ viewport: { width: 320, height: 660 }, reducedMotion: "reduce", serviceWorkers: "block" });

for (const language of ["cs", "en"]) {
  test(`systems: the catalogue and both plots reflow with 200% text (${language})`, async ({ page }) => {
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/systems");
    const catalogue = page.locator(".systems-index");
    const picker = catalogue.getByRole("combobox");
    await expect(picker).toBeVisible();
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    await catalogue.locator("#tess-bin").waitFor();
    await page.getByTestId("mass-radius-deferred").scrollIntoViewIfNeeded();
    await catalogue.locator("#mass-index").waitFor();
    await page.evaluate(() => document.fonts.ready);

    // Check inside the route, including the tally cards. Tables and maths scroll locally.
    const overflow = await catalogue.locator(
      ":scope, .obs-kpi, .obs-kpi-label, .obs-kpi-foot, .obs-h2, .record-picker label, .record-controls, .obs-bar-row, .tess-readout",
    ).evaluateAll(nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1)
      .map(node => [node.className, node.clientWidth, node.scrollWidth]));
    expect(overflow).toEqual([]);

    // A native select can clip the last character without reporting any scroll overflow.
    const shortfall = await picker.evaluate(select => {
      const probe = select.cloneNode(true) as HTMLSelectElement;
      probe.style.cssText = "position: fixed; visibility: hidden; width: max-content; max-width: none";
      select.after(probe);
      const missing = probe.offsetWidth - select.getBoundingClientRect().width;
      probe.remove();
      return missing;
    });
    expect(shortfall).toBeLessThanOrEqual(1);

    await picker.focus();
    await page.keyboard.press("Tab");
    await expect(catalogue.getByRole("button", { name: language === "cs" ? "Další planeta" : "Next planet" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(picker).toHaveValue("L 98-59 b");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    const row = catalogue.getByRole("button", { name: "L 98-59 b", exact: true });
    await expect(row).toBeFocused();
    await expect(row).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Enter");
    await expect(catalogue.locator("#orbit-record")).toBeFocused();

    // Even at maximum local scroll the frozen name column must not hide the source column.
    const table = catalogue.locator(".catalogue-frame .ap-table-scroll");
    const visibleSource = await table.evaluate(view => {
      view.scrollLeft = view.scrollWidth;
      const frame = view.getBoundingClientRect();
      const identifier = view.querySelector("thead th:first-child")!.getBoundingClientRect();
      const source = view.querySelector("thead th:last-child")!.getBoundingClientRect();
      return Math.min(frame.right, source.right) - Math.max(frame.left, source.left, identifier.right);
    });
    expect(visibleSource).toBeGreaterThan(44);

    for (const [plot, ticks] of [[".tess-plot", ".tess-axis b"], [".mass-plot", ".mass-x"]]) {
      const area = catalogue.locator(plot);
      await expect(area.getByRole("img")).toBeVisible();
      const bounds = await area.locator(ticks).evaluateAll(labels => labels
        .map(label => label.getBoundingClientRect()).filter(box => box.width > 0)
        .map(box => [box.left, box.right]));
      expect(bounds.length).toBeGreaterThanOrEqual(2);
      for (let i = 1; i < bounds.length; i++) expect(bounds[i][0]).toBeGreaterThan(bounds[i - 1][1]);
    }
    const sliders = catalogue.getByRole("slider");
    await expect(sliders).toHaveCount(2);
    for (const slider of await sliders.all()) {
      await slider.press("Home");
      await slider.press("ArrowRight");
      await expect(slider).toHaveValue("2");
    }
    expect(await page.evaluate(() => window.scrollX)).toBe(0);
  });
}
