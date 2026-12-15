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
type Draft = { source: string | undefined; answers: Answers };
const blankNote = QUESTIONS.map(({ title }) => `## ${title}\n\n`).join("\n\n");

// Only exact question lines delimit the legacy form. Other headings are
// notebook text; examples in closed Markdown fences are literal text too.
function boundaries(source: string) {
  const found: { index: number; body: number; title: string }[] = [];
  let fence = "";
  for (const match of source.matchAll(/^[^\n\r]+/gm)) {
    const line = match[0];
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1].startsWith(fence) && !marker[2].trim()) fence = "";
      continue;
    }
    if (fence) continue;
    const title = /^[ \t]*##[ \t]+(.+)$/.exec(line)?.[1].trim();
    if (title && QUESTIONS.some(q => q.title === title)) {
      // Visually identical headings with changed spacing are ambiguous.
      if (line !== `## ${title}`) return null;
      found.push({ index: match.index, body: match.index + line.length, title });
    }
  }
  return fence ? null : found;
}

function readNote(source: string) {
  const marks = boundaries(source);
  if (marks?.length !== QUESTIONS.length || QUESTIONS.some((q, i) => q.title !== marks[i].title)) return null;

  const answers = { ...EMPTY_ANSWERS };
  const sections = QUESTIONS.map(({ key }, i) => {
    const start = marks[i].body;
    const end = marks[i + 1]?.index ?? source.length;
    // Compare using the textarea's normalized line endings, not the raw file.
    const text = source.slice(start, end).replace(/\r\n?/g, "\n").replace(/^\n{1,2}/, "");
    answers[key] = marks[i + 1] ? text.replace(/\n{1,2}$/, "") : text;
    return { key, start, end };
  });

  // Preserve the preface and all untouched sections byte-for-byte, including
  // CRLF and code indentation. Replace from the end so offsets stay valid.
  function write(next: Answers) {
    let output = source;
    for (const { key, start, end } of sections.slice().reverse()) {
      if (next[key] === answers[key]) continue;
      const nl = source.startsWith("\r\n", start) ? "\r\n" : "\n";
      const gap = nl + nl;
      output = output.slice(0, start) + gap + next[key].replace(/\r?\n/g, nl)
        + (end === source.length ? "" : gap) + output.slice(end);
    }
    return output;
  }
  return { answers, write };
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
  const [picked, setPicked] = useState(initialWeek?.id);
  const selectedWeek = weeks.find(week => week.id === picked) ?? initialWeek;
  const weekId = selectedWeek?.id;
  const id = `weekly-reflection-${weekId}`;
  const matching = notes.filter(note => note.id === id);
  const source = matching[0]?.content;
  const note = useMemo(() => readNote(source ?? blankNote), [source]);
  const [drafts, setDrafts] = useState<Partial<Record<number, Draft>>>({});
  const firstAnswer = useRef<HTMLTextAreaElement>(null);

  if (!selectedWeek) return null;

  const draft = drafts[weekId];
  const answers = draft?.answers ?? note?.answers ?? EMPTY_ANSWERS;
  const conflict = !!draft && draft.source !== source;
  // Imports and cross-tab updates must not turn a single edit into a bulk write.
  const ambiguous = matching.length > 1 || weeks.filter(week => week.id === weekId).length > 1;
  const invalidAnswer = !!draft && Object.values(answers).some(text => boundaries(text)?.length !== 0);
  const hasAnswer = Object.values(answers).some(text => text.trim());
  const canSave = !!draft && !!note && !ambiguous && !conflict && !invalidAnswer && hasAnswer;
  const saved = matching.length === 1 && !!note && !ambiguous && !draft;
  const otherWeeks = weeks.filter(week => week.id !== weekId && drafts[week.id]);

  function status() {
    if (ambiguous) return "Více záznamů sdílí stejné ID. Reflexi nelze bezpečně uložit.";
    if (conflict) return "Poznámka se mezitím změnila. Před načtením nové verze si zkopíruj svůj koncept.";
    if (!note) return "Otázky v zápisu nelze bezpečně rozlišit. Uprav ho v Poznámkách.";
    if (invalidAnswer) return "Uzavři blok kódu nebo změň nadpis shodný s otázkou reflexe.";
    if (draft) return "Neuložené změny. Koncept zůstane při přepnutí týdne, ne při odchodu ze stránky.";
    return saved ? "Reflexe je uložená v poznámkách." : "Záznam se uloží mezi tvoje poznámky.";
  }

  const clearDraft = () => setDrafts(all => ({ ...all, [weekId]: undefined }));
  const edit = (key: AnswerKey, value: string) => {
    const next = { ...answers, [key]: value };
    if (!conflict && QUESTIONS.every(q => next[q.key] === note?.answers[q.key])) return clearDraft();
    setDrafts(all => ({ ...all, [weekId]: { source: draft ? draft.source : source, answers: next } }));
  };

  const save = () => {
    if (!canSave || !note) return;
    const content = note.write(answers);
    if (matching.length) updateNote(id, { content });
    else addNote({
      id, title: `Týden ${selectedWeek.number} — ${selectedWeek.title}`, content,
      date: new Date().toISOString(), tags: ["weekly-reflection", `week-${weekId}`], pinned: false,
    });
    clearDraft();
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
              onChange={(event) => setPicked(Number(event.target.value))}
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
                ref={key === "learned" ? firstAnswer : undefined}
                value={answers[key]}
                readOnly={ambiguous || !note}
                onChange={(event) => edit(key, event.target.value)}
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
            disabled={!canSave && !saved}
            aria-disabled={!canSave}
            className="nm-btn nm-btn-primary inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2 text-sm font-semibold aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
          >
            {matching.length ? "Uložit změny" : "Uložit reflexi"}
          </button>
          <span role="status" aria-live="polite" className="text-sm text-[var(--nm-muted)]">
            {status()}
            {otherWeeks.length > 0 && ` Neuložené týdny: ${otherWeeks.map(w => w.number).join(", ")}.`}
          </span>
          {conflict && (
            <button type="button" className="nm-btn min-h-11 rounded-xl px-4 py-2 text-sm" onClick={() => {
              clearDraft();
              firstAnswer.current?.focus();
            }}>Zahodit koncept a načíst aktuální verzi</button>
          )}
        </div>
      </div>
    </section>
  );
}
