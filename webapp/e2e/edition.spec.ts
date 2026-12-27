import { test, expect } from "./fixtures";
test.use({ viewport:{width:390,height:844},reducedMotion:"reduce" });
test("flat cover and interactive gallery",async({page})=>{
  await page.goto("/");
  await expect(page.locator(".cover img")).toBeVisible();
  expect(await page.locator(".skycard>svg").evaluate(e=>e.clientWidth)).toBeGreaterThan(100);
  await page.locator(".modelcard a").click();
  await page.locator(".model-list button").nth(1).click();
  await expect(page.locator(".showroom h2")).toHaveText("Spirální galaxie");
  await expect(page.locator(".showroom canvas[data-ready=true]")).toBeVisible();
});
test("local archive survives reload, filters and deletes",async({page})=>{
  await page.goto("/archive");
  await page.locator('input[type=file]').setInputFiles([{name:"sample.md",mimeType:"text/markdown",buffer:Buffer.from("Paper test")},{name:"log.csv",mimeType:"text/csv",buffer:Buffer.from("a,b")}]);
  await expect(page.locator(".papers canvas[data-ready=true]")).toBeVisible();
  await page.reload();
  await page.getByRole("searchbox").fill("sample");
  await expect(page.locator("pre")).toHaveText("Paper test");
  page.once("dialog",d=>d.accept());
  await page.getByRole("button",{name:"Smazat"}).click();
  await expect(page.locator("pre")).toHaveCount(0);
});
