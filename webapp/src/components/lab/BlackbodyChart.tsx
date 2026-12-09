import { useMemo, useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceDot,
} from "recharts";
import { sampleBlackbody, stefanBoltzmann, wienPeak } from "@/lib/astro/spectra";
import { MathFormula } from "@/components/ui/MathFormula";

export default function BlackbodyChart() {
  const [temp, setTemp] = useState(5772);

  const data = useMemo(() => {
    return sampleBlackbody(temp).map((p) => ({ wl: p.wavelengthNm, radiance: p.radiance }));
  }, [temp]);

  const peakNm = wienPeak(temp) * 1e9;
  const flux = stefanBoltzmann(temp);
  const near = data.reduce((a, b) => (Math.abs(b.wl - peakNm) < Math.abs(a.wl - peakNm) ? b : a));
  const peakInRange = peakNm >= 50 && peakNm <= 5000;

  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-xs font-medium">
        <span className="flex items-center justify-between text-[var(--nm-muted)]">
          <span>Teplota [K]</span>
          <span className="font-semibold text-[var(--nm-text)]">{temp} K</span>
        </span>
        <input
          type="range"
          min={500}
          max={40000}
          step={1}
          value={temp}
          onChange={(e) => setTemp(Number(e.target.value))}
          className="w-full accent-[var(--nm-accent)]"
          aria-valuetext={`${temp} kelvinů`}
        />
        <span className="flex justify-between text-xs text-[var(--nm-muted)]"><span>500 K</span><span>40 000 K</span></span>
      </label>
      <div
        className="h-72 w-full"
        role="img"
        aria-label={`Graf Planckovy křivky pro teplotu ${temp} K, Wienovo maximum ${Math.round(peakNm)} nm${peakInRange ? "" : ", Wienovo maximum je mimo zobrazený rozsah 50–5000 nm"}, zářivý tok ${flux.toExponential(2)} W/m²`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 8, left: 8 }}>
            <CartesianGrid stroke="var(--nm-glass-border)" strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="wl" type="number" scale="log" domain={[50, 5000]}
              tick={{ fontSize: 11 }} tickFormatter={(v: number) => `${v} nm`} label={{ value: "λ [nm] (log)", position: "insideBottom", offset: -2, fontSize: 11 }} />
            <YAxis scale="log" domain={["auto", "auto"]} tick={{ fontSize: 11 }}
              tickFormatter={(v: number) => v.toExponential(0)} width={70} />
            <Tooltip contentStyle={{ background: "var(--nm-surface)", border: "1px solid var(--nm-glass-border)", color: "var(--nm-text)" }} formatter={(v) => (typeof v === "number" ? v.toExponential(3) : v)} labelFormatter={(v) => `${v} nm`} />
            <Legend />
            <Line type="monotone" dataKey="radiance" name={`${temp} K`} stroke="var(--nm-red)" dot={false} strokeWidth={2} isAnimationActive={false} />
            {peakInRange && <ReferenceDot x={near.wl} y={near.radiance} r={5} fill="#e11d48" stroke="white" />}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-1 text-[11px] text-[var(--nm-muted)]">
        <MathFormula tex="B_\lambda(T) = \frac{2hc^2}{\lambda^5}\frac{1}{e^{hc/(\lambda kT)} - 1}" label="Planckova funkce" />
        <MathFormula tex="\lambda_{\max} = \frac{b}{T}" label="Wienův posun" />
        <p>
          λ<sub>max</sub> = {peakNm.toFixed(0)} nm (Wien, b = 2,897771955×10⁻³ m·K) ·
          F = σT⁴ = {flux.toExponential(3)} W·m⁻² (Stefan–Boltzmann, σ = 5,670374419×10⁻⁸ W·m⁻²·K⁻⁴)
        </p>
        <p>{peakInRange ? "Logaritmické osy; červený bod značí Wienovo maximum (nejbližší vzorek)." : "Logaritmické osy; Wienovo maximum je mimo zobrazený rozsah, červený bod proto chybí (křivka v okně roste k hraně 5000 nm)."}</p>
      </div>
    </div>
  );
}
