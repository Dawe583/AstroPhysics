import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import NotesTools from "../NotesTools";
import { useDashboard } from "@/store";

// No module mocks: NotesTools reads notes from the dashboard store, seeded
// here via useDashboard.setState (pattern from store/__tests__/reset.test.ts).
const note = (id: string, title: string, tags: string[] = []) => ({
  id,
  title,
  content: "obsah",
  date: "2026-12-09",
  tags,
  pinned: false,
});

describe("NotesTools verified Czech copy", () => {
  beforeEach(() => {
    useDashboard.setState({ notes: [note("n1", "První"), note("n2", "Druhá")] });
  });

  afterEach(() => {
    useDashboard.setState({ notes: [] });
    vi.restoreAllMocks();
  });

  it("sorts tag chips with localeTagFor collation (č after c, ch after h)", () => {
    useDashboard.setState({ notes: [note("n1", "A", ["školka", "chléb", "čert", "hory", "citrus"])] });
    render(<NotesTools tagFilter="" onTagFilter={vi.fn()} />);
    const chips = screen.getAllByRole("button").map((b) => b.textContent).filter((t) => t?.startsWith("#"));
    expect(chips).toEqual(["#citrus", "#čert", "#hory", "#chléb", "#školka"]);
  });

  it("pins export/import labels with the exact note count", () => {
    render(<NotesTools tagFilter="" onTagFilter={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Exportovat poznámky .md (2)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Importovat poznámky .md" })).toBeInTheDocument();
  });
});
