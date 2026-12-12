import { cloneElement, type ReactElement } from "react";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("recharts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("recharts")>();
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: ReactElement }) => cloneElement(children, { width: 640, height: 320 } as Record<string, number>),
  };
});

import OverviewCharts from "../OverviewCharts";

const areaData = [{ name: "T1", hodnota: 1 }, { name: "T2", hodnota: 2 }];
const pieData = [
  { name: "Aktivní", value: 3, fill: "#111111" },
  { name: "Hotovo", value: 1, fill: "#222222" },
];

describe("overview charts accessibility", () => {
  it("names both charts and keeps a text alternative for their values", () => {
    render(<OverviewCharts areaData={areaData} pieData={pieData} total={4} />);
    expect(screen.getByRole("img", { name: "Postup studia" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Stav projektů" })).toBeInTheDocument();
    const areaRegion = screen.getByRole("region", { name: "Tabulka hodnot Postup studia" });
    expect(within(areaRegion).getAllByRole("row")).toHaveLength(3);
    const pieRegion = screen.getByRole("region", { name: "Tabulka hodnot Stav projektů" });
    expect(within(pieRegion).getAllByRole("row")).toHaveLength(3);
    expect(within(pieRegion).getAllByRole("cell")).toHaveLength(4);
  });

  it("shows an empty state instead of an empty pie", () => {
    render(<OverviewCharts areaData={[]} pieData={[]} total={0} />);
    expect(screen.getByRole("status")).toHaveTextContent("Žádné projekty k zobrazení.");
    expect(screen.getByRole("img", { name: "Postup studia" })).toBeInTheDocument();
  });
});
