import { expect, test } from "./fixtures";

test("private archive checks the key, joins chunks, locks and deletes", async ({page}) => {
  const parts = new Map<number, Buffer>();
  let id = "";
  await page.route("**/api/archive", async route => {
    const req = route.request();
    const headers = req.headers();
    if (headers.authorization !== "Bearer test-key") return route.fulfill({status:401});
    const part = Number(headers["x-part"]);
    if (req.method() === "PUT") {
      id = headers["x-file"];
      parts.set(part, req.postDataBuffer()!);
      return route.fulfill({status:204});
    }
    if (req.method() === "DELETE") {
      parts.clear();
      return route.fulfill({status:204});
    }
    if (headers["x-file"]) return route.fulfill({body:parts.get(part)!});
    if (!parts.has(0)) return route.fulfill({json:[]});
    const [name,size,lastModified] = JSON.parse(Buffer.from(id.split(".")[1],"base64url").toString());
    return route.fulfill({json:[{id,name,size,lastModified}]});
  });
  await page.goto("/archive");
  const key = page.locator('input[name="secret"]');
  await key.fill("invalid");
  await key.press("Enter");
  await expect(page.locator(".archive-access [role=alert]")).toBeVisible();
  const open = async () => {
    await key.fill("test-key");
    await key.press("Enter");
    await expect(page.locator(".archive-access strong")).toBeVisible();
  };
  await open();
  await page.locator("input[type=file]").setInputFiles({
    name:"example.txt", mimeType:"text/plain", buffer:Buffer.alloc(3145729, 97),
  });
  await expect(page.locator(".papers-preview pre")).toBeVisible();
  expect([...parts.keys()]).toEqual([1,0]);
  await page.locator(".archive-access button").click();
  await expect(page.locator(".papers-preview")).toHaveCount(0);
  await open();
  await expect(page.locator(".papers-preview h2")).toHaveText("example.txt");
  page.once("dialog", d => d.accept());
  await page.getByRole("button",{name:"Smazat"}).click();
  await expect(page.locator(".papers-preview")).toHaveCount(0);
  expect(parts.size).toBe(0);
});
