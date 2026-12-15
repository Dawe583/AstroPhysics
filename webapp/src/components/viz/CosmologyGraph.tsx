import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, ScanLine, TriangleAlert } from "lucide-react";
import { COSMO_PRESETS, scaleFactor, type CosmoPoint } from "@/lib/viz/cosmology";
import { MathFormula } from "@/components/ui/MathFormula";
import { EtchedRange } from "@/components/ui/EtchedRange";
import { useI18n } from "@/lib/i18n/store";
import { SampleCursor } from "./SampleCursor";
import { SampleLedger } from "./SampleLedger";
import "@/styles/expansion-desk.css";

const STEPS = 120;
const REFERENCES = COSMO_PRESETS.map((preset, i) => ({
  ...preset,
  data: scaleFactor(preset.om, preset.ol, STEPS),
  dash: ["12 5", "5 4", "2 4", "9 3 2 3"][i],
}));
// The continuous de Sitter crossing is between two existing samples, not a new data point.
const DE_SITTER = REFERENCES.find(p => p.om === 0 && p.ol === 1);
const AFTER_DOUBLING = DE_SITTER?.data.findIndex(point => point.t > Math.LN2) ?? -1;
const DOUBLING_SAMPLES = DE_SITTER && AFTER_DOUBLING > 0
  ? DE_SITTER.data.slice(AFTER_DOUBLING - 1, AFTER_DOUBLING + 1)
  : [];
const END_TIME = REFERENCES[0].data[STEPS].t;
const TIME_TICKS = [0, 0.4, 0.8, 1.2, 1.6, 2, 2.4];
const x = (time: number) => 100 * time / END_TIME;
const y = (a: number, ceiling: number) => 100 - 100 * a / ceiling;

function path(samples: readonly CosmoPoint[], ceiling: number) {
  return samples.map(p => x(p.t).toFixed(4) + "," + y(p.a, ceiling).toFixed(4)).join(" ");
}

