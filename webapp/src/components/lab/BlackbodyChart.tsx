import { useMemo, useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceDot,
} from "recharts";
import { sampleBlackbody, stefanBoltzmann, wienPeak } from "@/lib/astro/spectra";
import { MathFormula } from "@/components/ui/MathFormula";
import { useI18n } from "@/lib/i18n/store";

const TABLE_MAX = 60;

function formatExponential(v: number): string {
  return Number.isFinite(v) ? v.toExponential(3) : "—";
}

export default function BlackbodyChart() {
  const { t } = useI18n();
  const [temp, setTemp] = useState(5772);

  const data = useMemo(() => {
    return sampleBlackbody(temp).map((p) => ({ wl: p.wavelengthNm, radiance: p.radiance }));
  }, [temp]);

  const tableStep = Math.max(1, Math.ceil(data.length / TABLE_MAX));
  const tableRows = data.filter((_, i) => i % tableStep === 0);
  const peakNm = wienPeak(temp) * 1e9;
  const flux = stefanBoltzmann(temp);
  const near = data.reduce((a, b) => (Math.abs(b.wl - peakNm) < Math.abs(a.wl - peakNm) ? b : a));
  const peakInRange = peakNm >= 50 && peakNm <= 5000;

  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-xs font-medium">
        <span className="flex items-center justify-between text-[var(--nm-muted)]">
          <span>{t("Teplota [K]")}</span>
          <span className="font-semibold text-[var(--nm-text)]">{temp}&nbsp;K</span>
        </span>
        <input
          type="range"
          min={500}
          max={40000}
          step={1}
          value={temp}
          onChange={(e) => setTemp(Number(e.target.value))}
          className="w-full accent-[var(--nm-accent)]"
          aria-valuetext={t("{temp} kelvinů", { temp: String(temp) })}
        />
        <span className="flex justify-between text-xs text-[var(--nm-muted)]"><span>500&nbsp;K</span><span>40 000&nbsp;K</span></span>
      </label>
      <div
        className="h-72 w-full"
        role="img"
        aria-label={t("Graf Planckovy křivky pro teplotu {temp}\u00A0K, Wienovo maximum {peak}\u00A0nm{out}, zářivý tok {flux}\u00A0W/m²", { temp: String(temp), peak: String(Math.round(peakNm)), out: peakInRange ? "" : t(", Wienovo maximum je mimo zobrazený rozsah 50–5000\u00A0nm"), flux: flux.toExponential(2) })}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 8, left: 8 }}>
            <CartesianGrid stroke="var(--nm-glass-border)" strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="wl" type="number" scale="log" domain={[50, 5000]}
              tick={{ fontSize: 11 }} tickFormatter={(v: number) => `${v}\u00A0nm`} label={{ value: "λ [nm] (log)", position: "insideBottom", offset: -2, fontSize: 11 }} />
            <YAxis scale="log" domain={["auto", "auto"]} tick={{ fontSize: 11 }}
              tickFormatter={(v: number) => v.toExponential(0)} width={70}
              label={{ value: "B_λ [W·sr⁻¹·m⁻³] (log)", angle: -90, position: "insideLeft", style: { textAnchor: "middle" } }} />
            <Tooltip contentStyle={{ background: "var(--nm-surface)", border: "1px solid var(--nm-glass-border)", color: "var(--nm-text)" }} formatter={(v) => (typeof v === "number" ? v.toExponential(3) : v)} labelFormatter={(v) => `${v}\u00A0nm`} />
            <Legend />
            <Line type="monotone" dataKey="radiance" name={`${temp}\u00A0K`} stroke="var(--nm-red)" dot={false} strokeWidth={2} isAnimationActive={false} />
            {peakInRange && <ReferenceDot x={near.wl} y={near.radiance} r={5} fill="#e11d48" stroke="white" />}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <details className="obs-details">
        <summary>{t("Tabulka hodnot (textová alternativa)")}</summary>
        <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={t("Tabulka hodnot Planckovy křivky")}>
          <table className="obs-table">
            <caption>
              {tableStep > 1
                ? t("Planckova křivka, řada {temp}\u00A0K. Vzorkováno: každý {step}. bod, {rows} z {total} bodů; tabulka omezena na {max} řádků. Vzorkování se týká jen tabulky.", { temp: String(temp), step: String(tableStep), rows: String(tableRows.length), total: String(data.length), max: String(TABLE_MAX) })
                : t("Planckova křivka, řada {temp}\u00A0K. Všech {total} bodů. Vzorkování se týká jen tabulky.", { temp: String(temp), total: String(data.length) })}
            </caption>
            <thead>
              <tr><th scope="col">λ [nm]</th><th scope="col">B_λ [W·sr⁻¹·m⁻³]</th></tr>
            </thead>
            <tbody>
              {tableRows.map((p) => (
                <tr key={p.wl}>
                  <td className="mono">{formatExponential(p.wl)}</td>
                  <td className="mono">{formatExponential(p.radiance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <div className="space-y-1 text-[11px] text-[var(--nm-muted)]">
        <div><MathFormula tex={String.raw`B_\lambda(T) = \frac{2hc^2}{\lambda^5}\frac{1}{e^{hc/(\lambda kT)} - 1}`} label={t("Planckova funkce")} /></div>
        <div><MathFormula tex={String.raw`\lambda_{\max} = \frac{b}{T}`} label={t("Wienův posun")} /></div>
        <p>{t("Wienovo maximum: {peak}\u00A0nm. Celkový vyzářený tok přes všechny vlnové délky: {flux}\u00A0W/m².", { peak: peakNm.toFixed(0), flux: flux.toExponential(3) })}</p>
        <p lang="cs"><MathFormula tex={String.raw`F=\sigma T^4`} label={t("Stefanův–Boltzmannův zákon")} /> pro ideální černé těleso; graf naproti tomu ukazuje spektrální zář na jednotku vlnové délky v omezeném intervalu 50–5000&nbsp;nm.</p>
        <p>{peakInRange ? t("Logaritmické osy; červený bod značí Wienovo maximum (nejbližší vzorek).") : t("Logaritmické osy; Wienovo maximum je mimo zobrazený rozsah, červený bod proto chybí (křivka v okně roste k hraně 5000\u00A0nm).")}</p>
      </div>
    </div>
  );
}
