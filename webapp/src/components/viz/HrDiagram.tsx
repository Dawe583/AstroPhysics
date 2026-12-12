import { useMemo, useState, type MouseEvent } from "react";
import { Pin, PinOff, RotateCcw } from "lucide-react";
import { CLS_LABEL, STAR_PRESETS, dwarfs, giants, mainSequence, type StarDatum } from "@/lib/viz/hr";
import { useI18n } from "@/lib/i18n/store";
import { localeTagFor } from "@/lib/utils";
import { SampleLedger } from "./SampleLedger";
import { closestStar, projectStar, stepStar } from "./stellarField";
import "@/styles/stellar-plate.css";

const TYPES = ["all", "main", "giant", "dwarf"] as const;
type Filter = (typeof TYPES)[number];
const STARS = [
  ...STAR_PRESETS.map(s => ({ ...s, named: true })),
  ...[...mainSequence(), ...giants(), ...dwarfs()].map(s => ({ ...s, named: false })),
].slice(0, 300).map(s => ({ ...s, ...projectStar(s.tempK, s.lum) }));
const TEMPERATURES = [35000, 30000, 25000, 20000, 15000, 10000, 5000, 2000];
const LUMINOSITIES = [300000, 10000, 100, 1, 0.01, 0.0001];
const styleAt = (p: { x: number; y: number }) => ({ left: p.x + "%", top: p.y + "%" });

