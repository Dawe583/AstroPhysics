import { test, expect } from "vitest";
import { findDestinations, searchGroups } from "../destinations";
import { models } from "../../space/models";
import { worlds } from "@/lib/worlds";
import { stations } from "@/lib/studio";

test("both language variants link to every planet, studio and gallery model", () => {
  for (const { id, cs, en } of worlds) {
    for (const term of [cs, en])
      expect(findDestinations(term).map((d) => d.to)).toContain(
        "/?planet=" + id,
      );
  }
  for (const [id, ...names] of stations) {
    for (const term of names)
      expect(findDestinations(term).map((d) => d.to)).toContain(
        "/studio/" + id,
      );
  }
  for (const [path, names] of Object.entries(models)) {
    for (const term of names)
      expect(findDestinations(term).map((d) => d.to)).toContain(
        "/gallery?model=" + (path.slice(1) || "transit"),
      );
  }
});

test("folding ignores Czech accents and matches the keyboard group order", () => {
  expect(findDestinations("  SVETELNE HODINY ")[0].to).toBe(
    "/gallery?model=clock",
  );
  expect(findDestinations(" ")).toEqual([]);
  const groups = findDestinations("e").map((d) =>
    searchGroups.indexOf(d.group),
  );
  expect(groups).toEqual([...groups].sort());
  expect(groups).not.toContain(-1);
});
