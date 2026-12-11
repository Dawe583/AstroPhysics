import { memo, useId, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { NeuCard, NeuButton } from "@/components/ui";
import { MathFormula } from "@/components/ui/MathFormula";
import { springTap } from "@/lib/motion";
import { downloadTextFile, lightcurveReadme, lightStats, parseLightcurveCsv, SAMPLE_CSV } from "@/lib/surge";
import { useI18n } from "@/lib/i18n";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

function TactileValue({ value }: { value: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      key={value}
      initial={reduce ? false : { y: 5, scale: 0.97 }}
      animate={{ y: 0, scale: 1 }}
      transition={springTap}
      className="tnum inline-block"
    >
      {value}
    </motion.span>
  );
}

function LightcurveLabInner() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const chartId = useId();
  const chartDescription = t("Měřená magnituda v čase; čas používá jednotky vstupních dat. Nižší magnituda znamená jasnější objekt. Šipkami lze procházet body.");
  const upload = useRef<HTMLInputElement>(null);
  const [csv, setCsv] = useState(SAMPLE_CSV);
  const [fileError, setFileError] = useState(false);
  const [status, setStatus] = useState("");
  const updateCsv = (value: string) => {
    setCsv(value);
    setFileError(false);
    setStatus("");
  };
  const pts = useMemo(() => parseLightcurveCsv(csv), [csv]);
  const stats = lightStats(pts);
  const data = useMemo(() => pts.map((p) => ({ t: p.t, mag: p.mag })), [pts]);
  const loadFile = async (file: File) => {
    try {
      updateCsv(await file.text());
    } catch {
      setFileError(true);
    }
  };
  const downloadReadme = () => {
    if (!stats) return;
    downloadTextFile("svetelna-krivka-README.md", lightcurveReadme(pts, stats, csv === SAMPLE_CSV), "text/markdown");
    setStatus(t("Podklady k reprodukci jsou připravené ke stažení."));
  };

  return (
    <NeuCard className="p-6">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">{t("FITS-LITE · SVĚTELNÉ KŘIVKY")}</p>
      <h2 className="mt-1 text-xl font-extrabold">{t("CSV → graf + statistika")}</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <input ref={upload} type="file" accept=".csv,.txt" hidden onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) void loadFile(file);
        }} />
        <NeuButton size="sm" onClick={() => upload.current?.click()}>{t("Nahrát CSV")}</NeuButton>
        <NeuButton size="sm" onClick={() => updateCsv(SAMPLE_CSV)}>{t("Vzorová data")}</NeuButton>
        <NeuButton size="sm" disabled={!stats} onClick={downloadReadme}>{t("Stáhnout podklady k reprodukci")}</NeuButton>
      </div>
      {(fileError || status) && <p role="status" className="mt-2 text-sm text-[var(--nm-muted)]">{fileError ? t("Soubor se nepodařilo načíst. Zkus jiný soubor.") : status}</p>}
      {csv === SAMPLE_CSV && <p className="mt-3 text-xs text-[var(--nm-muted)]">{t("Zobrazena jsou vzorová data — nahraj vlastní CSV nebo data uprav.")}</p>}
      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_260px]">
        <div className="nm-inset rounded-2xl p-3" style={{ height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              id={`${chartId}-chart`}
              data={data}
              title={t("Graf světelné křivky")}
              desc={chartDescription}
              aria-describedby={`${chartId}-description`}
              margin={{ top: 8, right: 8, bottom: 8, left: 8 }}
            >
              <XAxis dataKey="t" tick={{ fontSize: 11 }} />
              <YAxis domain={["auto", "auto"]} reversed tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "var(--nm-surface)", border: "1px solid var(--nm-glass-border)", color: "var(--nm-text)" }} />
              <Line type="monotone" dataKey="mag" stroke="var(--nm-accent)" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
          <p id={`${chartId}-description`} className="sr-only">{chartDescription}</p>
        </div>
        <div className="nm-inset rounded-2xl p-4 text-sm">
          {stats ? (
            <ul className="space-y-1">
              <li><b>{t("Bodů")}:</b> <TactileValue value={String(stats.n)} /></li>
              <li><b>{t("Průměr")}:</b> <TactileValue value={stats.mean.toFixed(3)} />&nbsp;mag</li>
              <li><b>{t("Medián")}:</b> <TactileValue value={stats.median.toFixed(3)} />&nbsp;mag</li>
              <li><b><MathFormula tex="\\sigma" />:</b> <TactileValue value={stats.std.toFixed(3)} />&nbsp;mag</li>
              <li><b>{t("Min–max")}:</b> <TactileValue value={`${stats.min.toFixed(2)} – ${stats.max.toFixed(2)}`} /></li>
              <li><b>{t("Amplituda")}:</b> <TactileValue value={stats.amplitude.toFixed(3)} />&nbsp;mag</li>
            </ul>
          ) : <p>{t("Žádná platná data. Formát:")} <code>time,mag</code> {t("na řádek")}.</p>}
        </div>
      </div>
      <textarea aria-label={t("CSV data světelné křivky")} className={`nm-inset mt-3 h-28 w-full rounded-2xl p-3 mono text-xs${reduce ? "" : " transition-transform duration-150 ease-out focus:scale-[1.005]"}`} value={csv} onChange={(event) => updateCsv(event.currentTarget.value)} />
    </NeuCard>
  );
}

export const LightcurveLab = memo(LightcurveLabInner);
