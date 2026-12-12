import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fireEvent, render, screen } from "@testing-library/react";
import { useReducedMotion } from "framer-motion";
import { beforeEach, describe, expect, it, vi } from "vitest";
import HrDiagram from "../HrDiagram";
import MassRadiusPanel from "../MassRadiusPanel";
import { useI18n } from "@/lib/i18n/store";

const plateCss = () => readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "../../../styles/stellar-plate.css"), "utf8");

/** The full text of one top-level @media block, found by brace matching. */
function mediaBlock(css: string, query: string): string {
  const start = css.indexOf(`@media (${query})`);
  if (start === -1) return "";
  let depth = 0;
  for (let i = css.indexOf("{", start); i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}" && --depth === 0) return css.slice(start, i + 1);
  }
  return "";
}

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
    useI18n.setState({ language: "cs" });
  });

  it("framer-motion reports the reduced-motion preference", () => {
    render(<ReducedProbe />);
    expect(screen.getByTestId("reduced-probe")).toHaveTextContent("true");
  });

  it("HrDiagram plate has no running animation under reduced motion", () => {
    const { container } = render(<HrDiagram />);
    expect(screen.getByRole("img", { name: /HR diagram/ })).toBeInTheDocument();

    const slider = screen.getByRole("slider", { name: "Hvězda podle teploty" });
    const start = Number(slider.getAttribute("aria-valuenow"));
    const max = Number(slider.getAttribute("aria-valuemax"));
    expect(slider).toHaveAttribute("tabindex", "0");
    expect(start).toBeGreaterThanOrEqual(1);
    expect(max).toBeGreaterThan(start);
    expect(slider.getAttribute("aria-valuetext")).toContain("Slunce");

    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(Number(slider.getAttribute("aria-valuenow"))).toBe(start + 1);
    fireEvent.keyDown(slider, { key: "End" });
    expect(Number(slider.getAttribute("aria-valuenow"))).toBe(max);

    expect(container.querySelector(".stellar-sight")).not.toBeNull();
    for (const el of container.querySelectorAll<HTMLElement>("[style]")) {
      expect(el.style.animation).toBe("");
      expect(el.style.transition).toBe("");
    }

    const css = plateCss();
    const animate = mediaBlock(css, "prefers-reduced-motion: no-preference");
    expect(animate).toContain(".stellar-sight { animation: stellar-focus");
    expect(css.replace(animate, "")).not.toMatch(/animation:/);
  });

  it("HrDiagram keeps filters interactive", () => {
    render(<HrDiagram />);
    const all = screen.getByRole("button", { name: /Všechny hvězdy/ });
    expect(all).toHaveAttribute("aria-pressed", "true");
    const dwarfsFilter = screen.getByRole("button", { name: /Bílí trpaslíci/ });
    const count = Number(dwarfsFilter.querySelector("b")?.textContent);
    fireEvent.click(dwarfsFilter);
    expect(dwarfsFilter).toHaveAttribute("aria-pressed", "true");
    expect(all).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("slider", { name: "Hvězda podle teploty" })).toHaveAttribute("aria-valuemax", String(count));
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
