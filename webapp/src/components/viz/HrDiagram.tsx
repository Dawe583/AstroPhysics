import { memo, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid, matchByDataKey } from "recharts";
import { STAR_PRESETS, mainSequence, giants, dwarfs, CLS_LABEL, CLS_COLOR, type StarDatum } from "@/lib/viz/hr";
import { easeOutExpo } from "@/lib/motion";
import { useI18n } from "@/lib/i18n/store";
import { localeTagFor } from "@/lib/utils";

const TABLE_MAX = 60;
const MORPH_DURATION = 350;
const MORPH_EASING: `cubic-bezier(${number},${number},${number},${number})` = `cubic-bezier(${easeOutExpo[0]},${easeOutExpo[1]},${easeOutExpo[2]},${easeOutExpo[3]})`;
const matchByName = matchByDataKey("name");
function HrDiagramInner() {
  const { t } = useI18n();
  const reduceMotion = useReducedMotion();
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
  const filterLabel = filter === "all" ? t("Vše") : CLS_LABEL[filter as StarDatum["cls"]];
  const tableStep = Math.max(1, Math.ceil(filtered.length / TABLE_MAX));
  const tableRows = filtered.filter((_, i) => i % tableStep === 0);

  return (
    <div className="nm-card p-5">
      <h3 className="font-bold mb-1">{t("HR diagram (teplota vs svítivost)")}</h3>
      <p className="text-sm text-[var(--nm-muted)] mb-4">{t("Osa X reverzní (horké vlevo) · Y logaritmická. Najetí myší ukáže detail.")}</p>
      <div className="flex flex-wrap gap-2 mb-3 text-sm">
        {[["all", t("Vše")], ["main", CLS_LABEL.main], ["giant", CLS_LABEL.giant], ["dwarf", CLS_LABEL.dwarf]].map(([v, l]) => (
          <button key={v} type="button" aria-pressed={filter === v} onClick={() => setFilter(v)} className={`nm-btn px-3 py-1.5 ${filter === v ? "nm-inset font-bold" : ""}`}>{l}</button>
        ))}
        <label className="flex items-center gap-2 ml-2"><input type="checkbox" checked={showSynth} onChange={(e) => setShowSynth(e.target.checked)} /> {t("Syntetické pozadí")}</label>
      </div>
      <div style={{ height: 340 }}>
        <ResponsiveContainer>
          <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }} role="img" aria-label={t("HR diagram: teplota [K] na vodorovné ose (obrácená, horké hvězdy vlevo) proti svítivosti [L☉] na svislé ose (logaritmické měřítko). Barva rozlišuje třídy: hlavní posloupnost, červení obři, bílí trpaslíci. Hodnoty jsou v tabulce pod grafem.")}>
            <CartesianGrid stroke="var(--nm-glass-border)" strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="tempK" type="number" reversed domain={[35000, 2000]} tick={{ fontSize: 11, "aria-hidden": true }} name={t("Teplota")} label={{ value: t("Teplota [K]"), position: "insideBottom", offset: -4 }} />
            <YAxis dataKey="lum" type="number" scale="log" domain={[0.0001, 300000]} tick={{ fontSize: 11, "aria-hidden": true }} name={t("Svítivost")} width={72} label={{ value: t("Svítivost [L☉] (log)"), angle: -90, position: "insideLeft", style: { textAnchor: "middle" } }} />
            <ZAxis range={[30, 120]} />
            <Tooltip
              formatter={(v, name) => [String(v), name === "tempK" ? t("Teplota (K)") : t("Svítivost (L☉)")]}
              labelFormatter={(_, p) => (p && p[0] ? String((p[0].payload as StarDatum & { named?: boolean }).name) : "")}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            {(["main", "giant", "dwarf"] as const).map((c) => (
              <Scatter key={c} name={CLS_LABEL[c]} data={filtered.filter((d) => d.cls === c)} fill={CLS_COLOR[c]} opacity={c === "main" ? 0.55 : 0.9} isAnimationActive={!reduceMotion} animationDuration={MORPH_DURATION} animationEasing={MORPH_EASING} animationMatchBy={matchByName} />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap gap-2 mt-3 text-xs">
        {named.map((s) => (
          <span key={s.name} className="nm-inset rounded-full px-3 py-1">{s.name} · {s.tempK}&nbsp;K · {s.lum}&nbsp;L☉</span>
        ))}
      </div>
      <details className="obs-details">
        <summary>{t("Tabulka hodnot (textová alternativa)")}</summary>
        <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={t("Tabulka hodnot HR diagramu")}>
          <table className="obs-table">
            <caption>
              {t("HR diagram, filtr: {filter}.", { filter: filterLabel })}{" "}
              {tableStep > 1
                ? t("Vzorkováno: každý {step}. bod, {shown} z {total} bodů v grafu.", { step: String(tableStep), shown: String(tableRows.length), total: String(filtered.length) })
                : t("Všech {total} bodů v grafu.", { total: String(filtered.length) })}{" "}
              {t("Skupina odpovídá barvě bodu.")}{" "}
              {t("Tabulka obsahuje i syntetické body pozadí (MS-*, Obr-*, BT-*); skryješ je odškrtnutím „Syntetické pozadí“.")}
            </caption>
            <thead>
              <tr><th scope="col">{t("Hvězda")}</th><th scope="col">{t("Teplota [K]")}</th><th scope="col">{t("Svítivost [L☉]")}</th><th scope="col">{t("Skupina")}</th></tr>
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
