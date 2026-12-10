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
