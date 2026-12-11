import { readFile } from "node:fs/promises";
import { test, expect } from "./fixtures";

test.use({ viewport: { width: 390, height: 900 }, reducedMotion: "reduce" });

test("reproduces the displayed light curve from its downloaded README", async ({ page }) => {
  await page.goto("/lab");
  await page.getByRole("tab", { name: "Analýza dat" }).click();
  const upload = page.getByRole("button", { name: "Nahrát CSV" });
  await expect(upload).toBeVisible();
  await upload.focus();
  const [chooser] = await Promise.all([
    page.waitForEvent("filechooser"),
    page.keyboard.press("Enter"),
  ]);
  await chooser.setFiles({
    name: "measurements.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("time;mag\n3;12.3\n1;12.1\nbad;row\n2;12.2"),
  });
  await expect(page.getByText("Průměr: 12.200 mag", { exact: true })).toBeVisible();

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
  expect(report).not.toContain("bad;row");
  const csv = report.match(/^```csv\n([\s\S]+?)\n```$/m)?.[1];
  expect(csv).toBe("time,mag\n1,12.1\n2,12.2\n3,12.3");

  const editor = page.getByRole("textbox", { name: "CSV data světelné křivky" });
  await editor.fill("");
  await expect(exportButton).toBeDisabled();
  await expect(page.getByText("Podklady k reprodukci jsou připravené ke stažení.")).toHaveCount(0);
  await editor.fill(csv!);
  await expect(exportButton).toBeEnabled();
  await expect(page.getByText("Průměr: 12.200 mag", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
