import { useMemo, useRef, useState } from "react";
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
type Draft = { answers: Answers; original: string | undefined };

function noteId(weekId: number): string {
  return `weekly-reflection-${weekId}`;
}

// The notebook editor can add other Markdown headings, a preface or code.
// Only our four exact question headings delimit answers. Never guess when
// the student has removed, reordered, or repeated one of them.
function questionHeadings(content: string) {
  return [...content.matchAll(/^## (.+)$/gm)].filter(match =>
    QUESTIONS.some(({ title }) => title === match[1]),
  );
}

function readReflection(content: string) {
  const headings = questionHeadings(content);
  if (headings.length !== QUESTIONS.length || QUESTIONS.some(({ title }, i) => headings[i][1] !== title)) {
    return null;
  }

  const answers = { ...EMPTY_ANSWERS };
  const sections = QUESTIONS.map(({ key }, i) => {
    const start = headings[i].index + headings[i][0].length;
    const end = headings[i + 1]?.index ?? content.length;
    const body = content.slice(start, end);
    // Remove only the form's separators, not indentation in code blocks.
    const value = body.replace(/^(?:\r?\n){1,2}/, "");
    answers[key] = headings[i + 1] ? value.replace(/(?:\r?\n){1,2}$/, "") : value;
    return { key, start, end };
  });

  // Preserve all bytes outside the edited answers, including CRLF and
  // formatting in sections changed from the notebook rather than this form.
  function write(next: Answers) {
    let output = content;
    for (const { key, start, end } of sections.slice().reverse()) {
      if (next[key] === answers[key]) continue;
      const newline = content.startsWith("\r\n", start) ? "\r\n" : "\n";
      const gap = newline.repeat(2);
      const body = next[key].replace(/\r?\n/g, newline);
      output = output.slice(0, start) + gap + body + (end === content.length ? "" : gap) + output.slice(end);
    }
    return output;
  }
  return { answers, write };
}

const blankReflection = QUESTIONS.map(({ title }) => `## ${title}\n\n`).join("\n\n");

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
  const [pickedWeek, setPickedWeek] = useState(initialWeek?.id);
  const selectedWeek = weeks.find((week) => week.id === pickedWeek) ?? initialWeek;
  const savedNote = selectedWeek && notes.find((note) => note.id === noteId(selectedWeek.id));
  const savedContent = savedNote?.content;
  const reflection = useMemo(() => readReflection(savedContent ?? blankReflection), [savedContent]);
  // Drafts stay on this page only. Week selection is not a save operation.
  const [drafts, setDrafts] = useState<Partial<Record<number, Draft>>>({});
  const [lastSave, setLastSave] = useState<string>();
  const firstAnswer = useRef<HTMLTextAreaElement>(null);

  if (!selectedWeek) return null;

  const weekId = selectedWeek.id;
  const draft = drafts[weekId];
  const answers = draft?.answers ?? reflection?.answers ?? EMPTY_ANSWERS;
  const conflict = !!draft && draft.original !== savedContent;
  const repeatedHeading = QUESTIONS.some(({ key }) => questionHeadings(answers[key]).length > 0);
  const hasAnswer = Object.values(answers).some((answer) => answer.trim().length > 0);
  const canSave = !!draft && !!reflection && !conflict && !repeatedHeading && hasAnswer;
  const justSaved = !!savedNote && lastSave === savedContent && !draft;
  const otherDrafts = weeks.filter(week => week.id !== weekId && drafts[week.id]);

  function status() {
    if (conflict) return "Poznámka se změnila jinde. Než načteš aktuální verzi, zkopíruj si rozepsané odpovědi.";
    if (!reflection) return "Struktura reflexe se změnila. Tento zápis uprav v Poznámkách.";
    if (repeatedHeading) return "V odpovědi změň nadpis otázky, aby se nespletl se začátkem další části.";
    if (draft) return "Neuložené změny. Při přepnutí týdne koncept zůstane, při odchodu ze stránky se ztratí.";
    if (justSaved) return "Reflexe je uložená v poznámkách.";
    if (savedNote) return `Uloženo ${new Date(savedNote.date).toLocaleDateString("cs-CZ")}.`;
    return "Záznam se uloží mezi tvoje poznámky.";
  }

  const edit = (key: AnswerKey, value: string) => {
    const next = { ...answers, [key]: value };
    const reverted = !conflict && QUESTIONS.every(({ key }) => next[key] === reflection?.answers[key]);
    setDrafts(current => ({
      ...current,
      [weekId]: reverted ? undefined : { answers: next, original: draft ? draft.original : savedContent },
    }));
    setLastSave(undefined);
  };

  const clearDraft = () => setDrafts(current => ({ ...current, [weekId]: undefined }));
  const save = () => {
    if (!canSave || !reflection) return;
    const content = reflection.write(answers);
    const date = new Date().toISOString();
    if (savedNote) {
      // The title, tags and pin belong to the notebook.
      updateNote(savedNote.id, { content, date });
    } else {
      addNote({
        id: noteId(weekId),
        title: `Týden ${selectedWeek.number} — ${selectedWeek.title}`,
        content, date, tags: ["weekly-reflection", `week-${weekId}`], pinned: false,
      });
    }
    clearDraft();
    setLastSave(content);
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
                setPickedWeek(Number(event.target.value));
                setLastSave(undefined);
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
              <span id={`reflection-hint-${key}`} className="text-xs text-[var(--nm-muted)]">{hint}</span>
              <textarea
                ref={key === "learned" ? firstAnswer : undefined}
                value={answers[key]}
                onChange={(event) => edit(key, event.target.value)}
                readOnly={!reflection && !draft}
                aria-describedby={`reflection-hint-${key}`}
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
            disabled={!canSave && !justSaved}
            aria-disabled={!canSave}
            className="nm-btn nm-btn-primary inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2 text-sm font-semibold aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
          >
            {savedNote ? "Uložit změny" : "Uložit reflexi"}
          </button>
          <span role="status" aria-live="polite" className="text-sm text-[var(--nm-muted)]">
            {status()}
            {otherDrafts.length > 0 && ` Neuložené týdny: ${otherDrafts.map(week => week.number).join(", ")}.`}
          </span>
          {conflict && (
            <button type="button" className="nm-btn min-h-11 px-4 py-2 text-sm" onClick={() => {
              clearDraft();
              firstAnswer.current?.focus();
            }}>
              Zahodit koncept a načíst aktuální verzi
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
