import { memo } from "react";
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
import { NeuCard } from "@/components/ui";

interface Props {
  areaData: { name: string; hodnota: number }[];
  pieData: { name: string; value: number; fill: string }[];
  total: number;
}

function OverviewChartsInner({ areaData, pieData, total }: Props) {
  const tooltipStyle = {
    background: "#edf0f6",
    border: "1px solid rgba(163,177,198,0.4)",
    borderRadius: 12,
    fontSize: 12,
  };
  const cappedArea = areaData.length > 300 ? areaData.filter((_, i) => i % Math.ceil(areaData.length / 300) === 0) : areaData;
  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-2">
      <NeuCard variant="raised" className="p-6">
        <h3 className="font-semibold text-[var(--nm-text)]">Postup studia</h3>
        <p className="mb-4 text-xs text-[var(--nm-muted)]">Kumulativní počet dokončených týdnů</p>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={cappedArea}>
            <defs>
              <linearGradient id="ovGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area dataKey="hodnota" stroke="#6366f1" strokeWidth={2.5} fill="url(#ovGrad)" isAnimationActive={false} />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#7b8194" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
          </AreaChart>
        </ResponsiveContainer>
      </NeuCard>
      <NeuCard variant="raised" className="p-6">
        <h3 className="font-semibold text-[var(--nm-text)]">Stav projektů</h3>
        <p className="mb-4 text-xs text-[var(--nm-muted)]">Rozdělení podle stavu</p>
        <div className="relative">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={85} paddingAngle={5} stroke="none" isAnimationActive={false} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="mono tnum text-2xl font-bold text-[var(--nm-text)]">{total}</span>
            <span className="text-[10px] text-[var(--nm-muted)]">projektů</span>
          </div>
        </div>
      </NeuCard>
    </div>
  );
}

const OverviewCharts = memo(OverviewChartsInner);
export default OverviewCharts;
