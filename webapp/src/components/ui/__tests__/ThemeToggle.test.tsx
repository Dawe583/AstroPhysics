import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ThemeToggle } from "../ThemeToggle";
import { useDashboard } from "@/store";
import { useI18n } from "@/lib/i18n/store";

describe("ThemeToggle i18n labels", () => {
  beforeEach(() => {
    useI18n.setState({ language: "cs" });
    useDashboard.setState({ dark: true });
  });

  afterEach(() => {
    useI18n.setState({ language: "cs" });
    useDashboard.setState({ dark: true });
  });

  it("renders CS labels byte-identically (identity keys)", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("button", { name: "Přepnout na světlý režim" });
    expect(button).toHaveAttribute("title", "Přepnout motiv");
    expect(button).toHaveAttribute("aria-pressed", "true");
  });

  it("renders EN labels in EN mode", () => {
    useI18n.setState({ language: "en" });
    render(<ThemeToggle />);
    const button = screen.getByRole("button", { name: "Switch to light mode" });
    expect(button).toHaveAttribute("title", "Toggle theme");
  });

  it("renders EN dark-mode label when light theme is active", () => {
    useI18n.setState({ language: "en" });
    useDashboard.setState({ dark: false });
    render(<ThemeToggle />);
    expect(screen.getByRole("button", { name: "Switch to dark mode" })).toBeInTheDocument();
  });
});