export default function CosmologyGraph() {
  const { t, language } = useI18n();
  const en = language === "en";
  const [om, setOm] = useState(0.3);
  const [ol, setOl] = useState(0.7);
  const [index, setIndex] = useState(STEPS);
  const match = REFERENCES.find(p => p.om === om && p.ol === ol);
  const custom = useMemo(() => match?.data ?? scaleFactor(om, ol, STEPS), [match, om, ol]);
  const finalA = custom[STEPS].a;
  // All four fixed solutions fit [0,4]; the upper corner of the allowed parameter box needs [0,8].
  const ceiling = finalA > 4 ? 8 : 4;
  const paths = useMemo(() => REFERENCES.map(p => path(p.data, ceiling)), [ceiling]);
  const customPath = useMemo(() => path(custom, ceiling), [custom, ceiling]);
  const crossing = custom.findIndex(p => p.a >= 1);
  const selected = custom[index];
  const fmt = (n: number, precision = 2) => n.toFixed(precision).replace(".", en ? "." : ",");
  const name = (p: typeof REFERENCES[number]) => {
    const short = p.name.split(" (")[0];
    if (en && short === "Hmota") return "Matter";
    if (en && short === "Prázdný") return "Empty";
    return short;
  };
  const time = en ? "Integration time" : "Čas integrace";
  const title = en ? "Scale factor" : "Škálový faktor";
  const model = en ? "Custom" : "Vlastní";
  const reading = (n: number) => fmt(n, 4);
  const scaleLabel = title + " a(t) · Ωm = " + fmt(om) + " · ΩΛ = " + fmt(ol);
  const selectPreset = (preset: typeof REFERENCES[number]) => {
    setOm(preset.om);
    setOl(preset.ol);
  };
  const unbalanced = Math.abs(om + ol - 1) > 1e-10;

  return (
    <section className="signal-desk expansion-desk" aria-labelledby="expansion-heading">
      <header>
        <div>
          <span className="atlas-kicker"><span className="atlas-index">05</span>{en ? "Friedmann equation" : "Friedmannova rovnice"}</span>
          <h2 id="expansion-heading">{en ? "Cosmic expansion" : "Expanze vesmíru"}</h2>
        </div>
        <button type="button" className="signal-reset" onClick={() => { selectPreset(REFERENCES[0]); setIndex(STEPS); }}
          title={en ? "Reset model" : "Obnovit model"}>
          <RotateCcw size={16} aria-hidden="true" /><span>{en ? "Reset model" : "Obnovit model"}</span>
        </button>
      </header>
      <div className="signal-console">
        <figure className="trace-reader expansion-plate" aria-label={scaleLabel}>
          <div className="trace-axis-titles"><span>{title} a(t)</span><span>{en ? "Time" : "Čas"} [1/H₀]</span></div>
          <div className="trace-frame">
            <div className="trace-art" role="img" aria-label={scaleLabel} aria-describedby="expansion-method">
              {[0, 1, 2, 3, 4].map(tick => {
                const value = tick * ceiling / 4;
                return <span key={tick} className="trace-row" style={{ top: y(value, ceiling) + "%" }}><span>{value}</span></span>;
              })}
              {TIME_TICKS.map((time, i) => (
                <span key={time} className="trace-column" data-minor={i % 2 !== 0} style={{ left: x(time) + "%" }}>
                  <span>{fmt(time, 1)}</span>
                </span>
              ))}
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" strokeLinejoin="round" aria-hidden="true">
                <polyline vectorEffect="non-scaling-stroke" stroke="currentColor" strokeWidth="3" points={customPath} />
                {REFERENCES.map((p, i) => <polyline key={p.name} vectorEffect="non-scaling-stroke"
                  stroke={p.color} strokeWidth="2" strokeDasharray={p.dash} points={paths[i]} />)}
              </svg>
              <div className="trace-cross" style={{ left: x(selected.t) + "%" }}>
                {REFERENCES.map(p => p !== match && <i key={p.name} className="expansion-mark"
                  style={{ top: y(p.data[index].a, ceiling) + "%", borderColor: p.color }} />)}
                <i style={{ top: y(selected.a, ceiling) + "%" }} />
              </div>
            </div>
            <SampleCursor label={time} index={index} last={STEPS} onSelect={setIndex}
              valueText={"H₀t = " + fmt(selected.t) + ", " + model + " a = " + reading(selected.a)
                + REFERENCES.map(p => ", " + name(p) + ": " + reading(p.data[index].a)).join("")} />
          </div>
          <div className="trace-sample">
            <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}
              aria-label={en ? "Previous sample" : "Předchozí vzorek"}><ChevronLeft aria-hidden="true" size={18} /></button>
            <dl>
              <div><dt>H₀t</dt><dd>{fmt(selected.t)}</dd></div>
              <div><dt>{model} a(t)</dt><dd data-testid="custom-scale">{reading(selected.a)}</dd></div>
            </dl>
            <button type="button" disabled={index === STEPS} onClick={() => setIndex(index + 1)}
              aria-label={en ? "Next sample" : "Další vzorek"}><ChevronRight aria-hidden="true" size={18} /></button>
          </div>
          <figcaption>
            <div className="expansion-key">
              <span>{en ? "Custom curve" : "Vlastní křivka"}</span>
              {match && <b data-testid="coincident-model">{en ? "Coincides with " : "Splývá s modelem "}{name(match)}</b>}
            </div>
            <p className="expansion-caption">{en ? "Compare at the selected time. Select a model to load its parameters."
              : "Srovnání ve zvoleném čase. Výběrem modelu převezmeš jeho parametry."}</p>
            <div className="expansion-presets" role="group" aria-label={en ? "Reference models" : "Referenční modely"}>
              {REFERENCES.map(p => (
                <button key={p.name} type="button" aria-pressed={p === match} onClick={() => selectPreset(p)}>
                  <span>
                    <svg width="29" height="6" aria-hidden="true">
                      <line x1="0" x2="29" y1="3" y2="3" stroke={p.color} strokeWidth="2.5" strokeDasharray={p.dash} />
                    </svg>
                    {name(p)}
                  </span>
                  <b>{reading(p.data[index].a)}</b>
                  <small>Ωm {fmt(p.om, 1)} · ΩΛ {fmt(p.ol, 1)}</small>
                </button>
              ))}
            </div>
            <SampleLedger count={custom.length} index={index} label={scaleLabel}>
              {() => <>
                <thead><tr>
                  <th scope="col">H₀t</th><th scope="col">{model} a(t)</th>
                  {REFERENCES.map(p => <th key={p.name} scope="col">{name(p)}</th>)}
                </tr></thead>
                <tbody>{custom.map((point, i) => (
                  <tr key={point.t} aria-current={index === i ? "true" : undefined}>
                    <th scope="row">{fmt(point.t)}</th><td>{reading(point.a)}</td>
                    {REFERENCES.map(p => <td key={p.name}>{reading(p.data[i].a)}</td>)}
                  </tr>
                ))}</tbody>
              </>}
            </SampleLedger>
          </figcaption>
        </figure>

        <div className="signal-settings expansion-controls">
          <h3>{en ? "Density parameters" : "Parametry hustoty"}</h3>
          <label className="signal-control">
            <span>{en ? "Matter" : "Hmota"} Ωm</span><b>{fmt(om)}</b>
            <EtchedRange min={0} max={1} step={0.05} value={om} aria-valuetext={fmt(om)}
              onChange={e => setOm(e.currentTarget.valueAsNumber)} />
          </label>
          <label className="signal-control">
            <span>{en ? "Vacuum" : "Vakuum"} ΩΛ</span><b>{fmt(ol)}</b>
            <EtchedRange min={0} max={1} step={0.05} value={ol} aria-valuetext={fmt(ol)}
              onChange={e => setOl(e.currentTarget.valueAsNumber)} />
          </label>
          <dl className="signal-fit">
            <div><dt>Ωm + ΩΛ</dt><dd>{fmt(om + ol)}</dd></div>
            <div><dt>a({fmt(END_TIME, 1)})</dt><dd>{reading(finalA)}</dd></div>
          </dl>
          <div role="status">
            {unbalanced && <div className="expansion-warning" data-testid="density-warning">
              <TriangleAlert size={18} aria-hidden="true" />
              <span>{en ? "The sum differs from one. Without a curvature term this is not a self-consistent cosmological model."
                : "Součet se liší od jedné. Bez členu zakřivení nejde o konzistentní kosmologický model."}</span>
            </div>}
          </div>
          <div className="expansion-jump">
            <button type="button" disabled={crossing < 0} onClick={() => setIndex(crossing)}>
              <ScanLine size={17} aria-hidden="true" />{en ? "First sample a ≥ 1" : "První vzorek a ≥ 1"}
            </button>
            <span>{crossing < 0 ? (en ? "Not reached in this interval." : "V tomto intervalu nenastane.")
              : "H₀t = " + fmt(custom[crossing].t)}</span>
          </div>
          <p>{en ? "The solid curve is yours. Change either density independently, then move the ruler to compare the five values of a(t)."
            : "Plná čára je tvoje křivka. Obě hustoty můžeš měnit nezávisle. Posunem měřítka porovnáš všech pět hodnot a(t)."}</p>
        </div>
      </div>
      <div className="signal-method" id="expansion-method">
        <MathFormula display tex={String.raw`\frac{da}{d(H_0t)}=a\sqrt{\Omega_m a^{-3}+\Omega_\Lambda}`}
          label={t("Integrovaná rovnice pro škálový faktor")} />
        <p className="signal-explanation">{en
          ? "Integration starts at a = 0.05. Time is measured from that point in units of 1/H₀, not from the Big Bang. The equation omits radiation and curvature. With both densities zero it gives a constant scale factor."
          : "Integrace začíná při a = 0,05. Čas v jednotkách 1/H₀ se počítá od tohoto okamžiku, ne od velkého třesku. Rovnice nezahrnuje záření ani zakřivení. Při obou hustotách rovných nule dává konstantní škálový faktor."}</p>
      </div>
      {DE_SITTER && DOUBLING_SAMPLES.length > 0 && (
        <section className="expansion-example" aria-labelledby="doubling-title">
          <div>
            <h3 id="doubling-title">{en ? "When does the scale factor double?" : "Kdy se škálový faktor zdvojnásobí?"}</h3>
            <p>{en
              ? "The flat de Sitter model contains only vacuum energy (Ωm = 0, ΩΛ = 1). The Hubble parameter stays constant: H = H₀. This is a model, not a measurement."
              : "V plochém de Sitterově modelu je jen energie vakua (Ωm = 0, ΩΛ = 1). Hubbleův parametr se nemění: H = H₀. Jde o model, ne o měření."}</p>
            <p>{en ? "At the start of integration, the dimensionless scale factor is a(0) = " : "Na začátku integrace je bezrozměrný škálový faktor a(0) = "}
              {fmt(DE_SITTER.data[0].a)}. {en ? "To reach a = " : "Pro a = "}{fmt(2 * DE_SITTER.data[0].a)}
              {en ? ", the growth factor " : " musí být růstový faktor "}<MathFormula tex="e^{H_0 t}" />
              {en ? " must equal 2. So " : " roven 2. Proto "}<strong>H₀t = ln 2 ≈ {fmt(Math.LN2, 4)}</strong>.
              {en ? " One time unit is 1/H₀." : " Jednotkou času je 1/H₀."}</p>
            <a href="https://arxiv.org/pdf/1803.07085v2#page=5" hrefLang="en" target="_blank" rel="noopener noreferrer">
              Yoshida &amp; Quintin (2018), {en ? "Eq." : "rov."} (5.1) · PDF
              <span className="sr-only">{en ? " (opens in a new tab)" : " (otevře se na nové kartě)"}</span>
            </a>
          </div>
          <div role="group" aria-label={en ? "de Sitter samples around doubling" : "Vzorky de Sitterovy křivky okolo zdvojnásobení"}>
            <p>{en
              ? "The doubling falls between these two de Sitter samples. Choose one to move the time cursor without changing your model."
              : "Ke zdvojnásobení dojde mezi těmito dvěma body de Sitterovy křivky. Výběrem bodu posuneš jen časovou značku. Tvůj model se nezmění."}</p>
            {DOUBLING_SAMPLES.map((point, i) => {
              const sample = AFTER_DOUBLING - 1 + i;
              return (
                <button key={point.t} type="button" aria-pressed={index === sample} onClick={() => setIndex(sample)}>
                  <span>{i === 0 ? (en ? "Before" : "Před") : (en ? "After" : "Po")}</span>
                  <b>H₀t = {fmt(point.t)}</b>
                  <b>a = {reading(point.a)}</b>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </section>
  );
}
