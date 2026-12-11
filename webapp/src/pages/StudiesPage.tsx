import { StudyDerivativeExercise } from "@/components/planner/StudyDerivativeExercise";
import { lazy, Suspense, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  GraduationCapIcon,
  PlayCircle,
  CheckCircle,
  ArrowClockwise,
  Check,
} from "@/lib/icons";
import { StudyOdeExercise } from "@/components/planner/StudyOdeExercise";
import { useDashboard, selectWeekProgress } from "@/store";
import {
  NeuCard,
  NeuButton,
  NeuBadge,

  SectionHeader,
  EmptyState,
} from "@/components/ui";
import { ProgressRing, FocusTimer, StreakHeatmap } from "@/components/planner";
import { MonteCarloPiLab } from "@/components/planner/MonteCarloPiLab";
import { WeeklyReflection } from "@/components/planner/WeeklyReflection";
import { logStudyActivity } from "@/lib/planner/activity";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { NeuModal } from "@/components/ui/NeuModal";
import { ElectricFieldLab } from "@/components/studies/ElectricFieldLab";
import type { WeekStatus } from "@/lib/types";
import { useI18n } from "@/lib/i18n/store";
import { StudyOrbitExercise } from "@/components/planner/StudyOrbitExercise";

const ExoplanetPcaLab = lazy(() => import("@/components/studies/ExoplanetPcaLab").then((module) => ({ default: module.ExoplanetPcaLab })));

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

const priorityDot: Record<string, { cls: string; title: string }> = {
  high: { cls: "bg-[var(--nm-tone-red)]", title: "Vysoká priorita" },
  medium: { cls: "bg-[var(--nm-tone-orange)]", title: "Střední priorita" },
  low: { cls: "bg-[var(--nm-tone-blue)]", title: "Nízká priorita" },
};

const rules = [
  "Teorie → ruční derivace → úlohy → notebook → reflexe.",
  "Každý výsledek má jednotky, limit a numerickou toleranci.",
  "Rozlišuj derived, numeric, cross-check a quoted.",
  "Data třetích stran ukládej jen podle licence.",
  "API klíče a tajemství nikdy necommituj.",
];

