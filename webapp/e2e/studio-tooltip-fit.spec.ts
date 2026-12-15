import { expect, test, type Locator } from "./fixtures";

test.use({ reducedMotion: "reduce", serviceWorkers: "block", hasTouch: true });

const scenarios = [
  ["cs", 320, 16, false, "dark"],
  ["cs", 320, 32, false, "dark"],
  ["en", 320, 32, true, "light"],
  ["en", 1440, 16, false, "light"],
  ["en", 1440, 32, true, "light"],
] as const;

async function reading(card: Locator, label: string | RegExp) {
  const box = card.locator(".recharts-tooltip-wrapper");
  await expect(box).toBeVisible();
  const status = box.getByRole("status");
  await expect(status).toHaveAttribute("aria-live", "assertive");
  await expect(status.locator(".recharts-tooltip-label")).toHaveText(label);
  return card.evaluate(async (element) => {
    await document.fonts.ready;
    // Let Recharts measure the shown payload and apply its final position.
    for (let frame = 0; frame < 3; frame++) {
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    }
    const plot = element.querySelector<SVGElement>("svg[role=application]")!;
    const tooltip = element.querySelector<HTMLElement>(".recharts-default-tooltip")!;
    const rect = tooltip.getBoundingClientRect();
    const frame = plot.getBoundingClientRect();
    const rail = element.parentElement!.getBoundingClientRect();
    const ink = Array.from(tooltip.querySelectorAll("p, li")).flatMap(line => {
      const range = document.createRange();
      range.selectNodeContents(line);
      return Array.from(range.getClientRects());
    });
    const inBounds = ink.length > 0 && ink.every(text =>
      text.left >= rect.left - 1 && text.right <= rect.right + 1
      && text.top >= rect.top - 1 && text.bottom <= rect.bottom + 1);
    return {
      fits: inBounds && rect.left >= Math.max(0, frame.left, rail.left) - 1
        && rect.right <= Math.min(document.documentElement.clientWidth, frame.right, rail.right) + 1
        && rect.top >= frame.top - 1 && rect.bottom <= frame.bottom + 1,
      pointerEvents: getComputedStyle(tooltip.parentElement!).pointerEvents,
      focused: document.activeElement === plot,
      font: parseFloat(getComputedStyle(tooltip).fontSize),
      text: tooltip.textContent,
      clearsLegend: rect.bottom <= element.querySelector(".recharts-legend-wrapper")!.getBoundingClientRect().top + 1,
    };
  });
}

for (const [language, width, font, contrast, theme] of scenarios) {
  test(`Studio: complete hover, tap and keyboard samples (${language}, ${width}px, ${font}px text${contrast ? ", high contrast" : ""})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(({ language, contrast, theme }) => {
      localStorage.setItem("astrophysics-language", language);
      localStorage.setItem("astrophysics-high-contrast", String(contrast));
      localStorage.setItem("astrophysics-theme", theme);
    }, { language, contrast, theme });
    await page.goto("/viz?tab=studio");
    const tab = page.locator("#studio-tab-black-hole");
    await expect(tab).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(page.locator("html")).toHaveAttribute("data-high-contrast", String(contrast));
    await page.evaluate(px => { document.documentElement.style.fontSize = px + "px"; }, font);

    const samples = width > 320 && font === 32
      ? [["timemachine", 0.05]] as const
      : [["black-hole", 0.1], ["warp-bubble", 0.000001], ["orbital", 7000]] as const;
    for (const [id, first] of samples) {
      await page.locator("#studio-tab-" + id).press("Enter");
      const card = page.locator(".ap-charts > *").first();
      const chart = card.locator("svg[role=application]");
      await expect(card.locator(".recharts-line-curve").first()).toHaveAttribute("d", /^M/);
      await chart.scrollIntoViewIfNeeded();
      const axis = (await card.locator(".recharts-xAxis .recharts-cartesian-axis-line").boundingBox())!;
      const box = card.locator(".recharts-tooltip-wrapper");
      const y = axis.y - 60;
      await page.mouse.move(axis.x + axis.width * 0.4, y);
      const left = await reading(card, /^x = [0-9]/);
      expect.soft(left.fits, id + " hover fits").toBe(true);
      expect.soft(left.clearsLegend, id + " hover leaves legend visible").toBe(true);
      expect.soft(left.pointerEvents, id + " relays pointer").toBe("none");
      expect.soft(left.font, id + " text scales").toBeGreaterThanOrEqual(font * 0.75);

      await page.mouse.move(1, 1);
      await expect(box).toBeHidden();
      const touchAxis = (await card.locator(".recharts-xAxis .recharts-cartesian-axis-line").boundingBox())!;
      await page.touchscreen.tap(touchAxis.x + touchAxis.width * 0.74, touchAxis.y - 60);
      const right = await reading(card, /^x = [0-9]/);
      expect.soft(right.fits, id + " tap fits").toBe(true);
      expect.soft(right.clearsLegend, id + " tap leaves legend visible").toBe(true);
      expect.soft(right.text, id + " tap moves selection").not.toBe(left.text);
      expect.soft(right.text, id + " includes all series").toContain({ "black-hole": "CMB : 2.725T_H [K]", "warp-bubble": "|E_asym| [m]", orbital: "TOF [h]", timemachine: "γ" }[id]);

      // Activate with the keyboard on a fresh instance, not a lingering touch payload.
      await page.locator("#studio-tab-quasar").press("Enter");
      await page.locator("#studio-tab-" + id).press("Enter");
      await expect(chart).toBeVisible();
      await chart.focus();
      await expect(box.locator(".recharts-tooltip-label")).toHaveText("x = " + first);
      for (let step = 0; step < 20; step++) await page.keyboard.press("ArrowRight");
      await expect(box.locator(".recharts-tooltip-label")).not.toHaveText("x = " + first);
      const keyboard = await reading(card, /^x = [0-9]/);
      expect.soft(keyboard.fits, id + " keyboard fits").toBe(true);
      expect.soft(keyboard.clearsLegend, id + " keyboard leaves legend visible").toBe(true);
      expect.soft(keyboard.focused, id + " focus retained").toBe(true);
      await page.keyboard.press("Escape");
      await expect(box).toBeHidden();
      await expect(chart).toBeFocused();
    }
  });
}
