import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useReducedMotion } from "framer-motion";
import { Toaster, toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EmptyState } from "../EmptyState";
import { ErrorBoundary } from "../ErrorBoundary";
import { NeuButton } from "../NeuButton";
import { NeuModal } from "../NeuModal";
import { NeuProgress } from "../NeuProgress";
import { NeuTabs } from "../NeuTabs";
import { Skeleton } from "../Skeleton";
import { Check } from "@/lib/icons";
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

describe("UI primitives under reduced motion", () => {
  beforeEach(() => {
    mockReducedMotion();
    useI18n.setState({ language: "cs" });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    act(() => toast.dismiss());
  });

  it("framer-motion reports the reduced-motion preference", () => {
    render(<ReducedProbe />);
    expect(screen.getByTestId("reduced-probe")).toHaveTextContent("true");
  });

  it("EmptyState renders its content and the breathing icon is static", () => {
    const { container } = render(<EmptyState icon={Check} title="Titulek" text="Nic tu není" />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("Titulek")).toBeInTheDocument();
    expect(screen.getByText("Nic tu není")).toBeInTheDocument();
    const iconSpan = container.querySelector(".nm-raised-sm span");
    expect(iconSpan).not.toBeNull();
    expect(iconSpan?.getAttribute("style") ?? "").not.toMatch(/transform|opacity/);
  });

  it("ErrorBoundary fallback starts at its final position, not the hidden offset", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    function Bomb(): never {
      throw new Error("boom");
    }
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>,
    );
    const alert = screen.getByRole("alert");
    const main = alert.closest("main");
    expect(main).not.toBeNull();
    expect(main).toHaveStyle({ opacity: "1", transform: "none" });
  });

  it("NeuButton presses without scheduling a tap transform", () => {
    const onClick = vi.fn();
    render(<NeuButton variant="primary" onClick={onClick}>Klik</NeuButton>);
    const button = screen.getByRole("button", { name: "Klik" });
    expect(button).not.toHaveClass("nm-magnetic");
    fireEvent.pointerDown(button);
    expect(button.getAttribute("style")).toBeNull();
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("NeuProgress shows the final fill and digits immediately", () => {
    const { container } = render(<NeuProgress value={40} showLabel />);
    const fill = container.querySelector("[role='progressbar'] > div");
    expect(fill).toHaveStyle({ transform: "scaleX(0.4)" });
    const digits = Array.from(container.querySelectorAll(".tnum .inline-block"));
    expect(digits.length).toBeGreaterThan(0);
    for (const digit of digits) {
      expect(digit).toHaveStyle({ opacity: "1", transform: "none" });
    }
  });

  it("NeuTabs keeps the active indicator static and moves it on change", () => {
    const onChange = vi.fn();
    const tabs = [{ id: "a", label: "A" }, { id: "b", label: "B" }];
    const { rerender } = render(<NeuTabs tabs={tabs} active="a" onChange={onChange} />);
    const first = screen.getByRole("tab", { name: "A" });
    expect(first).toHaveAttribute("aria-selected", "true");
    expect(first.getAttribute("style")).toBeNull();
    expect(screen.getByRole("tab", { name: "B" })).toHaveAttribute("aria-selected", "false");
    const tablist = screen.getByRole("tablist");
    expect(tablist.querySelectorAll("[aria-selected='true']")).toHaveLength(1);
    fireEvent.click(screen.getByRole("tab", { name: "B" }));
    expect(onChange).toHaveBeenCalledWith("b");
    rerender(<NeuTabs tabs={tabs} active="b" onChange={onChange} />);
    expect(screen.getByRole("tab", { name: "B" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "A" })).toHaveAttribute("aria-selected", "false");
    expect(tablist.querySelectorAll("[aria-selected='true']")).toHaveLength(1);
    expect(screen.getByRole("tab", { name: "B" }).getAttribute("style")).toBeNull();
  });

  it("NeuModal enters with opacity only and no translate or scale", async () => {
    const onClose = vi.fn();
    render(<NeuModal open onClose={onClose} title="Nastavení">Obsah dialogu</NeuModal>);
    const panel = screen.getByRole("dialog");
    expect(panel.getAttribute("style") ?? "").not.toMatch(/translate|scale/);
    await waitFor(() => expect(panel).toHaveStyle({ opacity: "1" }));
    expect(panel.getAttribute("style") ?? "").not.toMatch(/translate|scale/);
    expect(screen.getByText("Obsah dialogu")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Zavřít dialog" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("Skeleton keeps the CSS reduced-motion opt-out", () => {
    render(<Skeleton />);
    const skeleton = screen.getByRole("status");
    expect(skeleton).toHaveClass("animate-pulse");
    expect(skeleton).toHaveClass("motion-reduce:animate-none");
  });

  it("toaster renders toasts without an inline transform or transition", async () => {
    render(<Toaster position="top-center" duration={5000} />);
    act(() => {
      toast("Ahoj");
    });
    await waitFor(() => expect(document.querySelector("[data-sonner-toast]")).not.toBeNull());
    expect(document.querySelector("[data-sonner-toaster]")).not.toBeNull();
    const el = document.querySelector("[data-sonner-toast]") as HTMLElement;
    expect(el.getAttribute("style") ?? "").not.toMatch(/transform|transition/);
  });
});
