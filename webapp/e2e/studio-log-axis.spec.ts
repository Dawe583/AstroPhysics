import { expect, test } from "./fixtures";

test.use({ reducedMotion: "reduce", serviceWorkers: "block" });

const charts = [
  ["black-hole", [[0.1, 100]]],
  ["grav-waves", [[40, 4000]]],
  ["warp-bubble", [[1e-6, 3]]],
  ["pulsar", [[0.05, 2]]],
  ["transit", [[0.003, 0.15], [0.05, 2]]],
  ["orbital", [[7000, 450000]]],
] as const;

for (const language of ["cs", "en"]) {
  for (const [width, font, contrast] of [[320, 32, false], [320, 32, true], [1440, 16, false]] as const) {
    test(`Studio: log x labels match the plotted range (${language}, ${width}px, ${font}px text${contrast ? ", high contrast" : ""})`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.addInitScript(({ language, contrast }) => {
        localStorage.setItem("astrophysics-language", language);
        localStorage.setItem("astrophysics-high-contrast", String(contrast));
      }, { language, contrast });
      await page.goto("/viz?tab=studio");
      await expect(page.locator("html")).toHaveAttribute("data-high-contrast", String(contrast));
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      await expect(page.locator("#studio-tab-black-hole")).toBeVisible();
      await page.evaluate(px => { document.documentElement.style.fontSize = px + "px"; }, font);

      for (const [id, domains] of charts) {
        const tab = page.locator("#studio-tab-" + id);
        await tab.press("Enter");
        await expect(tab).toBeFocused();
        await expect(tab).toHaveAttribute("aria-selected", "true");
        const plots = page.locator(".ap-charts [role=img]");
        await expect(plots).toHaveCount(domains.length);

        for (const [i, domain] of domains.entries()) {
          const plot = plots.nth(i);
          await expect(plot.locator(".recharts-line-curve").first()).toHaveAttribute("d", /^M/);
          await plot.scrollIntoViewIfNeeded();
          const result = await plot.evaluate(async (el, [lo, hi]) => {
            await document.fonts.ready;
            const axis = el.querySelector(".recharts-xAxis .recharts-cartesian-axis-line")!.getBoundingClientRect();
            const marks = el.querySelectorAll(".recharts-xAxis-tick-lines line");
            const labels = Array.from(el.querySelectorAll(".recharts-xAxis-tick-labels text"));
            const values = labels.map(label => Number(label.textContent));
            const frame = el.querySelector<SVGElement>(".recharts-line-curve")!.ownerSVGElement!.getBoundingClientRect();
            const minFont = parseFloat(getComputedStyle(document.documentElement).fontSize) * 0.75;
            const legend = el.querySelector(".recharts-legend-wrapper")!.getBoundingClientRect();
            const bad = labels.filter((label, j) => {
              const box = label.getBoundingClientRect();
              const x = values[j];
              const expected = axis.left + axis.width * Math.log(x / lo) / Math.log(hi / lo);
              const mark = marks[j]?.getBoundingClientRect().left;
              return !(x >= lo && x <= hi) || !(Math.abs(mark - expected) < 1)
                || parseFloat(getComputedStyle(label).fontSize) < minFont
                || mark < box.left - 1 || mark > box.right + 1 || box.width === 0
                || box.left < frame.left - 1 || box.right > frame.right + 1 || box.bottom > legend.top + 1
                || (j > 0 && (x <= values[j - 1] || box.left < labels[j - 1].getBoundingClientRect().right + 2));
            });
            return {
              ends: [values[0], values.at(-1)],
              aligned: marks.length === values.length,
              enoughLabels: labels.length >= (axis.width >= 300 ? 3 : 2),
              bad: bad.map(node => node.textContent),
            };
          }, domain);
          expect.soft(result, id + " chart " + (i + 1)).toEqual({ ends: domain, aligned: true, enoughLabels: true, bad: [] });
        }
      }
    });
  }
}
