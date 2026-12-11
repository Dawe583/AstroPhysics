import { describe, expect, it } from "vitest";
import type { Week } from "@/lib/types";
import { continueStudyHref } from "../studyNavigation";

const week = (id: number, status: Week["status"]): Week => ({
  id,
  number: String(id).padStart(2, "0"),
  title: `Week ${id}`,
  topic: "Study topic",
  goal: "Study goal",
  status,
});

describe("continueStudyHref", () => {
  it("targets the active week before later todo weeks", () => {
    expect(continueStudyHref([week(8, "todo"), week(9, "in-progress"), week(10, "todo")]))
      .toBe("/studies?week=9#study-week-9");
  });

  it("starts at the first todo week when no week is active", () => {
    expect(continueStudyHref([week(1, "done"), week(2, "todo"), week(3, "todo")]))
      .toBe("/studies?week=2#study-week-2");
  });

  it("opens the studies overview without a target when every week is done", () => {
    expect(continueStudyHref([week(1, "done"), week(2, "done")])).toBe("/studies");
  });
});
