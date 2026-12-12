import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LightcurveLab } from "../LightcurveLab";
import { OnboardingTour } from "../OnboardingTour";
import { SnrCalculator } from "../SnrCalculator";
import { SAMPLE_CSV } from "@/lib/surge";
import { useI18n } from "@/lib/i18n/store";

vi.mock("recharts", () => ({
  ResponsiveContainer: () => null,
  LineChart: () => null,
  Line: () => null,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: () => null,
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

describe("Surge components under reduced motion", () => {
  beforeEach(() => {
    mockReducedMotion();
    useI18n.setState({ language: "cs" });
    localStorage.clear();
  });

  it("framer-motion reports the reduced-motion preference", () => {
    render(<ReducedProbe />);
    expect(screen.getByTestId("reduced-probe")).toHaveTextContent("true");
  });

  it("SnrCalculator shows tactile values at rest and drops the field grow class", () => {
    const { container } = render(<SnrCalculator />);
    const values = Array.from(container.querySelectorAll(".tnum.inline-block"));
    expect(values.length).toBeGreaterThan(0);
    for (const value of values) {
      expect(value).toHaveStyle({ transform: "none" });
    }
    const fields = Array.from(container.querySelectorAll(".nm-input"));
    expect(fields.length).toBe(5);
    for (const field of fields) {
      expect(field.className).not.toContain("transition-transform");
      expect(field.className).not.toContain("focus-within:scale");
    }
  });

  it("LightcurveLab shows tactile values at rest and drops the textarea grow class", () => {
    const { container } = render(<LightcurveLab />);
    const textarea = screen.getByLabelText(/CSV/, { selector: "textarea" }) as HTMLTextAreaElement;
    expect(textarea.value).toBe(SAMPLE_CSV);
    expect(textarea.className).not.toContain("transition-transform");
    expect(textarea.className).not.toContain("focus:scale");
    const values = Array.from(container.querySelectorAll(".tnum.inline-block"));
    expect(values.length).toBeGreaterThan(0);
    for (const value of values) {
      expect(value).toHaveStyle({ transform: "none" });
    }
  });

  it("OnboardingTour keeps its panel and logo free of 3D offsets on every step", () => {
    localStorage.removeItem("surge-tour-done-v1");
    const { container } = render(
      <MemoryRouter>
        <OnboardingTour />
      </MemoryRouter>,
    );
    const assertStatic = () => {
      const panel = container.querySelector("[style*='preserve-3d']") as HTMLElement;
      expect(panel.getAttribute("style") ?? "").not.toMatch(/rotateX|translateY/);
      const logo = container.querySelector(".nm-glow-card") as HTMLElement;
      expect(logo.getAttribute("style") ?? "").not.toMatch(/rotateY/);
    };
    assertStatic();
    expect(screen.getByRole("link", { name: "Vyzkoušet" })).toHaveAttribute("href", "/prehled");
    for (let step = 0; step < 4; step += 1) {
      fireEvent.click(screen.getByRole("button", { name: "Další" }));
      assertStatic();
    }
    expect(screen.getByRole("link", { name: "Vyzkoušet" })).toHaveAttribute("href", "/research");
  });
});
