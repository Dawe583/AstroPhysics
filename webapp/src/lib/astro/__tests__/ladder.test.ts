import { describe, it, expect } from "vitest";
import { runLadderChecks } from "../ladder";

describe("runLadderChecks battery", () => {
  const results = runLadderChecks();

  it("returns the full internal battery", () => {
    expect(results.length).toBeGreaterThanOrEqual(11);
  });

  it("passes every internal check", () => {
    const failed = results.filter((r) => !r.passed).map((r) => r.label);
    expect(failed).toEqual([]);
  });

  it("labels check results with correct Czech diacritics", () => {
    const labels = results.map((r) => r.label);
    expect(labels).toContain("p = 1″ ⇒ d = 1\u00A0pc, a zpět, přesně");
    expect(labels).toContain("m − M = μ při 1\u00A0kpc (μ = 10 přesně)");
    expect(labels).toContain("D_A vrcholí při z ≈ 1,6 a klesá na obě strany");
    expect(labels).toContain("D_C souhlasí s EdS uzavřeným tvarem na 10⁻⁹");
    expect(labels).toContain("EdS D_A se otáčí přesně při z = 5/4");
    const joined = labels.join("\n");
    for (const stripped of ["zpet", "presne", "vrcholi", "souhlasi", "otaci", "lepe nez", "uzavrenym", "kalkulackou"]) {
      expect(joined).not.toContain(stripped);
    }
  });
});
