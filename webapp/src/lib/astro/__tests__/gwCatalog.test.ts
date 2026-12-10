import { describe, it, expect } from "vitest";
import raw from "@/data/gw-events.json";
import recent from "@/data/recent-results.json";
import { chirpMass, classOf, deriveGw, type GwEvent } from "../gwCatalog";

const events = raw as GwEvent[];

function event(id: string): GwEvent {
  const found = events.find((e) => e.id === id);
  if (!found) throw new Error(`gw-events.json: unknown event ${id}`);
  return found;
}

describe("chirpMass", () => {
  it("GW150914: (34.6*30.0)^0.6 / (34.6+30.0)^0.2 = 28.0331504940", () => {
    expect(chirpMass(34.6, 30.0)).toBeCloseTo(28.033, 3);
    expect(chirpMass(event("GW150914").m1, event("GW150914").m2)).toBeCloseTo(28.033, 3);
  });

  it("GW190521: (98.4*57.2)^0.6 / (98.4+57.2)^0.2 = 64.8384699399", () => {
    expect(chirpMass(98.4, 57.2)).toBeCloseTo(64.838, 3);
    expect(chirpMass(event("GW190521").m1, event("GW190521").m2)).toBeCloseTo(64.838, 3);
  });

  it("GW250114_082203: (33.76*32.26)^0.6 / (33.76+32.26)^0.2 = 28.7279725144", () => {
    expect(chirpMass(33.76, 32.26)).toBeCloseTo(28.728, 3);
    expect(chirpMass(event("GW250114_082203").m1, event("GW250114_082203").m2)).toBeCloseTo(28.728, 3);
  });
});

describe("catalog provenance", () => {
  it("uses the published O4 catalog versions for source metadata", () => {
    for (const id of ["GW230529_181500", "GW230814_230901", "GW231123_135430"]) {
      expect(event(id)).toMatchObject({
        cat: "GWTC-4.0",
        src_catalog: "GWTC-4.0",
        src_ref: "arXiv:2508.18082",
      });
    }
    expect(event("GW250114_082203")).toMatchObject({
      cat: "GWTC-5.0",
      src_catalog: "GWTC-5.0",
      src_ref: "arXiv:2605.27225",
    });
    expect(event("GW250114_082203").snr).toBe(76.9);

    const result = recent.find((item) => item.id === "gw231123-heaviest");
    expect(result).toMatchObject({
      source: "GWTC-4.0 (arXiv:2508.18082)",
      url: "https://arxiv.org/abs/2508.18082",
    });
    expect(result?.uncertainty).not.toContain("UNVERIFIED-WEB");
  });
});

describe("classOf", () => {
  it("classifies both-below-3 as BNS", () => {
    expect(classOf({ m1: 1.46, m2: 1.27 })).toBe("BNS");
    expect(classOf({ m1: 2.99, m2: 2.99 })).toBe("BNS");
  });

  it("classifies both-at-or-above-3 as BBH; exactly 3 counts as the BH side", () => {
    expect(classOf({ m1: 3, m2: 3 })).toBe("BBH");
    expect(classOf({ m1: 8, m2: 3 })).toBe("BBH");
    expect(classOf({ m1: 34.6, m2: 30.0 })).toBe("BBH");
  });

  it("classifies mixed pairs as NSBH, including exactly-3 against below-3", () => {
    expect(classOf({ m1: 3, m2: 2.99 })).toBe("NSBH");
    expect(classOf({ m1: 2.99, m2: 3 })).toBe("NSBH");
    expect(classOf({ m1: 23.3, m2: 2.6 })).toBe("NSBH");
    expect(classOf({ m1: 1.44, m2: 5.9 })).toBe("NSBH");
  });
});

