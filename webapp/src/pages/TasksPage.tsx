import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CrosshairIcon,
  CheckCircle,
  Lightning,
  ListChecks,
  Plus,
  Trash,
  Check,
  Clock,
  CaretDown,
  MagnifyingGlass,
} from "@/lib/icons";
import { springTap } from "@/lib/motion";
import { format } from "date-fns";
import { useDashboard } from "@/store";
import {
  NeuCard,
  NeuButton,
  NeuBadge,
  NeuInput,
  NeuProgress,
  SectionHeader,
  EmptyState,
  StatCard,
} from "@/components/ui";
import { TaskKanban, ShortcutsHelp } from "@/components/planner";
import { download } from "@/lib/utils";
import { logStudyActivity } from "@/lib/planner/activity";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import type { Task, Priority } from "@/lib/types";
import { useI18n } from "@/lib/i18n/store";

type FilterValue = "all" | "open" | "done" | "overdue";

const filterPills: { value: FilterValue; label: string }[] = [
  { value: "all", label: "Vše" },
  { value: "open", label: "Otevřené" },
  { value: "done", label: "Splněné" },
  { value: "overdue", label: "Po termínu" },
];

const emptyText: Record<FilterValue, string> = {
  all: "Žádné úkoly",
  open: "Žádné otevřené úkoly",
  done: "Žádné splněné úkoly",
  overdue: "Nic po termínu — v pořádku!",
};

const priorityOptions: { value: Priority; label: string; dot: string }[] = [
  { value: "low", label: "Nízká", dot: "bg-[var(--nm-tone-blue)]" },
  { value: "medium", label: "Střední", dot: "bg-[var(--nm-tone-orange)]" },
  { value: "high", label: "Vysoká", dot: "bg-[var(--nm-tone-red)]" },
];

const priorityBadge: Record<Priority, { tone: "neutral" | "orange"; label: string }> = {
  high: { tone: "orange", label: "Vysoká" },
  medium: { tone: "orange", label: "Střední" },
  low: { tone: "neutral", label: "Nízká" },
};

