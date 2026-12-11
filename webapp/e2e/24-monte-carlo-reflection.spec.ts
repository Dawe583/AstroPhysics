import { test, expect } from "./fixtures";

test.use({ serviceWorkers: "block" });

test("Week 6 Monte Carlo result is explicitly saved into the existing reflection note", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    if (sessionStorage.getItem("mc-reflection-seeded") === "yes") return;
    sessionStorage.setItem("mc-reflection-seeded", "yes");
    localStorage.setItem("astrophysics-language", "en");
    localStorage.setItem("astrophysics-dashboard-v3", JSON.stringify({
      notes: [
        {
          id: "weekly-reflection-6",
          title: "My Week 6 reflection",
          content: [
            "## Co jsem se naučil/a?",
            "",
            "Bayesův vztah spojuje pravděpodobnost a evidenci.",
            "",
            "## Kde jsem se zasekl/a?",
            "",
            "Odlišit náhodnou a systematickou chybu.",
            "",
            "## Co ukázal výpočet?",
            "",
            "Původní ruční poznámka zůstává.",
            "",
            "## Jaký je můj další krok?",
            "",
            "Porovnat opakované seedy.",
          ].join("\n"),
          date: "2026-12-10T00:00:00.000Z",
          tags: ["weekly-reflection", "week-6", "keep-this-tag"],
          pinned: true,
        },
        { id: "unrelated", title: "Other note", content: "Keep me", date: "2026-12-10T00:00:00.000Z", tags: [], pinned: false },
      ],
    }));
  });
  await page.goto("/studies", { waitUntil: "domcontentloaded" });

  const lab = page.getByRole("region", { name: "Odhadni π náhodnými body" });
  await expect(lab).toBeVisible();
  const save = lab.getByRole("button", { name: "Add result to Week 6 reflection" });
  await expect(save).toBeDisabled();

  const addHundred = lab.getByRole("button", { name: "Přidat 100 bodů" });
  await addHundred.click();
  await expect(lab.getByTestId("mc-samples")).toHaveText("100");
  await expect(save).toBeEnabled();
  const beforeSave = await page.evaluate(() => JSON.parse(localStorage.getItem("astrophysics-dashboard-v3") ?? "{}"));
  expect(beforeSave.notes[0].content).not.toContain("Monte Carlo π ·");

  await addHundred.focus();
  await page.keyboard.press("Tab");
  await expect(lab.getByRole("button", { name: "Restart se seedem" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(save).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(lab.getByTestId("mc-status")).toContainText("The result was written to the Week 6 reflection note.");

  const noteState = await page.waitForFunction(() => {
    const state = JSON.parse(localStorage.getItem("astrophysics-dashboard-v3") ?? "{}");
    return state.notes?.find((note: { id: string }) => note.id === "weekly-reflection-6")?.content.includes("Monte Carlo π · seed 42");
  });
  expect(await noteState.jsonValue()).toBe(true);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("astrophysics-dashboard-v3") ?? "{}").notes);
  expect(saved).toHaveLength(2);
  expect(saved[0]).toMatchObject({ title: "My Week 6 reflection", tags: ["weekly-reflection", "week-6", "keep-this-tag"], pinned: true });
  expect(saved[0].content).toContain("Původní ruční poznámka zůstává.");
  expect(saved[0].content).toContain("Monte Carlo π · seed 42; $N=100$; $K=");
  expect(saved[0].content).toContain("$\\sigma_{\\hat{\\pi}}=");
  expect(saved[1]).toMatchObject({ id: "unrelated", content: "Keep me" });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/research", { waitUntil: "domcontentloaded" });
  await page.goto("/studies", { waitUntil: "domcontentloaded" });
  const reflection = page.getByRole("region", { name: "Týdenní reflexe" });
  await reflection.getByLabel("Studijní týden").selectOption("6");
  const result = reflection.getByRole("textbox", { name: "Co ukázal výpočet?" });
  await expect(result).toHaveValue(/Monte Carlo π · seed 42/);
  await expect(reflection.locator(".katex-mathml").first()).toBeAttached();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);

  await page.goto("/studies", { waitUntil: "domcontentloaded" });
  const desktopLab = page.getByRole("region", { name: "Odhadni π náhodnými body" });
  await desktopLab.getByRole("button", { name: "Přidat 100 bodů" }).click();
  const saveAgain = desktopLab.getByRole("button", { name: "Add result to Week 6 reflection" });
  await expect(saveAgain).toBeEnabled();
  await saveAgain.click();
  const repeated = await page.evaluate(() => JSON.parse(localStorage.getItem("astrophysics-dashboard-v3") ?? "{}").notes[0].content);
  expect(repeated.match(/Monte Carlo π ·/g)).toHaveLength(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
});

test("Week 6 Monte Carlo result creates the reflection note when it does not exist", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("astrophysics-language", "en");
    localStorage.setItem("astrophysics-dashboard-v3", JSON.stringify({ notes: [] }));
  });
  await page.goto("/studies", { waitUntil: "domcontentloaded" });

  const lab = page.getByRole("region", { name: "Odhadni π náhodnými body" });
  await lab.getByRole("button", { name: "Přidat 100 bodů" }).click();
  await lab.getByRole("button", { name: "Add result to Week 6 reflection" }).click();
  await expect(lab.getByTestId("mc-status")).toContainText("The result was written to the Week 6 reflection note.");
  await page.waitForFunction(() => {
    const notes = JSON.parse(localStorage.getItem("astrophysics-dashboard-v3") ?? "{}").notes ?? [];
    return notes.some((note: { id: string; content: string }) => note.id === "weekly-reflection-6" && note.content.includes("Monte Carlo π · seed 42"));
  });

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("astrophysics-dashboard-v3") ?? "{}").notes);
  expect(saved).toHaveLength(1);
  expect(saved[0]).toMatchObject({ id: "weekly-reflection-6", tags: ["weekly-reflection", "week-6"], pinned: false });
  expect(saved[0].content).toContain("## Jaký je můj další krok?");
  expect(saved[0].content).toContain("Monte Carlo π · seed 42; $N=100$");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("Week 6 Monte Carlo save action and confirmation use the Czech copy", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("astrophysics-language", "cs");
    localStorage.setItem("astrophysics-dashboard-v3", JSON.stringify({ notes: [] }));
  });
  await page.goto("/studies", { waitUntil: "domcontentloaded" });

  const lab = page.getByRole("region", { name: "Odhadni π náhodnými body" });
  const save = lab.getByRole("button", { name: "Zapsat výsledek do reflexe týdne 6" });
  await expect(save).toBeDisabled();
  await lab.getByRole("button", { name: "Přidat 100 bodů" }).click();
  await save.click();
  await expect(lab.getByTestId("mc-status")).toContainText("Výsledek byl zapsán do poznámky týdenní reflexe 6.");
});
