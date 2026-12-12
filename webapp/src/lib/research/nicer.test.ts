import { describe, expect, it } from "vitest";
import katex from "katex";
import { nicerChapters, nicerMarkdown } from "./nicer";

describe("NICER research reader", () => {
  for (const language of ["cs", "en"] as const) {
    it(`keeps all seven research notes, equations and references in the ${language} download`, () => {
      const chapters = nicerChapters(language);
      const file = nicerMarkdown(language);
      expect(chapters).toHaveLength(7);
      expect(file).toContain("David Sak");
      expect(file).not.toMatch(/drive\.google|docs\.google|@gmail|\/workspace/);
      for (const chapter of chapters) {
        expect(file).toContain(chapter.title);
        expect(file).toContain(chapter.limit);
        for (const equation of chapter.equations) {
          expect(file).toContain(equation);
          expect(() => katex.renderToString(equation, { throwOnError: true })).not.toThrow();
        }
        for (const [, url] of chapter.sources) {
          expect(url).toMatch(/^https:\/\//);
          expect(file).toContain(url);
        }
        for (const row of chapter.rows) {
          expect(row).toHaveLength(chapter.columns.length);
          expect(file).toContain(row.join(" | "));
        }
      }
    });
  }

  it("reproduces the clipped median gap, synthetic reversal and sparse-table excess", () => {
    const [, joint, slice, , , toy, tides] = nicerChapters("en");
    expect(joint.rows.slice(0, 3).map(row => row[3])).toEqual(["96.5", "100.0", "17.2"]);
    expect(Number(slice.rows[2][3]) - Number(slice.rows[0][3])).toBeCloseTo(2.7187, 4);
    const ratio = Math.exp((0.6 ** 2 - 0.45 ** 2) / (2 * 0.5 ** 2));
    expect(Number(toy.rows[0][1])).toBeCloseTo(ratio, 6);
    expect(Number(toy.rows[1][1])).toBeCloseTo(ratio * 0.515 / 0.83, 6);
    const [, , sparse, refined] = tides.rows[0];
    expect(100 * (Number(sparse) / Number(refined) - 1)).toBeCloseTo(5.53, 2);
  });
});
