import { memo, useMemo, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import { COSMO_PRESETS, scaleFactor } from "@/lib/viz/cosmology";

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

  return (
    <div className="nm-card p-5">
      <h3 className="font-bold mb-1">Kosmologie: expanze a(t) pro různá Ω<sub>m</sub> / Ω<sub>Λ</sub></h3>
      <p className="text-sm text-[var(--nm-muted)] mb-4">Plochý ΛCDM model · integrace Friedmannovy rovnice (H₀ = 1).</p>
      <div className="flex flex-wrap gap-4 mb-3 text-sm">
        <label>Ω<sub>m</sub>: {om.toFixed(2)} <input type="range" min={0} max={1} step={0.05} value={om} onChange={(e) => setOm(Number(e.target.value))} /></label>
        <label>Ω<sub>Λ</sub>: {ol.toFixed(2)} <input type="range" min={0} max={1} step={0.05} value={ol} onChange={(e) => setOl(Number(e.target.value))} /></label>
        <span className="nm-inset rounded-full px-3 py-1 text-xs">a(fin) = {custom[custom.length - 1].a.toFixed(2)}</span>
      </div>
      <div style={{ height: 280 }}>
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
    </div>
  );
}

const CosmologyGraph = memo(CosmologyGraphInner);
export default CosmologyGraph;
