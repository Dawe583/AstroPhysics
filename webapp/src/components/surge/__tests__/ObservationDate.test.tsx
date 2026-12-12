import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ObsLogPanel from "@/components/research/ObsLogPanel";
import { useDashboard } from "@/store";
import { EphemerisPanel } from "../EphemerisPanel";
import { NightPlannerPanel } from "../NightPlannerPanel";

describe("observation calendar dates", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it.each([
    ["Europe/Prague", "2026-01-01T23:15:00Z", "2026-01-02"],
    ["Europe/Prague", "2026-06-30T22:15:00Z", "2026-07-01"],
    ["Europe/Prague", "2026-03-28T22:15:00Z", "2026-03-28"],
    ["Europe/Prague", "2026-03-29T22:15:00Z", "2026-03-30"],
    ["America/Los_Angeles", "2026-01-01T00:15:00Z", "2025-12-31"],
  ])("opens all three inputs on the local day in %s at %s", (zone, instant, day) => {
    vi.stubEnv("TZ", zone);
    vi.useFakeTimers({ toFake: ["Date"], now: new Date(instant) });
    const before = useDashboard.getState().observations;
    render(<><NightPlannerPanel /><EphemerisPanel /><ObsLogPanel /></>);

    const dates = screen.getAllByLabelText("Datum");
    expect(dates).toHaveLength(3);
    for (const date of dates) expect(date).toHaveValue(day);
    expect(useDashboard.getState().observations).toBe(before);
  });

  it("rechecks the local day on Today without changing UTC twilight labels or logging a plan", () => {
    vi.stubEnv("TZ", "Europe/Prague");
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-31T22:55:00Z") });
    const before = useDashboard.getState().observations;
    render(<NightPlannerPanel />);
    const date = screen.getByLabelText("Datum");
    fireEvent.change(date, { target: { value: "2026-12-24" } });
    expect(date).toHaveValue("2026-12-24");

    vi.setSystemTime(new Date("2026-12-31T23:05:00Z"));
    fireEvent.click(screen.getByRole("button", { name: "Dnes" }));
    expect(date).toHaveValue("2027-01-01");
    expect(screen.getByText(/Soumrak: 2027-01-01 \d\d:\d\d UTC/)).toBeInTheDocument();
    expect(screen.getByText(/Rozednění: 2027-01-02 \d\d:\d\d UTC/)).toBeInTheDocument();
    expect(useDashboard.getState().observations).toBe(before);
  });
});
