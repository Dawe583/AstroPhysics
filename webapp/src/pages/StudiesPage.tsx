import {memo, useState} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { fade200 } from "@/lib/motion";
import {
  GraduationCapIcon,
  PlayCircle,
  CheckCircle,
  ArrowClockwise,
  Check,
} from "@/lib/icons";
import { useDashboard, selectWeekProgress } from "@/store";
import {
  NeuCard,
  NeuButton,
  NeuBadge,

  SectionHeader,
  EmptyState,
} from "@/components/ui";
import { ProgressRing, FocusTimer, StreakHeatmap } from "@/components/planner";
import { logStudyActivity } from "@/lib/planner/activity";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import type { WeekStatus } from "@/lib/types";

const filters: { value: "all" | WeekStatus; label: string }[] = [
  { value: "all", label: "Vše" },
  { value: "todo", label: "K zahájení" },
  { value: "in-progress", label: "V běhu" },
  { value: "done", label: "Dokončeno" },
];

const statusBadge: Record<WeekStatus, { tone: "neutral" | "orange" | "green"; label: string }> = {
  todo: { tone: "neutral", label: "K zahájení" },
  "in-progress": { tone: "orange", label: "V běhu" },
  done: { tone: "green", label: "Dokončeno" },
};

const priorityDot: Record<string, string> = {
  high: "bg-red-500",
  medium: "bg-amber-500",
  low: "bg-blue-400",
};

const rules = [
  "Teorie → ruční derivace → úlohy → notebook → reflexe.",
  "Každý výsledek má jednotky, limit a numerickou toleranci.",
  "Rozlišuj derived, numeric, cross-check, quoted a speculative.",
  "Data třetích stran ukládej jen podle licence.",
  "API klíče a tajemství nikdy necommituj.",
];

