import { memo, useMemo, useState } from "react";
import { useDashboard } from "@/store";
import { NeuButton, NeuInput, EmptyState } from "@/components/ui";
import { FloppyDisk, Trash, Calendar, MagnifyingGlass } from "@/lib/icons";
import { format, parseISO } from "date-fns";
import { useI18n } from "@/lib/i18n/store";
import { dateLocaleFor } from "@/lib/utils";
import { MathText } from "@/components/ui/MathText";
import { WritingField } from "./WritingField";

type DateLocale = ReturnType<typeof dateLocaleFor>;

export interface DiaryDraft {
  date: string;
  mood: number;
  focus: number;
  text: string;
  taskId: string;
  weekId: string;
}

interface DiaryPanelProps {
  draft?: DiaryDraft;
  onChange: (draft: DiaryDraft) => void;
}

function DiaryPanelInner({ draft, onChange }: DiaryPanelProps) {
  const entryCount = useDashboard((s) => s.diary.length);
  const addDiary = useDashboard((s) => s.addDiary);
  const { t, language } = useI18n();
  const en = language === "en";
  const tasks = useDashboard((s) => s.tasks);
  const weeks = useDashboard((s) => s.weeks);
  const [initial] = useState<DiaryDraft>(() => ({
    date: new Date().toISOString().slice(0, 10), mood: 3, focus: 3, text: "", taskId: "", weekId: "",
  }));
  const current = draft ?? initial;
  const { date, mood, focus, text, taskId, weekId } = current;
  const patch = (update: Partial<DiaryDraft>) => onChange({ ...current, ...update });

  const save = () => {
    if (!text.trim()) { alert(t("Napiš text denního záznamu")); return; }
    addDiary({
      id: crypto.randomUUID(),
      date,
      mood,
      focus,
      text: text.trim(),
      taskIds: taskId ? [taskId] : [],
      weekIds: weekId ? [Number(weekId)] : [],
    });
    patch({ text: "", taskId: "", weekId: "" });
  };

  return (
    <div className="notebook diary-desk">
      <div className="notebook-spread">
        <section className="notebook-leaf" aria-labelledby="diary-heading">
          <div className="notebook-title">
            <h2 id="diary-heading">{t("Deník")}</h2>
            <a href="#diary-archive">{en ? "Entries" : "Záznamy"} · {entryCount}</a>
          </div>
          <label className="diary-date">
            {t("Datum")}
            <input type="date" value={date} onChange={(e) => patch({ date: e.target.value })} className="nm-input" />
          </label>
          <WritingField kind="diary" label={t("Zápis do deníku")} value={text}
            onChange={(text) => patch({ text })} placeholder={t("Co jsem dnes zjistil/a, co dál…")} />
        </section>
        <section className="notebook-leaf notebook-margin" aria-labelledby="diary-context">
          <h2 id="diary-context">{en ? "Study context" : "Průběh studia"}</h2>
          <div className="diary-scales">
            {(["mood", "focus"] as const).map((field) => (
              <label key={field}>
                {field === "mood" ? t("Nálada: {mood}/5", { mood: String(mood) }) : t("Soustředění: {focus}/5", { focus: String(focus) })}
                <input type="range" min={1} max={5} value={current[field]}
                  aria-valuetext={current[field] + (en ? " of 5" : " z 5")}
                  onChange={(e) => patch({ [field]: Number(e.target.value) })} />
                <span className="diary-scale" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((level) => <span key={level} data-current={level === current[field]}>{level}</span>)}
                </span>
              </label>
            ))}
          </div>
          <label>
            {t("Propojit na task")}
            <select value={taskId} onChange={(e) => patch({ taskId: e.target.value })} className="nm-input">
              <option value="">{t("— bez vazby —")}</option>
              {tasks.map((task) => <option key={task.id} value={task.id}>{task.done ? "✓ " : ""}{task.title}</option>)}
            </select>
          </label>
          <label>
            {t("Propojit na týden")}
            <select value={weekId} onChange={(e) => patch({ weekId: e.target.value })} className="nm-input">
              <option value="">{t("— bez vazby —")}</option>
              {weeks.map((week) => <option key={week.id} value={week.id}>W{week.number} · {week.title}</option>)}
            </select>
          </label>
          <div className="notebook-save">
            <NeuButton variant="primary" icon={FloppyDisk} onClick={save}>{t("Uložit záznam")}</NeuButton>
          </div>
        </section>
      </div>

      <DiaryArchive />
    </div>
  );
}

