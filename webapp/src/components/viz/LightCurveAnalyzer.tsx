import { memo, useMemo, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceDot } from "recharts";
import { synthLightCurve, detectDips, fitDepth, estimatePeriod } from "@/lib/viz/lightcurve";
import { useI18n } from "@/lib/i18n/store";

const TABLE_MAX = 60;

function LightCurveAnalyzerInner() {
  const { t } = useI18n();
  const [depth, setDepth] = useState(0.02);
  const [period, setPeriod] = useState(40);
  const [noise, setNoise] = useState(0.003);
  const data = useMemo(() => synthLightCurve(300, period, depth, 5, noise, 5), [period, depth, noise]);
  const dips = useMemo(() => detectDips(data, depth), [data, depth]);
  const fit = useMemo(() => fitDepth(data, dips), [data, dips]);
  const estPeriod = useMemo(() => estimatePeriod(dips), [dips]);
  const dipDots = useMemo(() => dips.filter((_, i) => i % 3 === 0).map((i) => data[i]), [dips, data]);
  const title = t("Analyzér světelných křivek (tranzit exoplanety)");
  const tableStep = Math.max(1, Math.ceil(data.length / TABLE_MAX));
  const tableRows = data.filter((_, i) => i % tableStep === 0);

  return (
    <div className="nm-card p-5">
      <h3 className="font-bold mb-1">{title}</h3>
      <p className="text-sm text-[var(--nm-muted)] mb-4">{t("Syntetická křivka · detekce poklesů · fit hloubky tranzitu.")}</p>
      <div className="flex flex-wrap gap-4 mb-3 text-sm">
        <label>{t("Hloubka: {pct}\u00A0%", { pct: (depth * 100).toFixed(1) })} <input type="range" min={0.005} max={0.08} step={0.005} value={depth} onChange={(e) => setDepth(Number(e.target.value))} aria-valuetext={`${(depth * 100).toFixed(1)}\u00A0%`} /></label>
        <label>{t("Perioda: {period}", { period: String(period) })} <input type="range" min={20} max={80} step={5} value={period} onChange={(e) => setPeriod(Number(e.target.value))} /></label>
        <label>{t("Šum: {noise}", { noise: noise.toFixed(3) })} <input type="range" min={0} max={0.01} step={0.001} value={noise} onChange={(e) => setNoise(Number(e.target.value))} /></label>
      </div>
      <div style={{ height: 280 }}>
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 10, right: 20, bottom: 0, left: 0 }} role="img" title={title} desc={t("Syntetická křivka · detekce poklesů · fit hloubky tranzitu.")}>
            <CartesianGrid stroke="var(--nm-glass-border)" strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="t" tick={{ fontSize: 11 }} label={{ value: t("čas"), position: "insideBottomRight", fontSize: 11 }} />
            <YAxis domain={[1 - depth * 2.5, 1 + depth]} tick={{ fontSize: 11 }} tickFormatter={(v: number) => v.toFixed(3)} />
            <Tooltip contentStyle={{ background: "var(--nm-surface)", border: "1px solid var(--nm-glass-border)", color: "var(--nm-text)" }} formatter={(v) => [(v as number).toFixed(4), t("tok")]} labelFormatter={(l) => `t = ${l}`} />
            <Line type="monotone" dataKey="flux" stroke="var(--nm-accent)" dot={false} strokeWidth={1.6} isAnimationActive={false} />
            {dipDots.map((p) => (
              <ReferenceDot key={p.t} x={p.t} y={p.flux} r={3} fill="var(--nm-red)" stroke="none" />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-xs text-[var(--nm-muted)]">
        <span aria-hidden="true" style={{ color: "var(--nm-red)" }}>●</span> {t("Detekováno bodů")}
        <span aria-hidden="true" className="mx-2">·</span>
        <span aria-hidden="true" style={{ color: "var(--nm-accent)" }}>─</span> {t("tok")}
      </p>
      <div className="grid sm:grid-cols-4 gap-3 mt-3 text-sm">
        <div className="nm-inset rounded-xl p-3">{t("Detekováno bodů")} <b>{dips.length}</b></div>
        <div className="nm-inset rounded-xl p-3">{t("Fit hloubky")} <b className="mono">{(fit.depth * 100).toFixed(2)}&nbsp;%</b></div>
        <div className="nm-inset rounded-xl p-3">{t("Základna")} <b className="mono">{fit.baseline.toFixed(4)}</b></div>
        <div className="nm-inset rounded-xl p-3">{t("Odhad periody")} <b className="mono">{estPeriod ?? "—"}</b> {t("(skutečná {period})", { period: String(period) })}</div>
      </div>
      <details className="obs-details">
        <summary>{t("Tabulka hodnot (textová alternativa)")}</summary>
        <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={t("Tabulka hodnot: {title}", { title })}>
          <table className="obs-table">
            <caption>
              {title}.{" "}
              {tableStep > 1
                ? t("Vzorkováno: každý {step}. bod, {shown} z {total} bodů; tabulka omezena na {max} řádků.", { step: String(tableStep), shown: String(tableRows.length), total: String(data.length), max: String(TABLE_MAX) })
                : t("Všech {total} bodů.", { total: String(data.length) })}
            </caption>
            <thead>
              <tr><th scope="col">{t("čas")}</th><th scope="col">{t("tok")}</th></tr>
            </thead>
            <tbody>
              {tableRows.map((p) => (
                <tr key={p.t}><td className="mono">{p.t}</td><td className="mono">{p.flux.toFixed(5)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

const LightCurveAnalyzer = memo(LightCurveAnalyzerInner);
export default LightCurveAnalyzer;
