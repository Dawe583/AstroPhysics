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

const original: Note = {
  id: "weekly-reflection-1", title: "Můj sešit", tags: ["moje", "týden-1"], pinned: true,
  date: "2026-03-16T12:00:00.000Z",
  content: [
    "Předmluva", "", "## Co jsem se naučil/a?", "", "    kód  ", "## Jednotky", "Kelvin", "",
    "## Kde jsem se zasekl/a?", "", "Znaménko", "", "## Co ukázal výpočet?", "", "300 K", "",
    "## Jaký je můj další krok?", "", "Kontrola  ", "",
  ].join("\r\n"),
};

function setup(notes: Note[] = [original]) {
  const addNote = vi.fn<(note: Note) => void>();
  const updateNote = vi.fn<(id: string, patch: Partial<Note>) => void>();
  const element = (items: Note[]) => <WeeklyReflection weeks={weeks} notes={items} addNote={addNote} updateNote={updateNote} />;
  const { rerender } = render(element(notes));
  return { addNote, updateNote, replace: (items: Note[]) => rerender(element(items)) };
}

it("edits only the changed answer, preserving CRLF, indentation, preface, other headings and metadata", () => {
  const { updateNote } = setup();
  expect(screen.getByLabelText("Co jsem se naučil/a?")).toHaveValue("    kód  \n## Jednotky\nKelvin");
  fireEvent.change(screen.getByLabelText("Co ukázal výpočet?"), { target: { value: "301 K\n± 1 K" } });
  fireEvent.click(screen.getByRole("button", { name: "Uložit změny" }));
  expect(updateNote).toHaveBeenCalledWith(original.id, { content: original.content.replace("300 K", "301 K\r\n± 1 K") });
});

it.each([
  ["duplicate question", original.content + "## Co ukázal výpočet?\n"],
  ["indented duplicate", original.content + "  ## Co ukázal výpočet?  \n"],
  ["missing question", original.content.replace("## Co ukázal výpočet?", "## Výpočet")],
  ["reordered questions", original.content.replace("## Co ukázal výpočet?", "## Jaký je můj další krok?")
    .replace("## Jaký je můj další krok?\r\n\r\nKontrola", "## Co ukázal výpočet?\r\n\r\nKontrola")],
  ["hidden question", original.content.replace("## Co ukázal výpočet?", "~~~\r\n## Co ukázal výpočet?\r\n~~~")],
])("never rewrites an ambiguous notebook document: %s", (_, content) => {
  const { updateNote } = setup([{ ...original, content }]);
  const save = screen.getByRole("button", { name: "Uložit změny" });
  expect(save).toBeDisabled();
  expect(screen.getByRole("status")).toHaveTextContent("Poznámkách");
  fireEvent.click(save);
  expect(updateNote).not.toHaveBeenCalled();
});

it("keeps literal questions in fenced examples and refuses accidental section boundaries", () => {
  const { addNote } = setup([]);
  const field = screen.getByLabelText("Co jsem se naučil/a?");
  const save = screen.getByRole("button", { name: "Uložit reflexi" });
  const sample = "## Co ukázal výpočet?";
  for (const value of [sample, "~~~md\n" + sample, "~~~md\n" + sample + "\n```"]) {
    fireEvent.change(field, { target: { value } });
    expect(save).toBeDisabled();
  }
  const example = "~~~~md\n~~~\n" + sample + "\n~~~~";
  fireEvent.change(field, { target: { value: example } });
  fireEvent.click(save);
  expect(addNote).toHaveBeenCalledOnce();
  expect(addNote.mock.calls[0][0].content).toContain(example);
});

it("does not overwrite a changed or removed note and keeps the local draft copyable", () => {
  const { updateNote, addNote, replace } = setup();
  const field = screen.getByLabelText("Co ukázal výpočet?");
  fireEvent.change(field, { target: { value: "301 K" } });
  replace([{ ...original, content: original.content.replace("300 K", "303 K") }]);
  expect(screen.getByRole("button", { name: "Uložit změny" })).toBeDisabled();
  expect(field).toHaveValue("301 K");
  replace([]);
  expect(screen.getByRole("button", { name: "Uložit reflexi" })).toBeDisabled();
  expect(field).toHaveValue("301 K");
  fireEvent.click(screen.getByRole("button", { name: /Zahodit koncept/ }));
  expect(field).toHaveValue("");
  expect(updateNote).not.toHaveBeenCalled();
  expect(addNote).not.toHaveBeenCalled();
});

it("cannot update two notes sharing one reflection ID", () => {
  const { updateNote } = setup([original, { ...original, title: "Jiný zápis" }]);
  expect(screen.getByRole("button", { name: "Uložit změny" })).toBeDisabled();
  expect(screen.getByRole("status")).toHaveTextContent("ID");
  expect(updateNote).not.toHaveBeenCalled();
});

it("treats a restored textarea value as unchanged even when its source uses CRLF", () => {
  const { updateNote } = setup();
  const field = screen.getByLabelText("Co jsem se naučil/a?") as HTMLTextAreaElement;
  const previous = field.value;
  fireEvent.change(field, { target: { value: previous + "!" } });
  fireEvent.change(field, { target: { value: previous } });
  fireEvent.click(screen.getByRole("button", { name: "Uložit změny" }));
  expect(updateNote).not.toHaveBeenCalled();
});
