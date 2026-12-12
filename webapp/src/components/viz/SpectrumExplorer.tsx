import { useMemo, useState } from "react";
import { Crosshair, RotateCcw } from "lucide-react";
import { EtchedRange } from "@/components/ui/EtchedRange";
import { MathFormula } from "@/components/ui/MathFormula";
import { SPEC_LINES, synthSpectrum, wienPeakNm } from "@/lib/viz/spectrum";
import { useI18n } from "@/lib/i18n/store";
import { nearestSample } from "./traceProjection";
import { TraceReader } from "./TraceReader";

const ALL = SPEC_LINES.map(line => line.name);
const DEFAULT_TEMP = 5778;
const TABLE_MAX = 60;

export default function SpectrumExplorer() {
  const { t, language } = useI18n();
  const en = language === "en";
  const [temperature, setTemperature] = useState(DEFAULT_TEMP);
  const [enabled, setEnabled] = useState(ALL);
  const lines = useMemo(() => SPEC_LINES.filter(l => enabled.includes(l.name)), [enabled]);
  const samples = useMemo(() => synthSpectrum(temperature, lines)
    .map(({ nm, intensity }) => ({ x: nm, y: intensity })), [temperature, lines]);
  const grid = useMemo(() => samples.map(sample => sample.x), [samples]);
  const [index, setIndex] = useState(() => nearestSample(grid, SPEC_LINES[0].nm));
  const peak = wienPeakNm(temperature);
  const outside = peak < grid[0] || peak > grid[grid.length - 1];
  const formatNm = (value: number, precision = 1) => value.toFixed(precision).replace(".", en ? "." : ",") + " nm";
  // Do not round a genuinely off-screen peak onto a boundary tick.
  const nearEdge = Math.min(Math.abs(peak - grid[0]), Math.abs(peak - grid[grid.length - 1])) < 0.05;
  const reset = () => {
    setTemperature(DEFAULT_TEMP);
    setEnabled(ALL);
    setIndex(nearestSample(grid, SPEC_LINES[0].nm));
  };
  const title = t("Průzkumník spektra (Planck + čáry)");
  const tableStep = Math.max(1, Math.ceil(samples.length / TABLE_MAX));
  const tableRows = samples.filter((_, i) => i % tableStep === 0);

  return (
    <section className="signal-desk" aria-labelledby="spectrum-heading">
      <header>
        <div>
          <span className="atlas-kicker"><span className="atlas-index">04</span>{en ? "Synthetic spectroscopy" : "Syntetická spektroskopie"}</span>
          <h2 id="spectrum-heading">{en ? "Lines in a spectrum" : "Čáry ve spektru"}</h2>
        </div>
        <button type="button" className="signal-reset" onClick={reset} title={en ? "Reset model" : "Obnovit model"}>
          <RotateCcw size={16} aria-hidden="true" /><span>{en ? "Reset model" : "Obnovit model"}</span>
        </button>
      </header>
      <div className="signal-console">
        <TraceReader kind="spectrum" samples={samples} index={index} onSelect={setIndex} lines={lines}>
          <div className="wien-readout">
            <div>
              <span>{en ? "Continuum peak" : "Maximum kontinua"}</span>
              <b data-testid="wien-peak">{formatNm(peak, nearEdge ? 3 : 1)}</b>
              <span data-testid="wien-band" data-outside={outside}>
                {outside ? (en ? "Outside the plot" : "Mimo rozsah grafu") : (en ? "In the plot" : "V rozsahu grafu")}
              </span>
            </div>
            <MathFormula tex={String.raw`\lambda_{\max}=\frac{b}{T}`} label={t("Wienův posun spektra")} />
          </div>
        </TraceReader>
        <div className="signal-settings">
          <label className="signal-control">
            <span>{en ? "Temperature" : "Teplota"}</span><b>{temperature} K</b>
            <EtchedRange aria-label={en ? "Temperature" : "Teplota"} value={temperature}
              aria-valuetext={t("{temp} kelvinů", { temp: String(temperature) })} min={3000} max={12000} step={1}
              onChange={event => setTemperature(event.currentTarget.valueAsNumber)} />
          </label>
          <div className="spectrum-presets">
            {[3000, DEFAULT_TEMP, 12000].map(temp => <button key={temp} aria-pressed={temperature === temp}
              type="button" onClick={() => setTemperature(temp)}>{temp} K</button>)}
          </div>
          <div className="spectrum-heading">
            <h3>{en ? "Lines" : "Čáry"}</h3>
            <button type="button" onClick={() => setEnabled(enabled.length ? [] : ALL)}>
              {enabled.length ? (en ? "Continuum only" : "Pouze kontinuum") : (en ? "All lines" : "Všechny čáry")}
            </button>
          </div>
          <ul className="spectrum-lines">
            {SPEC_LINES.map(line => {
              const { name, kind, nm } = line;
              const active = enabled.includes(name);
              const nearest = nearestSample(grid, nm);
              const jump = (en ? "Nearest sample to " : "Nejbližší vzorek k čáře ") + name + " · " + formatNm(nm);
              return (
                <li key={name}>
                  <label>
                    <input type="checkbox" checked={active}
                      onChange={() => setEnabled(prev => active ? prev.filter(n => n !== name) : [...prev, name])} />
                    <span>{name}<small>{kind === "emission" ? t("emise") : t("absorpce")}</small></span>
                  </label>
                  <button type="button" aria-label={jump} title={jump} data-current={index === nearest} onClick={() => setIndex(nearest)}>
                    {formatNm(nm)}<Crosshair size={15} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
          <p>{en ? "The list gives line centres. Choose a wavelength to inspect its nearest sample."
            : "Seznam uvádí středy čar. Výběrem vlnové délky zobrazíš nejbližší vzorek."}</p>
        </div>
      </div>
      <p className="signal-explanation">{en
        ? "The continuum is scaled to its highest sample in this window; its true peak can lie outside it. The colour strip is schematic."
        : "Kontinuum je normované k nejvyššímu vzorku v zobrazeném pásmu. Jeho skutečné maximum může ležet i mimo ně. Barevný pruh je schematický."}</p>
      <details className="obs-details">
        <summary>{t("Tabulka hodnot (textová alternativa)")}</summary>
        <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={t("Tabulka hodnot: {title}", { title })}>
          <table className="obs-table">
            <caption>
              {title}.{" "}
              {tableStep > 1
                ? t("Vzorkováno: každý {step}. bod, {shown} z {total} bodů; tabulka omezena na {max} řádků.", { step: String(tableStep), shown: String(tableRows.length), total: String(samples.length), max: String(TABLE_MAX) })
                : t("Všech {total} bodů.", { total: String(samples.length) })}
            </caption>
            <thead>
              <tr><th scope="col">λ [nm]</th><th scope="col">{t("intenzita")}</th></tr>
            </thead>
            <tbody>
              {tableRows.map((p) => (
                <tr key={p.x}><td className="mono">{p.x}</td><td className="mono">{p.y.toFixed(3)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
