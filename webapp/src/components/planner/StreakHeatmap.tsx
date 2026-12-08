import { useMemo, useState } from "react";
import { StudyHeatmap } from "@/components/widgets/StudyHeatmap";
import { lastNDays, currentStreak, logStudyActivity } from "@/lib/planner/activity";
import { NeuCard, NeuButton } from "@/components/ui";
import { Flame } from "@/lib/icons";
import type { WeekStatus } from "@/lib/types";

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
  const [tick, setTick] = useState(0);
  const days = useMemo(() => lastNDays(84), [tick]);
  const streak = useMemo(() => currentStreak(), [tick]);
  void tick;
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <NeuCard variant="raised" className="p-6">
        <div className="mb-3 flex items-center gap-2">
          <Flame size={18} className="text-orange-500" weight="fill" />
          <h2 className="font-semibold">Streak a aktivita</h2>
          <span className="nm-pill ml-auto px-3 py-1 text-xs font-bold">{streak} {streak === 1 ? "den" : streak >= 2 && streak <= 4 ? "dny" : "dní"} v řadě</span>
        </div>
        <div className="grid grid-cols-12 gap-1" title="Posledních 84 dní">
          {days.map((d) => (
            <div key={d.date} title={`${d.date}: ${d.count}×`} className={`h-4 rounded ${level(d.count)}`} />
          ))}
        </div>
        <p className="mt-3 text-[11px] text-[var(--nm-muted)]">Aktivita se zapisuje při dokončení týdne, úkolu a pomodora.</p>
        <NeuButton size="sm" className="mt-3" onClick={() => { logStudyActivity(1); setTick((t) => t + 1); }}>
          Zapsat dnešní aktivitu
        </NeuButton>
      </NeuCard>
      <NeuCard variant="raised" className="p-6">
        <h2 className="mb-3 font-semibold">Týdny (rozšířená heatmapa)</h2>
        <StudyHeatmap weeks={weeks} onToggle={onToggle} />
      </NeuCard>
    </div>
  );
}
