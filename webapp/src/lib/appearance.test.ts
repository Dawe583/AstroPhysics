import { afterEach, expect, it, vi } from "vitest";
import { restoreAppearance, saveAppearance } from "./appearance";

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  delete document.documentElement.dataset.finish;
  delete document.documentElement.dataset.palette;
});

it("falls back per setting when upgrading from a colour-only version", () => {
  localStorage.setItem("astro-observatory-palette", "aurora");
  localStorage.setItem("astro-observatory-finish", "invalid");
  restoreAppearance();
  expect(document.documentElement.dataset).toMatchObject({
    palette: "aurora",
    finish: "glass",
  });
});

it("keeps the finish usable while storage is blocked", () => {
  const block = () => {
    throw new Error("storage blocked");
  };
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(block);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(block);
  restoreAppearance();
  expect(document.documentElement.dataset.finish).toBe("glass");
  expect(saveAppearance("finish", "matte")).toBe(false);
  expect(document.documentElement.dataset.finish).toBe("matte");
});
