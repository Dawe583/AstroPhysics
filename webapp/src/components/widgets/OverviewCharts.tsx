import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { Variants } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Legend,
} from "recharts";
import { NeuCard } from "@/components/ui";
import { itemVariants, listVariants } from "@/lib/motion";
import { useI18n } from "@/lib/i18n/store";
import { localeTagFor } from "@/lib/utils";

interface Props {
  areaData: { name: string; hodnota: number }[];
  pieData: { name: string; value: number; fill: string }[];
  total: number;
}

function OverviewChartsInner({ areaData, pieData, total }: Props) {
  const { t, language } = useI18n();
  const reduceMotion = useReducedMotion();
  const containerVariants: Variants = reduceMotion ? { hidden: {}, show: {} } : listVariants;
  const cardVariants: Variants = reduceMotion
    ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.15 } } }
    : itemVariants;
  const nfPct = new Intl.NumberFormat(localeTagFor(language), { style: "percent", maximumFractionDigits: 1 });
  const tooltipStyle = {
    background: "#edf0f6",
    border: "1px solid rgba(163,177,198,0.4)",
    borderRadius: 12,
    fontSize: 12,
  };
  const areaStep = areaData.length > 300 ? Math.ceil(areaData.length / 300) : 1;
  const cappedArea = areaData.length > 300 ? areaData.filter((_, i) => i % areaStep === 0) : areaData;
  const pieTotal = pieData.reduce((sum, d) => sum + d.value, 0);
  const hasPieData = pieTotal > 0;
  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid min-w-0 gap-6 lg:grid-cols-2">
      <motion.div variants={cardVariants} className="min-w-0">
        <NeuCard variant="raised" className="h-full p-6">
          <h3 className="mb-1 font-semibold text-[var(--nm-text)]">{t("Postup studia")}</h3>
          <p className="mb-4 text-xs text-[var(--nm-muted)]">{t("Kumulativní počet dokončených týdnů")}</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={cappedArea} margin={{ top: 8, right: 8, bottom: 18, left: 8 }} role="img" title={t("Postup studia")} desc={t("Kumulativní počet dokončených týdnů")}>
              <defs>
                <linearGradient id="ovGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area dataKey="hodnota" name={t("Dokončené týdny")} stroke="#6366f1" strokeWidth={2.5} fill="url(#ovGrad)" isAnimationActive={false} />
              <XAxis
                dataKey="name"
                interval="preserveStartEnd"
                minTickGap={16}
                tick={{ fontSize: 10, fill: "#7b8194" }}
                axisLine={false}
                tickLine={false}
                label={{ value: t("Týden"), position: "insideBottom", offset: -4 }}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#7b8194" }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                width={56}
                label={{ value: t("Počet dokončených týdnů"), angle: -90, position: "insideLeft", style: { textAnchor: "middle" } }}
              />
              <Tooltip contentStyle={tooltipStyle} />
            </AreaChart>
          </ResponsiveContainer>
          <details className="obs-details">
            <summary>{t("Tabulka hodnot (textová alternativa)")}</summary>
            <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={t("Tabulka hodnot Postup studia")}>
              <table className="obs-table">
                <caption>
                  {t("Kumulativní počet dokončených týdnů.")}{" "}
                  {cappedArea.length === areaData.length
                    ? t("Všechny hodnoty v grafu (počet: {count}).", { count: String(cappedArea.length) })
                    : t("Vzorkováno: každý {step}. bod, zobrazeno {shown} z {total}.", { step: String(areaStep), shown: String(cappedArea.length), total: String(areaData.length) })}
                </caption>
                <thead>
                  <tr><th scope="col">{t("Týden")}</th><th scope="col">{t("Dokončené týdny")}</th></tr>
                </thead>
                <tbody>
                  {cappedArea.length === 0 ? (
                    <tr><td colSpan={2}>{t("Žádná data.")}</td></tr>
                  ) : (
                    cappedArea.map((d) => (
                      <tr key={d.name}>
                        <th scope="row">{d.name}</th>
                        <td className="mono">{d.hodnota}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </details>
        </NeuCard>
      </motion.div>
      <motion.div variants={cardVariants} className="min-w-0">
        <NeuCard variant="raised" className="h-full p-6">
          <h3 className="mb-1 font-semibold text-[var(--nm-text)]">{t("Stav projektů")}</h3>
          <p className="mb-4 text-xs text-[var(--nm-muted)]">{t("Rozdělení podle stavu")}</p>
          {hasPieData ? (
            <>
              <div className="relative">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart role="img" title={t("Stav projektů")} desc={t("Rozdělení podle stavu")}>
                    <Pie data={pieData} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="78%" paddingAngle={5} stroke="none" isAnimationActive={false} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="mono tnum text-2xl font-bold text-[var(--nm-text)]">{total}</span>
                  <span className="text-[10px] text-[var(--nm-muted)]">{t("projektů")}</span>
                </div>
              </div>
              <details className="obs-details">
                <summary>{t("Tabulka hodnot (textová alternativa)")}</summary>
                <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={t("Tabulka hodnot Stav projektů")}>
                  <table className="obs-table">
                    <caption>{t("Počet a podíl pro každou kategorii; podíly se počítají ze součtu zobrazených hodnot.")}</caption>
                    <thead>
                      <tr><th scope="col">{t("Stav")}</th><th scope="col">{t("Počet")}</th><th scope="col">{t("Podíl")}</th></tr>
                    </thead>
                    <tbody>
                      {pieData.map((d) => (
                        <tr key={d.name}>
                          <th scope="row">{d.name}</th>
                          <td className="mono">{d.value}</td>
                          <td className="mono">{nfPct.format(d.value / pieTotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </>
          ) : (
            <div className="flex h-[220px] items-center justify-center px-4 text-center text-sm text-[var(--nm-muted)]" role="status">
              {t("Žádné projekty k zobrazení.")}
            </div>
          )}
        </NeuCard>
      </motion.div>
    </motion.div>
  );
}

const OverviewCharts = memo(OverviewChartsInner);
export default OverviewCharts;
