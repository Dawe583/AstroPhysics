import { memo, useMemo, useRef, useState } from "react";
import { NeuCard, NeuButton } from "@/components/ui";
import { downloadTextFile, lightcurveReadme, lightStats, parseLightcurveCsv, SAMPLE_CSV } from "@/lib/surge";
import { MathFormula } from "@/components/ui/MathFormula";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

function LightcurveLabInner() {
  const upload = useRef<HTMLInputElement>(null);
  const [csv, setCsv] = useState(SAMPLE_CSV);
  const [status, setStatus] = useState("");
  const updateCsv = (value: string) => {
    setCsv(value);
    setStatus("");
  };
  const pts = useMemo(() => parseLightcurveCsv(csv), [csv]);
  const stats = lightStats(pts);
  const data = useMemo(() => pts.map((p) => ({ t: p.t, mag: p.mag })), [pts]);
  const loadFile = async (file: File) => {
    try {
      updateCsv(await file.text());
    } catch {
      setStatus("Soubor se nepodařilo načíst.");
    }
  };
  const downloadReadme = () => {
    if (!stats) return;
    downloadTextFile("svetelna-krivka-README.md", lightcurveReadme(pts, stats, csv === SAMPLE_CSV), "text/markdown");
    setStatus("Podklady k reprodukci jsou připravené ke stažení.");
  };
  return (
    <NeuCard className="p-6">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">FITS-LITE · SVĚTELNÉ KŘIVKY</p>
      <h2 className="mt-1 text-xl font-extrabold">CSV → graf + statistika</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <input ref={upload} type="file" accept=".csv,.txt" hidden onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) void loadFile(file);
        }} />
        <NeuButton size="sm" onClick={() => upload.current?.click()}>Nahrát CSV</NeuButton>
        <NeuButton size="sm" onClick={() => updateCsv(SAMPLE_CSV)}>Vzorová data</NeuButton>
        <NeuButton size="sm" disabled={!stats} onClick={downloadReadme}>Stáhnout podklady k reprodukci</NeuButton>
      </div>
      <p role="status" className="text-sm text-[var(--nm-muted)] empty:sr-only">{status}</p>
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
          {stats ? (<ul className="space-y-1"><li><b>Bodů:</b> {stats.n}</li><li><b>Průměr:</b> {stats.mean.toFixed(3)} mag</li><li><b>Medián:</b> {stats.median.toFixed(3)} mag</li><li><b><MathFormula tex="\sigma" />:</b> {stats.std.toFixed(3)} mag</li><li><b>Min–max:</b> {stats.min.toFixed(2)} – {stats.max.toFixed(2)}</li><li><b>Amplituda:</b> {stats.amplitude.toFixed(3)} mag</li></ul>) : <p>Žádná platná data. Formát: <code>time,mag</code> na řádek.</p>}
        </div>
      </div>
      <textarea aria-label="CSV data světelné křivky" className="nm-inset mt-3 h-28 w-full rounded-2xl p-3 mono text-xs" value={csv} onChange={(e) => updateCsv(e.currentTarget.value)} />
    </NeuCard>
  );

}

export const LightcurveLab = memo(LightcurveLabInner);
