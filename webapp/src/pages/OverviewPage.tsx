import { motion } from "framer-motion";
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
import {
  AreaChart,
  Area,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Legend,
} from "recharts";
import { Link } from "react-router-dom";
import { useDashboard } from "@/store";
import { selectWeekProgress } from "@/store";
import {
  NeuCard,
  NeuButton,
  NeuProgress,
  StatCard,
} from "@/components/ui";
import { OrbitSystem } from "@/components/widgets";
import { TodayPanel } from "@/components/planner";

export default function OverviewPage() {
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

  const doneWeeks = weeks.filter((w) => w.status === "done").length;

  const areaData = weeks.map((w, i) => ({
    name: `T${w.number}`,
    hodnota: weeks.slice(0, i + 1).filter((x) => x.status === "done").length,
  }));

  const pieData = [
    { name: "Dokončeno", value: stats.completed, fill: "#10b981" },
    { name: "Aktivní", value: stats.active, fill: "#0ea5a4" },
    { name: "Plánováno", value: stats.planned, fill: "#3b82f6" },
    { name: "Pozastaveno", value: stats.paused, fill: "#f59e0b" },
  ].filter((d) => d.value > 0);

  const nextStages = roadmap.filter((s) => !s.done).slice(0, 3);

  const tooltipStyle = {
    background: "#edf0f6",
    border: "1px solid rgba(163,177,198,0.4)",
    borderRadius: 12,
    fontSize: 12,
  };

  return (
    <div>
      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={0}>
        <NeuCard variant="raised-lg" className="grid gap-8 p-8 md:grid-cols-[1fr_auto] md:p-10 md:items-center">
          <div>
            <p className="mono text-[11px] font-bold tracking-[0.2em] text-teal-600">
              SOUKROMÁ STUDIJNÍ LABORATOŘ
            </p>
            <h1 className="display mt-2 text-4xl font-extrabold tracking-tight text-[var(--nm-text)] md:text-5xl">
              AstroPhysics <span className="nm-gradient-text">Study Lab</span>
            </h1>
            <p className="mt-3 max-w-md text-[var(--nm-muted)]">
              Jedno místo pro roadmapu, výpočty, notebooky a výzkumné projekty.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/studies">
                <NeuButton variant="primary" size="lg" iconRight={ArrowRight}>
                  Pokračovat ve studiu
                </NeuButton>
              </Link>
              <Link to="/research">
                <NeuButton variant="ghost" size="lg" icon={NotePencilIcon}>
                  Výzkumné poznámky
                </NeuButton>
              </Link>
            </div>
          </div>
          <OrbitSystem />
        </NeuCard>
      </motion.div>

      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={1} className="mt-8">
        <TodayPanel />
      </motion.div>

      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={1}>
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Dokončené týdny"
            value={`${doneWeeks}/12`}
            sub="první blok"
            icon={Spiral}
            tone="indigo"
            delay={0.05}
          />
          <StatCard
            label="Aktivní projekty"
            value={stats.active}
            sub={`z ${stats.total} projektů`}
            icon={RocketLaunch}
            tone="green"
            delay={0.1}
          />
          <StatCard
            label="Splněné úkoly"
            value={`${ts.done}/${ts.total}`}
            sub="úkoly"
            icon={CrosshairIcon}
            tone="orange"
            delay={0.15}
          />
          <StatCard
            label="Výzkumné poznámky"
            value={notes.length}
            sub="poznámky"
            icon={NotePencilIcon}
            tone="blue"
            delay={0.2}
          />
        </div>
      </motion.div>

      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={2}>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <NeuCard variant="raised" className="p-6">
            <h3 className="font-semibold text-[var(--nm-text)]">Postup studia</h3>
            <p className="mb-4 text-xs text-[var(--nm-muted)]">
              Kumulativní počet dokončených týdnů
            </p>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={areaData}>
                <defs>
                  <linearGradient id="ovGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0ea5a4" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#0ea5a4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  dataKey="hodnota"
                  stroke="#0ea5a4"
                  strokeWidth={2.5}
                  fill="url(#ovGrad)"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: "#7b8194" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={tooltipStyle} />
              </AreaChart>
            </ResponsiveContainer>
          </NeuCard>

          <NeuCard variant="raised" className="p-6">
            <h3 className="font-semibold text-[var(--nm-text)]">Stav projektů</h3>
            <p className="mb-4 text-xs text-[var(--nm-muted)]">
              Rozdělení podle stavu
            </p>
            <div className="relative">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={5}
                    stroke="none"
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="mono tnum text-2xl font-bold text-[var(--nm-text)]">
                  {stats.total}
                </span>
                <span className="text-[10px] text-[var(--nm-muted)]">projektů</span>
              </div>
            </div>
          </NeuCard>
        </div>
      </motion.div>

      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3}>
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <NeuCard variant="raised" className="p-6 lg:col-span-2">
            <h3 className="mb-1 font-semibold text-[var(--nm-text)]">
              Týdenní pokrok
            </h3>
            <p className="mb-4 text-xs text-[var(--nm-muted)]">
              Klikni na týden pro přepnutí stavu
            </p>
            <div className="grid grid-cols-6 gap-2">
              {weeks.map((week) => (
                <button
                  key={week.id}
                  type="button"
                  onClick={() => toggleWeek(week.id)}
                  title={`Týden ${week.number} — ${week.title}`}
                  className="nm-inset-sm flex h-12 flex-col items-center justify-center gap-0.5 rounded-xl transition-transform hover:scale-[1.03]"
                >
                  {week.status === "done" && (
                    <>
                      <CheckCircle className="size-3.5 text-teal-600" weight="fill" />
                      <span className="text-[10px] font-bold text-teal-600 tnum">
                        {week.number}
                      </span>
                    </>
                  )}
                  {week.status === "in-progress" && (
                    <>
                      <span className="text-sm font-bold text-amber-500 tnum">
                        {week.number}
                      </span>
                      <span className="text-[9px] text-amber-500">v běhu</span>
                    </>
                  )}
                  {week.status === "todo" && (
                    <>
                      <span className="text-sm font-bold text-[var(--nm-muted)] tnum">
                        {week.number}
                      </span>
                      <span className="text-[9px] text-[var(--nm-muted)]">—</span>
                    </>
                  )}
                </button>
              ))}
            </div>
            <div className="mt-4">
              <NeuProgress value={weekProgress} showLabel />
              <p className="mt-1 text-[11px] text-[var(--nm-muted)]">
                {weekProgress} % prvního bloku dokončeno
              </p>
            </div>
          </NeuCard>

          <NeuCard variant="raised" className="p-6">
            <h3 className="mb-4 font-semibold text-[var(--nm-text)]">
              Příští milníky
            </h3>
            {nextStages.length === 0 ? (
              <p className="flex items-center gap-2 text-xs text-[var(--nm-muted)]">
                <Sparkle className="size-4" weight="light" />
                Všechny milníky splněny
              </p>
            ) : (
              nextStages.map((stage) => (
                <div
                  key={stage.id}
                  className="nm-inset-sm mb-2 flex items-center gap-3 rounded-xl p-3"
                >
                  <Spiral className="size-[18px] shrink-0 text-teal-600" weight="light" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--nm-text)]">
                      {stage.title}
                    </p>
                    <p className="text-[10px] text-[var(--nm-muted)]">{stage.period}</p>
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
            <h3 className="mb-4 font-semibold text-[var(--nm-text)]">Rychlé akce</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => window.alert("Export dat najdeš v Nastavení")}
                className="nm-btn flex flex-col items-center gap-2 rounded-xl p-4 text-xs font-semibold text-[var(--nm-text)]"
              >
                <DownloadSimple className="size-5" weight="light" />
                Exportovat
              </button>
              <button
                type="button"
                onClick={() => window.alert("Import dat najdeš v Nastavení")}
                className="nm-btn flex flex-col items-center gap-2 rounded-xl p-4 text-xs font-semibold text-[var(--nm-text)]"
              >
                <UploadSimple className="size-5" weight="light" />
                Importovat
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="nm-btn flex flex-col items-center gap-2 rounded-xl p-4 text-xs font-semibold text-[var(--nm-text)]"
              >
                <Sun className="size-5" weight="light" />
                Motiv
              </button>
              <Link to="/settings" className="contents">
                <button
                  type="button"
                  className="nm-btn flex flex-col items-center gap-2 rounded-xl p-4 text-xs font-semibold text-[var(--nm-text)]"
                >
                  <GearIcon className="size-5" weight="light" />
                  Nástroje
                </button>
              </Link>
            </div>
          </NeuCard>
        </div>
      </motion.div>
    </div>
  );
}
