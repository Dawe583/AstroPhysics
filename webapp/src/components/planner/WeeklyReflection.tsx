import { useMemo, useState } from "react";
import { MathText } from "@/components/ui/MathText";
import type { Note, Week } from "@/lib/types";

const QUESTIONS = [
  { key: "learned", title: "Co jsem se naučil/a?", hint: "Zapiš pojem nebo postup, který už dokážeš vysvětlit vlastními slovy." },
  { key: "stuck", title: "Kde jsem se zasekl/a?", hint: "Poznamenej si nejasnost, chybu nebo předpoklad, který chceš ověřit." },
  { key: "result", title: "Co ukázal výpočet?", hint: "Popiš výstup týdne a kontrolu z plánu: jednotky, limit nebo toleranci." },
  { key: "next", title: "Jaký je můj další krok?", hint: "Vyber jeden konkrétní úkol pro příští studijní blok." },
] as const;

type AnswerKey = (typeof QUESTIONS)[number]["key"];
type Answers = Record<AnswerKey, string>;

const EMPTY_ANSWERS: Answers = { learned: "", stuck: "", result: "", next: "" };
const HEADING_BY_KEY: Record<AnswerKey, string> = {
  learned: QUESTIONS[0].title,
  stuck: QUESTIONS[1].title,
  result: QUESTIONS[2].title,
  next: QUESTIONS[3].title,
};

function noteId(weekId: number): string {
  return `weekly-reflection-${weekId}`;
}

function parseAnswers(content: string): Answers {
  const answers = { ...EMPTY_ANSWERS };
  for (const question of QUESTIONS) {
    const heading = `## ${question.title}`;
    const start = content.indexOf(heading);
    if (start < 0) continue;
    const bodyStart = start + heading.length;
    const nextHeading = content.indexOf("\n## ", bodyStart);
    answers[question.key] = content.slice(bodyStart, nextHeading < 0 ? undefined : nextHeading).trim();
  }
  return answers;
}

function serializeAnswers(answers: Answers): string {
  return QUESTIONS.map(({ key }) => `## ${HEADING_BY_KEY[key]}\n\n${answers[key].trim()}`).join("\n\n");
}

export function WeeklyReflection({
  weeks,
  notes,
  addNote,
  updateNote,
}: {
  weeks: Week[];
  notes: Note[];
  addNote: (note: Note) => void;
  updateNote: (id: string, patch: Partial<Note>) => void;
}) {
  const initialWeek = weeks.find((week) => week.status === "in-progress") ?? weeks.find((week) => week.status !== "done") ?? weeks[0];
  const [weekId, setWeekId] = useState(initialWeek?.id ?? 1);
  const selectedWeek = weeks.find((week) => week.id === weekId) ?? weeks[0];
  const savedNote = useMemo(() => notes.find((note) => note.id === noteId(weekId)), [notes, weekId]);
  const [answers, setAnswers] = useState<Answers>(() => savedNote ? parseAnswers(savedNote.content) : { ...EMPTY_ANSWERS });
  const [status, setStatus] = useState("");

  if (!selectedWeek) return null;

  const hasAnswer = Object.values(answers).some((answer) => answer.trim().length > 0);
  const save = () => {
    if (!hasAnswer) return;
    const note: Note = {
      id: noteId(weekId),
      title: `Týden ${selectedWeek.number} — ${selectedWeek.title}`,
      content: serializeAnswers(answers),
      date: new Date().toISOString(),
      tags: ["weekly-reflection", `week-${selectedWeek.id}`],
      pinned: false,
    };
    if (savedNote) updateNote(savedNote.id, note);
    else addNote(note);
    setStatus("Reflexe je uložená v poznámkách.");
  };

  return (
    <section aria-labelledby="weekly-reflection-title" className="mb-6">
      <div className="nm-raised rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--nm-accent)]">ZÁZNAM DO POZNÁMEK</p>
            <h2 id="weekly-reflection-title" className="mt-1 text-xl font-bold">Týdenní reflexe</h2>
            <p className="mt-1 max-w-2xl text-sm text-[var(--nm-muted)]">Krátké ohlédnutí propojí výsledek týdne s kontrolní bránou studijního plánu. Uložený záznam můžeš dál upravovat také v Poznámkách.</p>
          </div>
          <label className="flex w-full flex-col gap-1.5 text-sm sm:max-w-xs">
            <span className="font-semibold">Studijní týden</span>
            <select
              value={weekId}
              onChange={(event) => {
                const nextWeekId = Number(event.target.value);
                const nextNote = notes.find((note) => note.id === noteId(nextWeekId));
                setWeekId(nextWeekId);
                setAnswers(nextNote ? parseAnswers(nextNote.content) : { ...EMPTY_ANSWERS });
                setStatus("");
              }}
              className="nm-input min-h-11 w-full px-3 py-2 text-sm"
            >
              {weeks.map((week) => <option key={week.id} value={week.id}>Týden {week.number} · {week.title}</option>)}
            </select>
          </label>
        </div>

        <div className="mt-4 rounded-xl border border-[var(--nm-border)] p-3 text-sm">
          <p className="font-semibold">{selectedWeek.topic}</p>
          <p className="mt-1 text-[var(--nm-muted)]">Cíl: {selectedWeek.goal}</p>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {QUESTIONS.map(({ key, title, hint }) => (
            <label key={key} className="flex min-w-0 flex-col gap-1.5 text-sm">
              <span className="font-semibold">{title}</span>
              <span className="text-xs text-[var(--nm-muted)]">{hint}</span>
              <textarea
                value={answers[key]}
                onChange={(event) => setAnswers((current) => ({ ...current, [key]: event.target.value }))}
                rows={3}
                className="nm-input min-h-24 w-full resize-y px-3 py-2 text-sm leading-relaxed"
                aria-label={title}
                placeholder="Piš odpověď; inline matematiku můžeš zadat jako $E = mc^2$."
              />
              {answers[key].trim() && (
                <div className="rounded-lg bg-[var(--nm-surface)] px-3 py-2 text-sm leading-relaxed" aria-label={`Náhled: ${title}`}>
                  <MathText text={answers[key]} className="whitespace-pre-wrap break-words" />
                </div>
              )}
            </label>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={save}
            disabled={!hasAnswer}
            className="nm-btn nm-btn-primary inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {savedNote ? "Uložit změny" : "Uložit reflexi"}
          </button>
          <span role="status" aria-live="polite" className="text-sm text-[var(--nm-muted)]">
            {status || (savedNote ? `Uloženo ${new Date(savedNote.date).toLocaleDateString("cs-CZ")}.` : "Záznam se uloží mezi tvoje poznámky.")}
          </span>
        </div>
      </div>
    </section>
  );
}
