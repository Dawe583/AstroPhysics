import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { collection, catalogue } from "../catalogue";
import { models, poster } from "../models";
describe("3D catalogue", () => {
  it("exposes every renderer and a matching fallback", () => {
    expect([...collection].sort()).toEqual(Object.keys(models).sort());
    for (const id of collection) {
      expect(existsSync("public" + poster(id)), id).toBe(true);
      const [, kind, cs, en, url] = catalogue[id];
      expect(cs.length).toBeGreaterThan(15);
      expect(en.length).toBeGreaterThan(15);
      expect(url).toMatch(/^\/(?!\/)/);
      if (id === "/wormhole") expect(kind).toBe(2);
    }
  });
});
