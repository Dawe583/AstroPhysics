import { describe, expect, it } from "vitest";
import { quickConvert } from "../unitsQuick";

describe("Rychlý převodník", () => {
  it("počítá fotony ve vakuu ze zadané vlnové délky v nm", () => {
    // NIST CODATA: 1 m⁻¹ ↔ 1.239841984… × 10⁻⁶ eV ↔ 299792458 Hz.
    // https://physics.nist.gov/cuu/Constants/Table/allascii.txt
    const [energy, frequency] = quickConvert("wave-nm", 500);
    expect(Number(energy.value)).toBeCloseTo(2.479683968, 5);
    expect(Number(frequency.value) / 5.99584916e14).toBeCloseTo(1, 5);
    expect(quickConvert("wave-nm", " 5,0e2 ")).toEqual(quickConvert("wave-nm", 500));
  });

  it("převádí AU, juliánský rok a záporný úhel", () => {
    expect(Number(quickConvert("length-km", 149597870.7)[0].value)).toBe(1);
    expect(Number(quickConvert("time-day", 365.25)[1].value)).toBe(1);
    expect(quickConvert("angle-deg", "-.5").map(row => Number(row.value)).slice(0, 2)).toEqual([-30, -1800]);
  });

  it.each(["length-km", "angle-deg", "time-day"] as const)("nula je platná pro %s", (kind) => {
    expect(quickConvert(kind, "0,0e-500").map(row => Number(row.value))).toEqual([0, 0, 0]);
  });

  it.each([0, -0.5, "0", "-1e-2"])("odmítne nulovou či zápornou vlnovou délku %j", (value) => {
    expect(quickConvert("wave-nm", value)).toEqual([
      { label: "Chyba", value: "Vlnová délka musí být kladná.", invalid: true },
    ]);
  });

  it.each(["", "  ", "1e", "0x10", "0b10", "1.2,3", "12nm", "1e999", "1e-500", NaN, Infinity])(
    "nepovažuje neplatný nebo nereprezentovatelný vstup %# za měření",
    (value) => {
      expect(quickConvert("length-km", value)).toMatchObject([{ invalid: true }]);
    },
  );

  it("neztratí platný výsledek přetečením či podtečením mezikroku", () => {
    const [au] = quickConvert("length-km", 1e308);
    expect(Number(au.value) / 1e300).toBeCloseTo(0.6684587, 5);
    const [energy] = quickConvert("wave-nm", 1e308);
    expect(Number(energy.value) * 1e305).toBeCloseTo(1.239841984, 5);
  });

  it("nevrací částečné výsledky, Infinity ani zaokrouhlení nenulové hodnoty na nulu", () => {
    expect(quickConvert("wave-nm", 1e-300)).toMatchObject([{ invalid: true }]);
    expect(quickConvert("time-day", 1e305)).toMatchObject([{ invalid: true }]);
    expect(quickConvert("angle-deg", 1e306)).toMatchObject([{ invalid: true }]);
    expect(quickConvert("length-km", 1e-320)).toMatchObject([{ invalid: true }]);
  });
});
