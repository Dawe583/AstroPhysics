import { memo, useId, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { NeuCard, NeuButton } from "@/components/ui";
import { MathFormula } from "@/components/ui/MathFormula";
import { springTap } from "@/lib/motion";
import { analyzeLightcurveCsv, downloadTextFile, lightcurveImportNotice, lightcurveReadme, lightStats, SAMPLE_CSV } from "@/lib/surge";
import { useI18n } from "@/lib/i18n";
import { LabPlot } from "@/components/lab/LabPlot";
import { observations } from "@/components/lab/labAxes";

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
  const { t, language } = useI18n();
  const en = language === "en";
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const chartDescription = t("Měřená magnituda v čase; čas používá jednotky vstupních dat. Nižší magnituda znamená jasnější objekt. Šipkami lze procházet body.");
  const upload = useRef<HTMLInputElement>(null);
  const [csv, setCsv] = useState(SAMPLE_CSV);
  const [fileError, setFileError] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const noticeId = useId();
  const updateCsv = (value: string) => {
    setCsv(value);
    setIndex(0);
    setFileError(false);
    setDownloaded(false);
  };
  const imported = useMemo(() => analyzeLightcurveCsv(csv), [csv]);
  const pts = imported.points;
  const notice = lightcurveImportNotice(imported, language);
  const stats = useMemo(() => lightStats(pts), [pts]);
  const plot = useMemo(() => pts.length ? observations(pts) : null, [pts]);
  const loadFile = async (file: File) => {
    try {
      updateCsv(await file.text());
    } catch {
      setFileError(true);
    }
  };
  const downloadReadme = () => {
    if (!stats) return;
    downloadTextFile("svetelna-krivka-README.md", lightcurveReadme(imported, stats, csv === SAMPLE_CSV, language), "text/markdown");
    setDownloaded(true);
  };

  return (
    <NeuCard className="lab-csv">
      <header>
        <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">{t("FITS-LITE · SVĚTELNÉ KŘIVKY")}</p>
        <h2 className="mt-1">{t("CSV → graf + statistika")}</h2>
      </header>
      <div className="flex flex-wrap gap-2">
        <input ref={upload} type="file" accept=".csv,.txt" hidden onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) void loadFile(file);
        }} />
        <NeuButton size="sm" onClick={() => upload.current?.click()}>{t("Nahrát CSV")}</NeuButton>
        <NeuButton size="sm" onClick={() => updateCsv(SAMPLE_CSV)}>{t("Vzorová data")}</NeuButton>
        <NeuButton size="sm" disabled={!stats} onClick={downloadReadme}>{t("Stáhnout podklady k reprodukci")}</NeuButton>
      </div>
      {(fileError || downloaded) && <p role="status" className="lab-curve-note">
        {fileError ? t("Soubor se nepodařilo načíst. Zkus jiný soubor.") : t("Podklady k reprodukci jsou připravené ke stažení.")}
      </p>}
      {notice && <p id={noticeId} role="status" className="lab-curve-note border-s-2 border-[var(--nm-accent)] ps-3">
        <strong className="text-[var(--nm-text)]">{notice}</strong>
        {imported.invalidRows > 0 && (en
          ? " Enter two numbers per row: time and magnitude. For decimal commas, separate them with a semicolon or tab."
          : " Na řádek zadej dvě čísla: čas a magnitudu. Při desetinné čárce je odděl středníkem nebo tabulátorem.")}
      </p>}
      {csv === SAMPLE_CSV && <p className="lab-curve-note">{t("Zobrazena jsou vzorová data — nahraj vlastní CSV nebo data uprav.")}</p>}
      {plot && <>
        <LabPlot kind="magnitude" plot={plot} index={index} onSelect={setIndex}
          name={t("Graf světelné křivky")} description={chartDescription}
          table={en ? "Measured magnitudes in time order" : "Naměřené magnitudy v pořadí podle času"}
          values={i => [String(pts[i].t), String(pts[i].mag)]} />
        <p className="lab-curve-note">{en
          ? "Each dot is an observation. Tap a dot to read it. The slider follows row order, including repeated times."
          : "Každý bod je jedno měření. Klepnutím ho vybereš. Posuvník prochází řádky včetně shodných časů."}</p>
      </>}
      {stats ? (
        <ul className="lab-statistics">
          <li><b>{t("Bodů")}:</b> <TactileValue value={String(stats.n)} /></li>
          <li><b>{t("Průměr")}:</b> <TactileValue value={stats.mean.toFixed(3)} />&nbsp;mag</li>
          <li><b>{t("Medián")}:</b> <TactileValue value={stats.median.toFixed(3)} />&nbsp;mag</li>
          <li><b><MathFormula tex={"\\sigma"} label={en ? "Population standard deviation" : "Populační směrodatná odchylka"} />:</b> <TactileValue value={stats.std.toFixed(3)} />&nbsp;mag</li>
          <li><b>{t("Min–max")}:</b> <TactileValue value={`${stats.min.toFixed(2)} – ${stats.max.toFixed(2)}`} />&nbsp;mag</li>
          <li><b>{t("Amplituda")}:</b> <TactileValue value={stats.amplitude.toFixed(3)} />&nbsp;mag</li>
        </ul>
      ) : <p>{t("Žádná platná data. Formát:")} <code>time,mag</code> {t("na řádek")}.</p>}
      <label className="lab-curve-note">{t("CSV data světelné křivky")}
        <textarea spellCheck={false} aria-describedby={notice ? noticeId : undefined} aria-label={t("CSV data světelné křivky")} className={`nm-inset mt-2 rounded-2xl p-3${reduce ? "" : " transition-transform duration-150 ease-out focus:scale-[1.005]"}`} value={csv} onChange={(event) => updateCsv(event.target.value)} />
      </label>
    </NeuCard>
  );
}

export const LightcurveLab = memo(LightcurveLabInner);