// Keep the saved ledger independent of each keystroke or scale adjustment.
const DiaryArchive = memo(function DiaryArchive() {
  const diary = useDashboard((s) => s.diary);
  const deleteDiary = useDashboard((s) => s.deleteDiary);
  const tasks = useDashboard((s) => s.tasks);
  const weeks = useDashboard((s) => s.weeks);
  const { t, language } = useI18n();
  const en = language === "en";
  const dateLocale = dateLocaleFor(language);
  const [search, setSearch] = useState("");

  const entries = useMemo(() => {
    const taskIndex = new Map(tasks.map((task) => [task.id, task]));
    const weekIndex = new Map(weeks.map((week) => [week.id, week]));
    return [...diary].sort((a, b) => b.date.localeCompare(a.date)).map((item) => {
      const links: string[] = [];
      for (const id of item.taskIds) {
        const task = taskIndex.get(id);
        if (task) links.push((task.done ? "✓ " : "") + task.title);
      }
      for (const id of item.weekIds) {
        const week = weekIndex.get(id);
        if (week) links.push("W" + week.number + " · " + week.title);
      }
      return { item, links, label: safeFmt(item.date, dateLocale) };
    });
  }, [diary, tasks, weeks, dateLocale]);

  const needle = search.toLowerCase().trim();
  const visible = needle ? entries.filter(({ item, links, label }) =>
    [item.date, label, item.text, ...links].some((field) => field.toLowerCase().includes(needle)),
  ) : entries;

  return (
    <section className="notebook-archive" aria-labelledby="diary-archive">
      <div className="notebook-title">
        <h2 id="diary-archive" tabIndex={-1}>{en ? "Diary entries" : "Deníkové záznamy"}</h2>
        <p role="status">{en ? "Showing" : "Zobrazeno"} {visible.length} / {diary.length}</p>
      </div>
      {diary.length > 0 && (
        <div className="notebook-search">
          <NeuInput id="diary-search" icon={MagnifyingGlass} ariaLabel={en ? "Search diary" : "Hledat v deníku"}
            placeholder={en ? "Search text, dates, tasks or weeks…" : "Hledat v textu, datech, úkolech nebo týdnech…"}
            value={search} onChange={setSearch} />
          {search && (
            <button type="button" className="notebook-clear" onClick={() => {
              setSearch("");
              document.getElementById("diary-search")?.focus();
            }}>{en ? "Clear search" : "Vymazat hledání"}</button>
          )}
        </div>
      )}
      {diary.length === 0 ? (
        <EmptyState icon={Calendar} text={t("Zatím žádný deníkový záznam. První ulož výše.")} />
      ) : visible.length === 0 ? (
        <p className="notebook-tip">{en ? "No entries match this search." : "Nenašel se žádný odpovídající záznam."}</p>
      ) : (
        <div className="diary-ledger">
          {visible.map(({ item, label, links }) => (
            <article key={item.id} className="diary-entry" aria-label={label}>
              <header>
                <h3><time dateTime={item.date}>{label}</time></h3>
                <p>{t("Nálada: {mood}/5", { mood: String(item.mood) })}</p>
                <p>{t("Soustředění: {focus}/5", { focus: String(item.focus) })}</p>
              </header>
              <div className="notebook-prose">
                <MathText text={item.text} />
                {links.length > 0 && <div className="record-links">
                  {links.map((link, index) => <span key={index}>{link}</span>)}
                </div>}
              </div>
              <button type="button" title={t("Smazat")} className="nm-btn diary-delete"
                aria-label={t("Smazat deníkový záznam {date}", { date: label })}
                onClick={() => { if (window.confirm(t("Smazat záznam?"))) deleteDiary(item.id); }}>
                <Trash size={17} aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
});

function safeFmt(iso: string, locale: DateLocale): string {
  try { return format(parseISO(iso.length === 10 ? iso + "T12:00:00" : iso), locale.code.startsWith("en") ? "d MMMM yyyy" : "d. MMMM yyyy", { locale }); }
  catch { return iso; }
}

export default memo(DiaryPanelInner);
