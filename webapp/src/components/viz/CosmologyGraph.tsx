import { memo, useMemo, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import { COSMO_PRESETS, scaleFactor } from "@/lib/viz/cosmology";
import { MathFormula } from "@/components/ui/MathFormula";

const TABLE_MAX = 60;

function CosmologyGraphInner() {
  const [om, setOm] = useState(0.3);
  const [ol, setOl] = useState(0.7);
  const custom = useMemo(() => scaleFactor(om, ol, 120), [om, ol]);
  const merged = useMemo(() => {
    const series = COSMO_PRESETS.map((p) => ({ ...p, data: scaleFactor(p.om, p.ol, 120) }));
    return scaleFactor(om, ol, 120).map((pt, i) => {
      const row: Record<string, number> = { t: pt.t, "vlastní": pt.a };
      for (const s of series) if (s.data[i]?.a !== undefined) row[s.name] = s.data[i]?.a;
      return row;
    });
  }, [om, ol]);
  const columns = ["vlastní", ...COSMO_PRESETS.map((p) => p.name)];
  const finalA = custom[custom.length - 1].a;
  const chartLabel = `Graf vývoje škálového faktoru a(t) v čase t v jednotkách 1/H₀. Vlastní křivka: Ωm = ${om.toFixed(2)}, ΩΛ = ${ol.toFixed(2)}, konečné a = ${finalA.toFixed(2)}. Přednastavené modely: ${COSMO_PRESETS.map((p) => p.name).join(", ")}.`;
  const tableStep = Math.max(1, Math.ceil(merged.length / TABLE_MAX));
  const tableRows = merged.filter((_, i) => i % tableStep === 0);

  return (
    <div className="nm-card p-5">
      <h3 className="font-bold mb-1">Kosmologie: expanze a(t) pro různá Ω<sub>m</sub> / Ω<sub>Λ</sub></h3>
      <p className="text-sm text-[var(--nm-muted)] mb-2">Graf ukazuje vývoj škálového faktoru od počáteční hodnoty 0,05; čas je v jednotkách převrácené Hubbleovy konstanty. Jde o numerickou integraci bez záření a zakřivení. Posuvníky nejsou svázané: při součtu parametrů jiném než jedna nejde o úplný konzistentní model se zakřivením.</p>
      <p className="text-sm text-[var(--nm-muted)] mb-4"><MathFormula tex={String.raw`\frac{da}{d(H_0t)}=a\sqrt{\Omega_m a^{-3}+\Omega_\Lambda}`} label="Integrovaná rovnice pro škálový faktor" /></p>
      <div className="flex flex-wrap gap-4 mb-3 text-sm">
        <label>Ω<sub>m</sub>: {om.toFixed(2)} <input type="range" min={0} max={1} step={0.05} value={om} onChange={(e) => setOm(Number(e.target.value))} /></label>
        <label>Ω<sub>Λ</sub>: {ol.toFixed(2)} <input type="range" min={0} max={1} step={0.05} value={ol} onChange={(e) => setOl(Number(e.target.value))} /></label>
        <span className="nm-inset rounded-full px-3 py-1 text-xs">a(fin) = {custom[custom.length - 1].a.toFixed(2)}</span>
      </div>
      <div style={{ height: 280 }} role="img" aria-label={chartLabel}>
        <ResponsiveContainer>
          <LineChart data={merged} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
            <CartesianGrid stroke="var(--nm-glass-border)" strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="t" tick={{ fontSize: 11 }} label={{ value: "t (1/H₀)", position: "insideBottomRight", fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "var(--nm-surface)", border: "1px solid var(--nm-glass-border)", color: "var(--nm-text)" }} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            {COSMO_PRESETS.map((p) => (
              <Line key={p.name} type="monotone" dataKey={p.name} stroke={p.color} dot={false} strokeWidth={1.5} opacity={0.75} isAnimationActive={false} />
            ))}
            <Line type="monotone" dataKey="vlastní" stroke="var(--nm-accent)" dot={false} strokeWidth={2.5} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <details className="obs-details">
        <summary>Tabulka hodnot (textová alternativa)</summary>
        <div className="ap-table-scroll" tabIndex={0} role="region" aria-label="Tabulka hodnot grafu kosmologie">
          <table className="obs-table">
            <caption>
              Škálový faktor a(t): vlastní křivka Ωm = {om.toFixed(2)}, ΩΛ = {ol.toFixed(2)} a přednastavené modely.{" "}
              {tableStep > 1
                ? `Vzorkováno: každý ${tableStep}. bod, ${tableRows.length} z ${merged.length} bodů; tabulka omezena na ${TABLE_MAX} řádků.`
                : `Všech ${merged.length} bodů.`}{" "}
              Vzorkování se týká jen tabulky.
            </caption>
            <thead>
              <tr>
                <th scope="col">t (1/H₀)</th>
                {columns.map((c) => <th key={c} scope="col">a: {c}</th>)}
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row, i) => (
                <tr key={i}>
                  <td className="mono">{Number.isFinite(row.t) ? String(row.t) : "—"}</td>
                  {columns.map((c) => (
                    <td key={c} className="mono">{typeof row[c] === "number" && Number.isFinite(row[c]) ? String(row[c]) : "—"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

const CosmologyGraph = memo(CosmologyGraphInner);
export default CosmologyGraph;
