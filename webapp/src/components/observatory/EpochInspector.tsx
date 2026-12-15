import type { RefObject } from "react";
import fold from "@/data/trappist1-b-fold.json";
import { useI18n } from "@/lib/i18n/store";
import { AtlasIcon } from "@/components/layout/AtlasIcon";

const { offsets_min: offsets, depths_pct: depths, errors_pct: errors } = fold.epoch_scan;
const width = 1000;
const height = 240;
const range = Math.ceil(Math.max(...depths.map((v, i) => Math.abs(v) + errors[i])) * 5) / 5;
const x = (minute: number) => (minute - offsets[0]) / (offsets[offsets.length - 1] - offsets[0]);
const y = (depth: number) => (1 - depth / range) / 2;
const points = offsets.map((v, i) => ({ x: width * x(v), value: depths[i], error: errors[i] }));
const coordinates = (point: typeof points[number], sign = 0) =>
  `${point.x.toFixed(3)},${(height * y(point.value + sign * point.error)).toFixed(3)}`;
// Every sample is retained. A value at zero is deliberately not inserted into this series.
const trace = "M" + points.map(p => coordinates(p)).join("L");
const envelope = "M" + points.map(p => coordinates(p, 1)).join("L") +
  "L" + [...points].reverse().map(p => coordinates(p, -1)).join("L") + "Z";
const published = -fold.conclusion.published_depth_pct;

type InspectorProps = {
  sample: number;
  onSelect: (index: number) => void;
  onReset: () => void;
  sliderRef: RefObject<HTMLInputElement | null>;
};

export function EpochInspector({ sample, onSelect, onReset, sliderRef }: InspectorProps) {
  const { language, t } = useI18n();
  const en = language === "en";
  const number = (value: number, precision: number) => en ? value.toFixed(precision) : value.toFixed(precision).replace(".", ",");
  const shift = (offsets[sample] > 0 ? "+" : "") + number(offsets[sample], 2);
  const depth = number(depths[sample], 6);
  const error = number(errors[sample], 6);
  return (
    <section className="epoch-instrument" aria-labelledby="epoch-title">
      <div className="epoch-head">
        <div>
          <div className="atlas-kicker">{en ? "Photometry" : "Fotometrie"} · MAST / SPOC</div>
          <h2 id="epoch-title">{t("Sken epochy tranzitu")}</h2>
        </div>
        <div className="epoch-legend">
          <span><i />{en ? "Flux change" : "Změna toku"}</span>
          <span><i />{en ? "Published depth" : "Publikovaná hloubka"} · {number(published, 4).replace("-", "−")} %</span>
        </div>
      </div>
      <figure>
        <div className="epoch-axis-title">{en ? "Flux change (%)" : "Změna toku (%)"}</div>
        <div className="epoch-plot">
          {[1, .5, 0, -.5, -1].map(n => (
            <div key={n} className="epoch-grid-row" style={{ top: y(n) * 100 + "%" }}>
              <span>{number(n, 1)}</span>
            </div>
          ))}
          {[-900, -450, 0, 450, 900].map(n => (
            <div key={n} className="epoch-grid-col" style={{ left: x(n) * 100 + "%" }}>
              <span>{n}</span>
            </div>
          ))}
          <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img"
            aria-label={t("Sken epochy tranzitu TRAPPIST-1 b v datech TESS: hloubka tranzitu v procentech proti posunu epochy v minutách")}>
            <line x2={width} y1={height * y(published)} y2={height * y(published)} stroke="var(--nm-orange)" strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
            <path d={envelope} fill="var(--trace)" fillOpacity=".15" />
            <path d={trace} fill="none" stroke="var(--trace)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="epoch-cursor" aria-hidden="true" style={{ left: x(offsets[sample]) * 100 + "%" }}>
            <i style={{ top: y(depths[sample]) * 100 + "%" }} />
          </div>
          <input ref={sliderRef} type="range" min={0} max={offsets.length - 1} step={1} value={sample}
            aria-label={en ? "Epoch offset" : "Posun epochy"}
            aria-valuetext={`${en ? "Trial" : "Posun"} ${sample + 1}, ${shift} min, ${depth} ± ${error} %`}
            onChange={event => onSelect(event.currentTarget.valueAsNumber)} />
        </div>
        <div className="epoch-axis-title epoch-axis-time">{en ? "Offset from catalog epoch (min)" : "Posun vůči katalogové epoše (min)"}</div>
        <div className="epoch-readout">
          <dl>
            <div><dt>{en ? "Offset" : "Posun"}</dt><dd>{shift} <small>min</small></dd></div>
            <div><dt>{en ? "Flux change" : "Změna toku"}</dt><dd data-testid="scan-depth">{depth.replace("-", "−")} <small>%</small></dd></div>
            <div><dt>{en ? "Statistical error" : "Statistická chyba"}</dt><dd>± {error} <small>%</small></dd></div>
          </dl>
          <button type="button" className="nm-btn nm-btn-ghost" onClick={onReset}>
            <AtlasIcon.reset size={17} />{en ? "Deepest dip" : "Nejhlubší pokles"}
          </button>
        </div>
        <figcaption className="obs-caption">
          {en ? `Drag the cursor or use the arrow keys to inspect all ${offsets.length} trial offsets. Shading shows the statistical error for each trial, not correlated noise.` :
            `Táhni kurzorem nebo použij šipky a prozkoumej všech ${offsets.length} posunů. Pásmo ukazuje statistickou chybu každého odhadu, nezahrnuje korelovaný šum.`}
        </figcaption>
      </figure>
    </section>
  );
}
