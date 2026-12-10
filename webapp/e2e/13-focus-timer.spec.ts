import { test, expect } from "./fixtures";

test.use({ serviceWorkers: "block" });

for (const state of [
  { name: "pozastavený", left: 123, running: false, elapsed: 60, expected: "02:03" },
  { name: "běžící", left: 123, running: true, elapsed: 60, expected: "01:03" },
  { name: "vypršelý", left: 30, running: true, elapsed: 60, expected: "00:00" },
]) {
  test(`časovač obnoví ${state.name} stav`, async ({ page }) => {
    // install() alone lets Date.now() progress in real time during page load
    // (measured: ~5s mount delay under load -> elapsed 65s -> running case
    // rendered 00:58 instead of 01:03). pauseAt() was tried first but failed:
    // all 3 cases hung on the loading shell ("Načítání stránky" in the
    // error-context snapshots, expected text never found within 5s) because
    // boot never completes with timers paused. Fallback: setFixedTime()
    // pins Date.now() to T0 forever while timers keep running in real time,
    // so elapsed-at-mount is exactly 60s no matter how long mount takes.
    await page.clock.install({ time: new Date("2026-12-10T12:00:00.000Z") });
    await page.clock.setFixedTime(new Date("2026-12-10T12:00:00.000Z"));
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
