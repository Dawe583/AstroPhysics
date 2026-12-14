import { test, expect } from "./fixtures";

test("/research catalog filters verified papers and adds one to the library once", async ({ page }) => {
  await page.goto("/research");
  await page.getByRole("tab", { name: "Katalog publikací" }).click();

  const count = page.locator("#main-content").getByRole("status").filter({ hasText: /publikací/ });
  await expect(count).toContainText("281 z 281 publikací");

  const firstCard = page.locator("#main-content ul > li").first();
  const title = (await firstCard.getByRole("heading", { level: 3 }).innerText()).trim();

  await page.getByRole("textbox", { name: "Hledat v katalogu publikací" }).fill("planck");
  await expect(count).not.toContainText("281 z 281");

  await page.getByRole("textbox", { name: "Hledat v katalogu publikací" }).fill("");
  const chip = page.getByRole("group", { name: "Téma" }).getByRole("button").nth(1);
  const chipName = (await chip.innerText()).trim();
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "false");

  const add = page.locator("#main-content ul > li").first().getByRole("button", { name: "Přidat do knihovny" });
  await add.click();
  await expect(page.locator("#main-content ul > li").first().getByRole("button", { name: "V knihovně" })).toBeDisabled();

  await page.getByRole("tab", { name: "Knihovna" }).click();
  await expect(page.getByText(title, { exact: false }).first()).toBeVisible();

  expect(chipName.length).toBeGreaterThan(0);
});

test("/research catalog finds a paper by DOI and by arXiv ID", async ({ page }) => {
  await page.goto("/research");
  await page.getByRole("tab", { name: "Katalog publikací" }).click();

  const search = page.getByRole("textbox", { name: "Hledat v katalogu publikací" });
  const count = page.locator("#main-content").getByRole("status").filter({ hasText: /publikací/ });
  const firstCard = page.locator("#main-content ul > li").first();
  const title = "A direct empirical proof of the existence of dark matter";

  await search.fill("10.1086/508162");
  await expect(count).toHaveText("1 z 281 publikací");
  await expect(firstCard.getByRole("heading", { level: 3 })).toHaveText(title);
  const doi = firstCard.getByRole("link", { name: `DOI 10.1086/508162 · Zdroj: ${title}`, exact: true });
  const arxiv = firstCard.getByRole("link", { name: `arXiv astro-ph/0608407 · Zdroj: ${title}`, exact: true });
  await expect(doi).toHaveAttribute("href", "https://doi.org/10.1086/508162");
  await expect(arxiv).toHaveAttribute("href", "https://arxiv.org/abs/astro-ph/0608407");
  await expect(firstCard.locator("time")).toHaveAttribute("datetime", "2006");
  await doi.focus();
  await page.keyboard.press("Tab");
  await expect(arxiv).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(doi).toBeFocused();

  await search.fill("astro-ph/0608407");
  await expect(count).toHaveText("1 z 281 publikací");
  await expect(firstCard.getByRole("heading", { level: 3 })).toHaveText(title);
  await expect(firstCard.getByText("astro-ph/0608407", { exact: true })).toBeVisible();

  await search.fill("10.9999/neexistuje");
  await expect(count).toHaveText("0 z 281 publikací");
  await expect(page.getByText("Nic nenalezeno. Zkus jiný výraz nebo téma.")).toBeVisible();
});

test("/research contested paper keeps the sporné badge in the library after reload", async ({ page }) => {
  await page.goto("/research");
  await page.getByRole("tab", { name: "Katalog publikací" }).click();

  const title = "GW190521: A Binary Black Hole Merger with a Total Mass of 150 Solar Masses";
  await page.getByRole("textbox", { name: "Hledat v katalogu publikací" }).fill("2009.01075");

  const catalogCard = page.locator("#main-content ul > li").first();
  await expect(page.locator("#main-content ul > li")).toHaveCount(1);
  await expect(catalogCard.getByRole("heading", { level: 3 })).toHaveText(title);
  await expect(catalogCard.getByText("sporné", { exact: true })).toBeVisible();

  await catalogCard.getByRole("button", { name: "Přidat do knihovny" }).click();
  await expect(catalogCard.getByRole("button", { name: "V knihovně" })).toBeDisabled();

  await page.getByRole("tab", { name: "Knihovna" }).click();
  const libraryHeading = page.locator("#research-panel-knihovna").getByRole("heading", { level: 3, name: title });
  await expect(libraryHeading).toBeVisible();
  await expect(libraryHeading.locator("xpath=..").getByText("sporné", { exact: true })).toBeVisible();

  await page.reload();
  await page.getByRole("tab", { name: "Knihovna" }).click();
  const restoredHeading = page.locator("#research-panel-knihovna").getByRole("heading", { level: 3, name: title });
  await expect(restoredHeading).toBeVisible();
  await expect(restoredHeading.locator("xpath=..").getByText("sporné", { exact: true })).toBeVisible();
});

test("/research catalog source links expose unique accessible names", async ({ page }) => {
  await page.goto("/research");
  await page.getByRole("tab", { name: "Katalog publikací" }).click();

  const count = page.locator("#main-content").getByRole("status").filter({ hasText: /publikací/ });
  await page.getByRole("textbox", { name: "Hledat v katalogu publikací" }).fill("planck");
  await expect(count).not.toContainText("281 z 281");

  const cards = page.locator("#main-content ul > li");
  const cardCount = await cards.count();
  expect(cardCount).toBeGreaterThan(1);

  const names: string[] = [];
  for (let i = 0; i < cardCount; i++) {
    const card = cards.nth(i);
    const sources = card.getByRole("link");
    const title = (await card.getByRole("heading", { level: 3 }).innerText()).trim();
    expect(await sources.count()).toBeGreaterThan(0);
    for (const source of await sources.all()) {
      const label = (await source.textContent())!.trim();
      expect(label).toMatch(/^(DOI|arXiv) \S+$/);
      const name = `${label} · Zdroj: ${title}`;
      await expect(source).toHaveAccessibleName(name);
      names.push(name);
    }
  }

  expect(names.length).toBeGreaterThan(1);
  expect(new Set(names).size).toBe(names.length);
});
