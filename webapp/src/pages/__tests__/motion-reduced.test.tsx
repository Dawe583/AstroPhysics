import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { beforeEach, describe, expect, it, vi } from "vitest";
import InstallPage from "../InstallPage";
import { InstallPromptProvider } from "@/lib/installPrompt";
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

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/install"]}>
      <InstallPromptProvider>
        <InstallPage />
      </InstallPromptProvider>
    </MemoryRouter>,
  );
}

describe("InstallPage under reduced motion", () => {
  beforeEach(() => {
    mockReducedMotion();
    useI18n.setState({ language: "cs" });
  });

  it("framer-motion reports the reduced-motion preference", () => {
    render(<ReducedProbe />);
    expect(screen.getByTestId("reduced-probe")).toHaveTextContent("true");
  });

  it("renders the install instructions and distribution heading", () => {
    const { container } = renderPage();
    expect(screen.getByRole("heading", { name: "Instalace AstroLab" })).toBeInTheDocument();
    expect(screen.getByText("DISTRIBUCE")).toBeInTheDocument();
    expect(container.querySelectorAll("h2").length).toBeGreaterThan(0);
  });

  it("renders the reveal panel statically enough to keep its content", () => {
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });
    const { container } = renderPage();
    expect(screen.getByRole("heading", { name: "AstroLab je nainstalovaný" })).toBeInTheDocument();
    const reveal = container.querySelector("[style*='preserve-3d']") as HTMLElement;
    expect(reveal).not.toBeNull();
    expect(reveal.getAttribute("style") ?? "").not.toContain("transition");
  });
});
