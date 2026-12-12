import { describe, expect, it } from "vitest";
import { bibKey, exportBibtex, toBibtex } from "../journal";

describe("toBibtex entry types", () => {
  it("emits @article with journal for a plain entry", () => {
    const bib = toBibtex({
      key: "novak2026",
      title: "Kinematika trpasličí galaxie",
      authors: "Novák, Jan",
      year: 2026,
      journal: "A&A",
    });
    expect(bib).toContain("@article{novak2026,");
    expect(bib).toContain("journal = {A&A}");
  });

  it("emits @book with publisher and no journal field for kind book", () => {
    const bib = toBibtex({
      key: "carroll2004",
      title: "Spacetime and Geometry",
      authors: "Carroll, Sean",
      year: 2004,
      journal: "",
      kind: "book",
      publisher: "Addison-Wesley",
    });
    expect(bib).toContain("@book{carroll2004,");
    expect(bib).toContain("publisher = {Addison-Wesley}");
    expect(bib).not.toContain("journal =");
  });

  it("emits the seeded Cosmos panel entry as @book without a journal field", () => {
    const bib = toBibtex({
      key: "sagan1980",
      title: "Cosmos",
      authors: "Sagan, Carl",
      year: 1980,
      journal: "Random House",
    });
    expect(bib).toContain("@book{sagan1980,");
    expect(bib).toContain("publisher = {Random House}");
    expect(bib).not.toContain("journal =");
    expect(bib).not.toContain("@article");
  });

  it("exports multiple entries joined by a blank line", () => {
    const bib = exportBibtex([
      { key: "a2020", title: "T", authors: "A, B", year: 2020, journal: "ApJ" },
      { key: "sagan1980", title: "Cosmos", authors: "Sagan, Carl", year: 1980, journal: "Random House" },
    ]);
    expect(bib).toContain("@article{a2020,");
    expect(bib).toContain("@book{sagan1980,");
    expect(bib).toContain("\n\n@book{");
  });
});

describe("exportBibtex key collisions", () => {
  const article = {
    key: bibKey("Novák, Jan", 2026),
    title: "Orbital dynamics",
    authors: "Novák, Jan",
    year: 2026,
    journal: "ApJ",
  };

  it("keeps a book and an article by the same author in the same year independently citable", () => {
    const bib = exportBibtex([
      article,
      { ...article, kind: "book", title: "Stellar dynamics", publisher: "CUP" },
    ]);
    expect(bib).toContain("@article{novak2026,\n  title = {Orbital dynamics}");
    expect(bib).toContain("@book{novak2026-2,\n  title = {Stellar dynamics}");
  });

  it("ignores case when checking collisions and reserves later explicit keys without mutating inputs", () => {
    const entries = [
      article,
      { ...article, key: "Novak2026", title: "Stellar dynamics" },
      { ...article, title: "Lunar dynamics" },
      { ...article, key: "novak2026-2", title: "Explicit suffix" },
    ];
    const bib = exportBibtex(entries);
    expect(bib.match(/^@article\{[^,]+/gm)).toEqual([
      "@article{novak2026",
      "@article{Novak2026-3",
      "@article{novak2026-4",
      "@article{novak2026-2",
    ]);
    expect(entries.map((entry) => entry.key)).toEqual(["novak2026", "Novak2026", "novak2026", "novak2026-2"]);
    expect(exportBibtex(entries)).toBe(bib);
  });

  it("preserves the legacy book classification when its key needs a suffix", () => {
    const bib = exportBibtex([
      { key: "sagan1980", title: "Research", authors: "Sagan, Carl", year: 1980, journal: "ApJ" },
      { key: "sagan1980", title: "Cosmos", authors: "Sagan, Carl", year: 1980, journal: "Random House" },
    ]);
    expect(bib).toContain("@book{sagan1980-2,");
    expect(bib).toContain("publisher = {Random House}");
  });
});