export default function StudiesPage() {
  const location = useLocation();
  const weeks = useDashboard((s) => s.weeks);
  const tasks = useDashboard((s) => s.tasks);
  const projects = useDashboard((s) => s.projects);
  // Seed detection: useDashboard seedTasks use ids t1–t6 and seedProjects use
  // ids p1–p5 (fresh install / reset). Banner shows only while any seed id is
  // present, so it disappears once the user deletes/replaces the sample items.
  const hasSeedData =
    tasks.some((task) => /^t[1-6]$/.test(task.id)) ||
    projects.some((project) => /^p[1-5]$/.test(project.id));
  const notes = useDashboard((s) => s.notes);
  const addNote = useDashboard((s) => s.addNote);
  const updateNote = useDashboard((s) => s.updateNote);
  const setWeekStatus = useDashboard((s) => s.setWeekStatus);
  const moveWeek = useDashboard((s) => s.moveWeek);
  const weekProgress = useDashboard(selectWeekProgress);
  const toggleTask = useDashboard((s) => s.toggleTask);
  const { t } = useI18n();
  useKeyboardShortcut("alt+arrowright", () => {
    const cur = weeks.find((w) => w.status === "in-progress") ?? weeks.find((w) => w.status === "todo");
    if (cur) moveWeek(cur.id, 1);
  });
  useKeyboardShortcut("alt+arrowleft", () => {
    const cur = [...weeks].reverse().find((w) => w.status === "in-progress") ?? [...weeks].reverse().find((w) => w.status === "done");
    if (cur) moveWeek(cur.id, -1);
  });
  const [filter, setFilter] = useState<"all" | WeekStatus>("all");
  const [electricLabOpen, setElectricLabOpen] = useState(false);
  const [pcaOpen, setPcaOpen] = useState(false);
  const targetWeekId = Number(new URLSearchParams(location.search).get("week"));

  useEffect(() => {
    if (!Number.isInteger(targetWeekId) || !weeks.some((week) => week.id === targetWeekId)) return;
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(`study-week-${targetWeekId}`);
      if (!target) return;
      target.scrollIntoView({ block: "start", behavior: "auto" });
      target.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.hash, targetWeekId, weeks]);

  const doneCount = weeks.filter((w) => w.status === "done").length;
  const activeCount = weeks.filter((w) => w.status === "in-progress").length;
  const todoCount = weeks.filter((w) => w.status === "todo").length;

  const visibleWeeks =
    filter === "all" ? weeks : weeks.filter((w) => w.status === filter);

  return (
    <div>
      <SectionHeader level={1}
        eyebrow={t("PRVNÍ BLOK")}
        title={t("12týdenní plán")}
        sub={t("Bakalářské základy: matematika, fyzika a první astrodata")}
        icon={GraduationCapIcon}
        className="mb-6"
      />

      {hasSeedData && (
        <p className="mb-6 text-xs text-[var(--nm-muted)]">
          {t("Toto je ukázkový studijní plán s předvyplněnými položkami — uprav ho nebo smaž. Procenta, splněné úkoly a milníky nejsou tvůj skutečný pokrok.")}
        </p>
      )}

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <NeuCard variant="raised-sm" className="p-4 sm:p-5">
          <div className="tnum mono text-3xl font-bold text-[var(--nm-green)]">{doneCount}</div>
          <div className="text-xs text-[var(--nm-muted)]">{t("Dokončeno")}</div>
        </NeuCard>
        <NeuCard variant="raised-sm" className="p-4 sm:p-5">
          <div className="tnum mono text-3xl font-bold text-[var(--nm-tone-orange)]">{activeCount}</div>
          <div className="text-xs text-[var(--nm-muted)]">{t("V běhu")}</div>
        </NeuCard>
        <NeuCard variant="raised-sm" className="p-4 sm:p-5">
          <div className="tnum mono text-3xl font-bold text-[var(--nm-tone-blue)]">{todoCount}</div>
          <div className="text-xs text-[var(--nm-muted)]">{t("K zahájení")}</div>
        </NeuCard>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-[auto_1fr_1fr]">
        <NeuCard variant="raised" className="flex items-center justify-center p-6">
          <ProgressRing value={weekProgress} label={t("celkový pokrok bloku")} />
        </NeuCard>
        <FocusTimer />
        <NeuCard variant="raised" className="p-6">
          <h2 className="mb-1 font-semibold">{t("Drag-free posun stavu")}</h2>
          <p className="mb-3 text-xs text-[var(--nm-muted)]">{t("Bez tahání: tlačítka ← / → na kartě týdne, nebo Alt + ← / → pro aktuální týden.")}</p>
          <p className="text-xs text-[var(--nm-muted)]">{t("Dokončení týdne zapíše aktivitu do streaku.")}</p>
        </NeuCard>
      </div>

      <div className="mb-6">
        <StreakHeatmap weeks={weeks} onToggle={(id) => moveWeek(id, 1)} />
      </div>

      <div id="study-week-6" tabIndex={-1} role="group" aria-labelledby="monte-carlo-title" className="mb-6 scroll-mt-24">
        <MonteCarloPiLab />
      </div>
      <WeeklyReflection weeks={weeks} notes={notes} addNote={addNote} updateNote={updateNote} />

      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label={t("Filtrovat týdny podle stavu")}>
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)} aria-pressed={filter === f.value}
            className={`nm-btn px-4 py-2 rounded-nm-full text-xs font-semibold ${
              filter === f.value ? "pressed text-[var(--nm-accent)]" : ""
            }`}
          >
            {t(f.label)}
          </button>
        ))}
      </div>

      {visibleWeeks.length === 0 ? (
        <EmptyState text={t("Žádné týdny neodpovídají filtru")} icon={GraduationCapIcon} />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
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
                >
                  <NeuCard variant="raised" className="flex h-full flex-col gap-3 p-6">
                    <div className="flex items-start gap-3">
                      <div className="mono nm-raised-sm flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold">
                        {week.number}
                      </div>
                      <div className="min-w-0">
                        <h2 id={week.id === 6 ? undefined : `study-week-${week.id}`} tabIndex={-1} className="scroll-mt-24 font-semibold">{week.title}</h2>
                        <p className="text-xs text-[var(--nm-muted)]">{week.topic}</p>
                      </div>
                      <NeuBadge tone={badge.tone} className="ml-auto shrink-0">
                        {t(badge.label)}
                      </NeuBadge>
                    </div>

                    <p className="text-sm text-[var(--nm-muted)]">{t("Cíl: {goal}", { goal: week.goal })}</p>
                    {week.id === 5 && <StudyOdeExercise />}

                    {week.id === 9 && (
                      <NeuButton size="sm" variant="primary" onClick={() => setElectricLabOpen(true)} className="w-full justify-center">
                        Otevřít laboratoř elektrického pole
                      </NeuButton>
                    )}

                    {week.id === 4 && (
                      <button
                        type="button"
                        aria-haspopup="dialog"
                        aria-label="Otevřít PCA experiment s exoplanetami"
                        onClick={() => setPcaOpen(true)}
                        className="nm-btn min-h-11 w-full px-4 py-2.5 text-sm font-semibold text-[var(--nm-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                      >
                        Otevřít PCA experiment
                      </button>
                    )}

                    {weekTasks.length > 0 && (
                      <div className="flex flex-col">
                        {weekTasks.map((task) => (
                          <div key={task.id} className="flex items-center gap-2 py-1">
                            <button
                              type="button"
                              aria-label={task.done ? t("Znovu otevřít úkol {title}", { title: task.title }) : t("Splnit úkol {title}", { title: task.title })} aria-pressed={task.done} onClick={() => toggleTask(task.id)}
                              className="nm-inset-sm flex h-5 w-5 shrink-0 items-center justify-center rounded"
                            >
                              {task.done && <Check size={12} className="text-[var(--nm-accent)]" weight="bold" />}
                            </button>
                            <span
                              className={`text-xs ${
                                task.done
                                  ? "text-[var(--nm-muted)] line-through"
                                  : ""
                              }`}
                            >
                              {task.title}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`ml-auto h-1.5 w-1.5 shrink-0 rounded-nm-full ${priorityDot[task.priority].cls}`}
                            />
                            <span className="sr-only">{t(priorityDot[task.priority].title)}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {week.id === 3 && <StudyDerivativeExercise />}

                    <div className="mt-auto">
                      {week.status === "todo" && (
                        <div className="flex gap-2">
                          <NeuButton
                            size="sm"
                            variant="primary"
                            icon={PlayCircle}
                            onClick={() => setWeekStatus(week.id, "in-progress")}
                            className="flex flex-1 justify-center"
                          >
                            {t("Zahájit týden")}
                          </NeuButton>
                          <NeuButton size="sm" onClick={() => moveWeek(week.id, 1)} className="px-3" title={t("Posunout vpřed")} ariaLabel={t("Posunout týden {title} vpřed", { title: week.title })}>→</NeuButton>
                        </div>
                      )}
                      {week.status === "in-progress" && (
                        <div className="flex gap-2">
                          <NeuButton size="sm" onClick={() => moveWeek(week.id, -1)} className="px-3" title={t("Posunout zpět")} ariaLabel={t("Posunout týden {title} vzad", { title: week.title })}>←</NeuButton>
                          <NeuButton
                            size="sm"
                            icon={CheckCircle}
                            onClick={() => { setWeekStatus(week.id, "done"); logStudyActivity(1); }}
                            className="flex flex-1 justify-center"
                          >
                            {t("Dokončit týden")}
                          </NeuButton>
                        </div>
                      )}
                      {week.status === "done" && (
                        <div className="flex gap-2">
                          <NeuButton size="sm" onClick={() => moveWeek(week.id, -1)} className="px-3" title={t("Posunout zpět")} ariaLabel={t("Posunout týden {title} vzad", { title: week.title })}>←</NeuButton>
                          <NeuButton
                            size="sm"
                            icon={ArrowClockwise}
                            onClick={() => setWeekStatus(week.id, "in-progress")}
                            className="flex flex-1 justify-center"
                          >
                            {t("Znovu otevřít")}
                          </NeuButton>
                        </div>
                      )}
                    </div>
                    {week.id === 8 && <StudyOrbitExercise />}
                  </NeuCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <NeuCard variant="raised-lg" className="mt-8 p-8">
        <h2 className="mb-4 font-semibold">{t("Jak pracovat")}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {rules.map((rule, i) => (
            <div key={rule} className="flex gap-3">
              <span className="mono nm-raised-sm flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-[var(--nm-accent)]">
                {i + 1}
              </span>
              <p className="text-sm text-[var(--nm-muted)]">{t(rule)}</p>
            </div>
          ))}
        </div>
      </NeuCard>

      <NeuModal open={electricLabOpen} onClose={() => setElectricLabOpen(false)} title="Elektrické pole a superpozice" wide className="max-w-5xl">
        <ElectricFieldLab />
      </NeuModal>
      <Suspense fallback={null}>
        {pcaOpen && <ExoplanetPcaLab open onClose={() => setPcaOpen(false)} />}
      </Suspense>
    </div>
  );
}
