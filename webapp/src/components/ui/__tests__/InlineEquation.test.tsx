import { act, render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MathText } from "../MathText";

describe("opt-in inline equation scrolling", () => {
  it("uses the widest unbreakable base, not total width, and preserves focus on refit", async () => {
    let resize = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal("ResizeObserver", class {
      constructor(callback: () => void) { resize = callback; }
      observe() {}
      disconnect = disconnect;
    });
    try {
      const { container, unmount } = render(<MathText scrollInline text={"A \\(x=2\\) B"} />);
      await waitFor(() => expect(container.querySelector(".katex-base")).not.toBeNull());
      const line = container.firstElementChild!;
      const formula = container.querySelector<HTMLElement>(".math-formula--inline")!;
      const base = formula.querySelector(".katex-base")!;
      Object.defineProperty(line, "clientWidth", { configurable: true, value: 150 });
      Object.defineProperty(base, "offsetWidth", { value: 175 });
      act(resize);
      expect(formula.tabIndex).toBe(0);
      expect(formula).toHaveAttribute("data-local-scroll");
      formula.focus();
      Object.defineProperty(line, "clientWidth", { value: 200 });
      act(resize);
      expect(formula).toHaveFocus();
      expect(formula).not.toHaveAttribute("data-local-scroll");
      expect(formula.tabIndex).toBe(-1);
      expect(formula.querySelector("math annotation")).toHaveTextContent("x=2");
      unmount();
      expect(disconnect).toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
