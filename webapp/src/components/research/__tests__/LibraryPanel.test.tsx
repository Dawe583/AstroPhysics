import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useI18n } from "@/lib/i18n/store";
import type { LibraryItem } from "@/lib/research/types";
import { useDashboard } from "@/store";
import LibraryPanel from "../LibraryPanel";

const before = useDashboard.getState().library;
const record: LibraryItem = {
  id: "p1", title: "Spectrum", status: "reading", rating: 0,
  authors: "Test", year: "2026", kind: "paper",
};

afterEach(() => {
  cleanup();
  useDashboard.setState({ library: before });
  useI18n.setState({ language: "cs" });
});

function filters() {
  return within(screen.getByRole("group", { name: "Filtrovat knihovnu podle stavu" }));
}

describe("Research library filters", () => {
  it("distinguishes no matches from no records and restores the list without losing focus", () => {
    useDashboard.setState({ library: [record] });
    render(<LibraryPanel />);
    fireEvent.click(filters().getByRole("button", { name: "K přečtení" }));
    expect(screen.queryByText(/Knihovna je prázdná/)).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Žádný záznam neodpovídá");
    fireEvent.click(screen.getByRole("button", { name: "Zobrazit celou knihovnu" }));
    expect(filters().getByRole("button", { name: "Vše (1)" })).toHaveFocus();
    expect(screen.getByRole("heading", { name: record.title })).toBeVisible();
  });

  it("returns focus to the active filter when changing status removes the focused item", () => {
    useDashboard.setState({ library: [record] });
    render(<LibraryPanel />);
    const reading = filters().getByRole("button", { name: "Čtu" });
    fireEvent.click(reading);
    const select = screen.getByRole("combobox", { name: "Stav záznamu Spectrum" });
    select.focus();
    fireEvent.change(select, { target: { value: "done" } });
    expect(reading).toHaveFocus();
    expect(reading).toHaveAttribute("aria-pressed", "true");
    expect(useDashboard.getState().library).toEqual([{ ...record, status: "done" }]);
  });

  it("does not hide a new record outside the active status filter", () => {
    useDashboard.setState({ library: [record] });
    render(<LibraryPanel />);
    fireEvent.click(filters().getByRole("button", { name: "Čtu" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Název záznamu" }), { target: { value: "Orbit" } });
    fireEvent.click(screen.getByRole("button", { name: "Přidat do knihovny" }));
    expect(screen.getByRole("heading", { name: "Orbit" })).toBeVisible();
    expect(filters().getByRole("button", { name: "Vše (2)" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("heading", { name: record.title })).toBeVisible();
  });

  it("keeps the existing empty-library guidance for a genuinely empty library", () => {
    useI18n.setState({ language: "en" });
    useDashboard.setState({ library: [] });
    render(<LibraryPanel />);
    expect(screen.getByRole("status")).toHaveTextContent("The library is empty.");
    expect(screen.queryByRole("button", { name: "Show entire library" })).not.toBeInTheDocument();
  });
});
