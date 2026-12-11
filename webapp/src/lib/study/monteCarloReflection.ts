import type { Note, Week } from "@/lib/types";

// Keep this in the same stable slot that WeeklyReflection uses for week 6.
export const WEEK_SIX_REFLECTION_ID = "weekly-reflection-6";
export const MONTE_CARLO_RESULT_PREFIX = "Monte Carlo π ·";

const RESULT_HEADING = "## Co ukázal výpočet?";
const REFLECTION_HEADINGS = [
  "## Co jsem se naučil/a?",
  "## Kde jsem se zasekl/a?",
  RESULT_HEADING,
  "## Jaký je můj další krok?",
];

function addOrReplaceSnapshot(content: string, snapshotLine: string): string {
  const sectionStart = content.indexOf(`${RESULT_HEADING}\n`);
  if (sectionStart < 0) {
    return `${content.trimEnd()}\n\n${RESULT_HEADING}\n\n${snapshotLine}`;
  }

  const bodyStart = sectionStart + RESULT_HEADING.length;
  const nextHeading = content.indexOf("\n## ", bodyStart);
  const currentBody = content.slice(bodyStart, nextHeading < 0 ? undefined : nextHeading);
  const preservedLines = currentBody
    .split("\n")
    .filter((line) => !line.trimStart().startsWith(MONTE_CARLO_RESULT_PREFIX));
  const preservedText = preservedLines.join("\n").trim();
  const replacement = [preservedText, snapshotLine].filter(Boolean).join("\n\n");
  const tail = nextHeading < 0 ? "" : content.slice(nextHeading);
  return `${content.slice(0, bodyStart)}\n\n${replacement}${tail ? `\n${tail}` : ""}`;
}

export function upsertMonteCarloReflection(
  existingNote: Note | undefined,
  week: Week | undefined,
  snapshot: string,
  date = new Date().toISOString(),
): Note | null {
  if (!week || week.id !== 6 || !snapshot.trim()) return null;

  const content = existingNote?.content
    ? existingNote.content
    : REFLECTION_HEADINGS.map((heading) => `${heading}\n\n`).join("\n");
  const nextContent = addOrReplaceSnapshot(
    content,
    `${MONTE_CARLO_RESULT_PREFIX} ${snapshot.trim()}`,
  );

  return {
    id: existingNote?.id ?? WEEK_SIX_REFLECTION_ID,
    title: existingNote?.title ?? `Týden ${week.number} — ${week.title}`,
    content: nextContent,
    date,
    tags: existingNote?.tags ?? ["weekly-reflection", "week-6"],
    pinned: existingNote?.pinned ?? false,
  };
}
