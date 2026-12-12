import { fireEvent, render, screen } from "@testing-library/react";
import { useReducedMotion } from "framer-motion";
import { beforeEach, describe, expect, it, vi } from "vitest";
import OverviewCharts from "../OverviewCharts";
import { StudyHeatmap } from "../StudyHeatmap";
import { useI18n } from "@/lib/i18n/store";

function mockReducedMotion() {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

function ReducedProbe() {
  return <span data-testid="reduced-probe">{String(useReducedMotion())}</span>;
}

const WEEKS = [
  { id: 1, number: "1", title: "První", status: "done" as const },
  { id: 2, number: "2", title: "Druhý", status: "in-progress" as const },
  { id: 3, number: "3", title: "Třetí", status: "todo" as const },
];

describe("Widgets under reduced motion", () => {
  beforeEach(() => {
    mockReducedMotion();
    useI18n.setState({ language: "cs" });
  });

  it("framer-motion reports the reduced-motion preference", () => {
    render(<ReducedProbe />);
    expect(screen.getByTestId("reduced-probe")).toHaveTextContent("true");
  });

  it("OverviewCharts cards start without the vertical entrance offset", () => {
    const { container } = render(
      <OverviewCharts
        areaData={[{ name: "1", hodnota: 1 }, { name: "2", hodnota: 2 }]}
        pieData={[{ name: "Aktivní", value: 2, fill: "#6366f1" }]}
        total={2}
      />,
    );
    const cards = Array.from(container.querySelectorAll(".grid > div"));
    expect(cards.length).toBe(2);
    for (const card of cards) {
      expect(card.getAttribute("style") ?? "").not.toContain("translateY");
    }
    expect(screen.getByRole("heading", { name: "Postup studia" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Stav projektů" })).toBeInTheDocument();
    expect(container.querySelectorAll("tbody tr").length).toBeGreaterThan(0);
  });

  it("StudyHeatmap renders every status and never applies the tap scale", () => {
    const onToggle = vi.fn();
    const { container } = render(<StudyHeatmap weeks={WEEKS} onToggle={onToggle} />);
    expect(screen.getByTitle("Týden 1 — První (hotovo)")).toBeInTheDocument();
    expect(screen.getByTitle("Týden 2 — Druhý (probíhá)")).toBeInTheDocument();
    expect(screen.getByTitle("Týden 3 — Třetí (k udělání)")).toBeInTheDocument();
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain("week-keys");
    for (const el of container.querySelectorAll<HTMLElement>('[class*="scroll-smooth"]')) {
      expect(el.className).toContain("motion-safe:scroll-smooth");
    }
    const button = screen.getByTitle("Týden 1 — První (hotovo)");
    const before = button.getAttribute("style");
    fireEvent.pointerDown(button);
    expect(button.getAttribute("style")).toBe(before);
    expect(button.getAttribute("style") ?? "").not.toContain("scale");
    fireEvent.click(button);
    expect(onToggle).toHaveBeenCalledWith(1);
  });
});
