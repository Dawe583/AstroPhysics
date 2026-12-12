import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useReducedMotion } from "framer-motion";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FocusTimer } from "../FocusTimer";
import { ProgressRing } from "../ProgressRing";
import { SuccessBurst } from "../SuccessBurst";
import { TaskKanban } from "../TaskKanban";
import { useDashboard } from "@/store";
import { useI18n } from "@/lib/i18n/store";
import type { Task } from "@/lib/types";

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

const TODAY = "2026-12-13";

function KanbanHarness() {
  const tasks = useDashboard((s) => s.tasks);
  return <TaskKanban tasks={tasks} today={TODAY} />;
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
    const tasks: Task[] = [
      { id: "rm-done", title: "Hotový úkol", done: true, priority: "high" },
      { id: "rm-todo", title: "Otevřený úkol", done: false, priority: "low" },
    ];
    render(<TaskKanban tasks={tasks} today={TODAY} />);
    const doneButton = screen.getByRole("button", { name: "Znovu otevřít úkol Hotový úkol" });
    expect(doneButton).toHaveAttribute("aria-pressed", "true");
    expect(doneButton.querySelector("path")?.getAttribute("d")).toBe(CHECK_PATH);
    const todoButton = screen.getByRole("button", { name: "Splnit úkol Otevřený úkol" });
    expect(todoButton).toHaveAttribute("aria-pressed", "false");
    expect(todoButton.querySelector("path")?.getAttribute("d")).toBe(PLUS_PATH);
  });

  it("TaskKanban toggles a task back to the plus path", async () => {
    useDashboard.setState({
      tasks: [{ id: "rm-toggle", title: "Přepínaný úkol", done: true, priority: "medium" }],
    });
    render(<KanbanHarness />);
    fireEvent.click(screen.getByRole("button", { name: "Znovu otevřít úkol Přepínaný úkol" }));
    const reopened = screen.getByRole("button", { name: "Splnit úkol Přepínaný úkol" });
    expect(reopened).toHaveAttribute("aria-pressed", "false");
    await waitFor(() => expect(reopened.querySelector("path")?.getAttribute("d")).toBe(PLUS_PATH));
  });

  it("FocusTimer keeps its burst static under reduced motion", async () => {
    localStorage.setItem(
      "astrophysics-focus-timer-v1",
      JSON.stringify({ mode: "focus", left: 1, running: true, savedAt: Date.now(), doneToday: 0 })
    );
    const alertSpy = vi.fn();
    vi.stubGlobal("alert", alertSpy);
    try {
      const { container } = render(<FocusTimer />);
      await waitFor(() => expect(alertSpy).toHaveBeenCalledTimes(1), { timeout: 3000 });
      expect(screen.getByText("Pauza 5")).toBeInTheDocument();
      expect(screen.getByText("05:00")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Start|Spustit/ })).toBeInTheDocument();
      expect(container.querySelector("svg.lucide-check")).not.toBeNull();
      expect(container.querySelector("span.absolute")).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
