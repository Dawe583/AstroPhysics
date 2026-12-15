import type { Week } from "@/lib/types";

export function nextStudyWeek(weeks: readonly Week[]) {
  return weeks.find(week => week.status === "in-progress")
    ?? weeks.find(week => week.status === "todo");
}

/** Resolve one canonical ID in this plan, never the printed number or array position. */
export function linkedStudyWeek(weeks: readonly Week[], token: string) {
  const matches = weeks.filter(week =>
    Number.isSafeInteger(week.id) && week.id > 0 && String(week.id) === token,
  );
  return matches.length === 1 ? matches[0] : undefined;
}

export function continueStudyHref(weeks: readonly Week[]) {
  const next = nextStudyWeek(weeks);
  return next && linkedStudyWeek(weeks, String(next.id)) ? "/studies?week=" + next.id : "/studies";
}
