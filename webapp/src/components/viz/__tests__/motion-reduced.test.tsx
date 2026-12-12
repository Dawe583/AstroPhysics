import { fireEvent, render, screen } from "@testing-library/react";
import { useReducedMotion } from "framer-motion";
import { beforeEach, describe, expect, it, vi } from "vitest";
import HrDiagram from "../HrDiagram";
import MassRadiusPanel from "../MassRadiusPanel";
import { useI18n } from "@/lib/i18n/store";

const { scatterProps } = vi.hoisted(() => ({ scatterProps: [] as Record<string, unknown>[] }));

vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  ScatterChart: ({ children, role, "aria-label": ariaLabel }: { children?: React.ReactNode; role?: string; "aria-label"?: string }) => (
    <div role={role} aria-label={ariaLabel}>{children}</div>
  ),
  Scatter: (props: Record<string, unknown>) => {
    scatterProps.push(props);
    return null;
  },
  XAxis: () => null,
  YAxis: () => null,
  ZAxis: () => null,
  Tooltip: () => null,
  Legend: () => null,
  CartesianGrid: () => null,
  matchByDataKey: () => () => true,
}));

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

describe("Viz components under reduced motion", () => {
  beforeEach(() => {
    mockReducedMotion();
    scatterProps.length = 0;
    useI18n.setState({ language: "cs" });
  });

  it("framer-motion reports the reduced-motion preference", () => {
    render(<ReducedProbe />);
    expect(screen.getByTestId("reduced-probe")).toHaveTextContent("true");
  });

  it("HrDiagram disables chart series animation", () => {
    render(<HrDiagram />);
    expect(scatterProps.length).toBe(3);
    for (const props of scatterProps) {
      expect(props.isAnimationActive).toBe(false);
    }
    expect(screen.getByRole("img", { name: /HR diagram/ })).toBeInTheDocument();
  });

  it("HrDiagram keeps filters interactive", () => {
    render(<HrDiagram />);
    const filter = screen.getByRole("button", { name: "Bílí trpaslíci" });
    fireEvent.click(filter);
    expect(filter).toHaveAttribute("aria-pressed", "true");
  });

  it("MassRadiusPanel reveal has no initial offset", () => {
    const { container } = render(<MassRadiusPanel />);
    const reveal = container.querySelector("details .ap-table-scroll")?.parentElement;
    expect(reveal).not.toBeNull();
    expect(reveal?.getAttribute("style")).toBe("transform: none;");
    const rows = container.querySelectorAll("details tbody tr");
    expect(rows.length).toBeGreaterThan(0);
    fireEvent.click(container.querySelector("summary") as HTMLElement);
    const reopened = container.querySelector("details .ap-table-scroll")?.parentElement;
    expect(reopened?.getAttribute("style")).toBe("transform: none;");
  });
});
