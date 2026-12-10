import { test, expect } from "./fixtures";

test.use({ serviceWorkers: "block" });

for (const state of [
  { name: "pozastavený", left: 123, running: false, elapsed: 60, expected: "02:03" },
  { name: "běžící", left: 123, running: true, elapsed: 60, expected: "01:03" },
  { name: "vypršelý", left: 30, running: true, elapsed: 60, expected: "00:00" },
]) {
  test(`časovač obnoví ${state.name} stav`, async ({ page }) => {
    // Frozen clock installed before the init script: Date.now() in the seed
    // below returns the mocked time, so elapsed-at-mount is exact (60s) no
    // matter how long mount takes, and the 1s interval never ticks the
    // display during assertion polling. No tick: no case needs progression.
    await page.clock.install({ time: new Date("2026-12-10T12:00:00.000Z") });
    await page.addInitScript((s) => {
      localStorage.setItem("astrophysics-focus-timer-v1", JSON.stringify({
        mode: "focus", left: s.left, running: s.running,
        savedAt: Date.now() - s.elapsed * 1000, doneToday: 2,
      }));
    }, state);
    await page.goto("/studies");
    await expect(page.getByText(state.expected, { exact: true }).first()).toBeVisible();
  });
}
