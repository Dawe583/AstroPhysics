import { useDashboard } from "@/store";
import { NeuCard, NeuButton, SectionHeader } from "@/components/ui";
import { MonthlyGoals } from "@/components/planner/MonthlyGoals";
import { ArrowRight, Flag, Planet, Spiral } from "@/lib/icons";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ScaleIndex } from "./ScaleIndex";
import RoadmapRadar from "@/components/viz/RoadmapRadar";
import { useI18n } from "@/lib/i18n/store";

export default function RoadmapPage() {
  const roadmap = useDashboard((s) => s.roadmap);
  const weeks = useDashboard((s) => s.weeks);
  const projects = useDashboard((s) => s.projects);
  const toggleStage = useDashboard((s) => s.toggleStage);
  const { t, language } = useI18n();
  const en = language === "en";

  const weeksDone = weeks.filter((w) => w.status === "done").length;
  const weeksPct = weeks.length > 0 ? Math.round((weeksDone / weeks.length) * 100) : 0;
  const doneProjects = projects.filter((p) => p.status === "completed").length;
  const doneStages = roadmap.filter((s) => s.done).length;
  const remainingWeeks = weeks.filter((w) => w.status !== "done").length;
  const activeProjects = projects.filter((p) => p.status === "active").length;
  const nextStage = roadmap.find((s) => !s.done);
  const [previewId, setPreviewId] = useState<string>();
  const shown = roadmap.find(s => s.id === previewId) ?? nextStage ?? roadmap[0];
  const jumpToNext = () => {
    if (!nextStage) return;
    setPreviewId(nextStage.id);
    document.getElementById("phase-tab-" + roadmap.indexOf(nextStage))?.focus();
  };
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

  const destinations = ["/studies", "/resources", "/projects", "/research"];

  return (
    <div className="study-roadmap scale-route flex flex-col gap-6">
      <SectionHeader level={1}
        eyebrow={t("DLOUHODOBÁ CESTA")}
        title={t("Roadmapa")}
        sub={t("Od bakalářských základů po vlastní frontier výzkum")}
        icon={Spiral}
      />

      <div className="journey-intro">
        <p>
          {t("Warp-drive, červí díry a struny přicházejí až po zvládnutí relevantní matematiky a etablované fyziky.")}{" "}
          <strong>{t("Každá fáze staví na té předchozí.")}</strong>
        </p>
        <dl>
          <div><dt>{t("Týdny splněny:")}</dt><dd>{weeksPct} %</dd></div>
          <div><dt>{t("Dokončené projekty:")}</dt><dd>{doneProjects}</dd></div>
          <div><dt>{t("Splněné fáze:")}</dt><dd>{doneStages} / {roadmap.length}</dd></div>
        </dl>
      </div>

      {roadmap.some((s) => ["s1", "s2", "s3"].includes(s.id)) && (
        <p className="text-xs text-[var(--nm-muted)]">{t("Toto je ukázkový studijní plán s předvyplněnými položkami — uprav ho nebo smaž. Procenta, splněné úkoly a milníky nejsou tvůj skutečný pokrok.")}</p>
      )}

      {shown && (
        <section className="journey-reader">
          <div className="journey-heading">
            <h2>{en ? "Study phases" : "Fáze studia"}</h2>
            {nextStage ? (
              <button type="button" className="atlas-action" onClick={jumpToNext}>
                {en ? "First unfinished phase" : "První nesplněná fáze"} <ArrowRight size={16} aria-hidden="true" />
              </button>
            ) : <span>{en ? "All phases complete" : "Všechny fáze splněny"}</span>}
          </div>
          <ScaleIndex name="phase" label={en ? "Study phases" : "Fáze studia"}
            selected={roadmap.indexOf(shown)} onSelect={index => setPreviewId(roadmap[index].id)}
            entries={roadmap.map(stage => ({
              title: stage.title, detail: stage.period, done: stage.done,
              status: stage.done ? t("Dokončeno") : stage === nextStage
                ? (en ? "Up next" : "Na řadě") : (en ? "Ahead" : "Později"),
            }))}
          />
          {roadmap.map((stage, index) => (
            <article key={stage.id} role="tabpanel" className="journey-phase"
              hidden={stage !== shown} tabIndex={0} id={"phase-panel-" + index} aria-labelledby={"phase-tab-" + index}>
              <div>
                <span className="atlas-kicker">{stage.period}</span>
                <h3>{stage.title}</h3>
                <NeuButton size="sm" aria-pressed={stage.done}
                  onClick={() => { setPreviewId(stage.id); toggleStage(stage.id); }}>
                  {stage.done ? (en ? "Reopen phase" : "Znovu otevřít fázi") : t("Označit jako splněno")}
                </NeuButton>
              </div>
              <ol>
                {stage.topics.map((topic, number) => (
                  <li key={number}><span aria-hidden="true">{String(number + 1).padStart(2, "0")}</span>{topic}</li>
                ))}
              </ol>
            </article>
          ))}
        </section>
      )}

      <div>
        <SectionHeader
          eyebrow={t("KAM DÁL")}
          title={t("Čemu se věnovat dál")}
          sub={t("Konkrétní kroky a přehled pokroku podle fyzikálních oblastí")}
          icon={Planet}
        />
        <div className="journey-guide">
          <div>
            <h3>{t("Doporučené další kroky")}</h3>
            <ol>
              {recommendations.map((r, index) => (
                <li key={index}>
                  <Link to={destinations[index]}>
                    {r} <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
          <div className="journey-radar">
            <h3>{t("Fyzika podle oblastí")}</h3>
            <RoadmapRadar data={radarData} />
            <p>{en ? "Week weighting: completed 100%, in progress 50%, otherwise 0%."
              : "Váha týdne: dokončený 100 %, rozpracovaný 50 %, jinak 0 %."}</p>
          </div>
        </div>
      </div>

      <div className="journey-habits flex flex-col gap-4">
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
