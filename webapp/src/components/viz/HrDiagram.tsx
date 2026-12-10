import { memo, useMemo, useState } from "react";
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { STAR_PRESETS, mainSequence, giants, dwarfs, CLS_LABEL, CLS_COLOR, type StarDatum } from "@/lib/viz/hr";
import { useI18n } from "@/lib/i18n/store";
import { localeTagFor } from "@/lib/utils";

const TABLE_MAX = 60;
const chartImg = {
  role: "img",
  "aria-label":
    "HR diagram: teplota [K] na vodorovné ose (obrácená, horké hvězdy vlevo) proti svítivosti [L☉] na svislé ose (logaritmické měřítko). Barva rozlišuje třídy: hlavní posloupnost, červení obři, bílí trpaslíci. Hodnoty jsou v tabulce pod grafem.",
};

function HrDiagramInner() {
  const language = useI18n((s) => s.language);
  const localeTag = localeTagFor(language);
  const nfInt = new Intl.NumberFormat(localeTag, { maximumFractionDigits: 0 });
  const nfSig = new Intl.NumberFormat(localeTag, { maximumSignificantDigits: 3 });
  const [filter, setFilter] = useState<string>("all");
  const [showSynth, setShowSynth] = useState(true);
  const data = useMemo(() => {
    const synth = showSynth ? [...mainSequence(), ...giants(), ...dwarfs()] : [];
    return [...STAR_PRESETS.map((s) => ({ ...s, named: true })), ...synth.map((s) => ({ ...s, named: false }))].slice(0, 300);
  }, [showSynth]);
  const filtered = filter === "all" ? data : data.filter((d) => d.cls === filter);
  const named = data.filter((d) => (d as { named?: boolean }).named);
  const filterLabel = filter === "all" ? "Vše" : CLS_LABEL[filter as StarDatum["cls"]];
  const tableStep = Math.max(1, Math.ceil(filtered.length / TABLE_MAX));
  const tableRows = filtered.filter((_, i) => i % tableStep === 0);

  return (
    <div className="nm-card p-5">
      <h3 className="font-bold mb-1">HR diagram (teplota vs svítivost)</h3>
      <p className="text-sm text-[var(--nm-muted)] mb-4">Osa X reverzní (horké vlevo) · Y logaritmická. Najetí myší ukáže detail.</p>
      <div className="flex flex-wrap gap-2 mb-3 text-sm">
        {[["all", "Vše"], ["main", CLS_LABEL.main], ["giant", CLS_LABEL.giant], ["dwarf", CLS_LABEL.dwarf]].map(([v, l]) => (
          <button key={v} type="button" aria-pressed={filter === v} onClick={() => setFilter(v)} className={`nm-btn px-3 py-1.5 ${filter === v ? "nm-inset font-bold" : ""}`}>{l}</button>
        ))}
        <label className="flex items-center gap-2 ml-2"><input type="checkbox" checked={showSynth} onChange={(e) => setShowSynth(e.target.checked)} /> Syntetické pozadí</label>
      </div>
      <div style={{ height: 340 }}>
        <ResponsiveContainer>
          <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }} {...chartImg}>
            <CartesianGrid stroke="var(--nm-glass-border)" strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="tempK" type="number" reversed domain={[35000, 2000]} tick={{ fontSize: 11, "aria-hidden": true }} name="Teplota" label={{ value: "Teplota [K]", position: "insideBottom", offset: -4 }} />
            <YAxis dataKey="lum" type="number" scale="log" domain={[0.0001, 300000]} tick={{ fontSize: 11, "aria-hidden": true }} name="Svítivost" width={72} label={{ value: "Svítivost [L☉] (log)", angle: -90, position: "insideLeft", style: { textAnchor: "middle" } }} />
            <ZAxis range={[30, 120]} />
            <Tooltip
              formatter={(v, name) => [String(v), name === "tempK" ? "Teplota (K)" : "Svítivost (L☉)"]}
              labelFormatter={(_, p) => (p && p[0] ? String((p[0].payload as StarDatum & { named?: boolean }).name) : "")}
            />
            {(["main", "giant", "dwarf"] as const).map((c) => (
              <Scatter key={c} name={CLS_LABEL[c]} data={filtered.filter((d) => d.cls === c)} fill={CLS_COLOR[c]} opacity={c === "main" ? 0.55 : 0.9} isAnimationActive={false} />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap gap-2 mt-3 text-xs">
        {named.map((s) => (
          <span key={s.name} className="nm-inset rounded-full px-3 py-1">{s.name} · {s.tempK} K · {s.lum} L☉</span>
        ))}
      </div>
      <details className="obs-details">
        <summary>Tabulka hodnot (textová alternativa)</summary>
        <div className="ap-table-scroll" tabIndex={0} role="region" aria-label="Tabulka hodnot HR diagramu">
          <table className="obs-table">
            <caption>
              HR diagram, filtr: {filterLabel}.{" "}
              {tableStep > 1
                ? `Vzorkováno: každý ${tableStep}. bod, ${tableRows.length} z ${filtered.length} bodů v grafu.`
                : `Všech ${filtered.length} bodů v grafu.`}{" "}
              Skupina odpovídá barvě bodu.
            </caption>
            <thead>
              <tr><th scope="col">Hvězda</th><th scope="col">Teplota [K]</th><th scope="col">Svítivost [L☉]</th><th scope="col">Skupina</th></tr>
            </thead>
            <tbody>
              {tableRows.map((d) => (
                <tr key={d.name}>
                  <th scope="row">{d.name}</th>
                  <td className="mono">{nfInt.format(d.tempK)}</td>
                  <td className="mono">{nfSig.format(d.lum)}</td>
                  <td>{CLS_LABEL[d.cls]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

const HrDiagram = memo(HrDiagramInner);
export default HrDiagram;