export default function HrDiagram() {
  const language = useI18n(s => s.language);
  const en = language === "en";
  const [filter, setFilter] = useState<Filter>("all");
  const [synthetic, setSynthetic] = useState(true);
  const [picked, setPicked] = useState(STAR_PRESETS[0].name);
  const [pinned, setPinned] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const choices = useMemo(() => STARS.filter(s => (synthetic || s.named) && (filter === "all" || s.cls === filter)), [synthetic, filter]);
  const points = useMemo(() => [...choices].sort((a, b) => b.tempK - a.tempK), [choices]);
  const named = choices.filter(s => s.named);
  const star = choices.find(s => s.name === picked) ?? choices[0];
  const comparison = choices.find(s => s.name === pinned);
  const preview = choices.find(s => s.name === hover);
  const index = points.indexOf(star);
  const labels = en ? { main: "Main sequence", giant: "Red giants", dwarf: "White dwarfs" } : CLS_LABEL;
  const name = (s: StarDatum) => en && s.name === "Slunce" ? "Sun" : s.name;
  const source = (reference: boolean) => reference ? (en ? "Reference star" : "Referenční hvězda") : (en ? "Synthetic" : "Syntetický bod");
  const fmt = useMemo(() => new Intl.NumberFormat(localeTagFor(language), { maximumSignificantDigits: 6, useGrouping: false }), [language]);
  const reading = (s: StarDatum) => name(s) + " · " + s.tempK + " K · " + fmt.format(s.lum) + " L☉";
  const chart = en ? "H–R diagram: temperature and luminosity" : "HR diagram: teplota a svítivost";
  const pickAt = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return points[closestStar(points, (e.clientX - rect.left) / rect.width * 100,
      (e.clientY - rect.top) / rect.height * 100, rect.width, rect.height)];
  };
  const reset = () => {
    setFilter("all");
    setSynthetic(true);
    setPicked(STAR_PRESETS[0].name);
    setPinned(null);
  };

  return (
    <section className="signal-desk stellar-desk" aria-labelledby="stellar-heading">
      <header>
        <div>
          <span className="atlas-kicker"><span className="atlas-index">02</span>Hertzsprung–Russell</span>
          <h2 id="stellar-heading">{en ? "Temperature and luminosity" : "Teplota a svítivost"}</h2>
        </div>
        <button type="button" className="signal-reset" onClick={reset} title={en ? "Reset diagram" : "Obnovit diagram"}>
          <RotateCcw size={16} aria-hidden="true" /><span>{en ? "Reset diagram" : "Obnovit diagram"}</span>
        </button>
      </header>
      <div className="signal-console">
        <figure className="trace-reader stellar-plate" aria-label={chart}>
          <div className="trace-axis-titles">
            <span>{en ? "Luminosity" : "Svítivost"} [L☉] · log</span>
            <span className="stellar-preview" aria-hidden="true" data-testid="star-preview" data-active={!!preview}>
              {preview ? reading(preview) : (en ? "Select a point or use the arrow keys." : "Vyber bod v grafu nebo použij šipky.")}
            </span>
            <span>{en ? "Temperature" : "Teplota"} [K]</span>
          </div>
          <div className="stellar-field">
            <div className="stellar-map" role="img" aria-label={chart} aria-describedby="stellar-axes">
              {LUMINOSITIES.map(value => (
                <span className="trace-row" key={value} style={{ top: projectStar(35000, value).y + "%" }}>
                  <span>{value === 1 ? "1" : <>{value === 300000 && "3·"}10<sup>{Math.floor(Math.log10(value)).toString().replace("-", "−")}</sup></>}</span>
                </span>
              ))}
              {TEMPERATURES.map((value, i) => <span className="trace-column" key={value}
                data-minor={i % 2 !== 0 && value !== 2000 || value === 5000} style={{ left: projectStar(value, 1).x + "%" }}>
                <span>{value}</span>
              </span>)}
              {points.map(s => <i className="stellar-dot" data-class={s.cls} data-named={s.named}
                key={s.name} style={styleAt(s)} />)}
              {comparison && comparison !== star && <i className="stellar-pin" style={styleAt(comparison)} />}
              <div className="stellar-sight" style={styleAt(star)}><i /></div>
              {preview && preview !== star && <i className="stellar-hover" style={styleAt(preview)} />}
            </div>
            <div className="stellar-pointer" role="slider" tabIndex={0} aria-describedby="stellar-axes"
              aria-label={en ? "Star by temperature" : "Hvězda podle teploty"}
              aria-valuenow={index + 1} aria-valuemin={1} aria-valuemax={points.length}
              aria-valuetext={reading(star) + " · " + source(star.named) + " · " + labels[star.cls]}
              onMouseMove={e => setHover(pickAt(e).name)} onMouseLeave={() => setHover(null)}
              onClick={e => { setPicked(pickAt(e).name); setHover(null); }}
              onKeyDown={event => {
                if (event.altKey || event.ctrlKey || event.metaKey) return;
                const next = stepStar(event.key, index, points.length);
                if (next === null) return;
                event.preventDefault();
                setHover(null);
                setPicked(points[next].name);
              }} />
          </div>
          <div className="stellar-inspect">
            <label>
              <span className="sr-only">{en ? "Choose a star" : "Vybrat hvězdu"}</span>
              <select value={star.name} onChange={event => setPicked(event.currentTarget.value)}>
                {[true, false].map(group => (group || synthetic) && (
                  <optgroup key={String(group)} label={source(group)}>
                    {choices.filter(s => s.named === group).map(s => <option key={s.name} value={s.name}>{name(s)}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            <dl>
              <div><dt>{en ? "Temperature" : "Teplota"}</dt><dd data-testid="star-temperature">{star.tempK} K</dd></div>
              <div><dt>{en ? "Luminosity" : "Svítivost"}</dt><dd>{fmt.format(star.lum)} L☉</dd></div>
            </dl>
          </div>
          <figcaption>
            <div className="stellar-record">
              <span>{source(star.named)} · {labels[star.cls]}</span>
              <button type="button" onClick={() => setPinned(comparison ? null : star.name)}>
                {comparison ? <PinOff size={15} aria-hidden="true" /> : <Pin size={15} aria-hidden="true" />}
                {comparison ? (en ? "Unpin" : "Odepnout") : (en ? "Pin for comparison" : "Připnout pro srovnání")}
              </button>
            </div>
            {comparison && <div className="stellar-comparison" data-testid="star-comparison">
              <b>{reading(comparison)}</b>
              {star === comparison
                ? <p>{en ? "Select a second star to compare it with this one." : "Pro srovnání vyber druhou hvězdu."}</p>
                : <p>{name(star)} − {name(comparison)}: ΔT = {star.tempK - comparison.tempK} K<br />
                  {en ? "Luminosity ratio" : "Poměr svítivostí"} ({name(star)} / {name(comparison)}): {fmt.format(star.lum / comparison.lum)}</p>}
            </div>}
            <SampleLedger count={points.length} index={index} label={chart}>
              {() => <>
                <thead><tr>
                  <th scope="col">{en ? "Star" : "Hvězda"}</th><th scope="col">T [K]</th><th scope="col">L [L☉]</th>
                  <th scope="col">{en ? "Class" : "Skupina"}</th><th scope="col">{en ? "Origin" : "Původ"}</th>
                </tr></thead>
                <tbody>{points.map(s => <tr key={s.name} aria-current={s === star ? "true" : undefined}>
                  <th scope="row">{name(s)}</th><td>{s.tempK}</td><td>{fmt.format(s.lum)}</td>
                  <td>{labels[s.cls]}</td><td>{source(s.named)}</td>
                </tr>)}</tbody>
              </>}
            </SampleLedger>
          </figcaption>
        </figure>
        <div className="signal-settings stellar-controls">
          <div className="stellar-filters" role="group" aria-label={en ? "Stellar class" : "Skupina hvězd"}>
            {TYPES.map(key => <button key={key} type="button" aria-pressed={filter === key}
              onClick={() => {
                setFilter(key);
                if (comparison && key !== "all" && comparison.cls !== key) setPinned(null);
              }}>
              <span className="stellar-dot" data-class={key} aria-hidden="true" />
              {key === "all" ? (en ? "All stars" : "Všechny hvězdy") : labels[key]}
              <b>{STARS.filter(s => (synthetic || s.named) && (key === "all" || s.cls === key)).length}</b>
            </button>)}
          </div>
          <label className="stellar-synth"><input type="checkbox" checked={synthetic} onChange={() => {
            if (comparison && !comparison.named) setPinned(null);
            setSynthetic(!synthetic);
          }} />{en ? "Synthetic background" : "Syntetické pozadí"}</label>
          <h3>{en ? "Reference stars" : "Referenční hvězdy"}</h3>
          <div className="stellar-references">
            {named.map(s => <button key={s.name} type="button" aria-pressed={s === star}
              aria-description={reading(s)} onClick={() => setPicked(s.name)}>{name(s)}</button>)}
          </div>
          <div className="stellar-glance" data-testid="star-quick-reading">{reading(star)}</div>
        </div>
      </div>
      <p className="signal-explanation" id="stellar-axes">{en
        ? "Hotter stars are on the left. Luminosity increases upward on a logarithmic scale. The larger marks identify the reference stars. The smaller points illustrate model populations, not observations."
        : "Teplejší hvězdy jsou vlevo. Svítivost roste směrem vzhůru na logaritmické stupnici. Větší značky patří referenčním hvězdám. Menší body představují modelové populace, ne pozorování."}</p>
    </section>
  );
}
