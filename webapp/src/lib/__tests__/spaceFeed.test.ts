import { describe, it, expect } from "vitest";
import { stories, samples } from "../spaceFeed";
import archive from "@/data/space-snapshot.json";

describe("observatory sources", () => {
  it("keeps only valid planetary readings and interprets NOAA times as UTC", () => {
    const time_tag = "2026-01-02T03:00:00";
    expect(
      samples("kp", [
        null,
        ...[12, NaN, null, 0, -1, "4"].map((Kp) => ({ time_tag, Kp })),
      ]),
    ).toEqual([{ time: Date.UTC(2026, 0, 2, 3), value: 0 }]);
  });
  it("selects the GOES channel and sorts by timestamp", () => {
    const row = {
      time_tag: "2026-01-02T03:00:00Z",
      energy: ">=10 MeV",
      flux: 2,
    };
    expect(
      samples("p", [
        row,
        { ...row, energy: ">=1 MeV" },
        { ...row, time_tag: "2026-01-02T02:00:00Z", flux: 1 },
      ]).map((i) => i.value),
    ).toEqual([1, 2]);
    expect(samples("x", [row])).toEqual([]);
  });
  it("rejects unsafe article links and incomplete records", () => {
    const article = {
      published_at: "2026-01-02T03:00:00Z",
      title: "News",
      news_site: "Test",
    };
    expect(
      stories("news", {
        results: [
          null,
          {},
          ...["javascript:alert(1)", "https://", "https://example.com/"].map(
            (url) => ({ ...article, url }),
          ),
        ],
      }).map((i) => i.url),
    ).toEqual(["https://example.com/"]);
    expect(
      stories("papers", { message: { items: [{ title: ["missing DOI"] }] } }),
    ).toEqual([]);
  });
  it("ships a usable offline sample for each panel", () => {
    for (const id of ["kp", "x", "p"] as const)
      expect(samples(id, archive[id]).length).toBeGreaterThan(20);
    for (const id of ["news", "papers"] as const)
      expect(stories(id, archive[id]).length).toBeGreaterThan(3);
  });
});
