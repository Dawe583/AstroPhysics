import { test, expect } from "./fixtures";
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

test("tab param: invalid or empty ?tab= falls back to quiz, valid deep link selects its tab", async ({ page }) => {
  await page.goto("/learn?tab=garbage");
  const quizTab = page.getByRole("tab", { name: "Kvízy" });
  await expect(quizTab).toHaveAttribute("aria-selected", "true");
  await expect(quizTab).toHaveAttribute("tabindex", "0");
  await expect(page.locator("#neu-tabpanel-quiz")).toBeVisible();
  await expect(page.locator("#neu-tabpanel-glossary")).toBeHidden();
  await expect(page.getByRole("tab", { selected: true })).toHaveCount(1);

  await page.goto("/learn?tab=");
  await expect(quizTab).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#neu-tabpanel-quiz")).toBeVisible();

  await page.goto("/learn?tab=timeline");
  const timelineTab = page.getByRole("tab", { name: "Časová osa" });
  await expect(timelineTab).toHaveAttribute("aria-selected", "true");
  await expect(timelineTab).toHaveAttribute("tabindex", "0");
  await expect(page.locator("#neu-tabpanel-timeline")).toBeVisible();
  await expect(page.locator("#neu-tabpanel-quiz")).toBeHidden();
  await expect(page.getByRole("tab", { selected: true })).toHaveCount(1);

  await timelineTab.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Koncepty" })).toHaveAttribute("aria-selected", "true");
});

test("focus: focus stays in the quiz card after reveal and after grade", async ({ page }) => {
  await page.goto("/learn");
  const panel = page.locator("#neu-tabpanel-quiz");
  const focusState = () => page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    return {
      isBody: !el || el === document.body,
      inQuiz: !!el?.closest("#neu-tabpanel-quiz"),
      tag: el?.tagName ?? null,
    };
  });

  const ledger = panel.getByRole("progressbar", { name: "Ohodnocené karty" });
  await expect(ledger).toHaveAttribute("aria-valuenow", "0");
  const reveal = panel.getByRole("button", { name: "Ukázat odpověď" });
  await reveal.focus();
  await page.keyboard.press("Enter");
  await expect(panel.getByRole("button", { name: "Dobře", exact: true })).toBeVisible();
  const afterReveal = await focusState();
  expect(afterReveal.isBody, "po odhalení odpovědi fokus spadl na body").toBe(false);
  expect(afterReveal.inQuiz, `fokus po odhalení není v kvízové kartě (${afterReveal.tag})`).toBe(true);

  const grade = panel.getByRole("button", { name: "Dobře", exact: true });
  await expect(grade).toHaveAccessibleDescription(/\+1 d/);
  expect(await page.evaluate(() => localStorage.getItem("astrophysics.srs.v1"))).toBeNull();
  await grade.focus();
  await page.keyboard.press("Enter");
  await expect(ledger).toHaveAttribute("aria-valuenow", "1");
  await expect(panel.getByRole("button", { name: "Ukázat odpověď" })).toBeVisible();
  const afterGrade = await focusState();
  expect(afterGrade.isBody, "po hodnocení fokus spadl na body").toBe(false);
  expect(afterGrade.inQuiz, `fokus po hodnocení není v kvízové kartě (${afterGrade.tag})`).toBe(true);

  // The single-card deck goes straight back to the same card after “again”.
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await panel.getByRole("button", { name: /^Fermi/ }).click();
  await expect(ledger).toHaveAttribute("aria-valuenow", "0");
  await reveal.press("Enter");
  await expect(panel.getByRole("button", { name: "Znovu", exact: true })).toHaveAccessibleDescription(/Na konec/);
  await page.keyboard.press("1");
  await expect(ledger).toHaveAttribute("aria-valuenow", "1");
  await reveal.press("Enter");
  await page.keyboard.press("3");
  await expect(panel.getByRole("heading", { name: /Hotovo/ })).toBeFocused();
  await expect(ledger).toHaveAttribute("aria-valuenow", "1");
});

test("live regions: quiz answer and grade are announced through persistent status spans", async ({ page }) => {
  await page.goto("/learn");
  const statuses = page.locator('#neu-tabpanel-quiz [role="status"]');
  await expect(statuses).toHaveCount(3);
  const answerStatus = statuses.nth(1);
  const gradeStatus = statuses.nth(2);
  await expect(answerStatus).toHaveText("");
  await expect(gradeStatus).toHaveText("");
  await expect(answerStatus).toHaveAttribute("aria-atomic", "true");

  const reveal = page.getByRole("button", { name: "Ukázat odpověď" });
  await reveal.focus();
  await page.keyboard.press("Enter");
  await expect(answerStatus).toContainText("Odpověď:");

  const grade = page.getByRole("button", { name: "Znovu", exact: true });
  await grade.focus();
  await page.keyboard.press("Enter");
  await expect(gradeStatus).toContainText("Hodnocení Znovu.");
  await expect(answerStatus).toHaveText("");
});

