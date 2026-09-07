import { useState } from "react";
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
import type { Task, Priority } from "@/lib/types";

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
  { value: "low", label: "Nízká", dot: "bg-blue-400" },
  { value: "medium", label: "Střední", dot: "bg-amber-500" },
  { value: "high", label: "Vysoká", dot: "bg-red-500" },
];

const priorityBadge: Record<Priority, { tone: "neutral" | "orange"; label: string }> = {
  high: { tone: "orange", label: "Vysoká" },
  medium: { tone: "orange", label: "Střední" },
  low: { tone: "neutral", label: "Nízká" },
};

export default function TasksPage() {
  const tasks = useDashboard((s) => s.tasks);
  const weeks = useDashboard((s) => s.weeks);
  const addTask = useDashboard((s) => s.addTask);
  const toggleTask = useDashboard((s) => s.toggleTask);
  const deleteTask = useDashboard((s) => s.deleteTask);

  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [weekId, setWeekId] = useState<string>("");
  const [due, setDue] = useState("");
  const [filter, setFilter] = useState<FilterValue>("all");
  const [query, setQuery] = useState("");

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
    if (q && !t.title.toLowerCase().includes(q)) return false;
    return true;
  });

  const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);

  const handleAdd = () => {
    if (!title.trim()) return;
    addTask({
      id: crypto.randomUUID(),
      title: title.trim(),
      done: false,
      priority,
      weekId: weekId === "" ? undefined : Number(weekId),
      due: due || undefined,
    });
    setTitle("");
    setDue("");
  };

  const handleDeleteDone = () => {
    if (window.confirm("Smazat všechny splněné úkoly?")) {
      tasks.filter((t) => t.done).forEach((t) => deleteTask(t.id));
    }
  };

  return (
    <div>
      <SectionHeader
        eyebrow="PRODUCTIVITY"
        title="Úkoly"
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
          placeholder="Nový úkol..."
          onEnter={handleAdd}
        />
        <div className="flex flex-wrap gap-2">
          {priorityOptions.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => setPriority(p.value)}
              className={`nm-btn flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ${
                priority === p.value ? "pressed" : ""
              }`}
            >
              <span className={`size-2 rounded-full ${p.dot}`} />
              {p.label}
            </button>
          ))}
        </div>
        <div className="relative">
          <select
            value={weekId}
            onChange={(e) => setWeekId(e.target.value)}
            className="nm-btn appearance-none bg-transparent px-3 py-1.5 text-xs"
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
        <input
          type="date"
          value={due}
          onChange={(e) => setDue(e.target.value)}
          className="nm-input px-3 py-2 text-xs"
        />
        <NeuButton variant="primary" icon={Plus} onClick={handleAdd}>
          Přidat
        </NeuButton>
      </NeuCard>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        {filterPills.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={`nm-btn rounded-full px-4 py-1.5 text-xs font-semibold ${
              filter === f.value ? "pressed text-teal-700" : ""
            }`}
          >
            {f.label}
          </button>
        ))}
        <NeuInput
          className="ml-auto w-48"
          value={query}
          onChange={setQuery}
          placeholder="Hledat..."
          icon={MagnifyingGlass}
        />
        <NeuButton variant="danger" size="sm" icon={Trash} onClick={handleDeleteDone}>
          Smazat splněné
        </NeuButton>
      </div>

      {visibleTasks.length === 0 ? (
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
                  <NeuCard variant="raised-sm" className="group flex items-center gap-4 p-4">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      transition={springTap}
                      onClick={() => toggleTask(task.id)}
                      title="Přepnout"
                      className="nm-inset-sm flex h-6 w-6 items-center justify-center rounded-lg"
                    >
                      {task.done ? <Check size={14} className="text-teal-600" weight="bold" /> : null}
                    </motion.button>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium ${
                          task.done ? "text-[var(--nm-muted)] line-through" : ""
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <NeuBadge tone={badge.tone}>{badge.label}</NeuBadge>
                        {task.weekId !== undefined && (
                          <span className="nm-pill px-2.5 py-0.5 text-[10px]">
                            {`T${weeks.find((w) => w.id === task.weekId)?.number ?? ""}`}
                          </span>
                        )}
                        {task.due && (
                          <span
                            className={`flex items-center gap-1 text-[10px] ${
                              overdue ? "font-semibold text-red-500" : "text-[var(--nm-muted)]"
                            }`}
                          >
                            <Clock size={10} weight="light" />
                            {format(new Date(task.due), "d. M. yyyy")}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm("Smazat úkol?")) deleteTask(task.id);
                      }}
                      title="Smazat"
                      className="nm-btn rounded-lg p-2 opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      <Trash size={14} className="text-red-500" weight="light" />
                    </button>
                  </NeuCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <NeuCard variant="raised" className="mt-6 p-6">
        <h3 className="mb-3 font-semibold">Průběh dneška</h3>
        <NeuProgress value={percent} showLabel />
        <p className="mt-1 text-xs text-[var(--nm-muted)]">
          {`${doneCount} z ${total} úkolů splněno`}
        </p>
      </NeuCard>
    </div>
  );
}
