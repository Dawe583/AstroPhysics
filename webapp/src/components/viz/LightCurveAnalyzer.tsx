import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { MathFormula } from "@/components/ui/MathFormula";
import { EtchedRange } from "@/components/ui/EtchedRange";
import { synthLightCurve, detectDips, fitDepth, estimatePeriod } from "@/lib/viz/lightcurve";
import { useI18n } from "@/lib/i18n/store";
import { nextDip } from "./traceProjection";
import { TraceReader } from "./TraceReader";

const DEFAULT = { depth: 0.02, period: 40, noise: 0.003, index: 122 };

export default function LightCurveAnalyzer() {
  const en = useI18n(s => s.language === "en");
  const [depth, setDepth] = useState(DEFAULT.depth);
  const [period, setPeriod] = useState(DEFAULT.period);
  const [noise, setNoise] = useState(DEFAULT.noise);
  const [index, setIndex] = useState(DEFAULT.index);
  const data = useMemo(() => synthLightCurve(300, period, depth, 5, noise, 5), [period, depth, noise]);
  const dips = useMemo(() => detectDips(data, depth), [data, depth]);
  const fit = useMemo(() => fitDepth(data, dips), [data, dips]);
  const estPeriod = useMemo(() => estimatePeriod(dips), [dips]);
  const samples = useMemo(() => {
    const flags = new Set(dips);
    return data.map(({ t, flux }, i) => ({ x: t, y: flux, flagged: flags.has(i) }));
  }, [data, dips]);
  const decimal = (n: number, precision: number) => n.toFixed(precision).replace(".", en ? "." : ",");
  const steps = en ? "steps" : "kroků";
  const controls = [
    { label: en ? "Input depth" : "Zadaná hloubka", value: depth, set: setDepth,
      min: 0.005, max: 0.08, step: 0.005, readout: decimal(depth * 100, 1) + " %" },
    { label: en ? "Input period" : "Zadaná perioda", value: period, set: setPeriod,
      min: 20, max: 80, step: 5, readout: period + " " + steps },
    { label: en ? "Noise level" : "Úroveň šumu", value: noise, set: setNoise,
      min: 0, max: 0.01, step: 0.001, readout: decimal(noise, 3) },
  ];
  const reset = () => {
    setIndex(DEFAULT.index);
    setDepth(DEFAULT.depth);
    setPeriod(DEFAULT.period);
    setNoise(DEFAULT.noise);
  };

  return (
    <section className="signal-desk" aria-labelledby="photometry-heading">
      <header>
        <div>
          <span className="atlas-kicker"><span className="atlas-index">03</span>{en ? "Synthetic photometry" : "Syntetická fotometrie"}</span>
          <h2 id="photometry-heading">{en ? "Exoplanet transit" : "Tranzit exoplanety"}</h2>
        </div>
        <button type="button" className="signal-reset" onClick={reset} title={en ? "Reset model" : "Obnovit model"}>
          <RotateCcw size={16} aria-hidden="true" /><span>{en ? "Reset model" : "Obnovit model"}</span>
        </button>
      </header>
      <div className="signal-console">
        <TraceReader kind="flux" samples={samples} index={index} onSelect={setIndex} baseline={fit.baseline}>
          <div className="trace-key">
            <span className="trace-key-flux">{en ? "Flux" : "Tok"}</span>
            <span className="trace-key-flag">{en ? "Flagged sample" : "Bod poklesu"}</span>
            <span className="trace-key-base">{en ? "Fitted baseline" : "Odhad základny"}</span>
          </div>
          <div className="trace-jumps">
            <button type="button" disabled={!dips.length} onClick={() => setIndex(nextDip(dips, index, -1))}>
              <ArrowLeft size={16} aria-hidden="true" />{en ? "Previous dip" : "Předchozí pokles"}
            </button>
            <button type="button" disabled={!dips.length} onClick={() => setIndex(nextDip(dips, index, 1))}>
              {en ? "Next dip" : "Další pokles"}<ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </TraceReader>
        <div className="signal-settings">
          <h3>{en ? "Transit model" : "Model tranzitu"}</h3>
          {controls.map(c => (
            <label key={c.label} className="signal-control">
              <span>{c.label}</span><b>{c.readout}</b>
              <EtchedRange aria-label={c.label} aria-valuetext={c.readout} min={c.min} max={c.max}
                step={c.step} value={c.value} onChange={event => c.set(event.currentTarget.valueAsNumber)} />
            </label>
          ))}
          <dl className="signal-fit">
            <div><dt>{en ? "Fitted depth" : "Odhad hloubky"}</dt>
              <dd data-testid="fit-depth">{dips.length ? decimal(fit.depth * 100, 2) + " %" : "—"}</dd></div>
            <div><dt>{en ? "Estimated period" : "Odhad periody"}</dt>
              <dd data-testid="fit-period">{estPeriod === null ? "—" : estPeriod + " " + steps}</dd></div>
            <div><dt>{en ? "Baseline" : "Základna"}</dt><dd data-testid="fit-baseline">{decimal(fit.baseline, 6)}</dd></div>
            <div><dt>{en ? "Flagged samples" : "Body poklesu"}</dt><dd>{dips.length} / {samples.length}</dd></div>
          </dl>
          <p>{en ? "Each transit spans five sampling intervals. Increase the noise and compare the fit with the inputs."
            : "Tranzit trvá pět časových kroků. Zvyš úroveň šumu a porovnej odhad se zadanými hodnotami."}</p>
        </div>
      </div>
      <div className="signal-method">
        <MathFormula display label={en ? "Depth estimate from median fluxes" : "Odhad hloubky z mediánů toku"}
          tex={String.raw`\widehat{\delta}=\max\!\left(0,\widetilde F_{\rm out}-\widetilde F_{\rm core}\right)`} />
        <p className="signal-explanation">{en
          ? "Detection uses the input depth and the median absolute deviation of the flux. The fit compares median flux outside the dip cores with the median inside them. Noise alone can also trigger a flag."
          : "Detektor využívá zadanou hloubku a medián absolutních odchylek toku. Odhad hloubky porovnává medián toku mimo jádra poklesů s mediánem uvnitř nich. Pokles může způsobit i šum."}</p>
      </div>
    </section>
  );
}