export default function TasksPage() {
  const { t } = useI18n();
  const tasks = useDashboard((s) => s.tasks);
  const weeks = useDashboard((s) => s.weeks);
  const projects = useDashboard((s) => s.projects);
  const addTask = useDashboard((s) => s.addTask);
  const toggleTask = useDashboard((s) => s.toggleTask);
  const deleteTask = useDashboard((s) => s.deleteTask);
  const setTaskStatus = useDashboard((s) => s.setTaskStatus);
  const setTaskProject = useDashboard((s) => s.setTaskProject);
  const bulkSetTasksDone = useDashboard((s) => s.bulkSetTasksDone);
  const deleteTasks = useDashboard((s) => s.deleteTasks);
  const importTasks = useDashboard((s) => s.importTasks);

  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [weekId, setWeekId] = useState<string>("");
  const [projectId, setProjectId] = useState<string>("");
  const [due, setDue] = useState("");
  const [filter, setFilter] = useState<FilterValue>("all");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"list" | "kanban">("list");
  const [weekFilter, setWeekFilter] = useState<string>("");
  const [projectFilter, setProjectFilter] = useState<string>("");
  const [selected, setSelected] = useState<string[]>([]);
  const [showHelp, setShowHelp] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  useKeyboardShortcut("?", () => setShowHelp((v) => !v));
  useKeyboardShortcut("n", () => {
    const ae = document.activeElement as HTMLElement | null;
    if (ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA" || ae.tagName === "SELECT")) return;
    const el = document.querySelector('input[placeholder="Nový úkol..."]') as HTMLInputElement | null;
    el?.focus();
  });

  const today = format(new Date(), "yyyy-MM-dd");
  const doneCount = tasks.filter((t) => t.done).length;
  const openCount = tasks.filter((t) => !t.done).length;
  const overdueCount = tasks.filter((t) => t.due && !t.done && t.due < today).length;
  const total = tasks.length;

  const q = query.trim().toLowerCase();
  const visibleTasks = tasks.filter((t) => {
    if (filter === "open" && t.done) return false;
    if (filter === "done" && !t.done) return false;
    if (filter === "overdue" && !(t.due && !t.done && t.due < today)) return false;
    if (weekFilter !== "" && String(t.weekId ?? "") !== weekFilter) return false;
    if (projectFilter !== "" && (t.projectId ?? "") !== projectFilter) return false;
    if (q && !t.title.toLowerCase().includes(q)) return false;
    return true;
  });
  const isDueToday = (d?: string) => d === today;

  const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);

  const handleAdd = () => {
    if (!title.trim()) return;
    addTask({
      id: crypto.randomUUID(),
      title: title.trim(),
      done: false,
      priority,
      status: "todo",
      weekId: weekId === "" ? undefined : Number(weekId),
      projectId: projectId === "" ? undefined : projectId,
      due: due || undefined,
    });
    setTitle("");
    setDue("");
  };

  const handleExportTasks = () => download("ukoly-export.json", tasks);

  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed: unknown = JSON.parse(String(reader.result));
        const arr = Array.isArray(parsed) ? parsed : (parsed as { tasks?: unknown }).tasks;
        if (!Array.isArray(arr)) { alert("Neplatný formát: očekávám pole úkolů."); return; }
        const clean = arr.filter((t): t is Task =>
          !!t && typeof (t as Task).id === "string" && typeof (t as Task).title === "string",
        );
        importTasks(clean);
      } catch { alert("Import se nezdařil: neplatný JSON."); }
    };
    reader.onerror = () => { alert("Import se nezdařil: soubor se nepodařilo načíst."); };
    reader.readAsText(file);
  };

  const toggleSelect = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleDeleteDone = () => {
    if (window.confirm("Smazat všechny splněné úkoly?")) {
      tasks.filter((t) => t.done).forEach((t) => deleteTask(t.id));
    }
  };

  return (
    <div>
      <SectionHeader level={1}
        eyebrow="PRODUCTIVITY"
        title={t("Úkoly")}
        sub="Malé kroky každý den — velké skoky každý týden"
        icon={CrosshairIcon}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Splněno" value={doneCount} sub="hotovo" icon={CheckCircle} tone="green" delay={0} />
        <StatCard label="Otevřené" value={openCount} sub="k vyřešení" icon={CrosshairIcon} tone="orange" delay={0.05} />
        <StatCard label="Po termínu" value={overdueCount} sub="zpožděné" icon={Lightning} tone="orange" delay={0.1} />
        <StatCard label="Celkem" value={total} sub="všech úkolů" icon={ListChecks} tone="blue" delay={0.15} />
      </div>

      <NeuCard variant="raised-sm" className="mb-6 flex flex-wrap items-center gap-3 p-4">
        <NeuInput
          className="min-w-[200px] flex-1"
          value={title}
          onChange={setTitle}
          placeholder="Nový úkol..." ariaLabel="Nový úkol"
          onEnter={handleAdd}
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Priorita nového úkolu">
          {priorityOptions.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => setPriority(p.value)} aria-pressed={priority === p.value}
              className={`nm-btn flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ${
                priority === p.value ? "pressed" : ""
              }`}
            >
              <span className={`size-2 rounded-full ${p.dot}`} />
              {p.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-auto">
          <select
            value={weekId}
            onChange={(e) => setWeekId(e.target.value)}
            className="nm-btn min-h-[44px] w-full appearance-none bg-transparent px-3 py-1.5 text-xs"
            title="Vazba na týden" aria-label="Vazba nového úkolu na týden"
          >
            <option value="">— bez týdne —</option>
            {weeks.map((w) => (
              <option key={w.id} value={w.id}>
                {`T${w.number} — ${w.title}`}
              </option>
            ))}
          </select>
          <CaretDown
            size={12}
            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[var(--nm-muted)]"
            weight="light"
          />
        </div>
        <div className="relative w-full sm:w-auto">
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="nm-btn min-h-[44px] w-full appearance-none bg-transparent px-3 py-1.5 text-xs"
            title="Vazba na projekt" aria-label="Vazba nového úkolu na projekt"
          >
            <option value="">— bez projektu —</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <CaretDown
            size={12}
            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[var(--nm-muted)]"
            weight="light"
          />
        </div>
        <input
          type="date"
          value={due}
          onChange={(e) => setDue(e.target.value)}
          className="nm-input px-3 py-2 text-xs"
          title="Termín (due)" aria-label="Termín splnění"
        />
        <NeuButton variant="primary" icon={Plus} onClick={handleAdd}>
          Přidat
        </NeuButton>
      </NeuCard>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrovat úkoly">
        {filterPills.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)} aria-pressed={filter === f.value}
            className={`nm-btn rounded-full px-4 py-1.5 text-xs font-semibold ${
              filter === f.value ? "pressed text-[var(--nm-accent)]" : ""
            }`}
          >
            {f.label}
          </button>
        ))}
        </div>
        <NeuInput
          className="ml-auto w-48"
          value={query}
          onChange={setQuery}
          placeholder="Hledat..." ariaLabel="Hledat úkoly"
          icon={MagnifyingGlass}
        />
        <NeuButton variant="danger" size="sm" icon={Trash} onClick={handleDeleteDone}>
          Smazat splněné
        </NeuButton>
        <div className="flex gap-1.5" role="group" aria-label="Zobrazení úkolů">
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")} className={`nm-btn rounded-full px-3 py-1.5 text-xs font-semibold ${view === "list" ? "pressed text-[var(--nm-accent)]" : ""}`}>Seznam</button>
          <button type="button" aria-pressed={view === "kanban"} onClick={() => setView("kanban")} className={`nm-btn rounded-full px-3 py-1.5 text-xs font-semibold ${view === "kanban" ? "pressed text-[var(--nm-accent)]" : ""}`}>Kanban</button>
        </div>
        <select value={weekFilter} onChange={(e) => setWeekFilter(e.target.value)} className="nm-btn min-h-[44px] w-full bg-transparent px-2 py-1.5 text-xs sm:w-auto" title="Filtr: týden" aria-label="Filtrovat podle týdne">
          <option value="">Všechny týdny</option>
          {weeks.map((w) => (<option key={w.id} value={w.id}>{`T${w.number}`}</option>))}
        </select>
        <select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)} className="nm-btn min-h-[44px] w-full bg-transparent px-2 py-1.5 text-xs sm:w-auto" title="Filtr: projekt" aria-label="Filtrovat podle projektu">
          <option value="">Všechny projekty</option>
          {projects.map((p) => (<option key={p.id} value={p.id}>{p.name}</option>))}
        </select>
      </div>

      {selected.length > 0 && (
        <NeuCard variant="raised-sm" className="mb-4 flex flex-wrap items-center gap-2 p-3">
          <span className="text-xs font-semibold">Vybráno: {selected.length}</span>
          <NeuButton size="sm" onClick={() => { bulkSetTasksDone(selected, true); logStudyActivity(1); setSelected([]); }}>Splnit</NeuButton>
          <NeuButton size="sm" onClick={() => { bulkSetTasksDone(selected, false); setSelected([]); }}>Znovu otevřít</NeuButton>
          <NeuButton size="sm" variant="danger" icon={Trash} onClick={() => { if (window.confirm(`Smazat ${selected.length} úkolů?`)) { deleteTasks(selected); setSelected([]); } }}>Smazat výběr</NeuButton>
          <NeuButton size="sm" onClick={() => setSelected([])}>Zrušit výběr</NeuButton>
        </NeuCard>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <NeuButton size="sm" onClick={handleExportTasks}>Export JSON</NeuButton>
        <NeuButton size="sm" onClick={() => fileRef.current?.click()}>Import JSON</NeuButton>
        <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImportFile(f); e.target.value = ""; }} />
        <NeuButton size="sm" onClick={() => setShowHelp((v) => !v)} title="Klávesové zkratky (?)" ariaLabel="? Zobrazit klávesové zkratky" aria-expanded={showHelp} aria-controls="tasks-shortcuts-help">?</NeuButton>
      </div>
      {showHelp && (<div className="mb-4" id="tasks-shortcuts-help"><ShortcutsHelp /></div>)}

      {view === "kanban" && (
        <div className="mb-6"><TaskKanban weekFilter={weekFilter} projectFilter={projectFilter} /></div>
      )}

      {view === "list" && (visibleTasks.length === 0 ? (
        <EmptyState text={emptyText[filter]} icon={CrosshairIcon} />
      ) : (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {visibleTasks.map((task: Task) => {
              const badge = priorityBadge[task.priority];
              const overdue = task.due !== undefined && !task.done && task.due < today;
              return (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ x: -10, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ opacity: 0, x: 10 }}
                >
                  <NeuCard variant="raised-sm" className={`group flex flex-wrap items-center gap-4 p-4 ${overdue ? "ring-1 ring-[var(--nm-tone-red)]" : isDueToday(task.due) && !task.done ? "ring-1 ring-[var(--nm-tone-orange)]" : ""}`}>
                    <label className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center" title="Vybrat pro hromadnou akci">
                      <input
                        type="checkbox"
                        checked={selected.includes(task.id)}
                        onChange={() => toggleSelect(task.id)}
                        aria-label={`Vybrat úkol ${task.title} pro hromadnou akci`}
                        className="h-4 w-4 accent-[var(--nm-accent)]"
                      />
                    </label>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      transition={springTap}
                      onClick={() => { const wasDone = task.done; toggleTask(task.id); if (!wasDone) logStudyActivity(1); }}
                      title="Přepnout" aria-label={task.done ? `Znovu otevřít úkol ${task.title}` : `Splnit úkol ${task.title}`} aria-pressed={task.done}
                      className="nm-inset-sm flex h-6 w-6 items-center justify-center rounded-lg"
                    >
                      {task.done ? <Check size={14} className="text-[var(--nm-accent)]" weight="bold" /> : null}
                    </motion.button>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium ${
                          task.done ? "text-[var(--nm-muted)] line-through" : ""
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <NeuBadge tone={badge.tone}>{badge.label}</NeuBadge>
                        {task.weekId !== undefined && (
                          <span className="nm-pill px-2.5 py-0.5 text-[10px]">
                            {`T${weeks.find((w) => w.id === task.weekId)?.number ?? ""}`}
                          </span>
                        )}
                        {task.due && (
                          <span
                            className={`flex items-center gap-1 text-[10px] ${
                              overdue ? "font-semibold text-[var(--nm-tone-red)]" : "text-[var(--nm-muted)]"
                            }`}
                          >
                            <Clock size={10} weight="light" />
                            {format(new Date(`${task.due}T12:00:00`), "d. M. yyyy")}
                          </span>
                        )}
                      </div>
                    </div>
                    {task.projectId && (
                      <span className="nm-pill hidden px-2.5 py-0.5 text-[10px] sm:inline" title="Propojený projekt">
                        {projects.find((p) => p.id === task.projectId)?.name ?? task.projectId}
                      </span>
                    )}
                    <select
                      value={task.projectId ?? ""}
                      onChange={(e) => setTaskProject(task.id, e.target.value || undefined)}
                      className="nm-btn hidden bg-transparent px-2 py-1 text-[10px] md:block"
                      title="Přiřadit projekt" aria-label={`Přiřadit projekt k úkolu ${task.title}`}
                    >
                      <option value="">— projekt —</option>
                      {projects.map((p) => (<option key={p.id} value={p.id}>{p.name}</option>))}
                    </select>
                    <div className="flex shrink-0 gap-1">
                      <button type="button" title="Zpět" aria-label={`Posunout úkol ${task.title} vzad`} className="nm-btn rounded-lg px-2 py-1 text-[11px]"
                        onClick={() => { const cur = task.status ?? (task.done ? "done" : "todo"); setTaskStatus(task.id, cur === "done" ? "doing" : "todo"); }}>←</button>
                      <button type="button" title="Vpřed (drag-free)" aria-label={`Posunout úkol ${task.title} vpřed`} className="nm-btn rounded-lg px-2 py-1 text-[11px]"
                        onClick={() => { const cur = task.status ?? (task.done ? "done" : "todo"); const nxt = cur === "todo" ? "doing" : "done"; setTaskStatus(task.id, nxt); if (nxt === "done") logStudyActivity(1); }}>→</button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm("Smazat úkol?")) deleteTask(task.id);
                      }}
                      title="Smazat" aria-label={`Smazat úkol ${task.title}`}
                      className="nm-btn rounded-lg p-2 text-[var(--nm-red)] opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100"
                    >
                      <Trash size={14} weight="light" />
                    </button>
                  </NeuCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      ))}

      <NeuCard variant="raised" className="mt-6 p-6">
        <h2 className="mb-3 font-semibold">{t("Průběh dneška")}</h2>
        <NeuProgress value={percent} showLabel ariaLabel="Průběh dneška" />
        <p className="mt-1 text-xs text-[var(--nm-muted)]">
          {`${doneCount} z ${total} úkolů splněno`}
        </p>
      </NeuCard>
    </div>
  );
}
