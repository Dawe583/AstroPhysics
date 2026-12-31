import { test, expect } from "./fixtures";

test("ISS · mobile archive sky track, research note and site reset", async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.route("**/api/fleet", route=>route.fulfill({status:503}));
  await page.goto("/mission-control?norad=25544");
  const local = page.locator(".fleet-local");
  await local.locator("summary").click({timeout:30000});
  const planner = local.locator(".pass-planner");
  await planner.locator("button").first().click();
  await expect(planner.locator(".pass-sky")).toBeVisible({timeout:20000});
  await expect(planner.getByText(/ICS/)).toHaveCount(0);
  await planner.locator("button.save-finding").click();
  await expect(planner.locator('a[href="/research"]')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await local.locator("label > select").first().selectOption({label:"Brno"});
  await expect(local.locator("summary")).toContainText("Brno");
  await expect(local.locator(".pass-sky")).toHaveCount(0);
});
