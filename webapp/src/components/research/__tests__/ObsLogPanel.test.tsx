import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { restoreBackup, STORAGE_KEY, useDashboard } from "@/store";
import ObsLogPanel from "../ObsLogPanel";

const before = useDashboard.getState();
const backup = `${STORAGE_KEY}.pre-restore`;
const visit = (id: string, note: string) => ({
  id, object: "M31", date: "2026-03-08", telescope: "80 mm", conditions: "clear", result: "úspěch" as const, note,
});

afterEach(() => {
  cleanup();
  useDashboard.setState(before, true);
  localStorage.removeItem(backup);
  vi.restoreAllMocks();
});

it("never deletes multiple restored observations for one ID, even through the store", () => {
  const observations = [visit("shared", "A"), visit("shared", "B"), visit("single", "C")];
  const source = JSON.stringify({ observations });
  localStorage.setItem(backup, source);
  expect(restoreBackup()).toEqual({ ok: true });
  const restored = useDashboard.getState();
  expect(restored.observations).toEqual(observations);
  restored.deleteObservation("shared");
  expect(useDashboard.getState()).toBe(restored);
  restored.deleteObservation("single");
  expect(useDashboard.getState().observations).toEqual(observations.slice(0, 2));
  expect(localStorage.getItem(backup)).toBe(source);
});

it("distinguishes identical observations by visible position, then focuses the previous heading", () => {
  const visits = [visit("first", "A"), visit("last", "B")];
  useDashboard.setState({ observations: visits });
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
  render(<ObsLogPanel onChange={vi.fn()} />);
  const buttons = screen.getAllByRole("button", { name: /Smazat záznam pozorování M31/ });
  expect(buttons[0]).toHaveAccessibleName(/#1/);
  expect(buttons[1]).toHaveAccessibleName(/#2/);
  fireEvent.click(buttons[1]);
  expect(confirm).toHaveBeenCalledWith(expect.stringContaining("#2"));
  expect(useDashboard.getState().observations).toEqual([visits[0]]);
  expect(screen.getByRole("heading", { name: /M31/ })).toHaveFocus();
});

it("does not apply an old confirmation to a replaced observation", () => {
  useDashboard.setState({ observations: [visit("one", "Original")] });
  const replacement = visit("one", "Replacement");
  vi.spyOn(window, "confirm").mockImplementation(() => {
    useDashboard.setState({ observations: [replacement] });
    return true;
  });
  render(<ObsLogPanel onChange={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: /Smazat záznam pozorování M31/ }));
  expect(useDashboard.getState().observations).toEqual([replacement]);
});
