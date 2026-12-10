import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import UnitConverter from "../UnitConverter";

describe("UnitConverter results", () => {
  it("announces each conversion result via aria-live polite", () => {
    const { container } = render(<UnitConverter />);
    const live = container.querySelectorAll('[aria-live="polite"]');
    expect(live).toHaveLength(3);
    for (const el of live) expect(el.textContent).toContain("=");
  });
});
