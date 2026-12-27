import { test, expect } from "./fixtures";
test.use({reducedMotion:"reduce", viewport:{width:390,height:844}});

test("Star map selects, pans, zooms and searches by HIP", async ({page})=>{
  await page.goto("/sky");
  const map=page.locator(".sky-window canvas");
  const search=page.getByRole("searchbox");
  await search.fill("Sirius");
  await search.press("Enter");
  await expect(page.locator(".sky aside h2")).toHaveText("Sirius");
  await page.getByRole("button",{name:"Přiblížit",exact:true}).click();
  await expect(page.locator(".sky-scale")).toHaveText("1.35×");
  await map.press("ArrowRight");
  await search.fill("HIP 11767");
  await search.press("Enter");
  await expect(page.locator(".sky aside h2")).toHaveText("Polaris");
  await page.getByRole("button",{name:"Souhvězdí",exact:true}).click();
  await expect(page.getByRole("button",{name:"Souhvězdí",exact:true})).toHaveAttribute("aria-pressed","false");
  await page.getByRole("button",{name:"Výchozí pohled",exact:true}).click();
  await expect(page.locator(".sky-scale")).toHaveText("1.00×");
  const bounds=await map.boundingBox();
  if(!bounds)throw Error("Missing chart");
  // Betelgeuse in the initial equatorial view.
  await map.click({position:{x:bounds.width*.449,y:bounds.height/2-bounds.width*.214}});
  await expect(page.locator(".sky aside h2")).toHaveText("Betelgeuse");
});

test("3D lightbox supports keyboard rotation, playback and escape", async ({page})=>{
  const errors:string[]=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto("/viz");
  const open=page.getByRole("button",{name:/Otevřít 3D model/});
  await open.click();
  const dialog=page.getByRole("dialog");
  const canvas=dialog.locator("canvas[data-ready=true]");
  await expect(canvas).toBeVisible();
  await canvas.press("ArrowLeft");
  await dialog.getByRole("button",{name:"Přiblížit"}).click();
  await dialog.getByRole("button",{name:"Přehrát"}).click();
  await dialog.getByRole("button",{name:"Pozastavit"}).click();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(open).toBeFocused();
  expect(errors).toEqual([]);
});
