import { useMemo, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";
import { SPEC_LINES, synthSpectrum } from "@/lib/viz/spectrum";

import { MathFormula } from "@/components/ui/MathFormula";
import { useI18n } from "@/lib/i18n/store";
export default function SpectrumExplorer() {
  const { t } = useI18n();
  const [T, setT] = useState(5778);
  const [enabled, setEnabled] = useState<string[]>(SPEC_LINES.map((l) => l.name));
  const lines = useMemo(() => SPEC_LINES.filter((l) => enabled.includes(l.name)), [enabled]);
  const data = useMemo(() => synthSpectrum(T, lines), [T, lines]);

  return (
    <div className="nm-card p-5">
      <h3 className="font-bold mb-1">{t("Průzkumník spektra (Planck + čáry)")}</h3>
      <p className="text-sm text-[var(--nm-muted)] mb-4">{t("Posuvník teploty · emisní / absorpční čáry H-α, Ca II a další.")}</p>
      <div className="flex flex-wrap gap-4 mb-3 text-sm items-center">
        <label>{t("Teplota:")} <b>{t("{temp}\u00A0K", { temp: String(T) })}</b> <input type="range" min={3000} max={12000} step={100} value={T} onChange={(e) => setT(Number(e.target.value))} aria-valuetext={t("{temp} kelvinů", { temp: String(T) })} /></label>
        <MathFormula tex="\lambda_{\max} = \frac{b}{T}" label={t("Wienův posun spektra")} />
      </div>
      <div className="flex flex-wrap gap-2 mb-3 text-xs">
        {SPEC_LINES.map((l) => (
          <label key={l.name} className="nm-btn px-3 py-1.5 flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={enabled.includes(l.name)} onChange={() => setEnabled((e) => e.includes(l.name) ? e.filter((x) => x !== l.name) : [...e, l.name])} />
            {l.name} · {l.nm}&nbsp;nm ({l.kind === "emission" ? t("emise") : t("absorpce")})
          </label>
        ))}
      </div>
      <div style={{ height: 280 }}>
        <ResponsiveContainer>
          <AreaChart data={data} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
            <CartesianGrid stroke="var(--nm-glass-border)" strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="nm" tick={{ fontSize: 11 }} unit=" nm" domain={[350, 750]} type="number" />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => v.toFixed(2)} />
            <Tooltip contentStyle={{ background: "var(--nm-surface)", border: "1px solid var(--nm-glass-border)", color: "var(--nm-text)" }} formatter={(v) => [(v as number).toFixed(3), t("intenzita")]} labelFormatter={(l) => `${l}\u00A0nm`} />
            <Area type="monotone" dataKey="intensity" stroke="var(--nm-orange)" fill="var(--nm-accent-soft)" strokeWidth={2} dot={false} isAnimationActive={false} />
            {lines.map((l) => (
              <ReferenceLine key={l.name} x={l.nm} stroke={l.kind === "emission" ? "var(--nm-violet)" : "var(--nm-red)"} strokeDasharray="4 3" label={{ value: l.name, fontSize: 10, position: "insideTop" }} />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
