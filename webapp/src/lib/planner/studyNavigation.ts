import type { Week } from "@/lib/types";

/** Route from overview actions to the active week, or the next unfinished week. */
export function continueStudyHref(weeks: Week[]): string {
  const target = weeks.find((week) => week.status === "in-progress")
    ?? weeks.find((week) => week.status === "todo");
  return target ? `/studies?week=${target.id}#study-week-${target.id}` : "/studies";
}
