import { test, expect } from "@playwright/test";
import { collectConsoleErrors } from "./helpers";

test("learn page has single h1, h2 sections, no orphan h4/h5", async ({ page }) => {
  const { errors, pageErrors } = await collectConsoleErrors(page);
  await page.goto("/learn");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.locator("h1")).toContainText("Učení");
  expect(await page.locator("h2").count()).toBeGreaterThanOrEqual(1);
  expect(await page.locator("h5").count()).toBe(0);
  expect(errors, `console errors:\n${errors.join("\n")}`).toEqual([]);
  expect(pageErrors, `page errors:\n${pageErrors.join("\n")}`).toEqual([]);
});

test("tabs are wired: aria-controls + role=tabpanel + aria-labelledby", async ({ page }) => {
  await page.goto("/learn");
  await page.waitForSelector('[role="tab"]');
  const tabs = page.getByRole("tab");
  const n = await tabs.count();
  expect(n).toBeGreaterThan(1);
  for (let i = 0; i < n; i++) {
    const tab = tabs.nth(i);
    const controls = await tab.getAttribute("aria-controls");
    expect(controls, `tab ${i} aria-controls`).toBeTruthy();
    const panel = page.locator(`#${controls}`);
    await expect(panel, `panel for ${controls}`).toHaveAttribute("role", "tabpanel");
    const labelledby = await panel.getAttribute("aria-labelledby");
    expect(labelledby).toBe(await tab.getAttribute("id"));
  }
});

test("keyboard: ArrowRight moves + Home/End", async ({ page }) => {
  await page.goto("/learn");
  const first = page.getByRole("tab").first();
  await first.focus();
  await page.keyboard.press("ArrowRight");
  const selectedAfter = page.getByRole("tab", { selected: true });
  await expect(selectedAfter).not.toHaveAttribute("id", (await first.getAttribute("id")) ?? "");
  await page.keyboard.press("End");
  await expect(page.getByRole("tab").last()).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Home");
  await expect(page.getByRole("tab").first()).toHaveAttribute("aria-selected", "true");
});

test("no nested interactive <a><button>", async ({ page }) => {
  await page.goto("/learn");
  expect(await page.locator("a button").count()).toBe(0);
  expect(await page.locator("button a").count()).toBe(0);
});

test("no KaTeX fallback on /learn", async ({ page }) => {
  await page.goto("/learn");
  expect(await page.locator(".math-formula-fallback").count()).toBe(0);
  // walk tabs
  const tabs = page.getByRole("tab");
  const n = await tabs.count();
  for (let i = 0; i < n; i++) {
    await tabs.nth(i).click();
    expect(await page.locator(".math-formula-fallback").count(), `tab ${i}`).toBe(0);
  }
});

test("filter groups expose aria-pressed", async ({ page }) => {
  await page.goto("/learn");
  await page.waitForSelector("button[aria-pressed]");
  const pressed = page.locator("button[aria-pressed]");
  expect(await pressed.count()).toBeGreaterThan(0);
  const states = await pressed.evaluateAll((els) => els.map((e) => e.getAttribute("aria-pressed")));
  expect(states.some((s) => s === "true")).toBeTruthy();
  expect(states.some((s) => s === "false")).toBeTruthy();
});

test("graviton shows no fabricated mass zero", async ({ page }) => {
  await page.goto("/learn");
  await page.getByRole("tab", { name: "Částice" }).click();
  const body = await page.locator("body").innerText();
  expect(body).not.toContain("0 (predpověď)");
  expect(body.toLowerCase()).not.toContain("predpověď");
});
