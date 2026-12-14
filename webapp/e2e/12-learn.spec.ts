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

test.describe("shared quiz topics", () => {
  test.use({ serviceWorkers: "block", viewport: { width: 320, height: 740 } });

  test("opens the right deck, keeps rating explicit and restores an empty deck on reload", async ({ page }) => {
    const saved = () => page.evaluate(() => localStorage.getItem("astrophysics.srs.v1"));
    const panel = page.locator("#neu-tabpanel-quiz");
    const reveal = panel.getByRole("button", { name: "Ukázat odpověď" });
    await page.goto("/learn?ref=before");
    await expect(panel.getByRole("button", { name: /^Vše \(/, pressed: true })).toBeVisible();
    await page.goto("/learn?ref=notes%2B1&tab=quiz&topic=black-holes&ref=class");
    await expect(panel.getByRole("button", { name: "Černé díry (2)", pressed: true })).toBeInViewport({ ratio: 0.95 });
    await expect(panel.getByRole("heading", { level: 3 })).toContainText("Schwarzschildův poloměr");
    await reveal.press("Enter");
    await expect(panel.getByRole("button", { name: "Znovu" })).toBeFocused();
    const fermi = panel.getByRole("button", { name: /^Fermi/ });
    await fermi.press("Space");
    await expect(fermi).toBeFocused();
    await expect(page).toHaveURL(/\/learn\?ref=notes%2B1&tab=quiz&topic=fermi&ref=class$/);
    await expect(panel.getByRole("heading", { level: 3 })).toContainText("Drakeova rovnice");
    await expect(reveal).toBeVisible();
    await page.keyboard.press("3");
    expect(await saved()).toBeNull();
    await reveal.press("Enter");
    await expect(panel.getByRole("button", { name: "Znovu" })).toBeFocused();
    expect(await saved()).toBeNull();
    await page.keyboard.press("3");
    const done = panel.getByRole("heading", { name: /Hotovo/ });
    await expect(done).toBeFocused();
    const progress = await saved();
    expect(JSON.parse(progress!).cards).toHaveProperty(["eq.drake"]);
    await page.reload();
    await expect(done).toBeVisible();
    await expect(fermi).toHaveText("Fermi (0)");
    await page.goBack();
    await expect(page).toHaveURL(/\/learn\?ref=before$/);
    await expect(panel.getByRole("button", { name: /^Vše \(/, pressed: true })).toBeVisible();
    expect(await saved()).toBe(progress);
  });

  test("explains an unknown topic in English and retains a new choice across tabs", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("astrophysics-language", "en"));
    await page.goto("/learn?topic=no-such-topic&ref=archive");
    const notice = page.getByRole("status").filter({ hasText: /topic in this link/i });
    await expect(notice).toBeVisible();
    const all = page.getByRole("button", { name: /^All \(/ });
    await expect(all).toHaveAttribute("aria-pressed", "true");
    await all.press("Enter");
    await expect(page).toHaveURL(/\/learn\?ref=archive&tab=quiz$/);
    await expect(notice).toHaveCount(0);
    const holes = page.getByRole("button", { name: /^Black holes/ });
    await holes.press("Enter");
    await expect(holes).toHaveAttribute("aria-pressed", "true");
    const first = page.getByRole("tab").first();
    await first.press("ArrowRight");
    await expect(page.getByRole("tab", { selected: true })).toHaveText("Glossary");
    await page.keyboard.press("Home");
    await expect(first).toBeFocused();
    await expect(holes).toHaveAttribute("aria-pressed", "true");
    await expect(page).toHaveURL(/\/learn\?ref=archive&tab=quiz&topic=black-holes$/);
    expect(await page.evaluate(() => localStorage.getItem("astrophysics.srs.v1"))).toBeNull();
  });
});

test.describe("scientific atlas", () => {
  test.use({ serviceWorkers: "block", reducedMotion: "reduce" });

  test("navigates just the lesson index, retains the quiz topic and leaves Back intact", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto("/learn?tab=quiz&topic=fermi");
    await expect(page.getByRole("button", { name: /^Fermi/, pressed: true })).toBeVisible();
    await page.goto("/learn?tab=atlas&topic=fermi&lesson=wormhole");
    const atlas = page.getByRole("tabpanel", { name: "Vědecký atlas" });
    const first = atlas.getByRole("button", { name: "Černá díra" });
    const second = atlas.getByRole("button", { name: "Červí díra" });
    const last = atlas.getByRole("button", { name: "Temná hmota" });
    await expect(second).toHaveAttribute("aria-pressed", "true");
    for (const [key, next] of [["End", last], ["ArrowRight", first], ["ArrowLeft", last], ["Home", first], ["ArrowRight", second]] as const) {
      await atlas.getByRole("button", { pressed: true }).press(key);
      await expect(next).toBeFocused();
      await expect(next).toHaveAttribute("aria-pressed", "true");
      await expect(next).toBeInViewport({ ratio: 1 });
      await expect(atlas.getByRole("article")).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    }
    await last.click();
    await expect(page).toHaveURL(/tab=atlas&topic=fermi&lesson=dark-matter$/);
    await page.reload();
    await expect(atlas.getByRole("heading", { level: 3 })).toContainText("Temná hmota");
    await atlas.locator("article:visible summary").press("Enter");
    await expect(atlas.locator("details[open]")).toHaveCount(1);
    await page.goBack();
    await expect(page).toHaveURL(/tab=quiz&topic=fermi$/);
    expect(await page.evaluate(() => localStorage.getItem("astrophysics.srs.v1"))).toBeNull();
  });

  test("distinguishes the measured M87* emission ring from the model lengths in English", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("astrophysics-language", "en"));
    await page.goto("/learn?tab=atlas");
    const lesson = page.getByRole("article");
    await expect(lesson).toHaveCount(1);
    await expect(lesson).toContainText(/42\s*±\s*3\s*μas/);
    await expect(lesson).toContainText(/emission ring/i);
    await expect(lesson.getByRole("figure")).toContainText(/not .*image/i);
    await expect(lesson.getByRole("link", { name: /EHT/ })).toHaveAttribute("href", "https://arxiv.org/abs/1906.11238");
    await expect(lesson.locator(".math-formula--display .katex-mathml")).toHaveCount(1);
    const radii = await lesson.locator("figure circle.plate-disc").evaluateAll(circles =>
      circles.map(circle => Number(circle.getAttribute("r"))));
    expect(radii[1] / radii[0]).toBeCloseTo(Math.sqrt(27) / 2, 5);
    await expect(lesson).not.toContainText("$");
    await expect(lesson.locator(".math-formula-fallback")).toHaveCount(0);
  });

  test("prints every lesson and restores the selected sheet on screen", async ({ page }) => {
    await page.goto("/learn?tab=atlas&lesson=dark-matter");
    const headings = page.locator(".lesson-sheet h3:visible");
    await expect(headings).toHaveCount(1);
    await page.emulateMedia({ media: "print" });
    await expect(headings).toHaveCount(3);
    await expect(page.locator(".lesson-index")).toBeHidden();
    await expect(page.locator(".lesson-sheet .math-formula--display .katex-html:visible")).toHaveCount(3);
    await page.emulateMedia({ media: "screen" });
    await expect(headings).toHaveCount(1);
    await expect(headings).toContainText("Temná hmota");
  });

  test("keeps all lesson text and source links inside the panel with 200% text", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.addInitScript(() => localStorage.setItem("astrophysics-language", "en"));
    await page.goto("/learn?tab=atlas");
    const panel = page.getByRole("tabpanel", { name: "Scientific atlas" });
    await expect(panel).toBeVisible();
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    for (const name of ["Black hole", "Wormhole", "Dark matter"]) {
      await panel.getByRole("button", { name }).click();
      const lesson = panel.getByRole("article");
      await expect(lesson.getByRole("heading", { level: 3 })).toContainText(name);
      await lesson.locator("summary").press("Enter");
      await expect(lesson.locator("details[open] .katex").first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(await lesson.evaluate(el => el.scrollWidth - el.clientWidth), name).toBeLessThanOrEqual(1);
    }
  });
});