describe("deriveGw", () => {
  it("GW170817: mf unpublished (null) -> no remnant, no radiated mass", () => {
    const d = deriveGw(event("GW170817"));
    expect(d.totalMass).toBeCloseTo(2.73, 6);
    expect(d.remnantMass).toBeNull();
    expect(d.remnantExceedsTotal).toBe(false);
    expect(d.radiatedMass).toBeNull();
    expect(d.gwClass).toBe("BNS");
    expect(d.chirpCalculated).toBeCloseTo(1.185, 3);
    expect(d.massRatio).toBeCloseTo(0.87, 3);
    expect(d.symmetricMassRatio).toBeCloseTo(0.249, 3);
  });

  it("GW150914: mf < totalMass -> radiatedMass = total - mf", () => {
    const d = deriveGw(event("GW150914"));
    expect(d.remnantExceedsTotal).toBe(false);
    expect(d.radiatedMass).toBeCloseTo(3.1, 6);
    expect(d.gwClass).toBe("BBH");
  });

  it("GW190521: mf < totalMass -> radiatedMass = 155.6 - 147.4 = 8.2", () => {
    const d = deriveGw(event("GW190521"));
    expect(d.totalMass).toBeCloseTo(155.6, 6);
    expect(d.remnantExceedsTotal).toBe(false);
    expect(d.radiatedMass).toBeCloseTo(8.2, 6);
  });

  it("GW190425: mf null -> remnantExceedsTotal false, radiatedMass null", () => {
    const d = deriveGw(event("GW190425"));
    expect(d.totalMass).toBeCloseTo(3.4, 6);
    expect(d.remnantMass).toBeNull();
    expect(d.remnantExceedsTotal).toBe(false);
    expect(d.radiatedMass).toBeNull();
  });

  it("GW190521 chirpDeviationPct is +2.43%", () => {
    const d = deriveGw(event("GW190521"));
    expect(d.chirpCalculated).toBeCloseTo(64.838, 3);
    expect(d.chirpDeviationPct).toBeCloseTo(2.43, 2);
  });

  it("provenance fields survive derivation (GW-DATA-01)", () => {
    const gw190814 = deriveGw(event("GW190814"));
    expect(gw190814.class_src).toBe("ambiguous");
    expect(gw190814.mass_frame).toBe("source");
    expect(gw190814.ci_level).toBe(90);
    expect(deriveGw(event("GW170817")).src_ref).toBe("arXiv:1811.12907");
    expect(deriveGw(event("GW200115_042309")).src_ref).toBe("arXiv:2111.03606");
    expect(deriveGw(event("GW150914")).src_ref).toContain("GWOSC GWTC-2.1");
  });
});

describe("catalog integrity", () => {
  it("has 17 unique event ids", () => {
    const ids = events.map((e) => e.id);
    expect(ids).toHaveLength(17);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every record carries provenance metadata with cat === src_catalog", () => {
    for (const e of events) {
      expect((e.src_ref ?? "").trim().length, `${e.id}: src_ref`).toBeGreaterThan(0);
      expect((e.mass_frame ?? "").trim().length, `${e.id}: mass_frame`).toBeGreaterThan(0);
      expect(e.ci_level ?? 0, `${e.id}: ci_level`).toBeGreaterThan(0);
      expect(e.cat, `${e.id}: cat vs src_catalog`).toBe(e.src_catalog);
    }
  });

  it("every m1/m2/mc/dl interval straddles zero and stays positive at value+lo", () => {
    const check = (id: string, label: string, value: number, lo: number, hi: number) => {
      expect(lo, `${id}: ${label}lo`).toBeLessThan(0);
      expect(hi, `${id}: ${label}hi`).toBeGreaterThan(0);
      expect(value + lo, `${id}: ${label}+${label}lo`).toBeGreaterThan(0);
    };
    for (const e of events) {
      check(e.id, "m1", e.m1, e.m1lo, e.m1hi);
      check(e.id, "m2", e.m2, e.m2lo, e.m2hi);
      check(e.id, "mc", e.mc, e.mclo, e.mchi);
      check(e.id, "dl", e.dl, e.dllo, e.dlhi);
    }
  });

  it("mf is null or strictly below m1+m2", () => {
    for (const e of events) {
      expect(e.mf === null || e.mf < e.m1 + e.m2, `${e.id}: mf=${e.mf} vs m1+m2=${e.m1 + e.m2}`).toBe(true);
    }
  });

  it("recent-results contains gw250114-loudest with a non-empty uncertainty", () => {
    const result = recent.find((item) => item.id === "gw250114-loudest");
    expect(result, "recent-results: gw250114-loudest").toBeDefined();
    expect((result?.uncertainty ?? "").trim().length, "gw250114-loudest: uncertainty").toBeGreaterThan(0);
  });
});
