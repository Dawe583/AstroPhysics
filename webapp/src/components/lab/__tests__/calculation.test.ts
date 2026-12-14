import { describe, it, expect } from "vitest";
import { calculate, fmt, fromLog10, num } from "../calculation";

describe("Číselné vstupy přístrojů", () => {
  it.each(["", "  ", "1e", "1.2kg", "1,23", "NaN", "Infinity", "0x10", "1e400", "1e-500"])(
    "neuloží nejednoznačný nebo nereprezentovatelný vstup %j",
    (raw) => {
      const result = calculate("x", () => fmt(num(raw)));
      expect(result.ok).toBe(false);
      expect(result).not.toHaveProperty("note");
    },
  );

  it("přijímá platnou nulu i exponent, nikoli nečíselný výsledek nebo přetečení", () => {
    expect(num("0.00e-20")).toBe(0);
    expect(num("-.5e+2")).toBe(-50);
    expect(fromLog10("-2")).toBeCloseTo(0.01);
    expect(() => fromLog10("-400")).toThrow();
    expect(() => fmt(Infinity)).toThrow();
    expect(() => fmt(NaN)).toThrow();
    expect(calculate("x", () => " ")).toMatchObject({ ok: false });
  });

  it("rozlišuje výjimku a výsledek podle typu, nikoli podle jazyka či předpony", () => {
    expect(calculate("data", () => { throw new Error("Missing sample"); })).toEqual({
      ok: false, message: "Missing sample",
    });
    expect(calculate("data", () => "Chyba měření = 0.1")).toEqual({
      ok: true, text: "Chyba měření = 0.1", note: "data",
    });
  });
});
