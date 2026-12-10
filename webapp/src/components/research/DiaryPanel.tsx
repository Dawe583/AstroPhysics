import { memo, useState } from "react";
import { useDashboard } from "@/store";
import { NeuCard, NeuButton, NeuBadge, EmptyState } from "@/components/ui";
import { FloppyDisk, Trash, Calendar, Star } from "@/lib/icons";
import { format, parseISO } from "date-fns";
import { useI18n } from "@/lib/i18n/store";
import { dateLocaleFor } from "@/lib/utils";

type DateLocale = ReturnType<typeof dateLocaleFor>;

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function DiaryPanelInner() {
  const diary = useDashboard((s) => s.diary);
  const addDiary = useDashboard((s) => s.addDiary);
  const deleteDiary = useDashboard((s) => s.deleteDiary);
  const language = useI18n((s) => s.language);
  const dateLocale = dateLocaleFor(language);
  const tasks = useDashboard((s) => s.tasks);
  const weeks = useDashboard((s) => s.weeks);

  const [date, setDate] = useState(todayStr());
  const [mood, setMood] = useState(3);
  const [focus, setFocus] = useState(3);
  const [text, setText] = useState("");
  const [taskId, setTaskId] = useState("");
  const [weekId, setWeekId] = useState("");

  const sorted = [...diary].sort((a, b) => b.date.localeCompare(a.date));

  const save = () => {
    if (!text.trim()) { alert("Napiš text denního záznamu"); return; }
    addDiary({
      id: crypto.randomUUID(),
      date,
      mood,
      focus,
      text: text.trim(),
      taskIds: taskId ? [taskId] : [],
      weekIds: weekId ? [Number(weekId)] : [],
    });
    setText(""); setTaskId(""); setWeekId("");
  };

  const taskById = (id: string) => tasks.find((t) => t.id === id);
  const weekById = (id: number) => weeks.find((w) => w.id === id);

  return (
    <div>
      <h2 className="sr-only">Deník</h2>
      <NeuCard variant="raised-lg" className="mb-6 p-6">
        <div className="grid gap-3 md:grid-cols-[160px_1fr_1fr]">
          <label className="flex flex-col gap-1 text-xs text-[var(--nm-muted)]">
            Datum
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="nm-input px-3 py-2 text-sm" />
          </label>
          <label className="flex flex-col gap-1 text-xs text-[var(--nm-muted)]">
            Nálada: {mood}/5
            <input type="range" min={1} max={5} value={mood} onChange={(e) => setMood(Number(e.target.value))} />
          </label>
          <label className="flex flex-col gap-1 text-xs text-[var(--nm-muted)]">
            Soustředění: {focus}/5
            <input type="range" min={1} max={5} value={focus} onChange={(e) => setFocus(Number(e.target.value))} />
          </label>
        </div>
        <textarea aria-label="Zápis do deníku" value={text} onChange={(e) => setText(e.target.value)} rows={3}
          placeholder="Co jsem dnes zjistil/a, co dál…" className="nm-input p-4 w-full resize-none mt-3" />
        <div className="grid gap-3 md:grid-cols-2 mt-3">
          <label className="flex flex-col gap-1 text-xs text-[var(--nm-muted)]">
            Propojit na task
            <select value={taskId} onChange={(e) => setTaskId(e.target.value)} className="nm-input px-3 py-2 text-sm">
              <option value="">— bez vazby —</option>
              {tasks.map((t) => <option key={t.id} value={t.id}>{t.done ? "✓ " : ""}{t.title}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs text-[var(--nm-muted)]">
            Propojit na týden
            <select value={weekId} onChange={(e) => setWeekId(e.target.value)} className="nm-input px-3 py-2 text-sm">
              <option value="">— bez vazby —</option>
              {weeks.map((w) => <option key={w.id} value={w.id}>W{w.number} · {w.title}</option>)}
            </select>
          </label>
        </div>
        <div className="flex justify-end mt-3">
          <NeuButton variant="primary" icon={FloppyDisk} onClick={save}>Uložit záznam</NeuButton>
        </div>
      </NeuCard>

      {sorted.length === 0 ? (
        <EmptyState icon={Calendar} text="Zatím žádný deníkový záznam. První ulož výše." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {sorted.map((d) => (
            <NeuCard key={d.id} variant="raised" className="p-5 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <NeuBadge tone="green">{safeFmt(d.date, dateLocale)}</NeuBadge>
                <span className="text-xs text-[var(--nm-muted)] flex items-center gap-1">
                  <Star size={12} weight="fill" className="text-[var(--nm-tone-orange)]" /> nálada {d.mood} · focus {d.focus}
                </span>
                <button type="button" title="Smazat" aria-label={`Smazat deníkový záznam ${safeFmt(d.date, dateLocale)}`} onClick={() => { if (window.confirm("Smazat záznam?")) deleteDiary(d.id); }}
                  className="nm-btn p-1.5 rounded-lg ml-auto"><Trash size={13} weight="light" /></button>
              </div>
              <p className="text-sm whitespace-pre-wrap">{d.text}</p>
              <div className="flex flex-wrap gap-1.5">
                {d.taskIds.map((id) => taskById(id) && <NeuBadge key={id} tone="blue">{taskById(id)?.done ? "✓ " : ""}{taskById(id)?.title}</NeuBadge>)}
                {d.weekIds.map((id) => weekById(id) && <NeuBadge key={id} tone="indigo">W{weekById(id)?.number} {weekById(id)?.title}</NeuBadge>)}
              </div>
            </NeuCard>
          ))}
        </div>
      )}
    </div>
  );
}

function safeFmt(iso: string, locale: DateLocale): string {
  try { return format(parseISO(iso.length === 10 ? iso + "T12:00:00" : iso), "d. MMMM yyyy", { locale }); }
  catch { return iso; }

}

export default memo(DiaryPanelInner);