test("live regions [RED PIN]: glossary count is announced and empty search offers a clear action", async ({ page }) => {
  await page.goto("/learn?tab=glossary");
  const panel = page.locator("#neu-tabpanel-glossary");
  const input = page.getByRole("textbox", { name: "Hledat v glosáři" });
  await expect(input).toBeVisible();
  await expect(panel.getByRole("status")).toHaveCount(1);
  await input.fill("qqzzxx");
  await expect(panel.getByText(/^0 z \d+ pojmů$/)).toBeVisible();
  await expect(panel.getByRole("status")).toContainText("0 z");
  await expect(panel.getByRole("button", { name: /vymazat|zrušit|vyčistit/i })).toBeVisible();
});

test("live regions: timeline track change is announced with the filtered count", async ({ page }) => {
  await page.goto("/learn?tab=timeline");
  const panel = page.locator("#neu-tabpanel-timeline");
  await expect(panel.getByRole("button", { name: "Vše" })).toHaveAttribute("aria-pressed", "true");
  const before = await panel.locator("ol > li").count();
  expect(before).toBeGreaterThan(0);
  await expect(panel.getByRole("status")).toHaveCount(1);
  await panel.getByRole("button", { name: "Kosmologie" }).click();
  const after = await panel.locator("ol > li").count();
  expect(after).toBeGreaterThan(0);
  expect(after).toBeLessThan(before);
  await expect(panel.getByRole("status")).toContainText(String(after));
});

test("quiz link: keep the chosen deck visible after a reload and offer Today after the last grade", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/learn?from=today");
  const quiz = page.locator("#neu-tabpanel-quiz");
  const fermi = quiz.getByRole("button", { name: /^Fermi/ });
  const saved = () => page.evaluate(() => localStorage.getItem("astrophysics.srs.v1"));

  await fermi.press("Enter");
  await expect(fermi).toBeFocused();
  await expect(page).toHaveURL(url => url.searchParams.get("topic") === "Fermi" && url.searchParams.get("tab") === "quiz");
  await page.reload();
  await expect(fermi).toHaveAttribute("aria-pressed", "true");
  await expect(fermi).toBeInViewport({ ratio: 0.95 });
  await expect(quiz.getByRole("heading", { level: 3 })).toContainText("Drakeova rovnice");
  await quiz.getByRole("button", { name: "Ukázat odpověď" }).press("Enter");
  await expect(quiz.getByRole("button", { name: "Znovu" })).toBeFocused();
  expect(await saved()).toBeNull();

  await page.getByRole("tab", { name: "Glosář" }).click();
  await page.getByRole("tab", { name: "Kvízy" }).click();
  await expect(fermi).toHaveAttribute("aria-pressed", "true");
  await expect(quiz.getByRole("button", { name: "Dobře" })).toHaveCount(0);
  await quiz.getByRole("button", { name: "Ukázat odpověď" }).press("Enter");
  await page.keyboard.press("3");
  const done = quiz.getByRole("heading", { name: /Hotovo/ });
  await expect(done).toBeFocused();
  const review = await saved();
  expect(JSON.parse(review ?? "{}")).toMatchObject({ reviewCount: 1 });
  await page.reload();
  await expect(done).toBeVisible();
  await expect(fermi).toHaveAccessibleName("Fermi (0)");
  await quiz.getByRole("link", { name: /dnešní přehled/ }).press("Enter");
  await expect(page).toHaveURL(/\/prehled$/);
  await page.goBack();
  await expect(done).toBeVisible();
  await quiz.getByRole("button", { name: /^Vše \(/ }).click();
  await expect(page).toHaveURL(url => !url.searchParams.has("topic") && url.searchParams.get("from") === "today");
  await page.goto("/learn?tab=quiz&topic=unknown");
  await expect(quiz.getByText(/Téma z odkazu/)).toBeVisible();
  await expect(quiz.getByRole("button", { name: /^Vše \(/ })).toHaveAttribute("aria-pressed", "true");
  await expect(fermi).toHaveAccessibleName("Fermi (0)");
  expect(await saved()).toBe(review);
});
