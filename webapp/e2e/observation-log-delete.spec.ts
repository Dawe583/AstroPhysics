import { expect, test, type Page } from "./fixtures";
import { noHorizontalScroll } from "./helpers";

const common = { object: "M31", telescope: "Newton 150/750", result: "úspěch", conditions: "clear" };
const first = { ...common, id: "a", date: "2026-03-07", note: "Visit A" };
const second = { ...common, id: "b", date: "2026-03-08", note: "Visit B" };

async function importVisits(page: Page, language: string, observations: typeof first[]) {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
  await page.goto("/settings");
  const en = language === "en";
  const picker = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: en ? "Import data" : "Importovat data", exact: true }).press("Enter");
  await (await picker).setFiles({
    name: "visits.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ schemaVersion: 3, observations })),
  });
  await expect(page.getByText(en ? "Import completed successfully." : "Import proběhl v pořádku.")).toBeVisible();
  await page.goto("/research?tab=pozorovani");
  const actions = page.getByRole("button", { name: en ? /Delete observation record/ : /Smazat záznam pozorování/ });
  await expect(actions).toHaveCount(observations.length);
  return actions;
}

for (const language of ["cs", "en"] as const) {
  const en = language === "en";
  test(language + ": confirm the right observing night and leave focus off the next trash button", async ({ page }) => {
    const actions = await importVisits(page, language, [first, second]);
    const night = en ? /8 March 2026/ : /8\. března 2026/;
    await expect(actions.first()).toHaveAccessibleName(night);
    const prompts: string[] = [];
    page.on("dialog", async dialog => {
      prompts.push(dialog.message());
      if (prompts.length === 1) await dialog.dismiss();
      else await dialog.accept();
    });
    await actions.first().press("Enter");
    await expect(actions.first()).toBeFocused();
    await expect(actions).toHaveCount(2);
    await page.keyboard.press("Enter");
    expect(prompts).toEqual([prompts[0], prompts[0]]);
    expect(prompts[0]).toMatch(night);
    expect(prompts[0]).toMatch(/M31.*Newton 150\/750/);
    await expect(page.getByRole("heading", { name: /^M31/ })).toBeFocused();
    await page.reload();
    await expect(actions).toHaveCount(1);
    await expect(page.getByText("Visit A")).toBeVisible();
    await actions.first().press("Enter");
    await expect(page.getByLabel(en ? "Date" : "Datum", { exact: true })).toBeFocused();
    await expect(actions).toHaveCount(0);
  });

  test(language + ": shared IDs survive file import, unrelated deletion and reload", async ({ page }) => {
    const shared = [{ ...first, date: "" }, { ...second, id: first.id }];
    const actions = await importVisits(page, language, [...shared, { ...first, id: "ok", object: "Vega", note: "C" }]);
    const warning = en ? /shares an ID/ : /sdílí ID/;
    for (const action of [actions.first(), actions.last()]) {
      await expect(action).toBeDisabled();
      await expect(action).toHaveAccessibleDescription(warning);
    }
    await expect(actions.last()).toHaveAccessibleName(en ? /No date/ : /Bez data/);
    await expect(page.getByText(warning).first()).toBeVisible();
    await noHorizontalScroll(page);
    page.once("dialog", dialog => dialog.accept());
    await page.getByRole("button", { name: /Vega/ }).press("Enter");
    await expect(actions).toHaveCount(2);
    await page.reload();
    await expect(actions).toHaveCount(2);
    for (const { note } of shared) await expect(page.getByText(note)).toBeVisible();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("astrophysics-dashboard-v3")!).observations);
    expect(saved).toEqual(shared);
  });
}
