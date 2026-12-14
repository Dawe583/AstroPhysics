import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WeeklyReflection } from "./WeeklyReflection";
import type { Note, Week } from "@/lib/types";

const weeks: Week[] = [
  { id: 1, number: "01", title: "Základy", topic: "Jednotky a grafy", goal: "Kontrola jednotek a řádu", status: "in-progress" },
  { id: 2, number: "02", title: "Komplexní čísla", topic: "Funkce a limity", goal: "Eulerův vztah", status: "todo" },
];

describe("WeeklyReflection", () => {
  it("saves an editable per-week note and restores it when revisited", () => {
    const addNote = vi.fn<(note: Note) => void>();
    const updateNote = vi.fn<(id: string, patch: Partial<Note>) => void>();
    const { rerender } = render(<WeeklyReflection weeks={weeks} notes={[]} addNote={addNote} updateNote={updateNote} />);

    expect(screen.getByText("Cíl: Kontrola jednotek a řádu")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Co jsem se naučil/a?"), { target: { value: "Energie: $E = mc^2$" } });
    fireEvent.click(screen.getByRole("button", { name: "Uložit reflexi" }));

    expect(addNote).toHaveBeenCalledOnce();
    const saved = addNote.mock.calls[0][0];
    expect(saved.id).toBe("weekly-reflection-1");
    expect(saved.tags).toContain("weekly-reflection");
    expect(saved.content).toContain("Energie: $E = mc^2$");

    rerender(<WeeklyReflection weeks={weeks} notes={[saved]} addNote={addNote} updateNote={updateNote} />);
    expect((screen.getByLabelText("Co jsem se naučil/a?") as HTMLTextAreaElement).value).toBe("Energie: $E = mc^2$");
    fireEvent.change(screen.getByLabelText("Co jsem se naučil/a?"), { target: { value: "Energie: $E = mc^2$, ověřeno rozměrově." } });
    fireEvent.click(screen.getByRole("button", { name: "Uložit změny" }));
    expect(updateNote).toHaveBeenCalledWith("weekly-reflection-1", expect.objectContaining({
      content: expect.stringContaining("ověřeno rozměrově"),
    }));

    fireEvent.change(screen.getByLabelText("Studijní týden"), { target: { value: "2" } });
    expect(screen.getByText("Cíl: Eulerův vztah")).toBeTruthy();
    expect((screen.getByLabelText("Co jsem se naučil/a?") as HTMLTextAreaElement).value).toBe("");
  });
});

const savedNote: Note = {
  id: "weekly-reflection-1", title: "Můj vlastní název", tags: ["zdroj", "ověřit"], pinned: true,
  date: "2026-12-10T12:00:00.000Z",
  content: "Úvod z Poznámek\n\n## Co jsem se naučil/a?\n\nJednotky\n\n## Měření\n    2 m\n\n## Kde jsem se zasekl/a?\n\n\n\n## Co ukázal výpočet?\n\n3 s\n\n## Jaký je můj další krok?\n\nKontrola",
};

describe("WeeklyReflection — preserving student work", () => {
  it("keeps a separate unsaved draft for each week, without creating notes on selection", () => {
    const addNote = vi.fn();
    render(<WeeklyReflection weeks={weeks} notes={[]} addNote={addNote} updateNote={vi.fn()} />);
    const week = screen.getByLabelText("Studijní týden");
    const lesson = screen.getByRole("textbox", { name: "Co jsem se naučil/a?" });
    fireEvent.change(lesson, { target: { value: "První koncept" } });
    fireEvent.change(week, { target: { value: "2" } });
    expect(lesson).toHaveValue("");
    fireEvent.change(lesson, { target: { value: "Druhý koncept" } });
    fireEvent.change(week, { target: { value: "1" } });
    expect(lesson).toHaveValue("První koncept");
    expect(screen.getByRole("status")).toHaveTextContent("Neuložené změny");
    expect(screen.getByRole("status")).toHaveTextContent("Neuložené týdny: 02");
    expect(addNote).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Uložit reflexi" }));
    expect(addNote).toHaveBeenCalledWith(expect.objectContaining({ id: "weekly-reflection-1" }));
    fireEvent.change(week, { target: { value: "2" } });
    expect(lesson).toHaveValue("Druhý koncept");
    expect(screen.getByRole("status")).not.toHaveTextContent("Neuložené týdny: 01");
  });

  it.each(["\n", "\r\n"])("preserves Markdown, preface and notebook metadata (line break %j)", (newline) => {
    const note = { ...savedNote, content: savedNote.content.replaceAll("\n", newline) };
    const updateNote = vi.fn<(id: string, patch: Partial<Note>) => void>();
    render(<WeeklyReflection weeks={weeks} notes={[note]} addNote={vi.fn()} updateNote={updateNote} />);
    expect(screen.getByLabelText("Co jsem se naučil/a?")).toHaveValue("Jednotky\n\n## Měření\n    2 m");
    fireEvent.change(screen.getByLabelText("Co ukázal výpočet?"), { target: { value: "4 s" } });
    fireEvent.click(screen.getByRole("button", { name: "Uložit změny" }));
    const [id, patch] = updateNote.mock.calls[0];
    expect(id).toBe(savedNote.id);
    expect({ ...note, ...patch }).toEqual({
      ...note, date: expect.any(String), content: note.content.replace("3 s", "4 s"),
    });
  });

  it("keeps a student draft visible but never overwrites a newer note from another tab", () => {
    const updateNote = vi.fn();
    const props = { weeks, addNote: vi.fn(), updateNote };
    const { rerender } = render(<WeeklyReflection {...props} notes={[]} />);
    rerender(<WeeklyReflection {...props} notes={[savedNote]} />);
    const field = screen.getByLabelText("Co ukázal výpočet?");
    expect(field).toHaveValue("3 s");
    fireEvent.change(field, { target: { value: "Koncept" } });
    rerender(<WeeklyReflection {...props} notes={[{ ...savedNote, content: savedNote.content.replace("3 s", "5 s") }]} />);
    expect(field).toHaveValue("Koncept");
    expect(screen.getByRole("status")).toHaveTextContent("Poznámka se změnila");
    expect(screen.getByRole("button", { name: "Uložit změny" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Zahodit koncept a načíst aktuální verzi" }));
    expect(field).toHaveValue("5 s");
    expect(screen.getByLabelText("Co jsem se naučil/a?")).toHaveFocus();
    expect(updateNote).not.toHaveBeenCalled();
  });

  it("prevents a restructured notebook entry from being silently replaced", () => {
    const updateNote = vi.fn();
    render(<WeeklyReflection weeks={weeks} notes={[{ ...savedNote, content: "Volný zápis místo otázek" }]} addNote={vi.fn()} updateNote={updateNote} />);
    expect(screen.getByRole("status")).toHaveTextContent("Poznámkách");
    expect(screen.getByRole("button", { name: "Uložit změny" })).toBeDisabled();
    expect(updateNote).not.toHaveBeenCalled();
  });

  it("rejects duplicated question headings instead of misreading them on the next visit", () => {
    const addNote = vi.fn();
    render(<WeeklyReflection weeks={weeks} notes={[]} addNote={addNote} updateNote={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Co jsem se naučil/a?"), { target: { value: "## Co ukázal výpočet?\n1 m" } });
    expect(screen.getByRole("button", { name: "Uložit reflexi" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("nadpis otázky");
    expect(addNote).not.toHaveBeenCalled();
  });

  it("writes the displayed week id if a restored plan no longer includes the picked week", () => {
    const addNote = vi.fn();
    const props = { addNote, updateNote: vi.fn(), notes: [] };
    const { rerender } = render(<WeeklyReflection {...props} weeks={weeks} />);
    fireEvent.change(screen.getByLabelText("Co jsem se naučil/a?"), { target: { value: "První koncept" } });
    rerender(<WeeklyReflection {...props} weeks={[weeks[1]]} />);
    expect(screen.getByLabelText("Co jsem se naučil/a?")).toHaveValue("");
    fireEvent.change(screen.getByLabelText("Co jsem se naučil/a?"), { target: { value: "Euler" } });
    fireEvent.click(screen.getByRole("button", { name: "Uložit reflexi" }));
    expect(addNote).toHaveBeenCalledWith(expect.objectContaining({
      id: "weekly-reflection-2", title: "Týden 02 — Komplexní čísla", tags: ["weekly-reflection", "week-2"],
    }));
  });
});
