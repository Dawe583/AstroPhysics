import { useState } from "react";
import { StudyHeatmap } from "@/components/widgets/StudyHeatmap";
import { lastNDays, currentStreak, logStudyActivity } from "@/lib/planner/activity";
import { NeuCard, NeuButton } from "@/components/ui";
import { Flame } from "@/lib/icons";
import type { WeekStatus } from "@/lib/types";
import { pluralWord } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/store";

interface Props {
  weeks: { id: number; number: string; title: string; status: WeekStatus }[];
  onToggle?: (id: number) => void;
}

function level(count: number): string {
  if (count <= 0) return "bg-[rgba(163,177,198,0.25)]";
  if (count === 1) return "bg-[color-mix(in_srgb,var(--nm-accent)_28%,transparent)]";
  if (count === 2) return "bg-[color-mix(in_srgb,var(--nm-accent)_55%,transparent)]";
  return "bg-[color-mix(in_srgb,var(--nm-accent)_85%,transparent)]";
}

export function StreakHeatmap({ weeks, onToggle }: Props) {
  const { t, language } = useI18n();
  const [activity, setActivity] = useState(() => ({ days: lastNDays(84), streak: currentStreak() }));
  const { days, streak } = activity;
  const totalActivity = days.reduce((sum, d) => sum + d.count, 0);
  const activeDays = days.filter((d) => d.count > 0).length;
  const firstDay = days[0]?.date;
  const lastDay = days[days.length - 1]?.date;
  const dayWord = pluralWord(language, days.length, language === "en" ? { one: "day", other: "days" } : { one: "den", few: "dny", other: "dní" });
  const heatmapLabel = firstDay && lastDay
    ? t("Heatmapa aktivity za posledních {days} {dayWord} ({from} až {to}): celkem {total}, aktivních dní {active}.", { days: String(days.length), dayWord, from: firstDay, to: lastDay, total: String(totalActivity), active: String(activeDays) })
    : t("Heatmapa aktivity za posledních {days} {dayWord}: celkem {total}, aktivních dní {active}.", { days: String(days.length), dayWord, total: String(totalActivity), active: String(activeDays) });
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <NeuCard variant="raised" className="p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Flame size={18} className="text-orange-500" weight="fill" />
          <h2 className="font-semibold">{t("Streak a aktivita")}</h2>
          <span className="nm-pill ml-auto px-3 py-1 text-xs font-bold">{streak} {pluralWord(language, streak, language === "en" ? { one: "day", other: "days" } : { one: "den", few: "dny", other: "dní" })} {language === "en" ? "in a row" : "v řadě"}</span>
        </div>
        <div className="grid grid-cols-12 gap-1" title={t("Posledních 84 dní")} role="img" aria-label={heatmapLabel}>
          {days.map((d) => (
            <div key={d.date} title={`${d.date}: ${d.count}×`} aria-hidden="true" className={`h-4 rounded ${level(d.count)}`} />
          ))}
        </div>
        <p className="mt-3 text-[11px] text-[var(--nm-muted)]">{t("Aktivita se zapisuje při dokončení týdne, úkolu a pomodora.")}</p>
        <NeuButton size="sm" className="mt-3" onClick={() => { logStudyActivity(1); setActivity({ days: lastNDays(84), streak: currentStreak() }); }}>
          {t("Zapsat dnešní aktivitu")}
        </NeuButton>
      </NeuCard>
      <NeuCard variant="raised" className="p-6">
        <h2 className="mb-3 font-semibold">{t("Týdny (rozšířená heatmapa)")}</h2>
        <StudyHeatmap weeks={weeks} onToggle={onToggle} />
      </NeuCard>
    </div>
  );
}
