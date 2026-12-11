import { motion } from "framer-motion";
import {
  Spiral,
  CheckCircle,
  Sparkle,
  ArrowRight,
  Planet,
  GraduationCapIcon,
  RocketLaunch,
} from "@/lib/icons";
import { easeOutExpo, fadeUp, springTap } from "@/lib/motion";
import { useDashboard } from "@/store";
import { NeuCard, NeuButton, SectionHeader } from "@/components/ui";
import { MonthlyGoals } from "@/components/planner/MonthlyGoals";
import { Flag } from "@/lib/icons";
import RoadmapRadar from "@/components/viz/RoadmapRadar";
import { useI18n } from "@/lib/i18n/store";

export default function RoadmapPage() {
  const roadmap = useDashboard((s) => s.roadmap);
  const weeks = useDashboard((s) => s.weeks);
  const projects = useDashboard((s) => s.projects);
  const toggleStage = useDashboard((s) => s.toggleStage);
  const { t } = useI18n();

  const weeksDone = weeks.filter((w) => w.status === "done").length;
  const weeksPct = weeks.length > 0 ? Math.round((weeksDone / weeks.length) * 100) : 0;
  const doneProjects = projects.filter((p) => p.status === "completed").length;
  const doneStages = roadmap.filter((s) => s.done).length;
  const remainingWeeks = weeks.filter((w) => w.status !== "done").length;
  const activeProjects = projects.filter((p) => p.status === "active").length;
  const nextStage = roadmap.find((s) => !s.done);
  // Stagger povolen jen >= 1024 px a bez reduced-motion (kap. 5.1).
  const allowStagger =
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 1024px)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const weekWeight = (id: number): number => {
    const w = weeks.find((x) => x.id === id);
    if (!w) return 0;
    return w.status === "done" ? 1 : w.status === "in-progress" ? 0.5 : 0;
  };
  const pct = (ids: number[]): number =>
    ids.length === 0
      ? 0
      : Math.round((ids.reduce((acc, id) => acc + weekWeight(id), 0) / ids.length) * 100);

  const radarData = [
    { oblast: t("Matematika"), pokrok: pct([1, 2, 3, 4, 5, 6]) },
    { oblast: t("Mechanika"), pokrok: pct([7, 8]) },
    { oblast: t("Elektromagnetismus"), pokrok: pct([9]) },
    { oblast: t("Kvantová"), pokrok: pct([11]) },
    { oblast: t("Relativita"), pokrok: pct([11]) },
    { oblast: t("Astrodata"), pokrok: pct([12]) },
  ];

  const remainingLabel =
    remainingWeeks === 0
      ? t("Zopakovat klíčové výpočty prvního bloku")
      : remainingWeeks === 1
        ? t("Dokončit zbývající týden prvního bloku")
        : remainingWeeks <= 4
          ? t("Dokončit zbývající {count} týdny prvního bloku", { count: String(remainingWeeks) })
          : t("Dokončit zbývajících {count} týdnů prvního bloku", { count: String(remainingWeeks) });

  const projectsPhrase =
    activeProjects === 1
      ? t("v jednom aktivním projektu")
      : t("v {count} aktivních projektech", { count: String(activeProjects) });

  const recommendations = [
    remainingLabel,
    nextStage
      ? t("Projít GR doporučenou literaturu pro fázi {title}", { title: nextStage.title })
      : t("Projít GR doporučenou literaturu znovu"),
    activeProjects > 0
      ? t("Reprodukovat jeden publikovaný výsledek {phrase}", { phrase: projectsPhrase })
      : t("Reprodukovat jeden publikovaný výsledek"),
    nextStage
      ? t("Navrhnout vlastní výzkumnou otázku pro fázi {title}", { title: nextStage.title })
      : t("Navrhnout vlastní výzkumnou otázku"),
  ];

  return (
    <div className="flex flex-col gap-8">
      <SectionHeader level={1}
        eyebrow={t("DLOUHODOBÁ CESTA")}
        title={t("Roadmapa")}
        sub={t("Od bakalářských základů po vlastní frontier výzkum")}
        icon={Spiral}
      />

      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={0}>
        <NeuCard variant="raised-lg" className="p-5 sm:p-8">
          <p className="max-w-3xl text-[15px] leading-relaxed text-[var(--nm-muted)]">
            {t("Warp-drive, červí díry a struny přicházejí až po zvládnutí relevantní matematiky a etablované fyziky.")}{" "}
            <span className="font-semibold text-[var(--nm-text)]">
              {t("Každá fáze staví na té předchozí.")}
            </span>
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <span className="nm-pill inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[var(--nm-text)]">
              <GraduationCapIcon className="size-4 text-[var(--nm-accent)]" weight="fill" />
              {t("Týdny splněny:")} <span className="tnum">{weeksPct}</span>&nbsp;%
            </span>
            <span className="nm-pill inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[var(--nm-text)]">
              <RocketLaunch className="size-4 text-[var(--nm-green)]" weight="fill" />
              {t("Dokončené projekty:")} <span className="tnum">{doneProjects}</span>
            </span>
            <span className="nm-pill inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[var(--nm-text)]">
              <Planet className="size-4 text-[var(--nm-blue)]" weight="fill" />
              {t("Splněné fáze:")} <span className="tnum">{doneStages}</span> {t("z")}{" "}
              <span className="tnum">{roadmap.length}</span>
            </span>
          </div>
        </NeuCard>
      </motion.div>

      {roadmap.some((s) => ["s1", "s2", "s3"].includes(s.id)) && (
        <p className="text-xs text-[var(--nm-muted)]">{t("Toto je ukázkový studijní plán s předvyplněnými položkami — uprav ho nebo smaž. Procenta, splněné úkoly a milníky nejsou tvůj skutečný pokrok.")}</p>
      )}

      <div className="relative space-y-8">
        <div className="absolute bottom-8 left-6 top-8 w-0.5 rounded-nm-full bg-[var(--nm-accent)] opacity-30" />
        {roadmap.map((stage, idx) => (
          <motion.div
            key={stage.id}
            className="relative"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.3, ease: easeOutExpo, delay: allowStagger ? idx * 0.05 : 0 }}
          >
            <motion.div
              className="nm-raised-sm absolute left-0 top-6 z-10 flex size-12 items-center justify-center rounded-nm-full"
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ ...springTap, delay: allowStagger ? idx * 0.05 : 0 }}
            >
              {stage.done ? (
                <CheckCircle
                  className="size-6 text-[var(--nm-accent)]"
                  weight="fill"
                />
              ) : (
                <Spiral className="size-6 text-[var(--nm-muted)]" weight="light" />
              )}
            </motion.div>
            <NeuCard variant="raised" className="relative ml-14 p-4 sm:ml-16 sm:p-6">
              {stage.done && (
                <div className="pointer-events-none absolute inset-0 rounded-[1.25rem] bg-[color-mix(in_srgb,var(--nm-accent)_8%,transparent)]" />
              )}
              <div className="relative mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-center gap-3">
                  <h2
                    className="display min-w-0 break-words text-2xl font-bold text-[var(--nm-text)]"
                  >
                    {stage.title}
                  </h2>
                  <span className="nm-pill px-3 py-1 text-xs font-medium text-[var(--nm-muted)]">
                    {stage.period}
                  </span>
                </div>
                {stage.done ? (
                  <NeuButton size="sm" variant="primary" onClick={() => toggleStage(stage.id)}>
                    {t("Zrušit")}
                  </NeuButton>
                ) : (
                  <NeuButton size="sm" onClick={() => toggleStage(stage.id)}>
                    {t("Označit jako splněno")}
                  </NeuButton>
                )}
              </div>
              <div className="relative grid gap-3 sm:grid-cols-2">
                {stage.topics.map((topic) => (
                  <div key={topic} className="nm-inset-sm flex min-w-0 items-center gap-2.5 rounded-xl p-3">
                    <Sparkle className="size-4 shrink-0 text-[var(--nm-accent)]" weight="fill" />
                    <span className="min-w-0 break-words text-sm text-[var(--nm-text)]">{topic}</span>
                  </div>
                ))}
              </div>
            </NeuCard>
          </motion.div>
        ))}
      </div>

      <div className="flex flex-col gap-6">
        <SectionHeader
          eyebrow={t("KAM DÁL")}
          title={t("Čemu se věnovat dál")}
          sub={t("Konkrétní kroky a přehled pokroku podle fyzikálních oblastí")}
          icon={Planet}
        />
        <div className="ap-charts grid gap-6 md:grid-cols-2">
          <NeuCard variant="raised" className="p-6">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="nm-raised-sm flex size-10 items-center justify-center rounded-xl">
                <GraduationCapIcon className="size-5 text-[var(--nm-accent)]" weight="duotone" />
              </div>
              <h3 className="text-base font-bold text-[var(--nm-text)]">{t("Doporučené další kroky")}</h3>
            </div>
            <ul className="flex flex-col gap-3">
              {recommendations.map((r) => (
                <li key={r} className="flex items-start gap-3">
                  <ArrowRight
                    className="mt-0.5 size-4 shrink-0 text-[var(--nm-accent)]"
                    weight="bold"
                  />
                  <span className="text-sm leading-relaxed text-[var(--nm-text)]">{r}</span>
                </li>
              ))}
            </ul>
          </NeuCard>

          <NeuCard variant="raised" className="p-6">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="nm-raised-sm flex size-10 items-center justify-center rounded-xl">
                <Planet className="size-5 text-[var(--nm-accent)]" weight="duotone" />
              </div>
              <h3 className="text-base font-bold text-[var(--nm-text)]">{t("Fyzika podle oblastí")}</h3>
            </div>
            <RoadmapRadar data={radarData} />
          </NeuCard>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <SectionHeader
          eyebrow={t("CÍLE A NÁVYKY")}
          title={t("Měsíční cíle a habit tracker")}
          sub={t("Denní check-in — malé konzistentní kroky")}
          icon={Flag}
        />
        <MonthlyGoals />
      </div>

      <NeuCard variant="inset" className="p-5 sm:p-8">
        <div className="flex items-stretch gap-5">
          <div className="w-1 shrink-0 rounded-nm-full bg-gradient-to-b from-[var(--nm-accent)] to-[var(--nm-accent-2)] opacity-60" />
          <p className="text-[15px] italic leading-relaxed text-[var(--nm-muted)]">
            {t("„Nejdřív etablovaná matematika a fyzika, potom specializace a nakonec frontier témata.“")}
          </p>
        </div>
      </NeuCard>
    </div>
  );
}
