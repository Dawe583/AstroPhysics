import { test, expect, type Locator } from "./fixtures";
import { noHorizontalScroll } from "./helpers";

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

async function point(element: Locator) {
  return element.evaluate((el) => {
    const { x, y, width, height } = el.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  });
}

test("a slide previews the target, commits once on release and cancels outside", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "CDP dispatches a real touch sequence");
  await page.goto("/tasks");
  const dock = page.getByTestId("dock-bar");
  const tasks = dock.locator('a[href="/tasks"]');
  const lab = dock.locator('a[href="/lab"]');
  const menu = page.getByTestId("dock-opener");
  await expect(tasks.locator(".dock-lens")).toBeVisible();
  const client = await page.context().newCDPSession(page);
  async function finger(
    type: "touchStart" | "touchMove" | "touchEnd",
    at?: { x: number; y: number },
  ) {
    await client.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: at ? [at] : [],
    });
  }
  const from = await point(tasks);
  const target = await point(lab);
  await finger("touchStart", from);
  await finger("touchMove", target);
  await expect(lab.locator(".dock-lens")).toBeVisible();
  await expect(tasks).toHaveAttribute("aria-current", "page");
  await finger("touchMove", { ...target, y: target.y - 130 });
  await finger("touchEnd");
  await expect(tasks.locator(".dock-lens")).toBeVisible();
  await expect(page).toHaveURL(/\/tasks$/);
  const previous = await page.evaluate(() => history.length);
  await finger("touchStart", await point(menu));
  await finger("touchMove", from);
  await finger("touchMove", target);
  await finger("touchEnd");
  await expect(lab).toHaveAttribute("aria-current", "page");
  await expect(page.getByTestId("menu-sheet")).toHaveCount(0);
  expect(await page.evaluate(() => history.length)).toBe(previous + 1);
  await page.goBack();
  await expect(tasks).toHaveAttribute("aria-current", "page");
});

test("raised Menu target opens the pin editor and reuses the saved lunar shortcut", async ({
  page,
}) => {
  await page.goto("/tasks");
  const sphere = page.locator(".dock-crown svg");
  await expect(sphere).toBeVisible();
  const box = await sphere.boundingBox();
  const nav = page.getByTestId("dock-bar");
  expect(box!.y).toBeLessThan((await nav.boundingBox())!.y);
  await page.touchscreen.tap(box!.x + box!.width / 2, box!.y + 9);
  const sheet = page.getByTestId("menu-sheet");
  await sheet.locator(".edit-dock").tap();
  await sheet.locator(".dock-slots button").nth(1).tap();
  await sheet.getByRole("button", { name: "Měsíční observatoř" }).tap();
  await sheet.locator(".edit-dock").tap();
  await sheet.locator(".sheet-close").tap();
  await page.reload();
  const moon = nav.getByRole("link").nth(1);
  await expect(moon).toHaveAttribute("href", "/moon");
  await moon.tap();
  await expect(moon).toHaveAttribute("aria-current", "page");
  await expect(moon.locator(".dock-lens")).toBeVisible();
});

test("finish and palette persist separately, classic and high contrast leave the base navigation intact", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("astrophysics-language", "en"),
  );
  await page.goto("/settings");
  const finish = page.getByRole("group", { name: "Surface finish" });
  const root = page.locator("html");
  const glass = page.locator(".dock-glass");
  const blur = () =>
    glass.evaluate((el) => getComputedStyle(el, "::before").backdropFilter);
  await expect(finish.getByRole("button", { name: "Glass" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(glass).toBeVisible();
  await expect.poll(blur).toContain("blur");
  await finish.evaluate(async (el) => {
    await document.fonts.ready;
    el.scrollIntoView({ block: "center", behavior: "instant" });
  });
  await finish.getByRole("button", { name: "Matte" }).tap();
  await expect(root).toHaveAttribute("data-finish", "matte");
  await page.getByRole("button", { name: "Aurora", exact: true }).tap();
  await expect(root).toHaveAttribute("data-palette", "aurora");
  await page.reload();
  await expect(root).toHaveAttribute("data-finish", "matte");
  await expect(root).toHaveAttribute("data-palette", "aurora");
  await expect.poll(blur).toBe("none");
  await finish.getByRole("button", { name: "Classic" }).tap();
  await expect(glass).toBeHidden();
  await expect(
    page.getByTestId("dock-opener").locator(":scope > svg"),
  ).toBeVisible();
  await finish.getByRole("button", { name: "Glass" }).tap();
  await page.getByRole("switch", { name: /high contrast/i }).tap();
  await expect(root).toHaveAttribute("data-high-contrast", "true");
  await expect(glass).toBeHidden();
  await expect(page.getByTestId("dock-opener")).toBeVisible();
});

test("large text, reduced motion and a bottom inset still allow all destinations", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 660 });
  await page.goto("/");
  await expect(page.locator(".world-strip")).toBeVisible();
  await page.evaluate(async () => {
    document.documentElement.style.fontSize = "200%";
    document.documentElement.style.setProperty("--sab", "34px");
    await document.fonts.ready;
  });
  const dock = page.getByTestId("dock-bar");
  await noHorizontalScroll(page);
  const bounds = await dock.boundingBox();
  expect(bounds!.height + bounds!.y).toBeLessThanOrEqual(660 - 34);
  await expect(dock.locator(".dock-crown svg")).toHaveCSS(
    "transition-duration",
    "0s",
  );
  await expect(dock.locator("a,button")).toHaveCount(5);
  await dock.locator('a[href="/tasks"]').tap();
  await expect(dock.locator('a[href="/tasks"] .dock-lens')).toBeVisible();
  await expect(page.getByRole("main")).toBeFocused();
});
