import { motion } from "framer-motion";
import { memo } from "react";
import {
  Spiral,
  RocketLaunch,
  CrosshairIcon,
  NotePencilIcon,
  CheckCircle,
  CaretRight,
  ArrowRight,
  DownloadSimple,
  UploadSimple,
  Sun,
  GearIcon,
  Sparkle,
} from "@/lib/icons";
import { fadeUp } from "@/lib/motion";
import { Suspense, lazy } from "react";
import { Skeleton } from "@/components/ui/Skeleton";

const OverviewCharts = lazy(() => import("@/components/widgets/OverviewCharts"));
import { Link, useNavigate } from "react-router-dom";
import { useDashboard } from "@/store";
import { selectWeekProgress } from "@/store";
import {
  NeuCard,
  NeuProgress,
  StatCard,
  SectionHeader,
} from "@/components/ui";
import { TodayPanel } from "@/components/planner";
import { continueStudyHref } from "@/lib/planner/studyNavigation";
import { WeatherScoringWidget, QuoteApodWidget } from "@/components/surge/DashboardSurgeWidgets";
import { UnitsQuickBar } from "@/components/surge/UnitsQuickBar";
import { OnboardingTour } from "@/components/surge/OnboardingTour";
import { useI18n } from "@/lib/i18n/store";

