import { cloneElement, type ReactElement } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("recharts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("recharts")>();
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: ReactElement }) => cloneElement(children, { width: 640, height: 320 } as Record<string, number>),
  };
});

import HrDiagram from "../HrDiagram";
import LightCurveAnalyzer from "../LightCurveAnalyzer";
import MassRadiusPanel from "../MassRadiusPanel";
import OrbitPanel from "../OrbitPanel";
import SpectrumExplorer from "../SpectrumExplorer";
import TessLightCurvePanel from "../TessLightCurvePanel";

describe("chart accessibility", () => {
  it("names the mass-radius chart and exposes its data table", () => {
    render(<MassRadiusPanel />);
    expect(screen.getByRole("img", { name: /Diagram hmotnost–poloměr/ })).toBeInTheDocument();
    const region = screen.getByRole("region", { name: "Vybrané řádky (textová alternativa)" });
    expect(within(region).getAllByRole("row").length).toBeGreaterThan(1);
  });

  it("names the orbit chart and exposes its data table", () => {
    render(<OrbitPanel />);
    expect(screen.getByRole("img", { name: /Země v ohnisku/ })).toBeInTheDocument();
    const region = screen.getByRole("region", { name: "Tabulka vzorků dráhy" });
    expect(within(region).getAllByRole("row").length).toBeGreaterThan(5);
  });

  it("names the TESS light curve and exposes its sampled data table", () => {
    render(<TessLightCurvePanel />);
    expect(screen.getByRole("img", { name: /Světelná křivka L 98-59/ })).toBeInTheDocument();
    const region = screen.getByRole("region", { name: "Tabulka hodnot (textová alternativa)" });
    expect(within(region).getAllByRole("row").length).toBeGreaterThan(10);
  });

  it("names the spectrum chart and exposes a sampled data table", () => {
    render(<SpectrumExplorer />);
    expect(screen.getByRole("img", { name: "Průzkumník spektra (Planck + čáry)" })).toBeInTheDocument();
    const region = screen.getByRole("region", { name: "Tabulka hodnot: Průzkumník spektra (Planck + čáry)" });
    expect(within(region).getAllByRole("columnheader").map((c) => c.textContent)).toEqual(["λ [nm]", "intenzita"]);
    expect(within(region).getAllByRole("row")).toHaveLength(61);
  });

  it("names the light curve analyzer chart and exposes a sampled data table", () => {
    render(<LightCurveAnalyzer />);
    expect(screen.getByRole("img", { name: "Analyzér světelných křivek (tranzit exoplanety)" })).toBeInTheDocument();
    const region = screen.getByRole("region", { name: "Tabulka hodnot: Analyzér světelných křivek (tranzit exoplanety)" });
    expect(within(region).getAllByRole("columnheader").map((c) => c.textContent)).toEqual(["čas", "tok"]);
    expect(within(region).getAllByRole("row")).toHaveLength(61);
  });

  it("names the HR diagram, exposes filter state and legends every class", () => {
    render(<HrDiagram />);
    expect(screen.getByRole("img", { name: /HR diagram/ })).toBeInTheDocument();
    const all = screen.getByRole("button", { name: "Vše" });
    expect(all).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Červení obři" }));
    expect(screen.getByRole("button", { name: "Červení obři" })).toHaveAttribute("aria-pressed", "true");
    expect(all).toHaveAttribute("aria-pressed", "false");
    expect(screen.getAllByText("Hlavní posloupnost").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Bílí trpaslíci").length).toBeGreaterThan(0);
    const region = screen.getByRole("region", { name: "Tabulka hodnot HR diagramu" });
    expect(within(region).getAllByRole("row").length).toBeGreaterThan(1);
  });
});
