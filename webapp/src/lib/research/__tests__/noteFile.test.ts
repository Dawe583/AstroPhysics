import { describe, expect, it } from "vitest";
import { markdownToNotes, notesToMarkdown } from "../noteFile";

describe("markdownToNotes", () => {
  it("keeps all 100 characters of a plain line in the body, even beyond the title preview", () => {
    const text = "a".repeat(80) + "b".repeat(20);
    expect(markdownToNotes(text)).toEqual([{ title: "a".repeat(80), content: text }]);
  });

  it("keeps unheaded text before the first note, including literal Markdown and TeX", () => {
    const intro = "Úvod\n> Pozor\n\\\\alpha\n---";
    expect(markdownToNotes(intro + "\n\n# Měření\nVýsledek")).toEqual([
      { title: "Úvod", content: intro },
      { title: "Měření", content: "Výsledek" },
    ]);
  });

  it.each(["> Pozor", "> 42", "> 2026-02-29", "> 2024-02-29T27:00:00Z", "> Pozor · tagy: hvězdy"])(
    "keeps %s as a quotation, not an export date",
    (quote) => {
      const content = quote + "\n\nDalší řádek.";
      expect(markdownToNotes("# Obloha\n\n" + content)).toEqual([{ title: "Obloha", content }]);
    },
  );

  it("does not read a second line as part of the metadata header", () => {
    expect(markdownToNotes("# Datum\n\n> 2024-02-29\n· tagy: text")).toEqual([
      { title: "Datum", date: "2024-02-29", tags: [], content: "· tagy: text" },
    ]);
  });

  it("round-trips exported Czech titles, timestamps, tags, quotes and escaped TeX with CRLF", () => {
    const notes = [
      {
        title: "Měření ".repeat(20) + "Jupitera",
        date: "2026-12-12T19:04:32.123Z",
        tags: ["hvězdy", "černé díry"],
        content: "> Pozor\n# Výpočet\n\\[\n\\frac{a}{b}\n\\]\n---\n\\\\další",
      },
      { title: "Přestupný rok", date: "2024-02-29", tags: [], content: "" },
    ];
    expect(markdownToNotes(notesToMarkdown(notes).replace(/\n/g, "\r\n"))).toEqual(notes);
  });

  it("does not create a phantom note from an empty export, but keeps a real title-only note", () => {
    expect(markdownToNotes(notesToMarkdown([]))).toEqual([]);
    expect(markdownToNotes(" \r\n\t")).toEqual([]);
    expect(markdownToNotes("# Příště")).toEqual([{ title: "Příště", content: "" }]);
  });
});
