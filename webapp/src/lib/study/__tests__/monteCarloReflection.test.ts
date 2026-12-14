import { describe, expect, it } from "vitest";
import type { Note, Week } from "@/lib/types";
import { upsertMonteCarloReflection } from "../monteCarloReflection";

const week: Week = {
  id: 6,
  number: "06",
  title: "Pravděpodobnost a nejistoty",
  topic: "Rozdělení, Bayesova věta, chyby měření, Monte Carlo.",
  goal: "Provést Monte Carlo propagaci nejistot na příkladu.",
  status: "in-progress",
};

const when = "2026-12-11T02:00:00.000Z";

describe("upsertMonteCarloReflection", () => {
  it("creates the existing Week 6 reflection format with the generated result in its result section", () => {
    const note = upsertMonteCarloReflection(undefined, week, "$N=100$, $\\hat{\\pi}=3.12$", when);

    expect(note).toMatchObject({
      id: "weekly-reflection-6",
      title: "Týden 06 — Pravděpodobnost a nejistoty",
      date: when,
      tags: ["weekly-reflection", "week-6"],
      pinned: false,
    });
    expect(note?.content).toContain("## Co ukázal výpočet?\n\nMonte Carlo π · $N=100$, $\\hat{\\pi}=3.12$");
    expect(note?.content).toContain("## Jaký je můj další krok?");
  });

  it("preserves other reflection answers and metadata while replacing only the previous generated snapshot", () => {
    const saved: Note = {
      id: "weekly-reflection-6",
      title: "My renamed Week 6 note",
      content: [
        "## Co jsem se naučil/a?",
        "",
        "Náhodná chyba klesá s $\\sqrt{N}$.",
        "",
        "## Kde jsem se zasekl/a?",
        "",
        "Jak oddělit chybu modelu?",
        "",
        "## Co ukázal výpočet?",
        "",
        "Ruční poznámka zůstává.",
        "",
        "Monte Carlo π · starý běh",
        "",
        "## Jaký je můj další krok?",
        "",
        "Zopakovat seed.",
      ].join("\n"),
      date: "2026-12-10T00:00:00.000Z",
      tags: ["weekly-reflection", "week-6", "personal-tag"],
      pinned: true,
    };

    const note = upsertMonteCarloReflection(saved, week, "$N=1\\,000$, $\\hat{\\pi}=3.14$", when);

    expect(note).toMatchObject({
      id: saved.id,
      title: saved.title,
      date: when,
      tags: saved.tags,
      pinned: true,
    });
    expect(note?.content).toContain("Náhodná chyba klesá s $\\sqrt{N}$.");
    expect(note?.content).toContain("Ruční poznámka zůstává.");
    expect(note?.content).toContain("Zopakovat seed.");
    expect(note?.content).toContain("Monte Carlo π · $N=1\\,000$, $\\hat{\\pi}=3.14$");
    expect(note?.content).not.toContain("Monte Carlo π · starý běh");
    expect(note?.content?.match(/Monte Carlo π ·/g)).toHaveLength(1);
  });
});
