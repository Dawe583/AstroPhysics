import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { beforeEach, describe, expect, it, vi } from "vitest";
import DockBar, { ALL_SECTIONS } from "../DockBar";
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
    const active = screen.getByRole("link", { name: "Pozorování" });
    expect(active).toHaveAttribute("aria-current", "page");
    const pill = active.querySelector("span.absolute");
    expect(pill).not.toBeNull();
    expect(pill?.getAttribute("style")).toBeNull();
    const dot = active.querySelector("span.relative > span[aria-hidden='true']");
    expect(dot?.className).toContain("motion-reduce:transition-none");
    const opener = screen.getByTestId("dock-opener");
    expect(opener).toHaveAttribute("aria-expanded", "false");
    expect(opener).toHaveAttribute("aria-label", "Otevřít menu");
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
    expect(opener).toHaveAttribute("aria-label", "Zavřít menu");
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