function StudiesPage() {
  const weeks = useDashboard((s) => s.weeks);
  const tasks = useDashboard((s) => s.tasks);
  const setWeekStatus = useDashboard((s) => s.setWeekStatus);
  const moveWeek = useDashboard((s) => s.moveWeek);
  const weekProgress = useDashboard(selectWeekProgress);
  const toggleTask = useDashboard((s) => s.toggleTask);
  useKeyboardShortcut("alt+arrowright", () => {
    const cur = weeks.find((w) => w.status === "in-progress") ?? weeks.find((w) => w.status === "todo");
    if (cur) moveWeek(cur.id, 1);
  });
  useKeyboardShortcut("alt+arrowleft", () => {
    const cur = [...weeks].reverse().find((w) => w.status === "in-progress") ?? [...weeks].reverse().find((w) => w.status === "done");
    if (cur) moveWeek(cur.id, -1);
  });
  const [filter, setFilter] = useState<"all" | WeekStatus>("all");

  const doneCount = weeks.filter((w) => w.status === "done").length;
  const activeCount = weeks.filter((w) => w.status === "in-progress").length;
  const todoCount = weeks.filter((w) => w.status === "todo").length;

  const visibleWeeks =
    filter === "all" ? weeks : weeks.filter((w) => w.status === filter);

  return (
    <div className="studies-page min-w-0">
      <SectionHeader
        eyebrow="PRVNÍ BLOK"
        title="12týdenní plán"
        sub="Bakalářské základy: matematika, fyzika a první astrodata"
        icon={GraduationCapIcon}
        className="mb-6"
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <NeuCard variant="raised-sm" className="p-5">
          <div className="tnum mono text-3xl font-bold text-emerald-600">{doneCount}</div>
          <div className="text-xs text-[var(--nm-muted)]">Dokončeno</div>
        </NeuCard>
        <NeuCard variant="raised-sm" className="p-5">
          <div className="tnum mono text-3xl font-bold text-amber-500">{activeCount}</div>
          <div className="text-xs text-[var(--nm-muted)]">V běhu</div>
        </NeuCard>
        <NeuCard variant="raised-sm" className="p-5">
          <div className="tnum mono text-3xl font-bold text-blue-500">{todoCount}</div>
          <div className="text-xs text-[var(--nm-muted)]">K zahájení</div>
        </NeuCard>
      </div>

      <div className="content-grid mb-6 grid grid-cols-1 gap-6 lg:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)]">
        <NeuCard variant="raised" className="flex items-center justify-center p-6">
          <ProgressRing value={weekProgress} label="celkový pokrok bloku" />
        </NeuCard>
        <FocusTimer />
        <NeuCard variant="raised" className="p-6">
          <h3 className="mb-1 font-semibold">Drag-free posun stavu</h3>
          <p className="mb-3 text-xs text-[var(--nm-muted)]">Bez tahání: tlačítka ← / → na kartě týdne, nebo Alt + ← / → pro aktuální týden.</p>
          <p className="text-xs text-[var(--nm-muted)]">Dokončení týdne zapíše aktivitu do streaku.</p>
        </NeuCard>
      </div>

      <div className="mb-6">
        <StreakHeatmap weeks={weeks} onToggle={(id) => moveWeek(id, 1)} />
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={`nm-btn px-4 py-2 rounded-full text-xs font-semibold ${
              filter === f.value ? "pressed text-teal-700" : ""
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {visibleWeeks.length === 0 ? (
        <EmptyState text="Žádné týdny neodpovídají filtru" icon={GraduationCapIcon} />
      ) : (
        <div className="content-grid grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence>
            {visibleWeeks.map((week) => {
              const weekTasks = tasks.filter((t) => t.weekId === week.id);
              const badge = statusBadge[week.status];
              return (
                <motion.div
                  key={week.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={fade200}
                >
                  <NeuCard variant="raised" className="flex h-full flex-col gap-3 p-6">
                    <div className="flex min-w-0 flex-wrap items-start gap-3">
                      <div className="mono nm-raised-sm flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold">
                        {week.number}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold">{week.title}</h3>
                        <p className="text-xs text-[var(--nm-muted)]">{week.topic}</p>
                      </div>
                      <NeuBadge tone={badge.tone} className="ml-auto shrink-0">
                        {badge.label}
                      </NeuBadge>
                    </div>

                    <p className="text-sm text-[var(--nm-muted)]">Cíl: {week.goal}</p>

                    {weekTasks.length > 0 && (
                      <div className="flex flex-col">
                        {weekTasks.map((t) => (
                          <div key={t.id} className="flex items-center gap-2 py-1">
                            <button
                              type="button"
                              onClick={() => toggleTask(t.id)}
                              aria-label={t.done ? `Označit ${t.title} jako nesplněné` : `Označit ${t.title} jako splněné`}
                              className="nm-inset-sm control-target flex size-11 shrink-0 items-center justify-center rounded-xl"
                            >
                              {t.done && <Check size={12} className="text-teal-600" weight="bold" />}
                            </button>
                            <span
                              className={`min-w-0 flex-1 [overflow-wrap:anywhere] text-xs ${
                                t.done
                                  ? "text-[var(--nm-muted)] line-through"
                                  : ""
                              }`}
                            >
                              {t.title}
                            </span>
                            <span
                              className={`ml-auto h-1.5 w-1.5 shrink-0 rounded-full ${priorityDot[t.priority]}`}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-auto">
                      {week.status === "todo" && (
                        <div className="flex flex-wrap gap-2">
                          <NeuButton
                            size="sm"
                            variant="primary"
                            icon={PlayCircle}
                            onClick={() => setWeekStatus(week.id, "in-progress")}
                            className="flex flex-1 justify-center"
                          >
                            Zahájit týden
                          </NeuButton>
                          <NeuButton size="sm" onClick={() => moveWeek(week.id, 1)} className="px-3" title="Posunout vpřed">→</NeuButton>
                        </div>
                      )}
                      {week.status === "in-progress" && (
                        <div className="flex flex-wrap gap-2">
                          <NeuButton size="sm" onClick={() => moveWeek(week.id, -1)} className="px-3" title="Posunout zpět">←</NeuButton>
                          <NeuButton
                            size="sm"
                            icon={CheckCircle}
                            onClick={() => { setWeekStatus(week.id, "done"); logStudyActivity(1); }}
                            className="flex flex-1 justify-center"
                          >
                            Dokončit týden
                          </NeuButton>
                        </div>
                      )}
                      {week.status === "done" && (
                        <div className="flex flex-wrap gap-2">
                          <NeuButton size="sm" onClick={() => moveWeek(week.id, -1)} className="px-3" title="Posunout zpět">←</NeuButton>
                          <NeuButton
                            size="sm"
                            icon={ArrowClockwise}
                            onClick={() => setWeekStatus(week.id, "in-progress")}
                            className="flex flex-1 justify-center"
                          >
                            Znovu otevřít
                          </NeuButton>
                        </div>
                      )}
                    </div>
                  </NeuCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <NeuCard variant="raised-lg" className="mt-8 p-8">
        <h3 className="mb-4 font-semibold">Jak pracovat</h3>
        <div className="content-grid grid grid-cols-1 gap-4 md:grid-cols-2">
          {rules.map((rule, i) => (
            <div key={rule} className="flex gap-3">
              <span className="mono nm-raised-sm flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-teal-600">
                {i + 1}
              </span>
              <p className="text-sm text-[var(--nm-muted)]">{rule}</p>
            </div>
          ))}
        </div>
      </NeuCard>
    </div>
  );
}

export default memo(StudiesPage);
