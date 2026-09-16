import { memo, useMemo, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";
import { SPEC_LINES, synthSpectrum, wienPeakNm } from "@/lib/viz/spectrum";
import { MathFormula } from "@/components/ui/MathFormula";

function SpectrumExplorerInner() {
  const [T, setT] = useState(5778);
  const [enabled, setEnabled] = useState<string[]>(SPEC_LINES.map((l) => l.name));
  const lines = useMemo(() => SPEC_LINES.filter((l) => enabled.includes(l.name)), [enabled]);
  const data = useMemo(() => synthSpectrum(T, lines), [T, lines]);
  const peak = wienPeakNm(T);

  return (
    <div className="nm-card p-5">
      <h3 className="font-bold mb-1">Průzkumník spektra (Planck + čáry)</h3>
      <p className="text-sm text-[var(--nm-muted)] mb-4">Posuvník teploty · emisní / absorpční čáry H-α, Ca II a další.</p>
      <div className="flex flex-wrap gap-4 mb-3 text-sm items-center">
        <label>Teplota: <b>{T} K</b> <input type="range" min={3000} max={12000} step={100} value={T} onChange={(e) => setT(Number(e.target.value))} /></label>
        <span className="nm-inset rounded-full px-3 py-1 text-xs">Wien <MathFormula tex="\lambda_{\max}=b/T" label="Wienův posun spektra" /> ≈ {peak.toFixed(0)} nm</span>
      </div>
      <div className="flex flex-wrap gap-2 mb-3 text-xs">
        {SPEC_LINES.map((l) => (
          <label key={l.name} className="nm-btn px-3 py-1.5 flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={enabled.includes(l.name)} onChange={() => setEnabled((e) => e.includes(l.name) ? e.filter((x) => x !== l.name) : [...e, l.name])} />
            {l.name} · {l.nm} nm ({l.kind === "emission" ? "emise" : "absorpce"})
          </label>
        ))}
      </div>
      <div style={{ height: 280 }}>
        <ResponsiveContainer>
          <AreaChart data={data} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="nm" tick={{ fontSize: 11 }} unit=" nm" domain={[350, 750]} type="number" />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => v.toFixed(2)} />
            <Tooltip formatter={(v) => [(v as number).toFixed(3), "intenzita"]} labelFormatter={(l) => `${l} nm`} />
            <Area type="monotone" dataKey="intensity" stroke="#f59e0b" fill="#f59e0b55" strokeWidth={2} dot={false} isAnimationActive={false} />
            {lines.map((l) => (
              <ReferenceLine key={l.name} x={l.nm} stroke={l.kind === "emission" ? "#22c55e" : "#ef4444"} strokeDasharray="4 3" label={{ value: l.name, fontSize: 10, position: "insideTop" }} />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

const SpectrumExplorer = memo(SpectrumExplorerInner);
export default SpectrumExplorer;
