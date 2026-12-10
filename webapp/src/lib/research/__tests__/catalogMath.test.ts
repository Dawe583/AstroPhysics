import { renderToString } from "katex";
import { describe, expect, it } from "vitest";
import { parseMathText } from "@/components/ui/mathTextParser";
import { filterCatalog, PAPER_CATALOG } from "../catalog";

describe("catalog math", () => {
  it("typesets every converted notation in the catalog", () => {
    const converted = PAPER_CATALOG.filter((entry) => entry.annotationTex);
    expect(converted).toHaveLength(16);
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
});
