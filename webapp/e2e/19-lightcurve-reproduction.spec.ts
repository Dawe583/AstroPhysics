import { readFile } from "node:fs/promises";
import { test, expect } from "./fixtures";

test.use({ viewport: { width: 390, height: 900 }, reducedMotion: "reduce" });

test("reproduces the displayed light curve from its downloaded README", async ({ page }) => {
  await page.goto("/lab");
  await page.getByRole("tab", { name: "Analýza dat" }).click();
  const upload = page.getByRole("button", { name: "Nahrát CSV" });
  await expect(upload).toBeVisible();
  // Arm the chooser before focusing: a bare Enter can outrun the browser's event subscription.
  const pendingChooser = page.waitForEvent("filechooser");
  await upload.focus();
  await expect(upload).toBeFocused();
  await page.keyboard.press("Enter");
  const chooser = await pendingChooser;
  await chooser.setFiles({
    name: "measurements.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("time;mag\n3;12.3\n1;12.1\nbad;row\n2;12.2"),
  });
  await expect(page.getByText("Průměr: 12.200 mag", { exact: true })).toBeVisible();

  const omissions = "Vynecháno chybných řádků: 1. První chyba na řádku 4.";
  await expect(page.getByText(omissions, { exact: false })).toBeVisible();
  const exportButton = page.getByRole("button", { name: "Stáhnout podklady k reprodukci" });
  await exportButton.focus();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.keyboard.press("Enter"),
  ]);
  await expect(page.getByText("Podklady k reprodukci jsou připravené ke stažení.")).toBeVisible();
  expect(download.suggestedFilename()).toBe("svetelna-krivka-README.md");
  const report = await readFile(await download.path(), "utf8");
  expect(report).toContain("CSV z editoru");
  expect(report).toContain("12.200");
  expect(report).toContain(omissions);
  expect(report).not.toContain("bad;row");
  const csv = report.match(/^```csv\n([\s\S]+?)\n```$/m)?.[1];
  expect(csv).toBe("time,mag\n1,12.1\n2,12.2\n3,12.3");

  const editor = page.getByRole("textbox", { name: "CSV data světelné křivky" });
  await editor.fill("");
  await expect(exportButton).toBeDisabled();
  await expect(page.getByText("Podklady k reprodukci jsou připravené ke stažení.")).toHaveCount(0);
  await editor.fill(csv!);
  await expect(exportButton).toBeEnabled();
  await expect(page.getByText(omissions, { exact: false })).toHaveCount(0);
  await expect(page.getByText("Průměr: 12.200 mag", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("replays Czech decimal commas in English without including invalid rows", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("astrophysics-language", "en"));
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/lab?tab=analyza");
  const editor = page.getByRole("textbox", { name: "Light-curve CSV data" });
  await editor.fill("time;mag\n1,50;12,40\n1,25;12,50\n;12,55\nprivate;comment");
  const notice = "Skipped invalid rows: 2. First error on line 4.";
  await expect(editor).toHaveAccessibleDescription(/First error on line 4/);
  await expect(page.getByText("Mean: 12.450 mag", { exact: true })).toBeVisible();
  await expect(page.locator(".lab-statistics .katex-html")).toHaveText("σ");
  await expect(page.getByRole("img", { name: "Population standard deviation" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download reproduction notes" }).click(),
  ]);
  const report = await readFile(await download.path(), "utf8");
  expect(report).toContain(notice);
  expect(report).toContain("| Mean | 12.450 mag |");
  expect(report).not.toMatch(/private|12,55/);
  const csv = report.match(/^```csv\n([\s\S]+?)\n```$/m)?.[1];
  expect(csv).toBe("time,mag\n1.25,12.5\n1.5,12.4");
  await editor.fill(csv!);
  await expect(editor).not.toHaveAttribute("aria-describedby");
  await expect(page.getByText("Mean: 12.450 mag", { exact: true })).toBeVisible();
  await expect(page.getByRole("slider", { name: "Observation" })).toHaveAttribute("aria-valuetext", /1 \/ 2.*1\.25.*12\.5 mag/);
});
