import { render, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MathText } from "../MathText";

describe("MathText renderer", () => {
  it("renders inline TeX with MathML while keeping prose as text", async () => {
    const { container } = render(<MathText text={"Hubbleův zákon \\(v = H_0 d\\) platí lokálně."} />);
    await waitFor(() => expect(document.querySelector(".katex")).toBeInTheDocument());
    expect(document.querySelector("math")).not.toBeNull();
    expect(container.firstChild?.textContent).toContain("Hubbleův zákon");
    expect(container.firstChild?.textContent).toContain("platí lokálně.");
  });

  it("renders display math in a bounded scroll box", async () => {
    render(<MathText text={"Odvození: $$\\int_0^z \\frac{dz'}{E(z')} = D_C$$"} />);
    await waitFor(() => expect(document.querySelector(".math-formula--display")).toBeInTheDocument());
    expect(document.querySelector(".math-formula--display .katex-display")).toBeInTheDocument();
    expect(document.querySelector(".math-formula--display")?.getAttribute("role")).toBe("region");
  });

  it("uses a literal fallback for invalid TeX without executing commands", async () => {
    render(<MathText text={"\\(\\href{javascript:alert(1)}{x} + \\unknownmacro\\)"} />);
    await waitFor(() => expect(document.querySelector(".math-formula-fallback")).toBeInTheDocument());
    expect(document.querySelector("a")).not.toBeInTheDocument();
    expect(document.querySelector(".math-formula-fallback")?.textContent).toContain("\\href{javascript:alert(1)}{x}");
  });
});
