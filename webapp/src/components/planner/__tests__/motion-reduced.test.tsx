import { fireEvent, render, screen } from "@testing-library/react";
import { useReducedMotion } from "framer-motion";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FocusTimer } from "../FocusTimer";
import { ProgressRing } from "../ProgressRing";
import { SuccessBurst } from "../SuccessBurst";
import { TaskKanban } from "../TaskKanban";
import { useDashboard } from "@/store";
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

const PLUS_PATH = "M5 12L19 12M12 5L12 19";
const CHECK_PATH = "M6 12L11 18L20 4";

describe("Planner widgets under reduced motion", () => {
  beforeEach(() => {
    mockReducedMotion();
    useI18n.setState({ language: "cs" });
    localStorage.clear();
  });

  it("framer-motion reports the reduced-motion preference", () => {
    render(<ReducedProbe />);
    expect(screen.getByTestId("reduced-probe")).toHaveTextContent("true");
  });

  it("ProgressRing skips the sweep and disables the stroke transition", () => {
    const { container } = render(<ProgressRing value={55} label="Postup" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "55");
    const ring = container.querySelectorAll("svg circle")[1] as SVGCircleElement;
    expect(ring.style.transition).toBe("none");
    const circumference = 2 * Math.PI * 55;
    expect(Number(ring.getAttribute("stroke-dashoffset"))).toBeCloseTo(circumference * 0.45, 5);
  });

  it("SuccessBurst renders the static check mark instead of the burst", () => {
    const { container } = render(<SuccessBurst active mark />);
    expect(container.querySelector("svg.lucide-check")).not.toBeNull();
    expect(container.querySelector("span.absolute")).toBeNull();
    expect(container.querySelectorAll("span").length).toBe(0);
  });

  it("SuccessBurst renders nothing with mark=false or active=false", () => {
    const { container, rerender } = render(<SuccessBurst active mark={false} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<SuccessBurst active={false} mark />);
    expect(container).toBeEmptyDOMElement();
  });

  it("TaskKanban draws final plus/check paths immediately", () => {
    useDashboard.setState({
      tasks: [
        { id: "rm-done", title: "Hotový úkol", done: true, priority: "high" },
        { id: "rm-todo", title: "Otevřený úkol", done: false, priority: "low" },
      ],
    });
    render(<TaskKanban />);
    const doneButton = screen.getByRole("button", { name: "Znovu otevřít úkol Hotový úkol" });
    expect(doneButton).toHaveAttribute("aria-pressed", "true");
    expect(doneButton.querySelector("path")?.getAttribute("d")).toBe(CHECK_PATH);
    const todoButton = screen.getByRole("button", { name: "Splnit úkol Otevřený úkol" });
    expect(todoButton).toHaveAttribute("aria-pressed", "false");
    expect(todoButton.querySelector("path")?.getAttribute("d")).toBe(PLUS_PATH);
  });

  it("TaskKanban toggles a task back to the plus path", () => {
    useDashboard.setState({
      tasks: [{ id: "rm-toggle", title: "Přepínaný úkol", done: true, priority: "medium" }],
    });
    render(<TaskKanban />);
    const button = screen.getByRole("button", { name: "Znovu otevřít úkol Přepínaný úkol" });
    fireEvent.click(button);
    expect(screen.getByRole("button", { name: "Splnit úkol Přepínaný úkol" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "Splnit úkol Přepínaný úkol" }).querySelector("path")?.getAttribute("d")).toBe(PLUS_PATH);
  });

  it("FocusTimer keeps the motion-safe scroll class and renders the timer", () => {
    const { container } = render(<FocusTimer />);
    const scroller = container.querySelector(".overscroll-x-contain");
    expect(scroller).not.toBeNull();
    expect(scroller?.className).toContain("motion-safe:scroll-smooth");
    expect(screen.getByRole("button", { name: /Start|Spustit/ })).toBeInTheDocument();
  });
});
