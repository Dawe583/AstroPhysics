import { memo, useMemo, useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceDot,
} from "recharts";
import { sampleBlackbody, wienPeak } from "@/lib/astro/spectra";
import { NumField } from "./CalcCard";
import { MathFormula } from "@/components/ui/MathFormula";

function BlackbodyChartInner() {
  const [t1, setT1] = useState("5778");
  const [t2, setT2] = useState("10000");
  const [t3, setT3] = useState("3000");

  const data = useMemo(() => {
    const temps = [parseFloat(t1), parseFloat(t2), parseFloat(t3)].filter((v) => Number.isFinite(v) && v > 0);
    if (temps.length === 0) return [];
    const curves = temps.map((t) => sampleBlackbody(t));
    return curves[0].map((p, i) => {
      const row: Record<string, number> = { wl: p.wavelengthNm };
      temps.forEach((_t, k) => { row[`T${k}`] = curves[k][i].radiance; });
      return row;
    });
  }, [t1, t2, t3]);

  const temps = [t1, t2, t3];
  const colors = ["#e11d48", "#2563eb", "#059669"];

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {temps.map((t, i) => (
          <NumField key={i} label={`Teplota ${i + 1}`} unit="K" value={t}
            onChange={[setT1, setT2, setT3][i]} min={0} />
        ))}
      </div>
      <div className="h-72 w-full" role="img" aria-label="Graf Planckovy křivky">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 8, left: 8 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="wl" type="number" scale="log" domain={[50, 5000]}
              tick={{ fontSize: 11 }} tickFormatter={(v: number) => `${v} nm`} label={{ value: "λ [nm] (log)", position: "insideBottom", offset: -2, fontSize: 11 }} />
            <YAxis scale="log" domain={["auto", "auto"]} tick={{ fontSize: 11 }}
              tickFormatter={(v: number) => v.toExponential(0)} width={70} />
            <Tooltip formatter={(v) => (typeof v === "number" ? v.toExponential(3) : v)} labelFormatter={(v) => `${v} nm`} />
            <Legend />
            {temps.map((t, i) => (
              <Line key={i} type="monotone" dataKey={`T${i}`} name={`${t} K`} stroke={colors[i]} dot={false} strokeWidth={2} isAnimationActive={false} />
            ))}
            {(() => {
              const t = parseFloat(t1);
              if (!Number.isFinite(t) || t <= 0 || data.length === 0) return null;
              const peakNm = wienPeak(t) * 1e9;
              const near = data.reduce((a, b) => (Math.abs(b.wl - peakNm) < Math.abs(a.wl - peakNm) ? b : a));
              return <ReferenceDot x={near.wl} y={near["T0"]} r={5} fill="#e11d48" stroke="white" />;
            })()}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="text-[11px] text-[var(--nm-muted)]">
        Planckova funkce {" "}
        <MathFormula tex="B_{\lambda}(T)=\frac{2hc^2}{\lambda^5}\frac{1}{e^{hc/(\lambda kT)}-1}" label="Planckova funkce" />
        {", logaritmické osy. Červený bod značí Wienovo maximum první křivky "}
        <MathFormula tex="\lambda_{\max}=b/T" label="Wienův posun" />
        {"."}
      </p>
    </div>
  );
}

const BlackbodyChart = memo(BlackbodyChartInner);
export default BlackbodyChart;
