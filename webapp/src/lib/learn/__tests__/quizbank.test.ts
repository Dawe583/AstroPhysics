import { describe, it, expect } from "vitest";
import { QUIZ_CARDS, quizCard, GLOSSARY_TOPIC, CONCEPT_TOPIC } from "../quizbank";
import { GLOSSARY_TERMS } from "../glossary";

const CONCEPT_IDS = [
  "d26", "d10", "zeta", "veneziano", "hawking", "entropy", "eddington", "bpt",
  "chirp", "lcdm", "twins", "casimir", "bekenstein-bound", "alcubierre", "drake",
  "transit", "hohmann", "tov", "rocket", "godel-kerr", "olbers", "cosmo-redshift",
  "mag-inverted", "spectral-binary", "degeneracy", "virial",
  "morris-thorne-throat", "er-epr", "traversable-negative-energy",
  "isco-spin", "tidal-disruption", "hawking-evaporation",
  "wimp-nulls", "axion-misalignment", "pbh-abundance",
  "pair-gap", "radius-valley", "biosignature-false-positive", "titan-water",
  "cr-knee", "nanograv-origin", "frb-engine", "hubble-tension", "direct-detection-curve",
] as const;

const plain = (value: string): string => value.replace(/[\u00A0\u202F]/g, " ");

describe("buildDeck invariants (F24)", () => {
  it("has no duplicate ids", () => {
    const ids = QUIZ_CARDS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("only uses def.*, eq.* and kb.* id prefixes", () => {
    expect(QUIZ_CARDS.every((c) => /^(def|eq|kb)\./.test(c.id))).toBe(true);
  });

  it("yields a def.* card for every glossary term", () => {
    for (const t of GLOSSARY_TERMS) {
      if (!t.termEN.trim() || !t.definitionEN.trim()) continue;
      const card = quizCard(`def.${t.id}`);
      expect(card, `def.${t.id}`).toBeDefined();
      expect(card?.front).toBe(t.termEN);
      expect(card?.back).toBe(t.definitionEN);
      expect(card?.kind).toBe("definition");
      expect(card?.topic).toBe(GLOSSARY_TOPIC);
    }
  });

  it("contains every concept seed as kb.*", () => {
    for (const id of CONCEPT_IDS) {
      const card = quizCard(`kb.${id}`);
      expect(card, `kb.${id}`).toBeDefined();
      expect(card?.kind).toBe("concept");
      expect(card?.topic).toBe(CONCEPT_TOPIC);
    }
  });

  it("card count equals glossary + formula + concept cards", () => {
    const glossaryCount = GLOSSARY_TERMS.filter((t) => t.termEN.trim() && t.definitionEN.trim()).length;
    const definitionCount = QUIZ_CARDS.filter((c) => c.kind === "definition").length;
    const formulaCount = QUIZ_CARDS.filter((c) => c.kind === "formula" || c.kind === "number").length;
    const formulaByPrefix = QUIZ_CARDS.filter((c) => c.id.startsWith("eq.")).length;
    const conceptCount = QUIZ_CARDS.filter((c) => c.id.startsWith("kb.")).length;
    expect(definitionCount).toBe(glossaryCount);
    expect(formulaByPrefix).toBe(formulaCount);
    expect(conceptCount).toBe(CONCEPT_IDS.length);
    expect(QUIZ_CARDS.length).toBe(glossaryCount + formulaCount + conceptCount);
  });

  it("carries F13-corrected concept numbers", () => {
    expect(plain(quizCard("kb.transit")?.back ?? "")).toContain(String.raw`7\,400\,\mathrm{ppm}`);
    expect(plain(quizCard("kb.lcdm")?.back ?? "")).toContain("42,5 %");
    expect(plain(quizCard("kb.casimir")?.back ?? "")).toContain(String.raw`\sim 1{,}3\,\mathrm{atm}`);
  });

  it("does not carry pre-F13 wrong numbers in concept summaries", () => {
    const summaries = QUIZ_CARDS.filter((c) => c.id.startsWith("kb.")).map((c) => plain(c.back));
    for (const wrong of ["jen o 84 ppm", "~48 %", "~100 atm", "zestárně o 6 let"]) {
      for (const summary of summaries) {
        expect(summary).not.toContain(wrong);
      }
    }
  });
});
