import { describe, expect, it } from "vitest";
import { parseMathText } from "../mathTextParser";
import { quizCard } from "@/lib/learn/quizbank";
import { GLOSSARY_TERMS } from "@/lib/learn/glossary";
import { TIMELINE } from "@/lib/learn/timeline";

describe("parseMathText", () => {
  it("parses inline LaTeX while preserving scientific prose", () => {
    expect(parseMathText("Hubbleův zákon je \\(v = H_0 d\\) v lokálním limitu.")).toEqual([
      { math: false, value: "Hubbleův zákon je " },
      { math: true, display: false, value: "v = H_0 d" },
      { math: false, value: " v lokálním limitu." },
    ]);
  });

  it("parses inline and display delimiters", () => {
    expect(parseMathText("$H_0$ a $$E=mc^2$$ i \\[a^2+b^2=c^2\\]")).toEqual([
      { math: true, display: false, value: "H_0" },
      { math: false, value: " a " },
      { math: true, display: true, value: "E=mc^2" },
      { math: false, value: " i " },
      { math: true, display: true, value: "a^2+b^2=c^2" },
    ]);
  });

  it("keeps currency and escaped dollar signs as ordinary text", () => {
    expect(parseMathText("Cena $5 a $10, escaped \\$5")).toEqual([
      { math: false, value: "Cena $5 a $10, escaped $5" },
    ]);
  });

  it("leaves unmatched delimiters visible", () => {
    expect(parseMathText("Neuzavřený \\(x + 1")).toEqual([
      { math: false, value: "Neuzavřený \\(x + 1" },
    ]);
  });

  it("recognizes real formulas in quiz, glossary and timeline content", () => {
    const quiz = quizCard("kb.hubble-tension");
    const glossary = GLOSSARY_TERMS.find((term) => term.id === "hubble-tension");
    const timeline = TIMELINE.find((event) => event.id === "sh0es-2022");

    expect(quiz).toBeDefined();
    expect(glossary).toBeDefined();
    expect(timeline).toBeDefined();
    expect(parseMathText(quiz!.back).filter((part) => part.math).length).toBeGreaterThanOrEqual(4);
    expect(parseMathText(glossary!.definitionCS).filter((part) => part.math).length).toBeGreaterThanOrEqual(2);
    expect(parseMathText(timeline!.text).filter((part) => part.math).length).toBeGreaterThanOrEqual(2);
  });
});
