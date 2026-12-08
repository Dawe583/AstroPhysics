import { describe, it, expect, beforeEach } from "vitest";
import {
  loadSrsStore, mergeSrsStores, gradeCard, emptySrsStore,
  SRS_STORAGE_KEY, SRS_CORRUPT_BACKUP_KEY, type SrsStore,
} from "../srs";

const card = (updatedAt: number, ease = 2.5) => ({ ease, intervalDays: 1, dueAt: 0, reps: 1, updatedAt });

describe("mergeSrsStores (P9)", () => {
  it("keeps the newer card per id and max reviewCount", () => {
    const a: SrsStore = { cards: { x: card(10, 2.0), onlyA: card(1) }, lastDay: "2026-01-01", streakDays: 2, reviewCount: 3, updatedAt: 10 };
    const b: SrsStore = { cards: { x: card(20, 2.8), onlyB: card(5) }, lastDay: "2026-01-02", streakDays: 5, reviewCount: 7, updatedAt: 20 };
    const merged = mergeSrsStores(a, b);
    expect(merged.cards.x.ease).toBe(2.8);
    expect(merged.cards.onlyA).toBeDefined();
    expect(merged.cards.onlyB).toBeDefined();
    expect(merged.reviewCount).toBe(7);
    expect(merged.lastDay).toBe("2026-01-02");
    expect(merged.updatedAt).toBe(20);
  });

  it("gradeCard stamps updatedAt", () => {
    const next = gradeCard(emptySrsStore(), "card-1", "good");
    expect(next.updatedAt).toBeGreaterThan(0);
    expect(next.cards["card-1"].updatedAt).toBe(next.updatedAt);
  });
});

describe("loadSrsStore corrupt backup (P7)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("backs up unparsable payload and returns empty store", () => {
    localStorage.setItem(SRS_STORAGE_KEY, "{not json");
    expect(loadSrsStore()).toEqual(emptySrsStore());
    expect(localStorage.getItem(SRS_CORRUPT_BACKUP_KEY)).toBe("{not json");
  });

  it("backs up shape-invalid payload (array cards)", () => {
    localStorage.setItem(SRS_STORAGE_KEY, JSON.stringify({ cards: [] }));
    expect(loadSrsStore()).toEqual(emptySrsStore());
    expect(localStorage.getItem(SRS_CORRUPT_BACKUP_KEY)).toContain('"cards":[]');
  });

  it("fills missing updatedAt with 0 for legacy blobs", () => {
    localStorage.setItem(SRS_STORAGE_KEY, JSON.stringify({ cards: { x: { ease: 2.5, intervalDays: 1, dueAt: 0, reps: 1 } }, lastDay: null, streakDays: 0, reviewCount: 0 }));
    const loaded = loadSrsStore();
    expect(loaded.cards.x.updatedAt).toBe(0);
    expect(loaded.updatedAt).toBe(0);
  });
});
