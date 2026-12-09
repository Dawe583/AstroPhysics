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
});
