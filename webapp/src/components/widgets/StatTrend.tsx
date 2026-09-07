import { useId } from "react";
import type { LucideIcon } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";

interface StatTrendProps {
  title: string;
  value: string;
  trend: number[];
  icon: LucideIcon;
  tone?: "indigo" | "green" | "blue" | "orange";
}

const toneColors: Record<NonNullable<StatTrendProps["tone"]>, string> = {
  indigo: "#6366f1",
  green: "#10b981",
  blue: "#3b82f6",
  orange: "#f59e0b",
};

export function StatTrend({ title, value, trend, icon: Icon, tone = "indigo" }: StatTrendProps) {
  const gradId = useId().replace(/:/g, "");
  const toneColor = toneColors[tone];
  return (
    <div className="nm-raised-sm flex flex-col gap-1 rounded-2xl p-4">
      <div className="flex items-center gap-2">
        <Icon size={15} style={{ color: toneColor }} />
        <span className="text-[11px] text-[var(--nm-muted)]">{title}</span>
      </div>
      <span className="text-2xl font-bold">{value}</span>
      <ResponsiveContainer width="100%" height={44}>
        <AreaChart data={trend.map((v, i) => ({ i, v }))}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={toneColor} stopOpacity={0.3} />
              <stop offset="100%" stopColor={toneColor} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area dataKey="v" stroke={toneColor} strokeWidth={2} fill={`url(#${gradId})`} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
