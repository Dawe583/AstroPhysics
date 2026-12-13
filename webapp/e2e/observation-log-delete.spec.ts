import { expect, test } from "./fixtures";
import { noHorizontalScroll } from "./helpers";

test("the keyboard confirmation identifies the observing night and moves focus to a safe target", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const key = "astrophysics-dashboard-v3";
    if (localStorage.getItem(key)) return;
    const obs = { object: "M31", telescope: "Newton 150/750", conditions: "jasno", result: "úspěch" };
    localStorage.setItem(key, JSON.stringify({ observations: [
      { ...obs, id: "earlier", date: "2026-03-07", note: "První noc" },
      { ...obs, id: "later", date: "2026-03-08", note: "Druhá noc" },
    ] }));
  });
  await page.goto("/research?tab=pozorovani");
  const actions = page.getByRole("button", { name: /Smazat záznam pozorování M31/ });
  await expect(actions).toHaveCount(2);
  await expect(actions.first()).toHaveAccessibleName(/8\. března 2026/);
  await expect(actions.last()).toHaveAccessibleName(/7\. března 2026/);
  await noHorizontalScroll(page);

  const prompts: string[] = [];
  page.on("dialog", async dialog => {
    prompts.push(dialog.message());
    if (prompts.length === 1) await dialog.dismiss();
    else await dialog.accept();
  });
  await actions.first().press("Enter");
  await expect(actions.first()).toBeFocused();
  await expect(actions).toHaveCount(2);
  await actions.first().press("Enter");
  expect(prompts).toHaveLength(2);
  expect(prompts[1]).toEqual(prompts[0]);
  expect(prompts[0]).toMatch(/M31.*8\. března 2026.*Newton 150\/750/);
  await expect(page.getByRole("heading", { name: /^M31/ })).toBeFocused();
  await expect(page.getByText("První noc")).toBeVisible();
  await expect(page.getByText("Druhá noc")).toHaveCount(0);

  await page.reload();
  await expect(actions).toHaveCount(1);
  await expect(actions.first()).toHaveAccessibleName(/7\. března 2026/);
  await actions.first().press("Enter");
  await expect(page.getByLabel("Datum", { exact: true })).toBeFocused();
  await expect(actions).toHaveCount(0);
  await noHorizontalScroll(page);
});

test("restored observations with shared IDs stay safe while unrelated records can still be logged", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("astrophysics-language", "en");
    const record = { id: "shared", telescope: "80 mm", conditions: "clear", result: "úspěch" };
    localStorage.setItem("astrophysics-dashboard-v3", JSON.stringify({ observations: [
      { ...record, date: "", object: "Vega" },
      { ...record, date: "2026-03-08", object: "M31" },
    ] }));
  });
  await page.goto("/research?tab=pozorovani");
  const shared = page.getByRole("button", { name: /Delete observation record Vega.*No date/ });
  await expect(shared).toBeDisabled();
  await expect(shared).toHaveAccessibleDescription(/Multiple records share this ID/);
  await expect(page.getByRole("button", { name: /Delete observation record M31/ })).toBeDisabled();

  await page.getByLabel("Date", { exact: true }).fill("2026-03-09");
  await page.getByRole("textbox", { name: "Observed object" }).fill("M42");
  await page.getByRole("button", { name: "Log observation" }).press("Enter");
  await expect(page.getByRole("button", { name: /Delete observation record M42.*9 March 2026/ })).toBeEnabled();
  await expect(shared).toBeDisabled();
  await expect(page.getByRole("button", { name: /Delete observation record/ })).toHaveCount(3);
  await noHorizontalScroll(page);
});
