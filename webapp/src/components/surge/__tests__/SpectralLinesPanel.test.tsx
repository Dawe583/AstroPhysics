import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SpectralLinesPanel } from "../SpectralLinesPanel";
import { useI18n } from "@/lib/i18n/store";

describe("SpectralLinesPanel H-alpha lab wavelength formatting", () => {
  it("shows a decimal comma in the Czech UI", () => {
    useI18n.setState({ language: "cs" });
    const { container } = render(<SpectralLinesPanel />);
    expect(screen.getByText(/656,28 nm/)).toBeInTheDocument();
    expect(container.textContent).not.toContain("656.28\u00A0nm");
  });

  it("keeps a decimal point in the English UI", () => {
    useI18n.setState({ language: "en" });
    render(<SpectralLinesPanel />);
    expect(screen.getByText(/656\.28 nm/)).toBeInTheDocument();
  });
});
