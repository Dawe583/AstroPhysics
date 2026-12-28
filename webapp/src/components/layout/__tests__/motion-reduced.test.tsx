import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ALL_SECTIONS } from "../navigation";
import DockBar from "../DockBar";
import MenuSheet from "../MenuSheet";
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

describe("Layout chrome under reduced motion", () => {
  beforeEach(() => {
    mockReducedMotion();
    useI18n.setState({ language: "cs" });
    localStorage.clear();
  });

  it("framer-motion reports the reduced-motion preference", () => {
    render(<ReducedProbe />);
    expect(screen.getByTestId("reduced-probe")).toHaveTextContent("true");
  });

  it("DockBar keeps the active pill static and the opener labelled", () => {
    const onToggle = vi.fn();
    render(
      <MemoryRouter initialEntries={["/"]}>
        <DockBar open={false} onToggle={onToggle} />
      </MemoryRouter>,
    );
    expect(screen.getByTestId("dock-bar")).toBeInTheDocument();
    const active = screen.getByRole("link", { name: "Obloha" });
    expect(active).toHaveAttribute("aria-current", "page");
    expect(active).toHaveAttribute("title", "Pozorování");
    expect(active).not.toHaveAttribute("style");
    const animated = active.querySelectorAll("[style], [class*='animate'], [class*='transition'], [class*='motion-']");
    expect(animated).toHaveLength(0);
    const opener = screen.getByTestId("dock-opener");
    expect(opener).toHaveAttribute("aria-expanded", "false");
    expect(opener).toHaveAttribute("title", "Otevřít menu");
    expect(opener).toHaveTextContent("Menu");
    fireEvent.click(opener);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it("DockBar marks the opener as expanded when open", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <DockBar open onToggle={() => {}} />
      </MemoryRouter>,
    );
    const opener = screen.getByTestId("dock-opener");
    expect(opener).toHaveAttribute("aria-expanded", "true");
    expect(opener).toHaveAttribute("title", "Zavřít menu");
    expect(opener).toHaveAttribute("aria-controls", "mobile-menu-sheet");
  });

  it("MenuSheet renders the drawer that the reduced-motion CSS targets", () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter initialEntries={["/"]}>
        <MenuSheet open onClose={onClose} />
      </MemoryRouter>,
    );
    const drawer = screen.getByTestId("menu-sheet");
    expect(drawer).toHaveAttribute("data-vaul-drawer");
    expect(drawer).toHaveAttribute("data-state", "open");
    expect(screen.getAllByRole("link").length).toBe(ALL_SECTIONS.length);
    fireEvent.click(screen.getByRole("button", { name: "Zavřít menu" }));
    expect(onClose).toHaveBeenCalled();
  });
});
