import { describe, expect, it } from "vitest";
import type { PaperCatalogEntry } from "../catalog";
import { PAPER_CATALOG, toLibraryItem } from "../catalog";

const entry: PaperCatalogEntry = {
  arxiv: null,
  doi: null,
  title: "Testovací publikace",
  authors: [],
  year: 2026,
  primaryCategory: null,
  topics: [],
  annotation: "",
  url: "https://example.com/paper",
};

describe("catalog url allowlist", () => {
  it("exposes only https or null urls", () => {
    expect(PAPER_CATALOG.length).toBeGreaterThan(0);
    for (const item of PAPER_CATALOG) {
      expect(item.url === null || item.url.startsWith("https://"), item.title).toBe(true);
    }
  });

  it("drops non-https urls when converting to a library item", () => {
    expect(toLibraryItem({ ...entry, url: "http://evil.example/x" }).url).toBeUndefined();
    expect(toLibraryItem({ ...entry, url: "javascript:alert(1)" }).url).toBeUndefined();
    expect(toLibraryItem({ ...entry, url: "https://example.com/x" }).url).toBe("https://example.com/x");
  });
});