export function OverviewPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const weeks = useDashboard((s) => s.weeks);
  const notes = useDashboard((s) => s.notes);
  const roadmap = useDashboard((s) => s.roadmap);
  const toggleWeek = useDashboard((s) => s.toggleWeek);
  const toggleTheme = useDashboard((s) => s.toggleTheme);
  const weekProgress = useDashboard(selectWeekProgress);
  const projects = useDashboard((s) => s.projects);
  const tasks = useDashboard((s) => s.tasks);
  const doneTasks = tasks.filter((t) => t.done).length;
  const stats = {
    total: projects.length,
    active: projects.filter((p) => p.status === "active").length,
    completed: projects.filter((p) => p.status === "completed").length,
    planned: projects.filter((p) => p.status === "planned").length,
    paused: projects.filter((p) => p.status === "paused").length,
  };
  const ts = { total: tasks.length, done: doneTasks, open: tasks.length - doneTasks };
  // Seed detection: useDashboard seedTasks use ids t1–t6 and seedProjects use
  // ids p1–p5 (fresh install / reset). Banner shows only while any seed id is
  // present, so it disappears once the user deletes/replaces the sample items.
  const hasSeedData =
    tasks.some((task) => /^t[1-6]$/.test(task.id)) ||
    projects.some((project) => /^p[1-5]$/.test(project.id));

  const doneWeeks = weeks.filter((w) => w.status === "done").length;

  const areaData = weeks.map((w, i) => ({
    name: `T${w.number}`,
    hodnota: weeks.slice(0, i + 1).filter((x) => x.status === "done").length,
  }));

  const pieData = [
    { name: t("Dokončeno"), value: stats.completed, fill: "var(--nm-green)" },
    { name: t("Aktivní"), value: stats.active, fill: "var(--nm-accent)" },
    { name: t("Plánováno"), value: stats.planned, fill: "var(--nm-blue)" },
    { name: t("Pozastaveno"), value: stats.paused, fill: "var(--nm-orange)" },
  ].filter((d) => d.value > 0);

  const nextStages = roadmap.filter((s) => !s.done).slice(0, 3);

  return (
    <div className="min-w-0">
      {/* HERO - text-forward, bez ilustrace, moderni minimalismus (Linear/Vercel) */}
      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={0} className="pt-3 sm:pt-6">
        <p className="mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--nm-muted)]">
          {t("Studie · Výpočty · Pozorování")}
        </p>
        <h1 className="display mt-3 max-w-3xl text-[clamp(2rem,4.8vw,3.6rem)] font-bold leading-[1.05] tracking-[-0.02em] text-[var(--nm-text)]">
          AstroPhysics <span className="nm-gradient-text">Study Lab</span>
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-[var(--nm-muted)]">
          {t("Jedno místo pro roadmapu, výpočty, notebooky a výzkumné projekty.")}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            to={continueStudyHref(weeks)}
            className="nm-btn nm-btn-primary inline-flex min-h-[3.25rem] items-center justify-center gap-2.5 rounded-nm-full px-7 py-3.5 text-sm font-semibold"
          >
            {t("Pokračovat ve studiu")}
            <ArrowRight className="size-5 shrink-0" weight="bold" aria-hidden="true" />
          </Link>
          <Link
            to="/research"
            className="nm-btn nm-btn-ghost inline-flex min-h-[3.25rem] items-center justify-center gap-2.5 rounded-nm-full border border-[color-mix(in_srgb,var(--nm-text)_12%,transparent)] px-7 py-3.5 text-sm font-medium text-[var(--nm-text)]"
          >
            <NotePencilIcon className="size-5 shrink-0" weight="bold" aria-hidden="true" />
            {t("Výzkumné poznámky")}
          </Link>
        </div>
      </motion.div>

      {hasSeedData && (
        <p className="mt-4 text-xs text-[var(--nm-muted)]">
          {t("Toto je ukázkový studijní plán s předvyplněnými položkami — uprav ho nebo smaž. Procenta, splněné úkoly a milníky nejsou tvůj skutečný pokrok.")}
        </p>
      )}

      {/* METRIKY - hned pod headline */}
      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={1} className="mt-10">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label={t("Dokončené týdny")}
            value={`${doneWeeks}/12`}
            sub={t("první blok")}
            icon={Spiral}
            tone="indigo"
            delay={0.05}
          />
          <StatCard
            label={t("Aktivní projekty")}
            value={stats.active}
            sub={t("z {total} projektů", { total: String(stats.total) })}
            icon={RocketLaunch}
            tone="green"
            delay={0.1}
          />
          <StatCard
            label={t("Splněné úkoly")}
            value={`${ts.done}/${ts.total}`}
            sub={t("úkoly")}
            icon={CrosshairIcon}
            tone="orange"
            delay={0.15}
          />
          <StatCard
            label={t("Výzkumné poznámky")}
            value={notes.length}
            sub={t("poznámky")}
            icon={NotePencilIcon}
            tone="blue"
            delay={0.2}
          />
        </div>
      </motion.div>

      {/* DNES */}
      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={2} className="mt-12 min-w-0 space-y-6">
        <div className="today-panel"><TodayPanel /></div>
        <div className="grid min-w-0 gap-6 lg:grid-cols-2">
          <WeatherScoringWidget />
          <QuoteApodWidget />
        </div>
      </motion.div>

      {/* GRAFY */}
      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={2} className="mt-12">
        <SectionHeader
          title={t("Přehled pokroku")}
          sub={t("Dokončené týdny a stav projektů")}
        />
        <Suspense fallback={<Skeleton className="h-64 w-full" />}>
          <OverviewCharts areaData={areaData} pieData={pieData} total={stats.total} />
        </Suspense>
      </motion.div>

      {/* POKROK + MILNIKY + AKCE */}
      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3} className="mt-12">
        <SectionHeader
          title={t("Týdenní plán")}
          sub={t("Pokrok prvního bloku, příští milníky a rychlé akce")}
        />
        <div className="ap-charts grid gap-8 lg:grid-cols-3">
          <NeuCard variant="raised" className="p-6 lg:col-span-2">
            <h3 className="mb-1 font-semibold text-[var(--nm-text)]">
              {t("Týdenní pokrok")}
            </h3>
            <p className="mb-4 text-xs text-[var(--nm-muted)]">
              {t("Klikni na týden pro přepnutí stavu")}
            </p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {weeks.map((week) => (
                <button
                  key={week.id}
                  type="button"
                  onClick={() => toggleWeek(week.id)}
                  aria-pressed={week.status === "done"}
                  title={t("Týden {number} · {title}", { number: week.number, title: week.title })}
                  className="nm-inset-sm flex h-12 flex-col items-center justify-center gap-0.5 rounded-xl transition-transform hover:scale-[1.03] active:scale-[0.97]"
                >
                  {week.status === "done" && (
                    <>
                      <CheckCircle className="size-3.5 text-[var(--nm-accent)]" weight="bold" />
                      <span className="text-[11px] font-bold text-[var(--nm-accent)] tnum">
                        {week.number}
                      </span>
                    </>
                  )}
                  {week.status === "in-progress" && (
                    <>
                      <span className="text-sm font-bold text-[var(--nm-tone-orange)] tnum">
                        {week.number}
                      </span>
                      <span className="text-[10px] text-[var(--nm-tone-orange)]">{t("v běhu")}</span>
                    </>
                  )}
                  {week.status === "todo" && (
                    <span className="text-sm font-bold text-[var(--nm-muted)] tnum">
                      {week.number}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="mt-4">
              <NeuProgress value={weekProgress} showLabel ariaLabel={t("Průběh prvního bloku")} />
              <p className="mt-1 text-xs text-[var(--nm-muted)]">
                {t("{progress}\u00A0% prvního bloku dokončeno", { progress: String(weekProgress) })}
              </p>
            </div>
          </NeuCard>

          <NeuCard variant="raised" className="p-6">
            <h3 className="mb-4 font-semibold text-[var(--nm-text)]">
              {t("Příští milníky")}
            </h3>
            {nextStages.length === 0 ? (
              <p className="flex items-center gap-2 text-xs text-[var(--nm-muted)]">
                <Sparkle className="size-4" weight="light" />
                {t("Všechny milníky splněny")}
              </p>
            ) : (
              nextStages.map((stage) => (
                <div
                  key={stage.id}
                  className="nm-inset-sm mb-2 flex items-center gap-3 rounded-xl p-3"
                >
                  <Spiral className="size-[18px] shrink-0 text-[var(--nm-accent)]" weight="light" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--nm-text)]">
                      {stage.title}
                    </p>
                    <p className="text-xs text-[var(--nm-muted)]">{stage.period}</p>
                  </div>
                  <CaretRight
                    className="ml-auto size-3.5 shrink-0 text-[var(--nm-muted)]"
                    weight="light"
                  />
                </div>
              ))
            )}
          </NeuCard>

          <NeuCard variant="raised" className="p-6">
            <h3 className="mb-4 font-semibold text-[var(--nm-text)]">{t("Rychlé akce")}</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => navigate("/settings")}
                className="nm-btn flex flex-col items-center gap-2 rounded-xl p-4 text-xs font-semibold text-[var(--nm-text)]"
              >
                <DownloadSimple className="size-5" weight="light" />
                {t("Export v Nastavení")}
              </button>
              <button
                type="button"
                onClick={() => navigate("/settings")}
                className="nm-btn flex flex-col items-center gap-2 rounded-xl p-4 text-xs font-semibold text-[var(--nm-text)]"
              >
                <UploadSimple className="size-5" weight="light" />
                {t("Import v Nastavení")}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="nm-btn flex flex-col items-center gap-2 rounded-xl p-4 text-xs font-semibold text-[var(--nm-text)]"
              >
                <Sun className="size-5" weight="light" />
                {t("Motiv")}
              </button>
              <Link
                to="/settings"
                className="nm-btn flex min-h-[44px] flex-col items-center justify-center gap-2 rounded-xl p-4 text-xs font-semibold text-[var(--nm-text)]"
              >
                <GearIcon className="size-5" weight="light" aria-hidden="true" />
                {t("Nástroje")}
              </Link>
            </div>
          </NeuCard>
        </div>
      </motion.div>

      <UnitsQuickBar />
      <OnboardingTour />
    </div>
  );
}
export default memo(OverviewPage);
