import { test, expect } from "./fixtures";

test("optical models fit a phone and reproduce the aligned Einstein ring", async ({page}) => {
  await page.setViewportSize({width:360,height:740});
  await page.goto("/workspace?tool=optics");
  await expect(page).toHaveTitle(/Výzkumná plocha|Research workspace/);
  const lab = page.locator(".work-tools");
  await expect(lab.locator("canvas")).toHaveCount(2);
  await lab.getByRole("button", {name:/Zarovnat|Align/}).click();
  await expect(lab.locator("output:visible")).toContainText("1.000 / -1.000");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("local two-page report supports embedded search and batch OCR", async ({page, context}) => {
  const report = await context.newPage();
  await report.setContent('<h1 style="break-after:page">Orion Nebula</h1><h1>Andromeda Galaxy</h1>');
  const buffer = await report.pdf();
  await report.close();
  await page.goto("/workspace");
  await page.locator(".work-pdf input[type=file]").setInputFiles({name:"test.pdf",mimeType:"application/pdf",buffer});
  const desk = page.locator(".pdfdesk");
  await desk.locator("input[type=search]").fill("Andromeda");
  await expect(desk.getByText("1 ×", {exact:false})).toBeVisible();
  await desk.getByRole("button",{name:/OCR zbývajících|OCR remaining/}).click();
  await expect(desk.locator(".scan-page [role=status]")).toContainText(/(?:strany|processed): 2/, {timeout:60000});
  await expect(desk.locator(".scan-page textarea")).toHaveValue(/Orion/i);
});
