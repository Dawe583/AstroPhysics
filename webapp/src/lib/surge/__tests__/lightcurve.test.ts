import { describe, expect, it } from "vitest";
import { analyzeLightcurveCsv, lightcurveReadme, lightStats, parseLightcurveCsv, SAMPLE_CSV } from "../lightcurve";

describe("light-curve CSV", () => {
  it.each([";", "\t"])("keeps decimal commas with separator %j", (delimiter) => {
    const input = "\uFEFFčas;mag\r\n1,50;12,40\r\n1,25;12,50".replaceAll(";", delimiter);
    const points = parseLightcurveCsv(input);
    expect(points).toEqual([{ t: 1.25, mag: 12.5 }, { t: 1.5, mag: 12.4 }]);
    expect(lightStats(points)?.mean).toBeCloseTo(12.45);
    expect(lightStats(points)?.std).toBeCloseTo(0.05);
  });

  it("keeps genuine zeroes but not empty cells or malformed numbers", () => {
    const input = "time,mag\n,12.5\n2,\n , \n0,0\n1,NaN\n0x10,12\n2,Infinity\n1,2.4e999\n2,1.2e-999\n3,4,5";
    expect(parseLightcurveCsv(input)).toEqual([{ t: 0, mag: 0 }]);
  });

  it("preserves empty tab-separated columns before trimming whitespace", () => {
    const input = analyzeLightcurveCsv("time\tmag\n\t1,25\n2,5\t\n\t\n0\t0e-5");
    expect(input.points).toEqual([{ t: 0, mag: 0 }]);
    expect(input.invalidRows).toBe(3);
  });

  it("sorts repeated times stably without a header and supports signed exponents", () => {
    expect(parseLightcurveCsv(" +1.2e1 ; 1,21E+1 \n-3;-0,8\n-3;.2")).toEqual([
      { t: -3, mag: -0.8 }, { t: -3, mag: 0.2 }, { t: 12, mag: 12.1 },
    ]);
  });

  it("counts a malformed first row and retains the original line number", () => {
    expect(analyzeLightcurveCsv("\n  \nmissing\n1;2\n\n2,3\n4;5")).toEqual({
      points: [{ t: 1, mag: 2 }, { t: 4, mag: 5 }],
      invalidRows: 2, firstInvalidLine: 3, overLimit: 0,
    });
  });

  it("never switches separators after a recognized header", () => {
    expect(analyzeLightcurveCsv("cas;mag\n1,25\n2;13,5\n3\t2\n4;12;13")).toEqual({
      points: [{ t: 2, mag: 13.5 }], invalidRows: 3, firstInvalidLine: 2, overLimit: 0,
    });
  });

  it("keeps blank lines, an empty file and a header out of the rejection count", () => {
    for (const input of ["", "\r\n ", "time,mag\n", "\n ČAS ; MAG \r\n\r\n"]) {
      expect(analyzeLightcurveCsv(input)).toEqual({
        points: [], invalidRows: 0, firstInvalidLine: null, overLimit: 0,
      });
    }
  });

  it.each([19999, 20000, 20001])("caps valid observations in input order before sorting (%i)", count => {
    const rows = Array.from({ length: count }, (_, i) => String(count - i) + ",12.5");
    const result = analyzeLightcurveCsv(["time,mag", "bad,row", ...rows, "2,"].join("\n"));
    expect(result.points).toHaveLength(Math.min(20000, count));
    expect(result.points[0]?.t).toBe(count > 20000 ? 2 : 1);
    expect(result.points.at(-1)?.t).toBe(count);
    expect(result.invalidRows).toBe(2);
    expect(result.firstInvalidLine).toBe(2);
    expect(result.overLimit).toBe(Math.max(0, count - 20000));
  });

  it("leaves all eleven sample observations unchanged", () => {
    const parsed = analyzeLightcurveCsv(SAMPLE_CSV);
    expect(parsed).toMatchObject({ invalidRows: 0, firstInvalidLine: null, overLimit: 0 });
    expect(lightStats(parsed.points)).toMatchObject({ n: 11, min: 12.38, median: 12.47, max: 12.62 });
  });
});

describe("light-curve provenance", () => {
  it("exports omission counts but neither rejected row contents nor out-of-limit values", () => {
    const imported = analyzeLightcurveCsv("time,mag\nbad,sensitive\n" + "0,12\n".repeat(20000) + "1,42");
    const stats = lightStats(imported.points)!;
    const report = lightcurveReadme(imported, stats, false, "cs");
    expect(report).toContain("Vynecháno chybných řádků: 1. První chyba na řádku 2.");
    expect(report).toContain("Použito prvních 20\u00a0000 platných měření. Další vynechaná měření: 1.");
    expect(report).not.toMatch(/sensitive|1,42/);
    expect(report.match(/^0,12$/gm)).toHaveLength(20000);
  });
});
