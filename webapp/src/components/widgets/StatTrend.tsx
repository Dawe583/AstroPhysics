import { memo, useId } from "react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import type { IconType } from "@/lib/icons";

interface StatTrendProps {
  title: string;
  value: string;
  trend: number[];
  icon: IconType;
  tone?: "teal" | "green" | "blue" | "orange";
}

const toneColors: Record<NonNullable<StatTrendProps["tone"]>, string> = {
  teal: "#0ea5a4",
  green: "#10b981",
  blue: "#3b82f6",
  orange: "#f59e0b",
};

function StatTrendInner({ title, value, trend, icon: Icon, tone = "teal" }: StatTrendProps) {
  const gradId = useId().replace(/:/g, "");
  const toneColor = toneColors[tone];
  return (
    <div className="nm-raised-sm flex flex-col gap-1 rounded-2xl p-4">
      <div className="flex items-center gap-2">
        <Icon size={15} weight="light" color={toneColor} />
        <span className="text-[11px] text-[var(--nm-muted)]">{title}</span>
      </div>
      <span className="mono tnum text-2xl font-bold text-[var(--nm-text)]">{value}</span>
      <ResponsiveContainer width="100%" height={44}>
        <AreaChart data={trend.map((v, i) => ({ i, v }))} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={toneColor} stopOpacity={0.28} />
              <stop offset="100%" stopColor={toneColor} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area dataKey="v" stroke={toneColor} strokeWidth={2} fill={`url(#${gradId})`} dot={false} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );

}

export const StatTrend = memo(StatTrendInner);
