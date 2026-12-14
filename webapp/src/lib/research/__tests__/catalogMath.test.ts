import { renderToString } from "katex";
import { describe, expect, it } from "vitest";
import { parseMathText } from "@/components/ui/mathTextParser";
import { filterCatalog, PAPER_CATALOG } from "../catalog";

describe("catalog math", () => {
  it("typesets every converted notation in the catalog", () => {
    const converted = PAPER_CATALOG.filter((entry) => entry.annotationTex);
    expect(converted).toHaveLength(24);
    for (const entry of converted) {
      const formulas = parseMathText(entry.annotationTex!).filter((segment) => segment.math);
      expect(formulas.length, entry.title).toBeGreaterThan(0);
      for (const { value } of formulas) {
        expect(renderToString(value, { trust: false, throwOnError: true, output: "htmlAndMathml" }), entry.title).toContain("<math");
      }
    }
  });

  it("preserves exact existing quantities and their plain-text search", () => {
    const [entry] = filterCatalog(PAPER_CATALOG, "H0 = 73,04 ± 1,04 km/s/Mpc", null);
    expect(entry?.title).toContain("SH0ES Team");
    expect(entry?.annotationTex).toContain(String.raw`H_0=73{,}04\pm1{,}04\,\mathrm{km\,s^{-1}\,Mpc^{-1}}`);
    expect(filterCatalog(PAPER_CATALOG, "M_bh ~ 0,006 M_bulge", null)[0]?.annotationTex)
      .toContain(String.raw`M_{\mathrm{BH}}\sim0{,}006\,M_{\mathrm{bulge}}`);
  });

  it("typesets the selected neutron-star mass-radius measurements without changing searchable source text", () => {
    const titles = [
      "A Massive Pulsar in a Compact Relativistic Binary",
      "A NICER View of PSR J0030+0451: Millisecond Pulsar Parameter Estimation",
      "A NICER View of the Massive Pulsar PSR J0740+6620 Informed by Radio Timing and XMM-Newton Spectroscopy",
      "Masses, Radii, and Equation of State of Neutron Stars",
      "PSR J0030+0451 Mass and Radius from NICER Data and Implications for the Properties of Neutron Star Matter",
      "Relativistic Measurements from Timing the Binary Pulsar PSR B1913+16",
      "Shapiro delay measurement of a two solar mass neutron star",
      "The Radius of PSR J0740+6620 from NICER and XMM-Newton Data",
    ];
    const converted = PAPER_CATALOG.filter((entry) => titles.includes(entry.title));
    expect(converted).toHaveLength(titles.length);
    expect(converted.every((entry) => entry.annotationTex)).toBe(true);

    const measuredMass = filterCatalog(PAPER_CATALOG, "1,34 +0,15/−0,16 M_sun", null);
    expect(measuredMass[0]?.title).toBe(titles[1]);
    expect(measuredMass[0]?.annotation).toContain("1,34 +0,15/−0,16 M_sun");
    expect(measuredMass[0]?.annotationTex).toContain(String.raw`M=1{,}34^{+0{,}15}_{-0{,}16}\,M_\odot`);

    const compactBinary = filterCatalog(PAPER_CATALOG, "2,01 ± 0,04 M_sun", null);
    expect(compactBinary[0]?.title).toBe(titles[0]);
    expect(compactBinary[0]?.annotationTex).toContain(String.raw`2{,}01\pm0{,}04\,M_\odot`);

    for (const entry of converted) {
      const formula = parseMathText(entry.annotationTex!).find((segment) => segment.math);
      expect(formula, entry.title).toBeDefined();
      expect(renderToString(formula!.value, { trust: false, throwOnError: true, output: "htmlAndMathml" }), entry.title).toContain("<math");
    }
  });
});
