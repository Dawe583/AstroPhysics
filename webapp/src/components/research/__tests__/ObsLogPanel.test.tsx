import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useI18n } from "@/lib/i18n/store";
import type { Observation } from "@/lib/research/types";
import { useDashboard } from "@/store";
import ObsLogPanel from "../ObsLogPanel";

const previous = useDashboard.getState().observations;
const observation = (id: string, date = "2026-03-07"): Observation => ({
  id, date, object: "M31", telescope: "Newton 150/750", conditions: "jasno", result: "úspěch",
});

afterEach(() => {
  cleanup();
  useDashboard.setState({ observations: previous });
  useI18n.setState({ language: "cs" });
  vi.restoreAllMocks();
});

describe("Observation log deletion", () => {
  it("distinguishes repeat visits even with the same object, night and telescope", () => {
    useDashboard.setState({ observations: [observation("a"), observation("b"), observation("c", "2026-03-08")] });
    render(<ObsLogPanel />);
    const buttons = screen.getAllByRole("button", { name: /Smazat záznam pozorování M31/ });
    expect(buttons).toHaveLength(3);
    expect(new Set(buttons.map(b => b.getAttribute("aria-label"))).size).toBe(3);
    expect(buttons[0]).toHaveAccessibleName(/8\. března 2026.*Newton 150\/750/);
    expect(buttons[1]).toHaveAccessibleName(/7\. března 2026.*#2/);
  });

  it("names the exact observation on cancel and deletes only the selected entry when confirmed", () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
    useI18n.setState({ language: "en" });
    useDashboard.setState({ observations: [observation("a"), observation("b", "2026-03-08")] });
    render(<ObsLogPanel />);
    const action = screen.getAllByRole("button", { name: /Delete observation record M31/ })[1];
    action.focus();
    fireEvent.click(action);
    expect(confirm).toHaveBeenCalledWith(expect.stringMatching(/M31.*7 March 2026.*Newton 150\/750.*#2\?/));
    expect(action).toHaveFocus();
    expect(useDashboard.getState().observations).toHaveLength(2);
    fireEvent.click(action);
    expect(useDashboard.getState().observations.map(o => o.id)).toEqual(["b"]);
    expect(screen.getByRole("heading", { name: /^M31/ })).toHaveFocus();
  });

  it("focuses the next observation after deletion, then the date input when the list is empty", () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    useDashboard.setState({ observations: [observation("a"), { ...observation("b"), object: "M42" }] });
    render(<ObsLogPanel />);
    fireEvent.click(screen.getByRole("button", { name: /Smazat záznam pozorování M31/ }));
    expect(screen.getByRole("heading", { name: /^M42/ })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: /Smazat záznam pozorování M42/ }));
    expect(screen.getByLabelText("Datum")).toHaveFocus();
  });

  it("does not pass a shared imported ID to a store action that would delete both records", () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
    const records = [observation("duplicate"), observation("duplicate", "2026-03-08"), observation("safe")];
    useDashboard.setState({ observations: records });
    render(<ObsLogPanel />);
    const buttons = screen.getAllByRole("button", { name: /Smazat záznam pozorování/ });
    fireEvent.click(buttons[0]);
    expect(useDashboard.getState().observations).toEqual(records);
    expect(confirm).not.toHaveBeenCalled();
    expect(buttons[0]).toBeDisabled();
    expect(buttons[1]).toBeDisabled();
    expect(buttons[2]).toBeEnabled();
    expect(screen.getAllByText(/stejné ID/)).toHaveLength(2);
  });
});
