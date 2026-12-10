import { memo } from "react";
import { useMemo, useState } from "react";
import { NeuCard, NeuButton } from "@/components/ui";
import { parseLightcurveCsv, lightStats, SAMPLE_CSV } from "@/lib/surge";
import { useI18n } from "@/lib/i18n";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

function LightcurveLabInner() {
  const { t } = useI18n();
  const [csv, setCsv] = useState(SAMPLE_CSV);
  const [fileError, setFileError] = useState(false);
  const pts = useMemo(() => parseLightcurveCsv(csv), [csv]);
  const stats = lightStats(pts);
  const data = useMemo(() => pts.map((p) => ({ t: p.t, mag: p.mag })), [pts]);
  const loadFile = (f: File) => { void f.text().then((text) => { setCsv(text); setFileError(false); }).catch(() => setFileError(true)); };
  return (
    <NeuCard className="p-6">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">{t("FITS-LITE · SVĚTELNÉ KŘIVKY")}</p>
      <h2 className="mt-1 text-xl font-extrabold">{t("CSV → graf + statistika")}</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <label className="nm-inset cursor-pointer rounded-xl px-4 py-2 text-sm font-bold">{t("Nahrát CSV")}<input type="file" accept=".csv,.txt" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) loadFile(f); }} /></label>
        <NeuButton size="sm" onClick={() => { setCsv(SAMPLE_CSV); setFileError(false); }}>{t("Vzorová data")}</NeuButton>
      </div>
      {fileError && <p role="status" className="mt-2 text-sm">{t("Soubor se nepodařilo načíst. Zkus jiný soubor.")}</p>}
      {csv === SAMPLE_CSV && <p className="mt-3 text-xs text-[var(--nm-muted)]">{t("Zobrazena jsou vzorová data — nahraj vlastní CSV nebo data uprav.")}</p>}
      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_260px]">
        <div className="nm-inset rounded-2xl p-3" style={{ height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
              <XAxis dataKey="t" tick={{ fontSize: 11 }} />
              <YAxis domain={["auto", "auto"]} reversed tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "var(--nm-surface)", border: "1px solid var(--nm-glass-border)", color: "var(--nm-text)" }} />
              <Line type="monotone" dataKey="mag" stroke="var(--nm-accent)" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="nm-inset rounded-2xl p-4 text-sm">
          {stats ? (<ul className="space-y-1"><li><b>{t("Bodů")}:</b> {stats.n}</li><li><b>{t("Průměr")}:</b> {stats.mean.toFixed(3)}&nbsp;mag</li><li><b>{t("Medián")}:</b> {stats.median.toFixed(3)}&nbsp;mag</li><li><b>σ:</b> {stats.std.toFixed(3)}&nbsp;mag</li><li><b>Min–max:</b> {stats.min.toFixed(2)} – {stats.max.toFixed(2)}</li><li><b>{t("Amplituda")}:</b> {stats.amplitude.toFixed(3)}&nbsp;mag</li></ul>) : <p>{t("Žádná platná data. Formát:")} <code>time,mag</code> {t("na řádek")}.</p>}
        </div>
      </div>
      <textarea aria-label={t("CSV data světelné křivky")} className="nm-inset mt-3 h-28 w-full rounded-2xl p-3 mono text-xs" value={csv} onChange={(e) => { setCsv(e.currentTarget.value); setFileError(false); }} />
    </NeuCard>
  );

}

export const LightcurveLab = memo(LightcurveLabInner);
